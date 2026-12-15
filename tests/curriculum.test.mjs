import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import {
  ALL_CURRICULUM_FILES,
  createBrowserStubs,
  loadCurriculumContext
} from './helpers/load-site.mjs';
import {
  SITE_RUNTIME_ASSETS,
  getBuildAssets
} from '../build-site.mjs';

const execFileAsync = promisify(execFile);
const ROOT = new URL('../', import.meta.url);

test('index.html loads only eager boot scripts while LAZY_CURRICULUM_SCRIPTS completes ALL_CURRICULUM_FILES + player.js', async () => {
  const html = await readFile(new URL('index.html', ROOT), 'utf8');
  const htmlScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"?#]+)(?:\?[^"]*)?"/g)]
    .map(match => match[1]);
  assert.match(html, /<link\b[^>]*\brel="manifest"[^>]*\bhref="manifest\.webmanifest"/i);
  assert.deepEqual(htmlScripts, [
    'catalog.js',
    'lessons.js',
    'workshops.js',
    'web-topics.js',
    'online-courses.js',
    'editor-ui.js',
    'progress.js',
    'sync.js',
    'review-queue.js',
    'dashboard.js',
    'router.js',
    'offline-cache.js',
    'app.js'
  ]);

  const { run } = loadCurriculumContext(['router.js']);
  const lazyScripts = [...run('LAZY_CURRICULUM_SCRIPTS')];
  const eagerCurriculum = htmlScripts.slice(0, htmlScripts.indexOf('router.js'));
  assert.equal(lazyScripts.at(-1), 'player.js');
  assert.deepEqual([...eagerCurriculum, ...lazyScripts.slice(0, -1)], ALL_CURRICULUM_FILES);
});

test('createBrowserStubs provides minimal Map-backed storage and browser APIs', () => {
  const stubs = createBrowserStubs();
  for (const key of [
    'window',
    'document',
    'localStorage',
    'sessionStorage',
    'location',
    'history',
    'matchMedia',
    'URLSearchParams',
    'CSS',
    'navigator',
    'requestAnimationFrame',
    'cancelAnimationFrame'
  ]) {
    assert.ok(key in stubs, `stubs missing ${key}`);
  }

  stubs.localStorage.setItem('orbit-theme', 'dark');
  assert.equal(stubs.localStorage.getItem('orbit-theme'), 'dark');
  assert.equal(stubs.localStorage.length, 1);
  stubs.localStorage.removeItem('orbit-theme');
  assert.equal(stubs.localStorage.getItem('orbit-theme'), null);

  stubs.sessionStorage.setItem('step', 2);
  assert.equal(stubs.sessionStorage.getItem('step'), '2');
  stubs.sessionStorage.clear();
  assert.equal(stubs.sessionStorage.length, 0);

  const media = stubs.matchMedia('(prefers-reduced-motion: reduce)');
  assert.equal(typeof media.matches, 'boolean');
  assert.equal(typeof stubs.CSS.escape, 'function');
  assert.equal(typeof stubs.CSS.supports, 'function');
});

test('all 32 courses load cleanly in vm with unique lesson titles and itemsByCourse entries', () => {
  const { run, stubs } = loadCurriculumContext();
  assert.ok(stubs.localStorage);

  const courses = run('courses');
  const lessons = run('lessons');
  const itemsByCourse = run('itemsByCourse');
  const coursePlans = run('coursePlans');

  assert.equal(courses.length, 32);

  const seenSlugs = new Set();
  for (const course of courses) {
    assert.ok(course.slug, 'course slug must be non-empty');
    assert.ok(!seenSlugs.has(course.slug), `duplicate course slug: ${course.slug}`);
    seenSlugs.add(course.slug);

    const courseLessons = lessons[course.slug];
    assert.ok(Array.isArray(courseLessons) && courseLessons.length > 0, `${course.slug} must have lessons`);

    const seenTitles = new Set();
    const courseItems = itemsByCourse.get(course.slug);
    assert.ok(
      courseItems && typeof courseItems.has === 'function' && typeof courseItems.get === 'function',
      `itemsByCourse missing map for ${course.slug}`
    );

    for (const unit of courseLessons) {
      assert.ok(unit.title, `${course.slug} lesson missing title`);
      assert.ok(!seenTitles.has(unit.title), `duplicate lesson title "${unit.title}" in ${course.slug}`);
      seenTitles.add(unit.title);
      assert.ok(
        courseItems.has(unit.title),
        `itemsByCourse missing entry for "${unit.title}" in ${course.slug}`
      );
    }

    const plan = coursePlans.get(`course-${course.slug}`);
    assert.ok(plan, `coursePlans missing course-${course.slug}`);
    assert.equal(plan.lessons.length, courseLessons.length);
    assert.ok(plan.lessons.every(Boolean), `coursePlans has undefined item in ${course.slug}`);
  }
});

test('loadCurriculumContext accepts extraFiles without crashing on browser stubs', () => {
  const stubs = createBrowserStubs();
  stubs.location.search = '?view=plan';
  const { run, stubs: returnedStubs } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], stubs);
  assert.equal(returnedStubs, stubs);
  assert.equal(run('courses').length, 32);
  assert.equal(typeof run('renderLesson'), 'function');
  assert.equal(typeof run('renderList'), 'function');
});

test('SITE_RUNTIME_ASSETS and getBuildAssets include HTML assets, workers, code-recorder, vendor, and lazy hooks', async () => {
  const html = await readFile(new URL('index.html', ROOT), 'utf8');
  const assets = getBuildAssets(html);

  const { run } = loadCurriculumContext(['router.js']);
  const lazyScripts = [...run('LAZY_CURRICULUM_SCRIPTS')];
  const expectedCoreRuntime = [
    'python-worker.js',
    'python-trace.py',
    'sql-trace-worker.js',
    'typescript-worker.js',
    'code-recorder.js',
    'editor-ui.js',
    'progress.js',
    'sync.js',
    'router.js',
    'offline-cache.js',
    'sw.js',
    'manifest.webmanifest',
    'vendor',
    ...lazyScripts
  ];

  for (const runtimeAsset of expectedCoreRuntime) {
    assert.ok(SITE_RUNTIME_ASSETS.includes(runtimeAsset), `SITE_RUNTIME_ASSETS missing ${runtimeAsset}`);
    assert.ok(assets.includes(runtimeAsset), `getBuildAssets missing ${runtimeAsset}`);
  }

  for (const match of html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"?#]+)(?:\?[^"]*)?"/g)) {
    assert.ok(assets.includes(match[1]), `getBuildAssets missing HTML asset ${match[1]}`);
  }

  // Deduplicated
  assert.equal(new Set(assets).size, assets.length);

  // Supports subdirectory assets, ignores external URLs, and accepts future lazy/manifest hooks without error
  const customHtml = [
    '<link rel="stylesheet" href="styles/theme.css?v=1">',
    '<link rel="canonical" href="https://oblicum.com/school">',
    '<script src="https://cdn.example.com/ignored.js"></script>',
    '<script src="chunks/lazy-roadmap.js?v=2" defer></script>'
  ].join('\n');
  const customAssets = getBuildAssets(customHtml, {
    extraAssets: ['chunks/manifest-entry.js'],
    optionalAssets: ['does-not-exist-yet.json']
  });
  assert.ok(customAssets.includes('styles/theme.css'));
  assert.ok(customAssets.includes('chunks/lazy-roadmap.js'));
  assert.ok(customAssets.includes('chunks/manifest-entry.js'));
  assert.ok(!customAssets.includes('does-not-exist-yet.json'));
  assert.ok(!customAssets.some(a => a.startsWith('https://')));

  const arrayHookAssets = getBuildAssets('', ['chunks/array-hook.js']);
  assert.ok(arrayHookAssets.includes('chunks/array-hook.js'));
});

test('node build-site.mjs creates dist/ containing index.html and all expected assets', async () => {
  const html = await readFile(new URL('index.html', ROOT), 'utf8');
  const expectedAssets = getBuildAssets(html);

  const { stdout } = await execFileAsync(process.execPath, ['build-site.mjs'], {
    cwd: ROOT
  });
  assert.match(stdout, /Static site ready in dist\//);

  const distUrl = new URL('dist/', ROOT);
  assert.equal(existsSync(new URL('index.html', distUrl)), true, 'dist/index.html should exist');

  const { run } = loadCurriculumContext(['router.js']);
  const lazyScripts = [...run('LAZY_CURRICULUM_SCRIPTS')];

  for (const asset of new Set([...expectedAssets, 'router.js', 'editor-ui.js', 'sw.js', 'manifest.webmanifest', 'offline-cache.js', ...lazyScripts])) {
    assert.equal(
      existsSync(new URL(asset, distUrl)),
      true,
      `dist/${asset} should exist after build`
    );
  }

  const manifestRaw = await readFile(new URL('manifest.webmanifest', distUrl), 'utf8');
  const manifest = JSON.parse(manifestRaw);
  assert.equal(manifest.name, 'Orbit School');
  assert.equal(manifest.short_name, 'Orbit');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.background_color, '#faf9f6');
  assert.equal(manifest.theme_color, '#a31187');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0, 'manifest should declare icons');
  const svgIcon = manifest.icons.find(icon => icon.type === 'image/svg+xml');
  assert.ok(svgIcon, 'manifest should declare an image/svg+xml icon');
  assert.equal(svgIcon.sizes, 'any');
  assert.ok(svgIcon.src.startsWith('data:image/svg+xml'), 'manifest icon src must be an embedded data-URI SVG');

  const vendorManifestRaw = await readFile(new URL('vendor-manifest.json', distUrl), 'utf8');
  const vendorManifest = JSON.parse(vendorManifestRaw);
  assert.ok(Array.isArray(vendorManifest) && vendorManifest.length > 0, 'dist/vendor-manifest.json should list vendor files');
  assert.ok(vendorManifest.includes('vendor/acorn/acorn.js'), 'vendor-manifest.json must include vendor/acorn/acorn.js');
  assert.ok(vendorManifest.includes('vendor/pyodide/pyodide.js'), 'vendor-manifest.json must include vendor/pyodide/pyodide.js');
  for (const vendorPath of vendorManifest) {
    assert.ok(vendorPath.startsWith('vendor/'), `vendor path must be relative forward-slash path: ${vendorPath}`);
    assert.ok(!vendorPath.includes('\\'), `vendor path must not contain backslashes: ${vendorPath}`);
    assert.equal(existsSync(new URL(vendorPath, distUrl)), true, `dist/${vendorPath} listed in vendor-manifest.json must exist`);
  }

  const swSource = await readFile(new URL('sw.js', distUrl), 'utf8');
  assert.match(swSource, /SHELL_CACHE\s*=\s*'orbit-shell-v2'/);
  assert.match(swSource, /VENDOR_CACHE\s*=\s*'orbit-vendor-v1'/);

  for (const excluded of ['build-site.mjs', 'tests', 'course-catalog-analysis.md', 'rea-catalog-evidence.json']) {
    assert.equal(
      existsSync(new URL(excluded, distUrl)),
      false,
      `dist/ should exclude non-site file ${excluded}`
    );
  }
});

test('importing build-site.mjs does not run buildSideEffects when imported as a module', async () => {
  const { stdout } = await execFileAsync(
    process.execPath,
    ['--input-type=module', '-e', "import { getBuildAssets } from './build-site.mjs'; if (typeof getBuildAssets !== 'function') throw new Error('missing');"],
    { cwd: ROOT }
  );
  assert.equal(stdout.trim(), '');
});

test('detectSourceLang normalizes file extensions, raw langs, and framework course slugs', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js']);
  const detectSourceLang = run('detectSourceLang');
  assert.equal(typeof detectSourceLang, 'function');

  assert.equal(detectSourceLang({ lang: '.ts' }), 'ts');
  assert.equal(detectSourceLang({ lang: 'ts' }), 'ts');
  assert.equal(detectSourceLang({ lang: 'typescript' }), 'ts');
  assert.equal(detectSourceLang({ lang: 'example.ts' }), 'ts');
  assert.equal(detectSourceLang({ lang: '.tsx' }), 'tsx');
  assert.equal(detectSourceLang({ lang: 'tsx' }), 'tsx');
  assert.equal(detectSourceLang({ lang: '.jsx' }), 'tsx');
  assert.equal(detectSourceLang({ lang: 'jsx' }), 'tsx');
  assert.equal(detectSourceLang({ lang: 'CourseView.jsx' }), 'tsx');
  assert.equal(detectSourceLang({ lang: '.sql' }), 'sql');
  assert.equal(detectSourceLang({ lang: 'sql' }), 'sql');
  assert.equal(detectSourceLang({ lang: 'workshop.sql' }), 'sql');
  assert.equal(detectSourceLang({ lang: '.html' }), 'html');
  assert.equal(detectSourceLang({ lang: 'html' }), 'html');
  assert.equal(detectSourceLang({ lang: 'example.html' }), 'html');
  assert.equal(detectSourceLang({ lang: '.js' }), 'js');
  assert.equal(detectSourceLang({ lang: 'js' }), 'js');
  assert.equal(detectSourceLang({ lang: 'example.js' }), 'js');
  assert.equal(detectSourceLang({ lang: '.vue' }), 'vue');
  assert.equal(detectSourceLang({ lang: 'CourseView.vue' }), 'vue');
  assert.equal(detectSourceLang({ lang: '.svelte' }), 'svelte');
  assert.equal(detectSourceLang({ lang: 'CourseView.svelte' }), 'svelte');
  assert.equal(detectSourceLang({ lang: 'json' }), 'json');

  assert.equal(detectSourceLang({ lang: 'example.ts' }, { slug: 'angular' }), 'angular');
  assert.equal(detectSourceLang({ lang: 'example.ts' }, { slug: 'angular-advanced' }), 'angular');
  assert.equal(detectSourceLang({ lang: 'CourseView.vue' }, { slug: 'vue' }), 'vue');
  assert.equal(detectSourceLang({ lang: 'CourseView.svelte' }, { slug: 'svelte' }), 'svelte');
  assert.equal(detectSourceLang({ lang: 'CourseView.jsx' }, { slug: 'solidjs' }), 'solid');
  assert.equal(detectSourceLang({ lang: 'example.js' }, { slug: 'lit' }), 'lit');
  assert.equal(detectSourceLang({ lang: 'example.js' }, { slug: 'nodejs' }), 'node');
  assert.equal(detectSourceLang({ lang: 'example.js' }, { slug: 'web-frameworks-seminar' }), 'framework');
});

test('workedSource returns interactive playgrounds for TS, React, Roadmap TS/React, and PostgreSQL Theory steps', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js']);
  const targetSlugs = [
    ['typescript', 3],
    ['react', 3],
    ['react-advanced', 3],
    ['roadmap-typescript', 15],
    ['roadmap-react', 21],
    ['postgresql-for-developers', 3]
  ];

  const interactiveRe = /(?:typed-playground|tsconfig-checker|\blab\b|code-editor-shell|id="code")/;

  for (const [slug, expectedCount] of targetSlugs) {
    const results = run(`(() => {
      const c = courses.find(x => x.slug === ${JSON.stringify(slug)});
      const units = lessons[${JSON.stringify(slug)}];
      return units.map((u, i) => {
        const steps = addLessonActivities(c, u, lessonSteps(c, i, u));
        const th = teachingStep(c, u, i, steps);
        return { title: u.title, html: workedSource(th), sourceLang: th.sourceLang };
      });
    })()`);
    assert.equal(results.length, expectedCount, `${slug} lesson count`);
    for (const item of results) {
      assert.ok(
        !item.html.includes('Read the worked code'),
        `${slug} "${item.title}" fell back to static "Read the worked code"`
      );
      assert.match(
        item.html,
        interactiveRe,
        `${slug} "${item.title}" must render an interactive playground`
      );
    }
  }
});

test('Theory workedSource AND Practice step .lab exist for all 7 framework courses, typescript, react, react-advanced, roadmap-typescript, and roadmap-react', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js']);
  const targetSlugs = [
    ['angular', 3],
    ['angular-advanced', 3],
    ['vue', 3],
    ['svelte', 3],
    ['solidjs', 3],
    ['lit', 3],
    ['web-frameworks-seminar', 3],
    ['typescript', 3],
    ['react', 3],
    ['react-advanced', 3],
    ['roadmap-typescript', 15],
    ['roadmap-react', 21]
  ];

  const interactiveRe = /(?:typed-playground|tsconfig-checker|\blab\b|framework-lab|code-editor-shell|id="code")/;

  for (const [slug, expectedCount] of targetSlugs) {
    const results = run(`(() => {
      const c = courses.find(x => x.slug === ${JSON.stringify(slug)});
      const units = lessons[${JSON.stringify(slug)}];
      return units.map((u, i) => {
        const steps = addLessonActivities(c, u, lessonSteps(c, i, u));
        const th = teachingStep(c, u, i, steps);
        const practice = steps.find(s => s.kind === 'Practice');
        return {
          title: u.title,
          theoryHtml: workedSource(th),
          hasPracticeLab: Boolean(practice && practice.lab && practice.lab.starter && practice.lab.solution),
          practiceLanguage: practice?.lab?.language || ''
        };
      });
    })()`);

    assert.equal(results.length, expectedCount, `${slug} lesson count`);
    for (const item of results) {
      assert.equal(item.hasPracticeLab, true, `${slug} "${item.title}" must have Practice step .lab`);
      assert.ok(item.practiceLanguage.length > 0, `${slug} "${item.title}" Practice .lab must declare language`);
      assert.ok(
        !item.theoryHtml.includes('Read the worked code'),
        `${slug} "${item.title}" Theory workedSource fell back to static "Read the worked code"`
      );
      assert.match(
        item.theoryHtml,
        interactiveRe,
        `${slug} "${item.title}" Theory workedSource must render an interactive playground/lab`
      );
    }
  }
});

test('all 12 roadmap-html topics have live previews and key HTML/ARIA topics include checks', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js']);
  const htmlTitles = run('roadmapContent.find(t => t.slug === "html").topics.map(t => t.title)');
  assert.equal(htmlTitles.length, 12);

  const fixtures = run('typeof roadmapHtmlFixtures !== "undefined" ? Object.keys(roadmapHtmlFixtures) : []');
  assert.equal(fixtures.length, 12, 'roadmapHtmlFixtures must have entries for all 12 roadmap-html topics');
  for (const title of htmlTitles) {
    assert.ok(fixtures.includes(title), `roadmapHtmlFixtures missing "${title}"`);
  }

  const units = run(`(() => {
    const c = courses.find(x => x.slug === 'roadmap-html');
    return lessons['roadmap-html'].map((u, i) => {
      const steps = addLessonActivities(c, u, lessonSteps(c, i, u));
      return {
        title: u.title,
        compare: steps.find(s => s.kind === 'Compare'),
        practice: steps.find(s => s.kind === 'Practice')
      };
    });
  })()`);

  assert.equal(units.length, 12);
  for (const item of units) {
    assert.equal(item.compare?.run, true, `roadmap-html "${item.title}" Compare step must have run: true`);
    assert.ok(String(item.compare?.code || '').trim().length > 0, `roadmap-html "${item.title}" Compare step must have preview code`);
    assert.equal(item.practice?.edit, true, `roadmap-html "${item.title}" Practice step must have edit: true`);
    assert.ok(String(item.practice?.code || '').trim().length > 0, `roadmap-html "${item.title}" Practice step must have preview code`);
  }

  const aria = units.find(u => u.title === 'ARIA');
  assert.match(aria.practice.code, /aria-expanded/);
  assert.match(aria.practice.code, /hidden/);
  assert.match(aria.practice.code, /role="status"/);
  assert.match(aria.practice.code, /<script>/);

  const wc = units.find(u => u.title === 'Web Components');
  assert.match(wc.practice.code, /<lead-badge\b/);
  assert.match(wc.practice.code, /class LeadBadge extends HTMLElement/);
  assert.match(wc.practice.code, /<script>/);

  for (const title of ['Meta tags and SEO', 'Images and media', 'Loading performance']) {
    const u = units.find(x => x.title === title);
    assert.match(u.practice.code, /<script>/, `${title} preview must include interactive script`);
  }

  for (const title of ['Forms', 'Accessibility basics', 'ARIA']) {
    const u = units.find(x => x.title === title);
    assert.ok(
      u.practice?.checks && Array.isArray(u.practice.checks.checks) && u.practice.checks.checks.length > 0,
      `roadmap-html "${title}" Practice step must include declarative checks`
    );
    const viaHelper = run(`previewChecks('roadmap-html', ${JSON.stringify(title)})`);
    assert.ok(viaHelper && Array.isArray(viaHelper.checks) && viaHelper.checks.length > 0, `previewChecks missing for ${title}`);
  }
});

test('all 17 roadmap-css topics have live previews with <style> + markup and key CSS topics include checks', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js']);
  const cssTitles = run('roadmapContent.find(t => t.slug === "css").topics.map(t => t.title)');
  assert.equal(cssTitles.length, 17);

  const fixtures = run('Object.keys(roadmapCssFixtures)');
  assert.equal(fixtures.length, 17, 'roadmapCssFixtures must have entries for all 17 roadmap-css topics');
  for (const title of cssTitles) {
    assert.ok(fixtures.includes(title), `roadmapCssFixtures missing "${title}"`);
  }

  const units = run(`(() => {
    const c = courses.find(x => x.slug === 'roadmap-css');
    return lessons['roadmap-css'].map((u, i) => {
      const steps = addLessonActivities(c, u, lessonSteps(c, i, u));
      return {
        title: u.title,
        compare: steps.find(s => s.kind === 'Compare'),
        practice: steps.find(s => s.kind === 'Practice')
      };
    });
  })()`);

  assert.equal(units.length, 17);
  for (const item of units) {
    assert.equal(item.compare?.run, true, `roadmap-css "${item.title}" Compare step must have run: true`);
    assert.equal(item.practice?.edit, true, `roadmap-css "${item.title}" Practice step must have edit: true`);
    assert.match(item.practice?.code || '', /<style>[\s\S]+<\/style>/, `roadmap-css "${item.title}" preview must include <style>`);
    const markupOutsideStyle = String(item.practice?.code || '').replace(/<style>[\s\S]*?<\/style>/g, '').trim();
    assert.ok(markupOutsideStyle.length > 0, `roadmap-css "${item.title}" preview must include HTML markup outside <style>`);
  }

  const tailwind = units.find(u => u.title === 'Tailwind CSS');
  for (const cls of ['flex', 'items-center', 'justify-between', 'gap-4', 'p-4', 'rounded-lg', 'border', 'bg-white', 'shadow-sm', 'text-lg', 'font-semibold', 'text-gray-900', 'px-3', 'py-1.5', 'rounded', 'bg-teal-600', 'text-white']) {
    assert.ok(tailwind.practice.code.includes(cls), `Tailwind CSS preview missing utility class ${cls}`);
  }

  for (const title of ['The box model', 'Flexbox', 'Grid', 'Specificity and the cascade']) {
    const u = units.find(x => x.title === title);
    assert.ok(
      u.practice?.checks && Array.isArray(u.practice.checks.checks) && u.practice.checks.checks.length > 0,
      `roadmap-css "${title}" Practice step must include declarative checks`
    );
  }
});

test('all 12 modern-web-development lessons have live previews including lessons 4, 10, 11 and interactive workshops include checks', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js']);
  const results = run(`(() => {
    const c = courses.find(x => x.slug === 'modern-web-development');
    return lessons['modern-web-development'].map((u, i) => {
      const steps = addLessonActivities(c, u, lessonSteps(c, i, u));
      return {
        index: i,
        title: u.title,
        unitCode: u.code,
        live: Boolean(u.live),
        lab: u.lab || '',
        steps,
        practice: steps.find(s => s.kind === 'Practice'),
        runnable: steps.find(s => ['Observe', 'Compare', 'Trace', 'Investigate'].includes(s.kind) && s.run === true)
      };
    });
  })()`);

  assert.equal(results.length, 12);
  for (const item of results) {
    assert.ok(item.runnable, `modern-web-development lesson ${item.index + 1} ("${item.title}") must have a runnable preview step`);
    assert.equal(item.practice?.edit, true, `modern-web-development lesson ${item.index + 1} ("${item.title}") Practice step must have edit: true`);
    assert.ok(String(item.practice?.code || '').trim().length > 0, `modern-web-development lesson ${item.index + 1} must have preview code`);
  }

  const offline = results[3];
  assert.equal(offline.title, 'Read an offline copy');
  assert.match(offline.unitCode, /^async function readCourseList\(cache\)/);
  assert.match(offline.practice.code, /cache\.match/);
  assert.match(offline.practice.code, /cache\.put/);
  assert.match(offline.practice.code, /Offline mode/);

  const pref = results[9];
  assert.equal(pref.title, 'Store a reading preference');
  assert.equal(pref.live, true);
  assert.match(pref.practice.code, /localStorage/);
  assert.match(pref.practice.code, /Reload preview/);

  const captions = results[10];
  assert.equal(captions.title, 'Give a video a caption track');
  assert.equal(captions.live, true);
  assert.match(captions.practice.code, /id="vtt"/);
  assert.match(captions.practice.code, /type="range"/);
  assert.match(captions.practice.code, /Captions on/);

  const checkedTitles = [
    'Listen to a form without reloading the page',
    'Make search match every word',
    'Make result changes accessible',
    'Diagnose a CSS cascade bug',
    'Store a reading preference',
    'Give a video a caption track',
    'Ship a tested course finder'
  ];
  for (const title of checkedTitles) {
    const item = results.find(r => r.title === title);
    assert.ok(item, `missing workshop "${title}"`);
    if (title === 'Ship a tested course finder') {
      assert.equal(item.practice.checks, true);
    } else {
      assert.ok(
        item.practice?.checks && Array.isArray(item.practice.checks.checks) && item.practice.checks.checks.length > 0,
        `workshop "${title}" Practice step must include checks config`
      );
    }
  }
});

test('all 3 nodejs catalog lessons and 15 covered roadmap-node topics expose interactive Node.js Practice labs and Theory playgrounds', async () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js']);

  const nodejsResults = run(`(() => {
    const c = courses.find(x => x.slug === 'nodejs');
    return lessons['nodejs'].map((u, i) => {
      const steps = addLessonActivities(c, u, lessonSteps(c, i, u));
      const th = teachingStep(c, u, i, steps);
      const practice = steps.find(s => s.kind === 'Practice');
      return {
        title: u.title,
        theoryHtml: workedSource(th),
        practiceLab: practice?.lab || null,
        practiceMarkup: practice?.lab ? labMarkup(practice.lab) : ''
      };
    });
  })()`);

  assert.equal(nodejsResults.length, 3);
  for (const item of nodejsResults) {
    assert.ok(item.practiceLab, `nodejs "${item.title}" missing Practice .lab`);
    assert.equal(item.practiceLab.language, 'Node.js');
    assert.match(item.practiceMarkup, /Simulated Node\.js sandbox/);
    assert.ok(!item.theoryHtml.includes('Read the worked code'), `nodejs "${item.title}" Theory fell back to static code`);
    assert.match(item.theoryHtml, /Simulated Node\.js sandbox/);
  }

  const coveredRoadmapNodeTitles = [
    'What Node.js is',
    'Modules in Node',
    'Files and paths',
    'A raw HTTP server',
    'Express: routes',
    'Express: middleware',
    'REST API design',
    'Validating input',
    'Connecting a database with Prisma',
    'Authentication: passwords and JWT',
    'Error-handling middleware',
    'Configuration and environments',
    'Testing an API',
    'Streams',
    'Security and rate limiting'
  ];

  const roadmapResults = run(`(() => {
    const c = courses.find(x => x.slug === 'roadmap-node');
    return lessons['roadmap-node'].map((u, i) => {
      const steps = addLessonActivities(c, u, lessonSteps(c, i, u));
      const th = teachingStep(c, u, i, steps);
      const practice = steps.find(s => s.kind === 'Practice');
      return {
        title: u.title,
        theoryHtml: workedSource(th),
        practiceLab: practice?.lab || null,
        practiceMarkup: practice?.lab ? labMarkup(practice.lab) : ''
      };
    });
  })()`);

  assert.equal(roadmapResults.length, 22);
  let matched = 0;
  for (const title of coveredRoadmapNodeTitles) {
    const item = roadmapResults.find(r => r.title === title);
    assert.ok(item, `missing roadmap-node topic "${title}"`);
    matched++;
    assert.ok(item.practiceLab, `roadmap-node "${title}" missing Practice .lab`);
    assert.equal(item.practiceLab.language, 'Node.js');
    assert.match(item.practiceMarkup, /Simulated Node\.js sandbox/);
    assert.ok(!item.theoryHtml.includes('Read the worked code'), `roadmap-node "${title}" Theory fell back to static code`);
    assert.match(item.theoryHtml, /Simulated Node\.js sandbox/);
  }
  assert.equal(matched, 15);

  const swSource = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  assert.ok(swSource.includes("'node-runner.js'"), 'sw.js SHELL_ASSETS must include node-runner.js');
  assert.ok(swSource.includes("'node-worker.js'"), 'sw.js SHELL_ASSETS must include node-worker.js');
  assert.ok(SITE_RUNTIME_ASSETS.includes('node-runner.js'), 'SITE_RUNTIME_ASSETS must include node-runner.js');
  assert.ok(SITE_RUNTIME_ASSETS.includes('node-worker.js'), 'SITE_RUNTIME_ASSETS must include node-worker.js');
});


// ---------------------------------------------------------------------------
// Phase 3 Task 7: 8 local online courses mapped 1-to-1 to onlineReferences
// ---------------------------------------------------------------------------

test('8 online courses map 1-to-1 to onlineReferences with distinct titles and full coverage', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js']);
  const online = JSON.parse(run('JSON.stringify(courses.filter(c => c.online).map(c => ({ slug: c.slug, online: c.online, title: c.title })))'));
  assert.equal(online.length, 8);
  const refs = JSON.parse(run('JSON.stringify(onlineReferences.map(r => r[2]))'));
  assert.deepEqual(refs.sort(), ['accessibility', 'html', 'javascript', 'modern-css', 'postgresql', 'react', 'typescript', 'web-apis']);
  for (const slug of refs) assert.equal(online.filter(c => c.online === slug).length, 1, 'exactly one course for ' + slug);
  const allTitles = JSON.parse(run('JSON.stringify(courses.map(c => c.title))'));
  for (const c of online) assert.equal(allTitles.filter(t => t === c.title).length, 1, 'title collision: ' + c.title);
  assert.equal(JSON.parse(run('JSON.stringify(courses.find(c => c.online === "javascript").slug)')), 'practical-javascript');

  for (const slug of ['online-html', 'online-accessibility', 'online-react', 'online-typescript', 'online-postgresql']) {
    const titles = JSON.parse(run(`JSON.stringify(lessons[${JSON.stringify(slug)}].map(u => u.title))`));
    assert.ok(titles.length >= 3 && titles.length <= 4, slug + ' lessons: ' + titles.length);
    for (const title of titles) {
      const t = JSON.stringify(title), s = JSON.stringify(slug);
      assert.equal(run(`itemsByCourse.get(${s})?.has(${t})`), true, 'checkpoint ' + title);
      assert.equal(run(`Boolean(lessonScenarios.get(${s})?.get(${t}))`), true, 'scenario ' + title);
      assert.equal(run(`teachingNotes.has(${t})`), true, 'teaching note ' + title);
    }
  }
  for (const slug of ['online-react', 'online-typescript', 'online-postgresql']) {
    const labs = JSON.parse(run(`JSON.stringify(lessons[${JSON.stringify(slug)}].map(u => courseLab(${JSON.stringify(slug)}, u.title)?.language || null))`));
    assert.ok(labs.every(Boolean), slug + ' practice labs: ' + labs);
  }
});

test('renderOnline groups every topic course into compact rows with one entry each and no external redirects', () => {
  const stubs = createBrowserStubs();
  stubs.location.search = '?view=online';
  stubs.localStorage.setItem('orbit-school.completed.online-html', JSON.stringify([0]));
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], stubs);
  run('renderOnline()');
  const html = run('main.innerHTML');
  assert.equal(html.includes('oblicum.com'), false, 'renderOnline must not link externally to oblicum.com');
  for (const slug of ['online-html', 'online-accessibility', 'online-react', 'online-typescript', 'online-postgresql', 'modern-css', 'practical-javascript', 'browser-apis', 'roadmap-python', 'roadmap-node', 'roadmap-system-design', 'roadmap-engineering', 'roadmap-foundations']) {
    assert.equal(html.split('id="card-' + slug + '"').length, 2, 'exactly one row for ' + slug);
  }
  assert.ok(html.includes('Courses by topic'));
  for (const id of ['web-platform', 'programming-frameworks', 'systems-databases-backend', 'fullstack-capstone']) assert.ok(html.includes('id="sec-' + id + '"'), id + ' group rendered');
  assert.ok(html.includes('1 of 3 completed') && html.includes('>Continue</a>'), 'a started course shows progress and a Continue link');
  for (const view of ['sync', 'roadmap', 'all']) assert.ok(html.includes('href="?view=' + view + '"'), 'links to ' + view);
  assert.match(html, /Browse all 32 courses/);
});

test('course overviews say how lessons run, and Theory pairs the explanation with a diagram and code', () => {
  const stubs = createBrowserStubs();
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], stubs);

  const overviewHtml = run(`(() => {
    const c = courses.find(x => x.slug === 'online-html');
    progressKey = 'orbit-school.completed.' + c.slug;
    completed = readSet(progressKey);
    outline(c);
    return main.innerHTML;
  })()`);
  assert.ok(overviewHtml.includes('How it runs'), 'course overview says where the code runs');
  assert.ok(overviewHtml.indexOf('id="lessons"') < overviewHtml.indexOf('How each lesson works'), 'modules come before the explanation of the format');
  assert.ok(overviewHtml.includes('id="share-course"'), 'course overview includes Share this course button');

  const theoryHtml = run(`(() => {
    const c = courses.find(x => x.slug === 'online-html');
    progressKey = 'orbit-school.completed.' + c.slug;
    completed = readSet(progressKey);
    renderLesson(c, 0);
    return main.innerHTML;
  })()`);
  assert.ok(theoryHtml.includes('explain-grid') && theoryHtml.includes('explain-block'), 'Theory step renders structured mental-model breakdown');
  assert.ok(theoryHtml.includes('Core idea') && !theoryHtml.includes('Step flow'), 'Theory explains the idea without repeating the step track');
  assert.ok(theoryHtml.includes('player-left') && theoryHtml.includes('learn-card'), 'Lesson player renders left column with YOU\'LL LEARN card');
  assert.ok(theoryHtml.includes('YOU\'LL LEARN') || theoryHtml.includes('You’ll learn') || theoryHtml.includes('learn-list'), 'Learn card lists outcomes');
  assert.ok(theoryHtml.includes('diagram-card') && theoryHtml.includes('data-diagram-replay'), 'Lesson player renders interactive visual flow diagram with Replay button');
  assert.ok(theoryHtml.includes('code-io-grid') && theoryHtml.includes('output-terminal'), 'Lesson player renders side-by-side Source and Output panels');
  assert.ok(theoryHtml.includes('step-pill-badge'), 'Step card renders colored pill badge');
});

test('renderList shows one compact row per course with bookmarks, progress and the lesson a search matched', () => {
  const stubs = createBrowserStubs();
  stubs.location.search = '?view=all';
  stubs.localStorage.setItem('orbit-school.completed.online-react', '[0]');
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], stubs);
  run('allView = true; renderList();');
  const html = run('document.querySelector("#results").innerHTML');
  assert.equal(html.includes('oblicum.com'), false, 'Catalog must not link to oblicum.com');
  assert.equal((html.match(/<article class="course-row"/g) || []).length, 32, 'one row per course');
  assert.equal((html.match(/data-save="/g) || []).length, 32, 'every row keeps its bookmark button');
  assert.ok(html.includes('1 of 3 completed'), 'started courses show progress');
  assert.ok(!html.includes('Not started'), 'untouched courses stay quiet');
  run('params.set("q", "stable keys"); updateList();');
  const found = run('document.querySelector("#results").innerHTML');
  assert.match(found, /course-row-hits">Lessons: <a [^>]*>Render a list with stable keys</, 'a match on a lesson title names the lesson');
});

test('home opens with a prediction, and catalog routes still show the catalog', () => {
  const stubs = createBrowserStubs();
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], stubs);
  run('renderHome()');
  const html = run('main.innerHTML');
  assert.equal((html.match(/data-home-choice=/g) || []).length, 3);
  assert.ok(html.includes('Start the first lesson') && html.includes('href="?view=all"'));
  // The stated answer must be what the code does.
  const shown = run(`(() => {
    const total = {}, add = {};
    const source = HOME_QUESTION.code.match(/<script>([\\s\\S]*)<\\/script>/)[1];
    new Function('add', 'total', source)(add, total);
    add.onclick();
    return total.textContent;
  })()`);
  assert.equal(run('HOME_QUESTION.answers[HOME_QUESTION.correct]'), shown);
});

test('lesson flow: verdicts differ, predictions carry into Review, and the last step offers one way to finish', () => {
  const stubs = createBrowserStubs();
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], stubs);
  const lesson = (slug, n, step) => run(`params = new URLSearchParams("course=${slug}&lesson=${n}&step=${step}"); course = courses.find(c => c.slug === "${slug}"); progressKey = "orbit-school.completed.${slug}"; completed = readSet(progressKey); renderLesson(course, ${n - 1}); main.innerHTML;`);

  // Wrong and right answers are marked differently and say so in words.
  const marks = run(`(() => {
    const make = () => ({ dataset: {}, setAttribute(k, v) { this[k] = v; } });
    const a = make(), b = make();
    markAnswer([a, b], a, false); const wrong = a.dataset.result;
    markAnswer([a, b], b, true);
    return [wrong, a.dataset.result, b.dataset.result, b['aria-pressed'], answerFeedback(false, 'Look again.'), answerFeedback(true, 'Yes. It returns.')].join('|');
  })()`);
  assert.equal(marks, 'wrong||right|true|Not quite. Look again.|Yes. It returns.');

  // No prediction yet: Review invites one instead of pretending.
  assert.ok(lesson('online-react', 1, 4).includes('Make one now'));
  const { title, wrong, question } = JSON.parse(run(`(() => { const u = lessons['online-react'][0]; return JSON.stringify({ title: u.title, wrong: u.correct ? 0 : 1, question: u.challenge }); })()`));
  stubs.localStorage.setItem('orbit.work.online-react.' + title + '.answer', String(wrong));
  for (const step of [2, 4]) {
    const html = lesson('online-react', 1, step);
    assert.match(html, /class="prediction" data-result="wrong"/, 'step ' + step + ' shows the learner’s answer');
    assert.ok(html.includes('prediction-question') && html.includes('You predicted'), 'with the question it answered');
  }
  assert.ok(question);

  // One task per Practice step: the prediction question never reappears there.
  const mismatched = run(`(() => {
    const out = [];
    for (const c of courses) lessons[c.slug].forEach((u, i) => {
      const p = lessonSteps(c, i, u).find(s => s.kind === 'Practice');
      if (p?.lab && u.challenge && p.body === u.challenge) out.push(c.slug + ': ' + u.title);
    });
    return out.join();
  })()`);
  assert.equal(mismatched, '');

  // Completing is the primary action; leaving without completing is clearly a skip.
  const review = lesson('online-react', 1, 4);
  assert.match(review, /id="next-lesson" class="secondary"[^>]*>Skip for now</);
  assert.match(review, /class="primary" id="finish-step">Complete and continue</);
  stubs.localStorage.setItem('orbit-school.completed.online-react', '[0]');
  assert.match(lesson('online-react', 1, 4), /id="next-lesson" class="primary"[^>]*>Next lesson: /);
});

test('outline(c) rebuilds online and catalog courses with screenshot module-card layout and zero Oblicum redirects', () => {
  const stubs = createBrowserStubs();
  stubs.localStorage.setItem('orbit-school.completed.online-html', JSON.stringify([0]));
  stubs.localStorage.setItem('orbit.plan.web.online-html.Choose a button type inside a form.step', '3');
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], stubs);

  for (const slug of ['online-html', 'modern-css', 'online-accessibility', 'online-react', 'online-typescript', 'online-postgresql', 'modern-web-development', 'react']) {
    const html = run(`(() => {
      const c = courses.find(x => x.slug === ${JSON.stringify(slug)});
      progressKey = 'orbit-school.completed.' + c.slug;
      completed = readSet(progressKey);
      outline(c);
      return main.innerHTML;
    })()`);
    assert.equal(html.includes('oblicum.com'), false, `${slug} outline must not link externally to oblicum.com`);
    assert.ok(html.includes('id="outline"') && html.includes('id="lessons"'), `${slug} keeps #outline and #lessons anchors`);
    assert.ok(html.includes('href="?view=sync"'), `${slug} includes ?view=sync nudge`);
    assert.ok(html.includes('course-stats'), `${slug} renders stats row`);
    assert.ok(html.includes('Modules') || html.includes('MODULES'), `${slug} stats shows Modules`);
    assert.ok(html.includes('Lessons') || html.includes('LESSONS'), `${slug} stats shows Lessons`);
    assert.ok(html.includes('Steps') || html.includes('STEPS'), `${slug} stats shows Steps`);
    assert.equal((html.match(/<li class="how-card">/g) || []).length, 4, `${slug} explains the four stages of a lesson`);
    assert.ok(html.includes('href="?view=portfolio"'), `${slug} links to ?view=portfolio`);
    assert.ok(html.includes('mod-grid') && html.includes('mod-card') && html.includes('mod-lesson'), `${slug} renders module card grid and lesson rows`);
    assert.ok(html.includes('mod-ring'), `${slug} renders circular lesson step indicator`);
    assert.ok(html.includes('is-active'), `${slug} highlights active/next lesson row`);
  }

  const htmlCourseHtml = run(`(() => {
    const c = courses.find(x => x.slug === 'online-html');
    progressKey = 'orbit-school.completed.' + c.slug;
    completed = readSet(progressKey);
    outline(c);
    return main.innerHTML;
  })()`);
  assert.ok(htmlCourseHtml.includes('Completed'), 'online-html completed lesson shows Completed pill');
  assert.ok(htmlCourseHtml.includes('In progress'), 'online-html started lesson shows In progress pill');
  assert.ok(htmlCourseHtml.includes('roadmap-html'), 'online-html Further study links internally to roadmap-html');
});

test('roadmap tracks render module cards for all topics with zero Oblicum links and preserve level anchors', () => {
  const stubs = createBrowserStubs();
  stubs.localStorage.setItem('orbit-school.completed.roadmap-python', JSON.stringify([0, 1]));
  stubs.localStorage.setItem('orbit.work.roadmap-python.Syntax refresh.worked', 'print("hi")');
  stubs.localStorage.setItem('orbit.plan.python.roadmap-python.Strings and f-strings.step', '2');
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], stubs);

  const trackSlugs = run(`roadmapTracks.map(t => t.slug)`);
  assert.equal(trackSlugs.length, 11, 'All 11 roadmap tracks should be tested');

  for (const slug of trackSlugs) {
    const { html, unitCount, dsaCount } = run(`(() => {
      const c = roadmapTracks.find(x => x.slug === ${JSON.stringify(slug)});
      progressKey = 'orbit-school.completed.' + c.slug;
      completed = readSet(progressKey);
      renderTrackOverview(c);
      return {
        html: main.innerHTML,
        unitCount: lessons[c.slug].length,
        dsaCount: lessons[c.slug].filter(u => u.section === pythonDsaSection).length
      };
    })()`);
    assert.equal(html.includes('oblicum.com'), false, `${slug} track overview must not include oblicum.com`);
    assert.ok(html.includes('course-stats'), `${slug} renders stats row`);
    assert.ok(html.includes('How each lesson works'), `${slug} explains the stages of a lesson`);
    assert.ok(html.includes('mod-grid') && html.includes('mod-card'), `${slug} renders module card grid`);
    const lessonMatches = html.match(/<a class="mod-lesson(?:\s|")/g) || [];
    assert.equal(lessonMatches.length, unitCount, `${slug} renders a card row for all ${unitCount} topics`);
    if (dsaCount > 0) {
      assert.ok(html.includes('id="dsa"'), `${slug} preserves #dsa section anchor`);
    }
  }

  const pyHtml = run(`(() => {
    const c = roadmapTracks.find(x => x.slug === 'roadmap-python');
    progressKey = 'orbit-school.completed.' + c.slug;
    completed = readSet(progressKey);
    renderTrackOverview(c);
    return main.innerHTML;
  })()`);
  assert.ok(pyHtml.includes('Completed'), 'roadmap-python completed topic shows Completed pill');
  assert.ok(pyHtml.includes('In progress'), 'roadmap-python in-progress topic shows In progress pill');

  const indexHtml = run(`(() => {
    renderRoadmapIndex();
    return main.innerHTML;
  })()`);
  assert.equal(indexHtml.includes('oblicum.com'), false, 'renderRoadmapIndex must have zero oblicum.com links');
  assert.ok(indexHtml.includes('course-stats') || indexHtml.includes('road-track'), 'renderRoadmapIndex renders tracks cleanly');
});

test('styles.css and player.css define module-card layout, dark mode overrides, and mobile responsive rules', async () => {
  const [stylesCss, playerCss] = await Promise.all([
    readFile(new URL('../styles.css', import.meta.url), 'utf8'),
    readFile(new URL('../player.css', import.meta.url), 'utf8')
  ]);
  const combined = stylesCss + '\n' + playerCss;
  for (const cls of ['.course-stats', '.how-cards', '.how-card', '.mod-grid', '.mod-card', '.mod-lesson', '.mod-ring', '.mod-pill', '.sync-nudge', '.course-row', '.prediction', '.home-hero', '.explain-grid', '.explain-block', '.learn-card', '.diagram-card', '.code-io-grid', '.output-terminal', '.step-pill-badge']) {
    assert.ok(combined.includes(cls), `Stylesheet must define ${cls}`);
  }
  for (const token of ['--happened', '--right', '--wrong', '--t1', '--r1']) assert.ok(combined.includes(token + ':'), `Design token ${token} is defined`);
  assert.ok(!/text-transform:\s*uppercase/.test(combined), 'labels stay in sentence case');
  assert.match(combined, /@media\([^)]*max-width[^)]*\)\s*\{[^}]*\.(?:how-cards|mod-grid|course-stats)/, 'Mobile responsive rules required for cards');
});

test('accessibility previews inject the audit helper only when auditAccessibility() is called', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js']);
  const lessonCode = JSON.parse(run('JSON.stringify(lessons["online-accessibility"][0].code)'));
  const withAudit = run(`previewDocument(${JSON.stringify(lessonCode)})`);
  assert.ok(withAudit.indexOf('function auditAccessibility') > -1);
  assert.ok(withAudit.indexOf('function auditAccessibility') < withAudit.indexOf('auditAccessibility();'), 'helper defined before the call');
  assert.ok(withAudit.startsWith('<meta http-equiv="Content-Security-Policy"'), 'CSP stays first');
  const plain = run('previewDocument("<p>Hi</p>")');
  assert.ok(!plain.includes('auditAccessibility'));
  const indexHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(indexHtml.indexOf('online-courses.js') > indexHtml.indexOf('web-topics.js'));
  assert.ok(indexHtml.indexOf('online-courses.js') < indexHtml.indexOf('app.js'));
});

test('UX audit passes 1-3: clean Practice focus, deduplicated Review gate, step clamping, above-fold CTAs, nav drawer, and onboarding', () => {
  const stubs = createBrowserStubs();
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], stubs);

  // 0. Cold-start Dashboard and Review onboarding (before any lesson activity is saved)
  const dashHtml = run('renderDashboard(); main.innerHTML;');
  assert.ok(dashHtml.includes('quickstart-section') && dashHtml.includes('Recommended first steps'), 'Fresh Dashboard renders quick-start onboarding cards');
  const revHtml = run('renderReviewQueue(); main.innerHTML;');
  assert.ok(revHtml.includes('Nothing is due right now') && revHtml.includes('Start from your learning plan'), 'Fresh Review queue renders onboarding card');

  // 1. Practice coding labs hide dead #notes and static .diagram-card, while Theory keeps .diagram-card
  const pyPracticeHtml = run('params = new URLSearchParams("course=roadmap-python&lesson=1&step=4"); renderLesson(courses.find(c => c.slug === "roadmap-python"), 0); main.innerHTML;');
  assert.ok(pyPracticeHtml.includes('Python playground'), 'Python Practice renders live lab');
  assert.ok(!pyPracticeHtml.includes('id="notes"'), 'Python Practice suppresses dead #notes textarea');
  assert.ok(!pyPracticeHtml.includes('class="diagram-card"'), 'Python Practice hides static .diagram-card so editor stays above the fold');

  const pyTheoryHtml = run('params = new URLSearchParams("course=roadmap-python&lesson=1"); renderLesson(courses.find(c => c.slug === "roadmap-python"), 0); main.innerHTML;');
  assert.ok(pyTheoryHtml.includes('class="diagram-card"') || pyTheoryHtml.includes('class="worked-demo"') || pyTheoryHtml.includes('trace-'), 'Theory shows a visual of its own topic');

  // Predict step keeps #notes for saving initial predictions, while upgraded Practice (309/309) renders interactive lab
  const predHtml = run('params = new URLSearchParams("course=roadmap-engineering&lesson=17&step=1"); renderLesson(courses.find(c => c.slug === "roadmap-engineering"), 16); main.innerHTML;');
  assert.ok(predHtml.includes('id="notes"'), 'Predict step keeps #notes textarea');
  const upgradedPracticeHtml = run('params = new URLSearchParams("course=roadmap-engineering&lesson=17&step=4"); renderLesson(courses.find(c => c.slug === "roadmap-engineering"), 16); main.innerHTML;');
  assert.ok(upgradedPracticeHtml.includes('JavaScript playground') && upgradedPracticeHtml.includes('id="lab-code"'), 'Upgraded engineering Practice renders interactive lab');

  // 2. Non-roadmap Review drops duplicate quizStep alongside plan-recall, and out-of-range step=99 clamps to Review
  const clampedReviewHtml = run('params = new URLSearchParams("course=online-html&lesson=1&step=99"); renderLesson(courses.find(c => c.slug === "online-html"), 0); main.innerHTML;');
  assert.ok(clampedReviewHtml.includes('Step 6 of 6'), 'Out-of-range step clamps to final Review step instead of wrapping to Theory');
  assert.ok(clampedReviewHtml.includes('plan-recall'), 'Review still renders transfer checkpoint');
  assert.ok(!clampedReviewHtml.includes('data-choice='), 'Review omits duplicate quizStep when transfer checkpoint serves as the check');

  // 3. Overview CTAs precede secondary stats and facts
  const ovHtml = run('params = new URLSearchParams("course=modern-web-development"); outline(courses.find(c => c.slug === "modern-web-development")); main.innerHTML;');
  assert.ok(ovHtml.indexOf('class="actions"') > -1 && ovHtml.indexOf('class="actions"') < ovHtml.indexOf('class="course-stats"'), 'Primary CTA actions precede .course-stats');
  assert.ok(ovHtml.indexOf('class="actions"') < ovHtml.indexOf('class="facts"'), 'Primary CTA actions precede .facts');

  // 4. Consolidated nav drawer, finder keyboard affordances, and CSS restraint rules
  const indexHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const stylesCss = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const playerCss = readFileSync(new URL('../player.css', import.meta.url), 'utf8');
  assert.ok(indexHtml.includes('id="nav-toggle"') && indexHtml.includes('id="nav-more"'), 'Header uses consolidated dropdown and mobile nav toggle');
  assert.ok(stylesCss.includes('#main-nav.is-open') && stylesCss.includes('max-width:65ch') && stylesCss.includes('transform:scale(0.97)'), 'Styles include mobile drawer, 65ch line cap, and active press transition');
  assert.ok(stylesCss.includes('#find-list a[aria-selected="true"]') && !playerCss.includes('max-width:115ch'), 'Finder supports selected row highlight and player-intro removes 115ch measure');
});

// ---------------------------------------------------------------------------
// Track 1: 309/309 interactive Practice, 0 generic outputs, and topic diagrams
// ---------------------------------------------------------------------------

test('all 32 courses / 309 lessons achieve 309/309 interactive Practice coverage with zero generic output fallbacks', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js']);
  const summary = run(`(() => {
    const missingPractice = [];
    const fallbackOutputs = [];
    let totalLessons = 0;
    let interactivePractice = 0;
    let runnableStepButtons = 0;
    for (const c of courses) {
      const units = lessons[c.slug] || [];
      units.forEach((u, i) => {
        totalLessons++;
        const base = lessonSteps(c, i, u);
        const th = teachingStep(c, u, i, base);
        const steps = [th, ...base];
        if (steps.some(s => Boolean(s.lab || s.edit))) interactivePractice++;
        else missingPractice.push(c.slug + '::' + u.title);

        for (const s of steps) {
          const displayCode = s.code || (s === th ? (th.source?.text || (typeof th.exampleHtml === 'string' ? th.exampleHtml : '')) : '') || u.code || '';
          const useCodeIo = !s.lab && !s.edit && (!s.materials || Boolean(displayCode));
          if (useCodeIo && !s.run && s.kind !== 'Predict') {
            const out = resolveStepExpectedOutput(c, u, s, displayCode);
            if (!out || out.includes('Read the source alongside')) {
              fallbackOutputs.push(c.slug + '::' + u.title + ' (' + s.kind + ')');
            }
            if (stepSnippetRunnable(c, u, s, displayCode)) runnableStepButtons++;
          }
        }
      });
    }
    return { totalCourses: courses.length, totalLessons, interactivePractice, missingPractice, fallbackOutputs, runnableStepButtons };
  })()`);

  assert.equal(summary.totalCourses, 32);
  assert.equal(summary.totalLessons, 309);
  assert.equal(summary.interactivePractice, 309, 'Missing Practice labs: ' + JSON.stringify(summary.missingPractice));
  assert.equal(summary.missingPractice.length, 0);
  assert.equal(summary.fallbackOutputs.length, 0, JSON.stringify(summary.fallbackOutputs));
  assert.ok(summary.runnableStepButtons > 200, 'Expected runnable step snippets across catalog and roadmaps');

  // Verify rendered Theory HTML includes real output and live Run button for runnable snippets
  const jsTheory = run('params = new URLSearchParams("course=roadmap-javascript&lesson=1"); renderLesson(courses.find(c => c.slug === "roadmap-javascript"), 0); main.innerHTML;');
  assert.equal(jsTheory.includes('Read the source alongside'), false);
  assert.ok(jsTheory.includes('data-step-run="js"'), 'JS Theory step renders live Run button in .output-terminal');
});

test('lessonDiagramSpec delegates to per-topic domain diagrams instead of single course defaults', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js']);
  const specs = run(`({
    caching: lessonDiagramSpec({ slug: 'roadmap-system-design' }, { title: 'Caching' }, { kind: 'Theory' }, 'cache.ts'),
    rateLimit: lessonDiagramSpec({ slug: 'roadmap-system-design' }, { title: 'Rate limiting' }, { kind: 'Theory' }, 'limit.ts'),
    indexes: lessonDiagramSpec({ slug: 'roadmap-databases' }, { title: 'Indexes' }, { kind: 'Theory' }, 'idx.sql'),
    docker: lessonDiagramSpec({ slug: 'roadmap-engineering' }, { title: 'Docker' }, { kind: 'Theory' }, 'Dockerfile'),
    eventLoop: lessonDiagramSpec({ slug: 'roadmap-javascript' }, { title: 'The event loop' }, { kind: 'Theory' }, 'loop.js')
  })`);

  assert.notEqual(specs.caching.caption, specs.rateLimit.caption);
  assert.match(specs.caching.caption, /Cache-aside/i);
  assert.match(specs.rateLimit.caption, /Token bucket/i);
  assert.match(specs.indexes.caption, /B-Tree/i);
  assert.match(specs.docker.caption, /Docker/i);
  assert.match(specs.eventLoop.caption, /Microtask/i);
  for (const s of Object.values(specs)) {
    assert.ok(Array.isArray(s.nodes) && s.nodes.length >= 3);
    assert.ok(s.nodes.some(n => n.failTitle && n.failNote), 'Expected failure branch callout on diagram');
  }
});

test('the Predict step shows the code without an output panel', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], createBrowserStubs());
  const html = step => run(`params = new URLSearchParams('course=postgresql-for-developers&lesson=1&step=${step}'); renderLesson(courses.find(c => c.slug === 'postgresql-for-developers'), 0); main.innerHTML;`);
  assert.ok(html(1).includes('source-panel') && !html(1).includes('step-output'));
  assert.ok(html(2).includes('step-output'));
});

test('every lesson opens with a visual built from its own content', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], createBrowserStubs());
  const report = run(`(() => {
    const out = { lessons: 0, bare: [], badShape: [], sharedStarts: 0 };
    for (const c of courses) lessons[c.slug].forEach((unit, i) => {
      out.lessons++;
      const theory = teachingStep(c, unit, i, addLessonActivities(c, unit, lessonSteps(c, i, unit)));
      const own = lessonFlowDiagramMarkup(c, unit, theory, sourceFile(c, unit));
      if (!own && !theory.story && !theory.animation) out.bare.push(c.slug + ': ' + unit.title);
      if (!theory.story) return;
      const { phases, lanes, tables } = theory.story;
      if (lanes.length !== 2 || lanes.some(lane => lane.length !== phases.length)) out.badShape.push(unit.title);
      if ((tables || []).flat(2).filter(Boolean).some(t => t.rows.some(row => row.length !== t.columns.length))) out.badShape.push(unit.title + ' table');
      const html = workedExampleMarkup(theory.story);
      const cells = html.split('data-cell-phase=').length - 1, shared = html.split('is-shared').length - 1;
      if (cells + shared !== phases.length * 2) out.badShape.push(unit.title + ' cells');
      if (shared) out.sharedStarts++;
    });
    const join = workedExampleMarkup(workedStories.get('JOINs'));
    out.joinShared = join.split('is-shared').length - 1;
    out.joinDiffers = join.includes('<tr class="differs"><td>CSS</td><td class="is-null">NULL</td></tr>');
    const specs = {};
    for (const c of courses) for (const unit of lessons[c.slug]) {
      const spec = lessonDiagramSpec(c, unit, { kind: 'Theory' }, sourceFile(c, unit));
      if (spec) (specs[JSON.stringify(spec.nodes.slice(2))] ??= []).push(unit.title);
    }
    out.reused = Object.values(specs).filter(titles => titles.length > 3).map(titles => titles.join(', '));
    out.variables = lessonDiagramSpec({ slug: 'roadmap-javascript' }, { title: 'Variables: let and const' }, { kind: 'Theory' }, 'app.js');
    out.generic = lessonDiagramSpec({ slug: 'postgresql-for-developers' }, { title: 'Keep empty groups in a report' }, { kind: 'Theory' }, 'query.sql');
    return out;
  })()`);
  assert.equal(report.lessons, 309);
  assert.equal(report.bare.length, 0, 'Lessons without a visual: ' + report.bare.join(', '));
  assert.equal(report.badShape.length, 0, 'Walkthroughs with mismatched stages: ' + report.badShape.join(', '));
  assert.ok(report.sharedStarts >= 10, 'Cases that start alike share one box');
  assert.equal(report.joinShared, 1);
  assert.ok(report.joinDiffers, 'The row that only the left join keeps is highlighted');
  assert.equal(report.variables, null, '"Variables" must not match the ARIA diagram');
  assert.equal(report.reused.length, 0, 'One diagram reused across many lessons: ' + report.reused.join(' | '));
  assert.equal(report.generic, null, 'Lessons no longer fall back to one diagram per course');
});

test('marked predictions: the correct option is what the code really prints', async () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], createBrowserStubs());
  const questions = JSON.parse(run(`JSON.stringify([...predictQuestions].flatMap(([track, entries]) => [...entries].map(([title, question]) => {
    const course = courses.find(c => c.slug === 'roadmap-' + track);
    const unit = lessons[course.slug].find(u => u.title === title);
    return { track, title, ...question, wired: unit?.steps[0].quiz?.challenge === question.ask };
  })))`));
  const unmarked = run(`['javascript', 'python'].flatMap(track => lessons['roadmap-' + track].filter(u => !u.steps[0].quiz).map(u => track + ': ' + u.title)).join(', ')`);
  assert.equal(unmarked, '', 'Lessons without a marked prediction');

  const notPrinted = [];
  for (const q of questions) {
    const name = `${q.track}: ${q.title}`;
    assert.ok(q.wired, `${name} does not match a lesson title`);
    assert.ok(q.answers.length >= 3 && new Set(q.answers).size === q.answers.length, `${name} needs three different options`);
    assert.equal(q.why.length, q.answers.length, `${name} must explain every option`);
    assert.ok(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.answers.length, name);
    if (!q.prints) { notPrinted.push(q.title); continue; }
    assert.equal(q.answers[q.correct], q.prints.join(', '), `${name} marks the wrong option`);
    if (q.track === 'python') continue;
    const lines = [];
    const context = vm.createContext({ setTimeout, clearTimeout, console: { log: (...args) => lines.push(args.map(String).join(' ')) } });
    vm.runInContext(q.code, context);
    await new Promise(done => setTimeout(done, 90));
    assert.deepEqual(lines, q.prints, `${name} prints something else`);
  }

  // Python snippets run together in one process, each with its own variables and a temporary folder.
  const python = questions.filter(q => q.track === 'python' && q.prints);
  const script = `
import contextlib, io, json, os, sys, tempfile
results = []
os.chdir(tempfile.mkdtemp())
for code in json.loads(sys.argv[1]):
    out = io.StringIO()
    try:
        with contextlib.redirect_stdout(out):
            exec(compile(code, "example.py", "exec"), {"__name__": "__main__"})
        results.append(out.getvalue().splitlines())
    except ModuleNotFoundError as error:
        results.append({"missing": error.name})
    except Exception as error:
        results.append([f"{type(error).__name__}: {error}"])
print(json.dumps(results))`;
  const { stdout } = await promisify(execFile)('python', ['-c', script, JSON.stringify(python.map(q => q.code))]);
  JSON.parse(stdout).forEach((lines, i) => {
    // pandas and SQLAlchemy are optional on the machine that runs the tests.
    if (lines.missing && python[i].packages?.includes(lines.missing)) return;
    assert.deepEqual(lines, python[i].prints, `python: ${python[i].title} prints something else`);
  });

  // These need a page, several files, a server or another tool, so they were checked by hand.
  assert.deepEqual(notPrinted, ['The DOM and events', 'Modules: import and export',
    'Virtual environments and pip', 'Modules and packages', 'Calling APIs with requests', 'Testing with pytest',
    'Building APIs with FastAPI', 'Packaging a project']);
});

test('a marked prediction shows its output only after an answer', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], createBrowserStubs());
  const html = step => run(`params = new URLSearchParams('course=roadmap-javascript&lesson=1&step=${step}'); renderLesson(courses.find(c => c.slug === 'roadmap-javascript'), 0); main.innerHTML;`);
  const predict = html(1);
  assert.equal(predict.split('data-choice=').length - 1, 3);
  assert.match(predict, /class="step-output output-terminal" hidden/);
  assert.ok(predict.includes('data-step-run="js"'));
  assert.ok(!predict.includes('id="notes"'), 'No unmarked text box beside the choices');
  assert.ok(html(5).includes('Make one now'), 'Review points back to the question when it was skipped');
});
