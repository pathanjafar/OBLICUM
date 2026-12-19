import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { execFile, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import {
  ALL_CURRICULUM_FILES,
  createBrowserStubs,
  loadCurriculumContext,
  loadStudyContext
} from './helpers/load-site.mjs';
import {
  SITE_RUNTIME_ASSETS,
  getBuildAssets
} from '../build-site.mjs';
import { codeHash } from '../tools/record-traces.mjs';
import { checkTypes, runTypes } from '../tools/record-types.mjs';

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
    'online-courses.js', 'course-path.js',
    'editor-ui.js',
    'progress.js',
    'sync.js',
    'review-queue.js',
    'dashboard.js',
    'router.js',
    'offline-cache.js',
    'tutor.js',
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

test('all 33 courses load cleanly in vm with unique lesson titles and itemsByCourse entries', () => {
  const { run, stubs } = loadCurriculumContext();
  assert.ok(stubs.localStorage);

  const courses = run('courses');
  const lessons = run('lessons');
  const itemsByCourse = run('itemsByCourse');
  const coursePlans = run('coursePlans');

  assert.equal(courses.length, 33);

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
  assert.equal(run('courses').length, 33);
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
  assert.match(swSource, /SHELL_CACHE\s*=\s*'orbit-shell-v21'/);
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
    ['roadmap-react', 26],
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
    ['roadmap-react', 26]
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
  assert.match(html, /Browse all 33 courses/);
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
  assert.ok(theoryHtml.includes('player-left') && theoryHtml.includes('plan-focus'), 'Lesson opens with a single learning goal');
  assert.match(theoryHtml, /class="plan-focus">[^<]+<\/p>/, 'Learning goal has text');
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
  assert.equal((html.match(/<article class="course-row"/g) || []).length, 33, 'one row per course');
  assert.equal((html.match(/data-save="/g) || []).length, 33, 'every row keeps its bookmark button');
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
  assert.match(html, /id="demo-value">"1"/);
  assert.match(html, /seats = seats \+ /);
  assert.equal(run('HOME_QUESTION.answers[HOME_QUESTION.correct]'), '1'+1);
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
  assert.match(review, /data-recall="pass"/);
  assert.doesNotMatch(review, /id="finish-step"|data-choice=/);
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
  assert.equal(trackSlugs.length, 12, 'All 12 roadmap tracks should be tested');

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
  for (const cls of ['.course-stats', '.how-cards', '.how-card', '.mod-grid', '.mod-card', '.mod-lesson', '.mod-ring', '.mod-pill', '.sync-nudge', '.course-row', '.prediction', '.home-hero', '.explain-grid', '.explain-block', '.home-try', '.step-content', '.diagram-card', '.code-io-grid', '.output-terminal', '.step-pill-badge']) {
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
  assert.ok(dashHtml.includes('resume-card') && dashHtml.includes('Follow the learning path'), 'Progress gives new learners one place to start');
  const revHtml = run('renderReviewQueue(); main.innerHTML;');
  assert.ok(revHtml.includes('Nothing is due right now') && revHtml.includes('Explore the learning path'), 'Fresh Review queue renders onboarding card');

  // 1. Practice coding labs hide dead #notes and static .diagram-card, while Theory keeps .diagram-card
  const pyPracticeHtml = run('params = new URLSearchParams("course=roadmap-python&lesson=1&step=4"); renderLesson(courses.find(c => c.slug === "roadmap-python"), 0); main.innerHTML;');
  assert.ok(pyPracticeHtml.includes('Python playground'), 'Python Practice renders live lab');
  assert.ok(!pyPracticeHtml.includes('id="notes"'), 'Python Practice suppresses dead #notes textarea');
  assert.ok(!pyPracticeHtml.includes('class="diagram-card"'), 'Python Practice hides static .diagram-card so editor stays above the fold');

  const pyTheoryHtml = run('params = new URLSearchParams("course=roadmap-python&lesson=1"); renderLesson(courses.find(c => c.slug === "roadmap-python"), 0); main.innerHTML;');
  assert.ok(pyTheoryHtml.includes('class="diagram-card"') || pyTheoryHtml.includes('class="worked-demo"') || pyTheoryHtml.includes('trace-'), 'Theory shows a visual of its own topic');

  // Predict is a marked question with choices, while upgraded Practice (330/330) renders interactive lab
  const predHtml = run('params = new URLSearchParams("course=roadmap-engineering&lesson=17&step=1"); renderLesson(courses.find(c => c.slug === "roadmap-engineering"), 16); main.innerHTML;');
  assert.ok(predHtml.includes('data-choice=') && !predHtml.includes('id="notes"'), 'Predict step shows choices, not an unmarked text box');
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
// Track 1: 330/330 interactive Practice, 0 generic outputs, and topic diagrams
// ---------------------------------------------------------------------------

test('all 33 courses / 330 lessons achieve 330/330 interactive Practice coverage with zero generic output fallbacks', () => {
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

  assert.equal(summary.totalCourses, 33);
  assert.equal(summary.totalLessons, 330);
  assert.equal(summary.interactivePractice, 330, 'Missing Practice labs: ' + JSON.stringify(summary.missingPractice));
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
  assert.equal(report.lessons, 330);
  assert.equal(report.bare.length, 0, 'Lessons without a visual: ' + report.bare.join(', '));
  assert.equal(report.badShape.length, 0, 'Walkthroughs with mismatched stages: ' + report.badShape.join(', '));
  assert.ok(report.sharedStarts >= 10, 'Cases that start alike share one box');
  assert.equal(report.joinShared, 1);
  assert.ok(report.joinDiffers, 'The row that only the left join keeps is highlighted');
  assert.equal(report.variables, null, '"Variables" must not match the ARIA diagram');
  assert.equal(report.reused.length, 0, 'One diagram reused across many lessons: ' + report.reused.join(' | '));
  assert.equal(report.generic, null, 'Lessons no longer fall back to one diagram per course');
});

// Every question, joined with the steps a learner really gets.
function readQuestions() {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], createBrowserStubs());
  return JSON.parse(run(`(() => {
    const questions = [], bare = [];
    for (const course of courses) lessons[course.slug].forEach((unit, i) => {
      const track = course.roadmap ? course.roadmap.slug : 'course-' + course.slug;
      const steps = addLessonActivities(course, unit, lessonSteps(course, i, unit));
      const at = steps.findIndex(s => s.kind === 'Predict'), predict = steps[at], observe = steps[at + 1];
      const q = predictQuestions.get(track)?.get(unit.title);
      const own = Boolean(dsaTraces[unit.title]);
      const visual = observe?.scene ? 'scene' : observe?.simulator ? 'simulator' : own ? 'algorithm' : '';
      if (!predict?.quiz || !visual) bare.push(track + ': ' + unit.title);
      questions.push({ track, title: unit.title, ...q, own: own || Boolean(observe?.simulator), quiz: predict?.quiz && { ...predict.quiz, heading: predict.heading }, shown: observe?.scene, trace: lessonTraces[track]?.[unit.title] });
    });
    const used = new Set(questions.map(q => q.track + q.title)), unused = [];
    for (const [track, entries] of predictQuestions) for (const title of entries.keys()) if (!used.has(track + title)) unused.push(track + ': ' + title);
    return JSON.stringify({ questions, bare, unused });
  })()`));
}

test('every lesson has a marked prediction and shows it happening', () => {
  const { questions, bare, unused } = readQuestions();
  assert.equal(questions.length, 330);
  assert.deepEqual(bare, [], 'Lessons without a marked prediction, scene, simulator or algorithm animation');
  assert.deepEqual(unused, [], 'Questions that match no lesson title');
  for (const { track, title, quiz, answers } of questions) {
    const name = `${track}: ${title}`;
    assert.ok(quiz.challenge || quiz.heading, `${name} has no question`);
    assert.ok(quiz.answers.length >= (answers ? 3 : 2) && new Set(quiz.answers).size === quiz.answers.length, `${name} needs different options`);
    assert.ok(Number.isInteger(quiz.correct) && quiz.correct >= 0 && quiz.correct < quiz.answers.length, name);
    if (Array.isArray(quiz.feedback)) assert.equal(quiz.feedback.length, quiz.answers.length, `${name} must explain every option`);
  }
  // Nobody should be able to pass by always choosing the same place.
  for (const at of [0, 1, 2]) {
    const share = questions.filter(q => q.quiz.correct === at).length / questions.length;
    assert.ok(share < 0.45, `${Math.round(share * 100)}% of the correct answers are option ${at + 1}`);
  }
});

test('scenes: every frame points at a real line and real parts', () => {
  for (const { track, title, shown } of readQuestions().questions.filter(q => q.shown)) {
    const name = `${track}: ${title}`, lines = shown.code ? shown.code.split('\n').length : 0;
    assert.ok(shown.frames.length >= 2, `${name} has fewer than two steps`);
    shown.frames.forEach((f, i) => {
      const at = `${name}, step ${i + 1}`;
      assert.ok(f.say?.trim(), `${at} says nothing`);
      if (f.n !== undefined) assert.ok(Number.isInteger(f.n) && f.n >= 0 && f.n <= lines, `${at} points at line ${f.n} of ${lines}`);
      if (f.m) for (const node of f.m.slice(0, 2)) assert.ok(shown.nodes?.includes(node), `${at} uses the unknown part "${node}"`);
      if (f.m?.[3]) assert.ok(['bad', 'lost'].includes(f.m[3]), `${at} has the unknown kind ${f.m[3]}`);
    });
    if (shown.pause) {
      assert.ok(shown.pause.at >= 0 && shown.pause.at < shown.frames.length - 1, `${name} pauses with nothing left to show`);
      assert.notEqual(shown.pause.right, shown.pause.wrong, name);
    }
  }
});

test('scenes: every step can be drawn', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], createBrowserStubs());
  const broken = JSON.parse(run(`(() => {
    const broken = [];
    for (const [track, entries] of predictQuestions) for (const title of entries.keys()) {
      const scene = lessonScene(track, title);
      if (!scene) continue;
      try {
        const frames = unpackScene(scene);
        let html = sceneMarkup(scene);
        frames.forEach((frame, i) => {
          const before = frames[i - 1];
          if (frame.s) html += sceneState(frame, before);
          if (frame.v) html += sceneValues(frame.v, before?.v);
          for (const t of frame.t || []) html += sceneTable(t, before?.t?.find(x => x[0] === t[0]));
          if (frame.y) html += sceneTypes(frame.y, before?.y);
          if (scene.nodes) html += sceneTrip(scene.nodes, frames, i);
        });
        if (html.includes('[object Object]')) broken.push(track + ': ' + title);
      } catch (error) { broken.push(track + ': ' + title + ': ' + error.message); }
    }
    return JSON.stringify(broken);
  })()`));
  assert.deepEqual(broken, []);
});

test('recordings belong to the code on the page and print what the question says', () => {
  const { questions } = readQuestions();
  const recorded = questions.filter(q => q.trace);
  assert.ok(recorded.length >= 100);
  for (const q of recorded) {
    const name = `${q.track}: ${q.title}`;
    assert.equal(q.trace.hash, codeHash(q.code), `${name} changed. Run: node tools/record-traces.mjs`);
    const printed = q.trace.frames.flatMap(f => f.o || []);
    if (q.prints) assert.deepEqual(printed, q.prints, `${name} recorded another output`);
  }
  // A question that prints something is either recorded or has its own scene or animation.
  const missing = questions.filter(q => q.prints && !q.trace && !q.scene && !q.own).map(q => q.title);
  assert.deepEqual(missing, []);
});

test('marked predictions: the correct option is what the code really does', async () => {
  const { questions: all } = readQuestions();
  const questions = all.filter(q => q.answers);
  const byHand = {};
  for (const q of questions) {
    const name = `${q.track}: ${q.title}`;
    // React answers describe the page, and the recorder compares them with it.
    if (q.prints && !q.react) assert.equal(q.answers[q.correct], q.shows ?? q.prints.join(', '), `${name} marks the wrong option`);
    if (q.types) {
      assert.deepEqual(checkTypes(q.code).errors.map(e => e.line), q.errors, `${name} has other type errors`);
      if (q.prints) assert.deepEqual(runTypes(q.code), q.prints, name);
    } else if (q.prints && (q.track === 'javascript' || q.runs === 'js' || q.hand)) {
      const lines = [];
      const context = vm.createContext({ setTimeout, clearTimeout, URL, queueMicrotask, AbortController, EventTarget, Event, structuredClone, console: { log: (...args) => lines.push(args.map(String).join(' ')) } });
      vm.runInContext(q.code, context);
      await new Promise(done => setTimeout(done, 90));
      assert.deepEqual(lines, q.prints, `${name} prints something else`);
    } else if (!q.prints && !q.sql && !q.react && !q.measure) byHand[q.track] = (byHand[q.track] || 0) + 1;
  }

  // SQL answers come from SQLite, through the same script that records the scenes.
  const sql = all.filter(q => q.sql);
  const replies = JSON.parse(execFileSync('python', [fileURLToPath(new URL('../tools/record_sql.py', import.meta.url))], { input: JSON.stringify(sql.map(q => q.sql)), encoding: 'utf8' }));
  replies.forEach((reply, i) => assert.ok(!reply.error, `${sql[i].track}: ${sql[i].title}: ${reply.error}`));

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

  // These are about pages, servers, networks, tools or teamwork. A person checked them, and nothing here proves them.
  // A new one should be added on purpose, so the numbers are written down.
  assert.deepEqual(byHand, {
    foundations: 11, html: 11, css: 5, javascript: 2, typescript: 1, react: 9, node: 20, python: 6, databases: 10, 'system-design': 32, engineering: 17,
    'course-modern-web-development': 5, 'course-nodejs': 1, 'course-react': 1, 'course-angular': 2, 'course-angular-advanced': 2, 'course-vue': 2,
    'course-svelte': 2, 'course-solidjs': 2, 'course-lit': 2, 'course-web-frameworks-seminar': 2
  });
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

test('course path: every course once, in an order that respects what each one builds on', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], createBrowserStubs());
  const order = JSON.parse(run('JSON.stringify(pathOrder)'));
  const all = JSON.parse(run('JSON.stringify(courses.map(c => c.slug))'));
  assert.deepEqual([...order].sort(), [...all].sort());
  assert.equal(new Set(order).size, order.length);
  const titles = JSON.parse(run('JSON.stringify(courses.map(c => c.title))'));
  assert.equal(new Set(titles).size, titles.length, 'two courses share a title');

  // A course always comes after the ones it needs, which also rules out loops.
  const needs = JSON.parse(run('JSON.stringify(courseNeeds)'));
  for (const [slug, list] of Object.entries(needs)) {
    assert.ok(order.includes(slug), slug);
    for (const need of list) assert.ok(order.indexOf(need) >= 0 && order.indexOf(need) < order.indexOf(slug), `${slug} comes before ${need}`);
  }

  // The path keeps its own copy of track titles and sizes because it shows before the lessons load.
  const tracks = JSON.parse(run('JSON.stringify(pathTracks)'));
  const real = JSON.parse(run('JSON.stringify(Object.fromEntries(roadmapTracks.map(t => [t.slug, { title: t.title, lessons: lessons[t.slug].length }])))'));
  assert.deepEqual(Object.fromEntries(Object.entries(tracks).map(([slug, t]) => [slug, { title: t.title, lessons: t.lessons }])), real);
  // "Enough to move on" always ends where a level ends, so the advanced lessons are the ones left over.
  for (const [slug, t] of Object.entries(tracks)) {
    const levels = run(`lessons['${slug}'].slice(${t.core - 1}, ${t.core + 1}).map(u => u.level + (u.section || '')).join('|')`).split('|');
    assert.notEqual(levels[0], levels[1], `${slug} stops in the middle of a level`);
  }

  // Following "next course" from the start visits the main path and ends at the project.
  const walked = JSON.parse(run(`JSON.stringify((() => { const seen = []; for (let s = pathOrder[0]; s && !seen.includes(s); s = nextCourse(s)) seen.push(s); return seen; })())`));
  assert.deepEqual(walked, JSON.parse(run('JSON.stringify(courseStages.flatMap(mainCourses))')));
  for (const slug of all) assert.ok(run(`(() => { let s = '${slug}', n = 0; while (s && n++ < 40) s = nextCourse(s); return n; })()`) < 40, `${slug} leads in a circle`);
});

test('ready check: three real questions per course, each linked to its lesson', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], createBrowserStubs());
  for (const slug of JSON.parse(run('JSON.stringify(Object.keys(courseNeeds))'))) {
    const questions = JSON.parse(run(`JSON.stringify(readyQuestions('${slug}'))`));
    assert.equal(questions.length, 3, slug);
    for (const q of questions) {
      assert.ok(q.ask && q.right && q.wrong && q.why, `${slug}: ${q.title}`);
      assert.equal(run(`lessons['${q.need}'][${q.index}].title`), q.title);
      assert.ok(q.index < run(`pathCourse('${q.need}').core`), `${slug} asks about an advanced lesson: ${q.title}`);
    }
  }
});

test('course path follows saved progress, and finishing a course points to the next one', () => {
  const stubs = createBrowserStubs();
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], stubs);
  const finish = (slug, n) => stubs.localStorage.setItem('orbit-school.completed.' + slug, JSON.stringify([...Array(n).keys()]));
  assert.equal(run('pathPosition()'), 'roadmap-foundations');
  finish('roadmap-foundations', 5);
  assert.equal(run('pathPosition()'), 'online-html', 'five Foundations lessons are enough to move on');
  for (const slug of JSON.parse(run('JSON.stringify(courseStages.slice(0, 4).flatMap(mainCourses))'))) finish(slug, run(`pathCourse('${slug}').core`));
  finish('web-frameworks-seminar', 3);
  finish('vue', 1);
  assert.equal(run('pathPosition()'), 'vue', 'the framework with progress is the chosen one');
  finish('vue', 3);
  assert.equal(run('pathPosition()'), 'roadmap-node');
  assert.match(run('pathMarkup()'), /aria-current="step">Node\.js</);

  const course = slug => `courses.find(c => c.slug === '${slug}')`;
  assert.match(run(`courseFinishMarkup(${course('vue')}, 2)`), /You finished Vue.*Next course: Node\.js/s);
  assert.equal(run(`courseFinishMarkup(${course('vue')}, 0)`), '');
  assert.match(run(`courseFinishMarkup(${course('roadmap-foundations')}, 4)`), /You know enough Foundations.*Next course: HTML Foundations/s);
  finish('svelte', 1);
  assert.match(run(`courseFinishMarkup(${course('svelte')}, 2)`), /2 earlier lessons are still open/);
  assert.match(run(`nextCourseMarkup(${course('roadmap-system-design')})`), /Lead Tracker project/);
});

test('investigations have unique anchors, acyclic prerequisites and complete trace lanes', () => {
  const {run,models} = loadStudyContext(['player.js']);
  const items = run('investigations');
  const byKey = new Map(items.map(x=>[x.key,x]));
  assert.equal(byKey.size,items.length);
  assert.ok(items.length>=75);
  assert.deepEqual([...byKey.keys()].sort(),Object.keys(models).sort());
  for(const x of items){
    const d = models[x.key];
    const hasText=value=>typeof value==='string' && value.trim().length>0;
    assert.ok([x.title,x.principle,x.goal,x.answer,x.alternative,x.reason,d.why,d.mistake,
      ...d.options,...d.lanes,...d.interview,...d.task,...d.compare.flat()].every(hasText),x.id);
    assert.notEqual(x.answer,x.alternative,x.id);
    assert.equal(new Set(d.options).size,d.options.length,x.id);
    for (const section of d.sections||[]) assert.ok(section.length>=2 && section.every(hasText),x.id);
    assert.ok(run('lessons')[x.slug]?.[x.lesson-1],x.id);
    const seen = new Set();
    for(let node=x;node;node=byKey.get(node.prerequisite)){
      assert.ok(!seen.has(node.key),x.key);
      seen.add(node.key);
    }
    if (x.id.startsWith('explore-js-') || d.node || d.guided) assert.equal(typeof d.variant,'function',x.id);
    for(const n of x.also||[])assert.ok(run('lessons')[x.slug][n-1],x.id);
    for(const ref of [x.prerequisite,x.related,x.next]){
      assert.notEqual(x.key,ref);
      assert.ok(run('investigationLink')(ref).href);
    }
    assert.ok(x.minutes>0 && x.version>0 && d.options.length>=2);
    assert.ok(d.aim && d.interview.length===2 && d.task.length===3 && d.compare.length>=2 && d.output && d.source.startsWith('https://'));
    for(let i=0;i<d.options.length;i++){
      const frames=d.frames(i);
      assert.ok(frames.length>=3,x.key);
      if (d.stages) {
        const stages=d.stages(i);
        assert.equal(stages.length,frames.length,x.key);
        assert.ok(stages.every(hasText),x.key);
      }
      if (d.variant) assert.ok(d.variant(i).every(hasText),x.key);
      for(const [line,note,...lanes] of frames){
        const code=i && d.variant ? d.variant(i)[0] : d.code;
        assert.ok(code.split('\n')[line-1] && note,x.key);
        assert.equal(lanes.length,d.lanes.length,x.key);
        assert.ok(lanes.every(v=>typeof v==='string'),x.key);
      }
      if(i)assert.notDeepEqual(frames,d.frames(0),x.key);
    }
  }
  assert.deepEqual(checkTypes(models.narrow.code).errors,[]);
  assert.deepEqual(runTypes(models.narrow.code),[models.narrow.output]);
  assert.equal(checkTypes(models.narrow.code.replace('| { kind: "error"', '| { kind: "pending" } | { kind: "error"')).errors[0].line,6);
  assert.equal(models.traverse.frames(1).at(-1).at(-1),'A B D C');
  assert.equal(models.cache.frames(0)[3].at(-1),'20');
  assert.equal(models.cache.frames(1)[3].at(-1),'25');
  assert.equal(models.balance.frames(2).at(-1).at(-1),'A 3 · B 3 · C 2');
  assert.equal(models.closures.frames(1).at(-1).at(-1),'1 2 3');
  assert.equal(models.rest.frames(1).at(-1).at(-1),'400 Bad Request');
  assert.equal(models.rag.frames(2).at(-1).at(-2),'Unknown');
  assert.equal(models.mcp.frames(1).at(-1).at(-1),'Declined');
  assert.equal(models.rendering.frames(0,160,120)[2][2],'Client renders at 640');
});

test('named study records preserve links, IDs, runtime boundaries and custom section text',()=>{
  const {run,models}=loadStudyContext(['app.js']);
  const sequence=run('studySequence');
  assert.throws(()=>sequence({runtime:'bad',scenarios:[]}),/Unknown study runtime/);
  const record=run("investigations.find(x=>x.key==='transaction')");
  assert.equal(record.id,'explore-backend-transaction');
  assert.equal(run('studyDoneKey')(record.slug,record.id),'orbit.study.roadmap-databases.explore-backend-transaction.check');
  assert.equal(run('studyPackFor')(record.id).file,'study-backend.js');
  assert.ok(!run('studyPackFor')('../unregistered.js'));
  assert.equal(run('studyPackFor')('explore-closures').file,'study-examples.js');
  assert.equal(run('studyPackFor')('explore-js-copy').file,'study-browser.js');
  const {transaction,shutdown,retries,jobs}=models;
  assert.ok(transaction.guided && shutdown.guided && !transaction.node);
  assert.ok(jobs.node && !jobs.guided);
  assert.deepEqual([...transaction.frames(1).at(-1).slice(2)],['Closed','1','1']);
  assert.equal(retries.frames(2).at(-1).at(-1),'300 ms');
  assert.equal(jobs.frames(1).at(-1).at(-1),'1');
  assert.equal(shutdown.frames(1).at(-1).at(-1),'No clean close');
  assert.equal(shutdown.frames(0).at(-1).at(-1),'Closed');
  assert.match(run('studyLabMarkup')(record),/lab-flow/);
  assert.doesNotMatch(run('studyLabMarkup')(record),/data-run/);
  transaction.sections.push(['<header>', '<script>never()<\/script>']);
  const reading=run('studyReading')(record);
  assert.ok(reading.includes('&lt;header&gt;') && !reading.includes('<script>'));
});

test('Next.js excerpts handle HTTP inputs, localized metadata and mutation ordering', async () => {
  const {run}=loadCurriculumContext(['study-next.js']);
  const {handlers,locales,freshness,stream,slots,lifetime,assets}=run('nextStudyExamples');
  const get=vm.runInNewContext(handlers.code.replace('export ','')+'\nGET',{URL,Response});
  for (const [i,id,body] of [[0,'7',{title:'Orbit'}],[1,'7x',{error:'Invalid ID'}],[2,'8',{error:'Unknown book'}]]) {
    const response=get(new Request('https://example.org/api/books?id='+id));
    assert.equal(String(response.status),handlers.frames(i).at(-1).at(-1));
    assert.deepEqual(await response.json(),body);
  }
  assert.equal(get(new Request('https://example.org/api/books')).status,400);
  const metadata=vm.runInNewContext(locales.code.replace(/^import .*$/m,'').replace('export ','')+'\ngenerateMetadata',{
    notFound(){ throw Error('Not found'); }
  });
  for (const [i,lang] of ['hi','en'].entries()) {
    const result=await metadata({params:Promise.resolve({lang})});
    const snapshot=locales.frames(i).at(-1);
    assert.equal(result.title,snapshot.at(-2));
    assert.equal(result.alternates.canonical,'https://example.org'+snapshot.at(-1));
    assert.equal(result.alternates.languages[lang],result.alternates.canonical);
  }
  await assert.rejects(metadata({params:{lang:'toString'}}),/Not found/);
  const events=[];
  let allowed=false;
  const rename=vm.runInNewContext(freshness.code.replace(/^import .*$/m,'')+'\nrename',{
    requireEditor(){ if(!allowed)throw Error('Denied'); },
    validTitle:t=>t,
    db:{books:{async rename(id,title){ await Promise.resolve(); events.push([id,title]); }}},
    updateTag:tag=>events.push(tag)
  });
  const form=new URLSearchParams('title=Eclipse');
  await assert.rejects(rename(form),/Denied/);
  assert.deepEqual(events,[]);
  allowed=true;
  await rename(form);
  assert.deepEqual(events,[['7','Eclipse'],'book:7']);
  assert.equal(freshness.frames(1).at(-2).at(-1),'Orbit');
  assert.equal(stream.frames(0,50,300).at(-1)[2],'350 ms');
  assert.equal(stream.frames(2,50,300)[2].at(-1),'Waiting');
  assert.equal(slots.frames(2).at(-1).at(-1),'Empty');
  assert.equal(lifetime.frames(1).at(-1).at(-1),'orbit');
  assert.equal(assets.frames(1).at(-1).at(-1),'800 px');
});

test('published JavaScript study examples match their default outputs',async()=>{
  const {run}=loadCurriculumContext(['study-examples.js']);
  const models=run('studyExamples');
  for(const key of ['closures','browser-loop','promises','rest','rendering','rag','mcp','hoist','sessions','balance','socket','generation','agent','traverse','presenter','product','offline','canary','latency','http-test']){
    const lines=[];
    vm.runInNewContext(models[key].code,{console:{log:(...args)=>lines.push(args.map(String).join(' '))},setTimeout});
    await new Promise(resolve=>setTimeout(resolve,10));
    assert.equal(lines.join(' → '),models[key].output,key);
  }
  const {stdout}=await execFileAsync(process.execPath,['--input-type=commonjs','-e',
    'global.__filename = process.argv[1];\n'+models['node-loop'].code,fileURLToPath(import.meta.url)]);
  assert.equal(stdout.trim().split(/\r?\n/).join(' → '),'tick → job → check → timer');
});

test('study guides link every core lesson to its Practice step and at least one exercise', () => {
  const {run} = loadCurriculumContext(['router.js','player.js','app.js']);
  const summary = run(`courses.map(c => ({
    slug:c.slug, topics:studyTopics(c).map(t => ({
      href:t.href, practice:addLessonActivities(c,t.unit,lessonSteps(c,t.index,t.unit))[t.practice - 1]?.kind,
      extras:t.extras.length
    }))
  }))`);
  assert.equal(summary.flatMap(c => c.topics).length, 330);
  const subjects = ['roadmap-html','roadmap-css','roadmap-javascript','roadmap-typescript','roadmap-python'];
  for (const {slug,topics} of summary) {
    topics.forEach((topic,i) => {
      assert.equal(topic.href, '?course=' + slug + '&lesson=' + (i+1));
      assert.equal(topic.practice, 'Practice', topic.href);
      assert.ok(topic.extras > 0, topic.href);
    });
  }
  let count = 0;
  for (const slug of subjects) {
    const exercises = run(`exercisesFor('${slug}')`);
    const n = summary.find(c => c.slug === slug).topics.length;
    const ids = new Set();
    for (const x of exercises) {
      assert.match(x.id,/^[a-z0-9-]+$/);
      assert.ok(!ids.has(x.id), x.id);
      ids.add(x.id);
      assert.ok(x.lesson >= 1 && x.lesson <= n, x.id);
      if (x.kind==='investigation') continue;
      assert.equal(x.kind,'code');
      assert.ok(x.title && x.goal && x.reason && x.code.includes('§'), x.id);
      assert.notEqual(x.answer, x.alternative);
      count++;
    }
  }
  assert.equal(count, 200);
});

test('every course includes theory and independent practice, with three extra lessons per short course', () => {
  const {run} = loadCurriculumContext(['player.js']);
  const catalog = run(`studySubjects.map(slug=>{
    const c = courses.find(item=>item.slug===slug);
    return {slug, exercises:exercisesFor(slug), notes:lessons[slug].map((u,i)=>theoryNote(c,i))};
  })`);
  assert.equal(new Set(catalog.map(c=>c.slug)).size,33);
  assert.equal(new Set(catalog.flatMap(c=>c.notes)).size,330);
  const counts = {code:0, case:0, theory:0, investigation:0};
  for (const {slug,exercises,notes} of catalog) {
    assert.ok(notes.every(text=>text && text.length>50),slug);
    assert.equal(new Set(exercises.map(x=>x.id)).size,exercises.length,slug);
    const extra = exercises.filter(x=>x.kind==='theory');
    if (notes.length===3) assert.deepEqual(Array.from(extra,x=>x.level),['Beginner','Intermediate','Advanced'],slug);
    for (const x of exercises) {
      counts[x.kind]++;
      assert.match(x.id,/^[a-z0-9-]+$/);
      assert.ok(x.answer && x.alternative && x.answer!==x.alternative && x.reason && x.goal,slug+' '+x.id);
      if (x.kind==='case') assert.ok(x.contrast && x.start && x.detail && x.principle);
      if (x.kind==='theory') assert.ok(x.code && x.walkthrough && x.principle && x.reason!==x.principle);
    }
  }
  assert.deepEqual(counts,{code:200,case:218,theory:60,investigation:run('investigations.length')});
});

test('quick exercise saves survive backup merge without awarding a lesson or scheduling a recall', () => {
  const {run, stubs} = loadCurriculumContext(['router.js','player.js','app.js']);
  const key = run("studyDoneKey('roadmap-python','print')");
  stubs.localStorage.setItem(key,'passed');
  run('const exportedStudy = exportProgressBackup(localStorage)');
  stubs.localStorage.clear();
  run("applyBackupImport(exportedStudy,'merge',localStorage)");
  assert.ok(run("exercisesFor('roadmap-python').find(x=>x.id==='print').done"));
  assert.equal(run("getCourseProgress('roadmap-python').completedCount"),0);
  assert.equal(run('getDueReviewCount()'),0);
});
