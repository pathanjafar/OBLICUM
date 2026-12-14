import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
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
    'editor-ui.js',
    'progress.js',
    'sync.js',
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

test('all 27 courses load cleanly in vm with unique lesson titles and itemsByCourse entries', () => {
  const { run, stubs } = loadCurriculumContext();
  assert.ok(stubs.localStorage);

  const courses = run('courses');
  const lessons = run('lessons');
  const itemsByCourse = run('itemsByCourse');
  const coursePlans = run('coursePlans');

  assert.equal(courses.length, 27);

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
  assert.equal(run('courses').length, 27);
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
  assert.match(swSource, /SHELL_CACHE\s*=\s*'orbit-shell-v1'/);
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
