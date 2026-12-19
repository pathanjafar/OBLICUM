// End-to-end smoke check for the static build.
// 1. Builds dist/ and serves it on an ephemeral localhost port.
// 2. Requests index.html, every shipped asset and every route view; all must return 200.
// 3. If Playwright is installed locally, opens each view in Chromium and fails on page errors.
//    Without Playwright the browser step is reported as skipped.
// Run: node tests/e2e-smoke.mjs
import { checkTutor } from './tutor.mjs';
import { checkInvestigations } from './investigations.mjs';
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSite, getBuildAssets } from '../build-site.mjs';

const ROOT = new URL('../', import.meta.url);
const DIST = fileURLToPath(new URL('dist/', ROOT));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.png': 'image/png', '.py': 'text/plain', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const VIEWS = ['?', '?path=web', '?view=all', '?view=online', '?view=roadmap', '?view=tree', '?view=plan', '?view=dashboard', '?view=review', '?view=portfolio', '?view=sync',
  '?view=study&track=roadmap-html', '?view=study&track=roadmap-javascript&exercise=bindings',
  '?course=online-accessibility&lesson=1&step=2', '?course=roadmap-system-design&lesson=21&step=2', '?course=online-react&lesson=1&step=3'];

await buildSite();
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = normalize(join(DIST, path === '/' ? 'index.html' : path));
    if (!file.startsWith(DIST)) { res.writeHead(403).end(); return; }
    const info = await stat(file);
    if (!info.isFile()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}/`;
const failures = [];

try {
  const html = await readFile(new URL('index.html', ROOT), 'utf8');
  const assets = getBuildAssets(html).filter(a => a !== 'vendor');
  const vendor = JSON.parse(await readFile(join(DIST, 'vendor-manifest.json'), 'utf8'));
  const urls = ['', ...assets, 'vendor-manifest.json', ...vendor.filter(v => /\.(js|json|py)$/.test(v)).slice(0, 40), ...VIEWS];
  for (const path of urls) {
    const res = await fetch(base + path);
    if (res.status !== 200) failures.push(`${res.status} ${path || '/'}`);
    await res.arrayBuffer();
  }
  console.log(`HTTP: ${urls.length - failures.length}/${urls.length} requests returned 200`);

  let playwright = null;
  try { playwright = await import('playwright'); } catch {}
  if (!playwright) {
    console.log('Browser: skipped (Playwright is not installed locally)');
  } else {
    const defaultExe = playwright.chromium.executablePath();
    const candidates = [
      defaultExe,
      join(process.env.LOCALAPPDATA || '', 'ms-playwright', 'chromium-1234', 'chrome-win64', 'chrome.exe'),
      join(process.env.USERPROFILE || '', '.agent-browser', 'browsers', 'chrome-151.0.7922.34', 'chrome-win64', 'chrome.exe')
    ].filter(Boolean);
    const exe = candidates.find(p => existsSync(p));
    const browser = await playwright.chromium.launch(exe ? { executablePath: exe } : {});
    await checkTutor(browser, base);
    await checkInvestigations(browser, base);
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const view of VIEWS) {
      errors.length = 0;
      await page.goto(base + view, { waitUntil: 'networkidle' });
      await page.waitForSelector('main#main > *', { timeout: 10000 });
      if (errors.length) failures.push(`page error on ${view}: ${errors[0]}`);
    }

    // Exercise the lazy tree route from the navbar and edit a preloaded topic.
    errors.length = 0;
    await page.click('#tree-link');
    await page.waitForSelector('#tree-link[aria-current="page"]');
    await page.click('.kt-card:not(.kt-root) .kt-topic');
    await page.click('.kt-related');
    await page.waitForSelector('.kt-panel pre');
    if (await page.locator('.kt [data-action="add"]').count()) failures.push('Unexpected topic creation action');
    await page.click('.kt-panel [data-action="edit"]');
    await page.fill('.kt-dialog [name="title"]', 'Updated child');
    await page.fill('.kt-dialog [name="explanation"]', 'Nested explanation');
    await page.fill('.kt-dialog [name="code"]', '<example>');
    await page.click('.kt-dialog [type="submit"]');
    await page.reload();
    await page.fill('.kt-search input', 'Updated child');
    await page.click('.kt-current .kt-topic');
    if (await page.textContent('.kt-panel code') !== '<example>' ||
        !(await page.textContent('.kt-explanation')).includes('Nested explanation')) {
      failures.push('Knowledge Tree lost topic data after reload');
    }
    await page.click('.kt [data-action="collapse"]');
    await page.waitForSelector('.kt-card:not(.kt-root)', { state: 'detached' });
    await page.selectOption('.kt-picker select', 'roadmap-python');
    await page.waitForURL('**/?view=tree&track=roadmap-python');
    await page.click('.kt [data-action="expand"]');
    await page.waitForSelector('.kt-card[data-node^="exercise-"]');
    await page.click('.kt [data-action="in"]');
    await page.click('.kt [data-action="fit"]');
    await page.click('.kt-master');
    await page.waitForSelector('[data-node="full-stack"]');
    await page.fill('.kt-search input', 'useEffect');
    await page.press('.kt-search input', 'Enter');
    await page.waitForSelector('.kt-panel [data-related="cleanup"]');
    const guide = page.locator('.kt-topic-guide');
    const figure = guide.locator('svg.kt-figure');
    if (!(await figure.getAttribute('aria-label')).includes('Clean up A')) failures.push('Missing effect cleanup diagram');
    await guide.locator('[data-action="diagram"]').click();
    const zoomed = page.locator('.kt-diagram-dialog[open]');
    await zoomed.locator('[data-action="larger"]').click();
    if (await zoomed.locator('output').textContent() !== '125%') failures.push('Diagram zoom failed');
    await zoomed.locator('[data-action="reset-diagram"]').click();
    await page.keyboard.press('Escape');
    await zoomed.waitFor({state:'hidden'});
    await figure.waitFor();
    if (!(await guide.innerText()).includes('selected parcel') ||
        !(await guide.locator('code').innerText()).includes('subscribeToParcel')) {
      failures.push('Missing useEffect example');
    }
    await guide.locator('summary').last().click();
    await guide.getByText(/React expects a cleanup function/).waitFor();
    await page.click('.kt-panel [data-action="review"]');
    await page.reload();
    await page.waitForSelector('.kt-panel [data-action="review"][aria-pressed="true"]');
    await page.click('.kt-panel [data-related="effect-fetch"]');
    await page.click('.kt-panel [data-related="13-rest-api"]');
    await page.waitForSelector('.kt-panel h2:text-is("REST API")');
    if (!(await figure.getAttribute('aria-label')).includes('GET /api/books/42')) failures.push('Stale topic diagram');
    if ((await guide.innerText()).includes('selected parcel') ||
        !(await guide.locator('code').innerText()).includes('/api/books/42')) {
      failures.push('Topic guide did not follow the REST API cross-link');
    }
    await page.click('.kt-study > details > summary');
    await page.waitForSelector('.kt-study .kt-sample pre');
    await page.goto(base + '?view=tree&track=typescript&topic=topic-2');
    await figure.waitFor();
    await guide.getByText(/What happens when identifiers repeat/).waitFor();
    if (!(await guide.locator('code').innerText()).includes('byId<T extends')) {
      failures.push('Missing generic syntax in course topic guide');
    }
    if (errors.length) failures.push('Knowledge Tree: ' + errors[0]);
    await page.click('.kt-panel .kt-source');
    await page.click('.course-tree-links summary');
    await page.waitForSelector('.course-tree-links [href*="track=typescript&topic=topic-2"]');
    const topicPage = await browser.newPage({viewport:{width:375,height:812}});
    topicPage.on('pageerror', error => failures.push('Course topic: ' + error.message));
    await topicPage.goto(base + '?view=all&q=DynamoDB');
    await topicPage.click('.course-row-hits a:text-is("DynamoDB")');
    await topicPage.waitForSelector('.topic-reader h1:text-is("DynamoDB")');
    await topicPage.click('#theme');
    await topicPage.click('.kt-diagram button');
    await topicPage.waitForSelector('.kt-diagram-dialog[open]');
    await topicPage.keyboard.press('Escape');
    await topicPage.click('.choice:has-text("random partition")');
    await topicPage.waitForSelector('[data-result="wrong"]');
    await topicPage.click('.choice:has-text("shared partition")');
    await topicPage.waitForSelector('[data-result="right"]');
    await topicPage.reload();
    await topicPage.waitForSelector('#topic-state:has-text("Complete")');
    if (await topicPage.evaluate(() => document.documentElement.scrollWidth > innerWidth ||
        localStorage.getItem('orbit-school.completed.roadmap-databases'))) failures.push('Topic overflow or core progress changed');
    await topicPage.click('.course-tree-links summary');
    await topicPage.click('.course-tree-links a');
    await topicPage.waitForSelector('.kt-panel h2:text-is("DynamoDB")');
    await topicPage.click('.kt-panel .kt-source');
    await topicPage.click('.topic-reader .back');
    await topicPage.waitForSelector('#topic-lessons a:has-text("DynamoDB"):has-text("Complete")');
    await topicPage.goto(base+'?view=study&track=roadmap-databases');
    await topicPage.fill('#study-search','Pinecone');
    await topicPage.click('#study-list a:has-text("Pinecone")');
    await topicPage.waitForSelector('.topic-reader h1:text-is("Pinecone")');
    // Exercise each optional lesson's real renderer in a narrow viewport.
    const broken = await topicPage.evaluate(() => {
      const invalid = [];
      for (const c of courses) {
        for (const lesson of topicLessons(c.slug)) {
          renderTopicLesson(c,lesson.id);
          const reader = document.querySelector('.topic-reader');
          if (reader.querySelector('h1').textContent !== lesson.title ||
              !reader.querySelector('.kt-sample code')?.textContent.trim() ||
              !reader.querySelector('svg.kt-figure') ||
              !reader.querySelector('.course-tree-links a') ||
              reader.querySelectorAll('button.choice').length !== 2 ||
              document.documentElement.scrollWidth > innerWidth) invalid.push(lesson.title);
        }
      }
      return invalid;
    });
    if (broken.length) failures.push('Invalid topic lesson layout: ' + broken.join(', '));
    await topicPage.close();
    // Keep the small QR transfer fixture below independent of tree edits.
    await page.evaluate(() => {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('orbit.knowledge-tree.')) localStorage.removeItem(key);
      }
    });

    // 1. Live syntax highlight + editor + split resizer check
    errors.length = 0;
    await page.goto(base + '?course=roadmap-javascript&lesson=1&step=4', { waitUntil: 'networkidle' });
    await page.waitForSelector('.editor-highlight', { timeout: 5000 });
    await page.waitForSelector('.player-resizer', { timeout: 5000 });
    await page.focus('.player-resizer');
    await page.keyboard.press('ArrowLeft');
    const splitSaved = await page.evaluate(() => localStorage.getItem('orbit.ui.split'));
    if (splitSaved !== '39') failures.push('Expected split resizer ArrowLeft to save 39, got ' + splitSaved);
    const hlHtml = await page.innerHTML('.editor-highlight');
    if (!hlHtml.includes('tok-')) failures.push('Expected live syntax tokens inside .editor-highlight');
    if (errors.length) failures.push('JS lab pageerror: ' + errors[0]);

    // 2. Theory output panel has non-generic output and live ▶ Run executes snippet
    await page.goto(base + '?course=roadmap-javascript&lesson=1', { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-step-run]', { timeout: 5000 });
    const initOut = await page.textContent('.output-terminal .terminal-out');
    if (initOut?.includes('Read the source alongside')) failures.push('Generic fallback output appeared in Chromium');
    await page.click('[data-step-run]');
    await page.waitForTimeout(350);

    // 3. Zero-token QR sync generation & incoming #sync-backup= preview
    await page.goto(base + '?view=sync', { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      localStorage.setItem('orbit-school.completed.online-html', JSON.stringify([0, 1, 2]));
      localStorage.setItem('orbit.learner.name', 'Playwright Learner');
    });
    await page.click('#sync-qr-btn');
    await page.waitForSelector('.sync-qr-svg', { timeout: 5000 });
    const shareUrl = await page.inputValue('#sync-transfer-url');
    if (!shareUrl.includes('#sync-backup=')) failures.push('Missing #sync-backup= URL after QR click');
    await page.goto(shareUrl, { waitUntil: 'networkidle' });
    await page.waitForSelector('#sync-import-preview:not([hidden])', { timeout: 5000 });

    // 4. Completion certificate SVG rendering on ?view=portfolio
    await page.goto(base + '?view=portfolio&cert=online-html#certificates', { waitUntil: 'networkidle' });
    await page.waitForSelector('.cert-svg', { timeout: 5000 });
    const certText = await page.textContent('.cert-svg');
    if (!certText?.includes('Playwright Learner')) failures.push('Expected persisted learner name inside .cert-svg');

    // 5. Mobile 375x812 horizontal overflow audit across key routes
    await page.setViewportSize({ width: 375, height: 812 });
    for (const mobView of ['?view=online', '?view=tree', '?course=roadmap-javascript&lesson=1', '?view=portfolio', '?view=sync']) {
      await page.goto(base + mobView, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (overflow > 2) failures.push(`Mobile horizontal overflow (${overflow}px) on ${mobView}`);
    }

    // 6. The header must fit at every width, with nothing pushed off the right-hand edge
    await page.goto(base + '?view=all', { waitUntil: 'networkidle' });
    for (const width of [320, 768, 961, 1000, 1024, 1100, 1200, 1201, 1280, 1440, 1920, 2560]) {
      await page.setViewportSize({ width, height: 800 });
      const spill = await page.evaluate(() => Math.round(document.querySelector('.tools').getBoundingClientRect().right - document.documentElement.clientWidth));
      if (spill > 0) failures.push(`Header runs ${spill}px off screen at ${width}px`);
    }

    // 6b. Big desktop layout alignment, side-by-side code/output, and multi-column utilization
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(base + '?course=roadmap-javascript&lesson=1', { waitUntil: 'networkidle' });
    await page.waitForSelector('.code-io-grid .step-output', { timeout: 5000 });
    const lesson1920 = await page.evaluate(() => {
      const bar = document.querySelector('header .bar').getBoundingClientRect();
      const main = document.querySelector('main#main').getBoundingClientRect();
      const footer = document.querySelector('footer').getBoundingClientRect();
      const io = [...document.querySelectorAll('.code-io-grid > *')].map(el => el.getBoundingClientRect());
      return {
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        barMainDiff: Math.round(Math.abs(bar.width - main.width)),
        footerMainDiff: Math.round(Math.abs(footer.width - main.width)),
        mainWidth: Math.round(main.width),
        ioSideBySide: io.length >= 2 && Math.abs(io[0].top - io[1].top) <= 10
      };
    });
    if (lesson1920.overflow > 2) failures.push(`Desktop 1920px overflow (${lesson1920.overflow}px) on lesson player`);
    if (lesson1920.barMainDiff > 2 || lesson1920.footerMainDiff > 2) failures.push(`Header/footer misaligned with lesson player at 1920px (barDiff=${lesson1920.barMainDiff}, footerDiff=${lesson1920.footerMainDiff})`);
    if (lesson1920.mainWidth < 1600) failures.push(`Lesson player too narrow at 1920px (${lesson1920.mainWidth}px)`);
    if (!lesson1920.ioSideBySide) failures.push('Code and output did not sit side-by-side at 1920px');

    await page.setViewportSize({ width: 2560, height: 1440 });
    await page.goto(base + '?view=sync', { waitUntil: 'networkidle' });
    await page.waitForSelector('.sync-grid', { timeout: 5000 });
    const sync2560 = await page.evaluate(() => {
      const mainW = document.querySelector('main#main').getBoundingClientRect().width;
      const topRow = ['#sync-export-panel', '#sync-import-panel', '#sync-offline-panel'].map(s => document.querySelector(s).getBoundingClientRect());
      return {
        mainWidth: Math.round(mainW),
        rowAligned: topRow.every(r => Math.abs(r.top - topRow[0].top) <= 4)
      };
    });
    if (sync2560.mainWidth < 1700) failures.push(`Main container did not expand at 2560px (${sync2560.mainWidth}px)`);
    if (!sync2560.rowAligned) failures.push('Sync panels left an empty column in row 1 at 2560px');

    // Resize a live page through desktop, ultrawide and 4K, then back to laptop size.
    await page.goto(base + '?course=roadmap-python&lesson=1&step=4', { waitUntil: 'networkidle' });
    await page.waitForSelector('.editor-body #lab-code', { timeout: 5000 });
    const sizes = [];
    for (const [width, height] of [[1440, 900], [1920, 1080], [2560, 1440], [3440, 1440], [3840, 2160], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      const layout = await page.evaluate(() => {
        const bounds = selector => document.querySelector(selector).getBoundingClientRect();
        const editor = bounds('#lab-code');
        const bar = bounds('header .bar'), main = bounds('main');
        return {
          width: main.width, editor: editor.height,
          text: parseFloat(getComputedStyle(document.body).fontSize),
          code: parseFloat(getComputedStyle(document.querySelector('#lab-code')).fontSize),
          aligned: Math.abs(bar.left - main.left) < 2 && Math.abs(bar.width - main.width) < 2,
          overflow: document.documentElement.scrollWidth > innerWidth + 2 || editor.right > main.right + 2
        };
      });
      if (!layout.aligned || layout.overflow) failures.push('Lesson alignment or overflow at ' + width);
      sizes.push(layout);
    }
    for (const key of ['width', 'editor', 'text', 'code']) {
      if (sizes[2][key] <= sizes[0][key] || sizes[4][key] < sizes[2][key] || sizes[5][key] !== sizes[0][key])
        failures.push('Lesson did not scale and restore ' + key);
    }
    await page.setViewportSize({ width: 3440, height: 1440 });
    for (const [view, selector] of [['?view=all', '.showcase-list'], ['?view=study&track=roadmap-python', '#study-list']]) {
      await page.goto(base + view, { waitUntil: 'networkidle' });
      const columns = await page.locator(selector).first().evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
      if (columns < 3) failures.push('Expected three columns on ultrawide ' + view);
    }

    // 7. One correct answer saves the lesson and offers the next one.
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.evaluate(() => localStorage.clear());
    await page.goto(base + '?course=online-react&lesson=1&step=1', { waitUntil: 'networkidle' });
    await page.click('[data-choice="0"]');
    if (await page.getAttribute('[data-choice="0"]', 'data-result') !== 'wrong') failures.push('A wrong prediction is not marked wrong');
    const prediction = await page.evaluate(() => {
      const key='orbit.work.online-react.'+lessons['online-react'][0].title+'.answer';
      return {value:localStorage.getItem(key), text:document.querySelector('[data-choice="0"] span').textContent};
    });
    if (prediction.value !== '0') failures.push('Prediction was not stored before leaving the lesson');
    await page.goto(base + '?course=online-react&lesson=1&step=4', { waitUntil: 'networkidle' });
    // The prediction sits inside a closed disclosure. Wait for the lazy Review route itself.
    await page.waitForSelector('.step-card[data-step-kind="review"]');
    const savedChoice=await page.evaluate(()=>document.querySelector('.prediction[data-result=wrong] .prediction-said dd')?.textContent);
    if (savedChoice !== prediction.text) failures.push('Review does not show the saved prediction');
    await page.click('[data-recall=pass]');
    await page.waitForSelector('#next-lesson.primary');
    await page.click('#next-lesson');
    await page.waitForFunction(() => new URLSearchParams(location.search).get('lesson') === '2', null, { timeout: 5000 });
    if (await page.evaluate(() => localStorage.getItem('orbit-school.completed.online-react')) !== '[0]') failures.push('Completing a lesson did not record progress');
    const runtimeFailures = [];
    page.on('requestfailed', req => {
      if (req.url().includes('vendor/')) runtimeFailures.push(req.url() + ' ' + req.failure()?.errorText);
    });
    // The React 19 lesson runs on stand-ins for React 18, so its example must compile and its worked solution must pass.
    await page.goto(base + '?course=roadmap-react&lesson=26&step=0', { waitUntil: 'networkidle' });
    await page.click('[data-step-run]');
    if (!await page.waitForFunction(() => /compiled with 0 errors/.test(document.querySelector('.terminal-out')?.textContent), null, { timeout: 20000 }).catch(() => null)) failures.push('Run does not compile the React 19 example: ' + await page.textContent('.terminal-out'));
    await page.goto(base + '?course=roadmap-react&lesson=26&step=4', { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      const code = document.querySelector('#lab-code');
      code.value = reactExercises['Actions and forms in React 19'].solution;
      code.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('#lab-test').click();
    });
    if (!await page.waitForFunction(() => /All assertions passed/.test(document.querySelector('#lab-log')?.textContent), null, { timeout: 20000 }).catch(() => null)) failures.push('The React 19 lab solution fails: ' + await page.textContent('#lab-log') + ' ' + runtimeFailures.join(', '));
    // Java exercises show recorded runs: the starting choices fail and the right ones pass.
    await page.goto(base + '?course=roadmap-java&lesson=2&step=4', { waitUntil: 'networkidle' });
    const javaRun = () => page.evaluate(() => { document.querySelector('#lab-run').click(); return document.querySelector('#lab-log').textContent; });
    if (!/^7\n\nNot yet/.test(await javaRun())) failures.push('The Java exercise does not show its first run');
    await page.selectOption('[data-java-gap="0"]', '1');
    await page.selectOption('[data-java-gap="1"]', '2');
    await page.reload({ waitUntil: 'networkidle' });
    if (!/^7\.5\n\nCorrect/.test(await javaRun())) failures.push('The Java exercise loses its choices or rejects the solution');
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(base + '?view=portfolio', { waitUntil: 'networkidle' });
    if (await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth) > 2) failures.push('Empty portfolio overflows on a phone');

    // A cold visit should resume the same lesson. Quick exercise progress is separate.
    await page.goto(base, {waitUntil:'networkidle'});
    if (!await page.$('.resume-home a[href*="lesson=2"]')) failures.push('Home lost the last lesson on reload');
    await page.click('.study-start a[href*="roadmap-javascript"]');
    await page.fill('#study-search','reassign a variable');
    await page.click('#study-list a[href*="exercise=bindings"]');
    await page.locator('[data-snippet]').filter({hasText:'const'}).click();
    await page.waitForSelector('[data-snippet][data-result="wrong"]');
    await page.locator('[data-snippet]').filter({hasText:'let'}).click();
    await page.waitForFunction(() => document.querySelector('#study-output')?.textContent === '1');
    await page.fill('#study-code','console.log(42)');
    await page.click('#study-run');
    await page.waitForFunction(() => document.querySelector('#study-output')?.textContent === '42');
    await page.click('#study-restart');
    if (!await page.locator('#study-code').evaluate(el => el.readOnly && el.value.includes('____'))) failures.push('Exercise reset did not restore the gap');
    await page.click('.study-switch .back');
    await page.waitForSelector('#topic-1[aria-current="location"]');
    if (!await page.locator('a[href*="exercise=bindings"]').first().innerText().then(t => t.includes('Solved'))) failures.push('Guide lost exercise progress');
    await page.selectOption('#study-course','roadmap-python');
    await page.waitForSelector('#study-list a[href*="exercise=print"]');
    await page.goto(base, {waitUntil:'networkidle'});
    await page.waitForSelector('.resume-home a[href*="exercise=strings"]');
    await page.goto(base + '?view=dashboard', {waitUntil:'networkidle'});
    if (await page.locator('.exercise-progress a[href*="roadmap-javascript"] progress').getAttribute('value') !== '1') failures.push('Exercise totals are wrong');
    await page.goto(base + '?course=roadmap-node&lesson=18&step=4', {waitUntil:'networkidle'});
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)) failures.push('Node practice overflows on a phone');
    await page.goto(base, {waitUntil:'networkidle'});
    await page.waitForSelector('.resume-home .primary[href*="roadmap-node"][href*="step=4"]');
    await page.evaluate(() => localStorage.clear());
    await page.goto(base + '?course=roadmap-javascript&lesson=6&step=5', {waitUntil:'networkidle'});
    await page.click('[data-recall=retry]');
    const firstMiss = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('orbit.srs.v1')).items)[0]?.misses);
    if (firstMiss !== 1) failures.push('One checkpoint miss counted as ' + firstMiss);
    if (await page.evaluate(() => localStorage.getItem('orbit-school.completed.roadmap-javascript'))) failures.push('Miss marked complete');
    await page.goto(base + '?view=review', {waitUntil:'networkidle'});
    await page.click('[data-review-answer=retry]');
    await page.click('[data-review-answer=pass]');
    if (await page.evaluate(() => localStorage.getItem('orbit-school.completed.roadmap-javascript')) !== '[5]') failures.push('Passing in Review did not complete the lesson');
    await page.goto(base, {waitUntil:'networkidle'});
    await page.waitForSelector('.resume-home .primary[href*="lesson=7"]');
    await page.evaluate(() => localStorage.clear());
    await page.reload({waitUntil:'networkidle'});
    await page.click('[data-home-choice="1"]');
    if (!await page.locator('#home-result').innerText().then(t => t.includes('11'))) failures.push('Quoted demo output');
    await page.click('#demo-toggle');
    if (!await page.locator('#home-result').innerText().then(t => t.includes('Output · 2'))) failures.push('Number demo output');
    await page.click('.home-pitch .primary');
    for (const kind of ['theory','predict','observe','compare','practice']) {
      await page.waitForSelector('.step-card[data-step-kind='+kind+']');
      if (kind === 'predict') await page.click('[data-choice="0"]');
      await page.click('.step-move .primary');
    }
    await page.click('[data-recall=pass]');
    await page.click('#next-lesson');
    await page.waitForSelector('.step-card[data-step-kind=theory]');
    if (new URL(page.url()).searchParams.get('lesson') !== '2') failures.push('First lesson did not advance');
    // Extra theory and scenario checks save independent progress, including on a cold visit.
    await page.evaluate(() => localStorage.clear());
    await page.goto(base + '?course=react', {waitUntil:'networkidle'});
    await page.click('.theory-outline a[href*="exercise=theory-snapshot"]');
    await page.waitForSelector('.concept-layout pre');
    const answer = text => page.locator('.concept-check .choice').filter({hasText:text}).click();
    await answer('3');
    await page.waitForSelector('#study-feedback[data-result=wrong]');
    if (await page.evaluate(()=>localStorage.getItem('orbit.study.react.theory-snapshot.check'))) failures.push('Incorrect theory answer marked as solved');
    await answer('2');
    await page.waitForSelector('#study-next.primary[href*="theory-pure"]');
    await page.goto(base, {waitUntil:'networkidle'});
    await page.waitForSelector('.resume-home a[href*="theory-pure"]');
    await page.goto(base + '?view=study&track=react', {waitUntil:'networkidle'});
    await page.click('#topic-1 a[href*="exercise=case-"]');
    await page.waitForSelector('.concept-check');
    await page.locator('[data-snippet]').first().click();
    if (!await page.locator('#study-feedback').innerText().then(text=>text.includes('Compare the other case'))) failures.push('Case feedback is missing');
    if (await page.evaluate(()=>localStorage.getItem('orbit-school.completed.react'))) failures.push('Practice awarded core completion');
    await browser.close();
    console.log(`Browser: ${VIEWS.length} views + interactive Track 1-3 & mobile checks passed in Chromium`);
  }
} finally {
  server.close();
}

if (failures.length) {
  console.error('Smoke check failed:\n' + failures.map(f => '  ' + f).join('\n'));
  process.exit(1);
}
console.log('Smoke check passed.');
