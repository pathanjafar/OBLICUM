const LAZY_CURRICULUM_SCRIPTS = [
  'roadmap-content.js',
  'java-course.js',
  'java-runs.js',
  'python-dsa.js',
  'dsa-traces.js',
  'dsa-experiments.js',
  'python-playback.js',
  'code-recorder.js',
  'preview-recorder.js',
  'python-playground.js',
  'python-fundamentals.js',
  'lesson-scenarios.js',
  'predict-questions.js',
  'predict-data.js',
  'predict-types.js',
  'predict-react.js',
  'predict-frameworks.js',
  'predict-web.js',
  'predict-web-courses.js',
  'predict-node.js',
  'predict-java.js',
  'predict-systems.js',
  'lesson-traces.js',
  'code-player.js',
  'lesson-activities.js',
  'teaching-notes.js',
  'lesson-teaching.js',
  'roadmap-checks.js',
  'ts-react-labs.js',
  'framework-runners.js',
  'node-runner.js',
  'simulators.js',
  'diff-hints.js',
  'capstone-lab.js',
  'portfolio.js',
  'interactive-curriculum.js',
  'roadmap-labs.js',
  'roadmap-plan.js',
  'roadmap.js',
  'course-checkpoints.js',
  'learning-plan.js',
  'topic-exercises.js',
  'theory-extensions.js',
  'study-topics.js',
  'study-guide.js',
  'full-stack-topics.js',
  'course-topics.js',
  'player.js'
];

const predictReady = track => typeof predictQuestions !== 'undefined' && predictQuestions.has(track);

// The legacy IDs use a short prefix. Resolve only registered files, never a URL supplied by a visitor.
const studyPacks = [
  {prefix:'explore-js-', file:'study-browser.js', read:()=>browserExamples},
  {prefix:'explore-react-', file:'study-react.js', read:()=>reactStudyExamples},
  {prefix:'explore-next-', file:'study-next.js', read:()=>nextStudyExamples},
  {prefix:'explore-backend-', file:'study-backend.js', read:()=>backendStudyExamples},
  {prefix:'explore-', file:'study-examples.js', read:()=>studyExamples}
];

function studyPackFor(id) {
  return studyPacks.find(pack=>id.startsWith(pack.prefix));
}

const SCRIPT_LOADED_PROBES = {
  'roadmap-content.js': () => typeof roadmapContent !== 'undefined',
  'java-course.js': () => typeof javaExercises !== 'undefined',
  'java-runs.js': () => typeof javaRuns !== 'undefined',
  'python-dsa.js': () => typeof pythonDsaLessons !== 'undefined',
  'dsa-traces.js': () => typeof tracePanel === 'function',
  'dsa-experiments.js': () => typeof dsaTraces !== 'undefined',
  'python-playback.js': () => typeof bindExecutionPlayback === 'function',
  'code-recorder.js': () => typeof bindTypedPlayground === 'function',
  'preview-recorder.js': () => typeof tracedPreviewDocument === 'function',
  'python-playground.js': () => typeof bindPythonLab === 'function',
  'python-fundamentals.js': () => typeof pythonFundamentals !== 'undefined',
  'lesson-scenarios.js': () => typeof lessonScenarios !== 'undefined',
  'predict-questions.js': () => typeof predictQuestions !== 'undefined',
  'predict-data.js': () => predictReady('databases'),
  'predict-types.js': () => predictReady('typescript'),
  'predict-react.js': () => predictReady('react'),
  'predict-frameworks.js': () => predictReady('course-vue'),
  'predict-web-courses.js': () => predictReady('course-online-html'),
  'predict-web.js': () => predictReady('html'),
  'predict-node.js': () => predictReady('node'),
  'predict-java.js': () => predictReady('java'),
  'predict-systems.js': () => predictReady('foundations'),
  'lesson-traces.js': () => typeof lessonTraces !== 'undefined',
  'code-player.js': () => typeof bindScene === 'function',
  'lesson-activities.js': () => typeof addLessonActivities === 'function',
  'teaching-notes.js': () => typeof teachingNotes !== 'undefined',
  'lesson-teaching.js': () => typeof teachingStep === 'function',
  'roadmap-checks.js': () => typeof roadmapMisconceptions !== 'undefined',
  'ts-react-labs.js': () => typeof tsExercises !== 'undefined' && typeof reactExercises !== 'undefined',
  'framework-runners.js': () => typeof frameworkExercises !== 'undefined',
  'node-runner.js': () => typeof nodeExercises !== 'undefined',
  'simulators.js': () => typeof topicSimulator === 'function',
  'diff-hints.js': () => typeof computeLineDiff === 'function',
  'capstone-lab.js': () => typeof createZipArchive === 'function',
  'portfolio.js': () => typeof buildPortfolioMarkdown === 'function',
  'interactive-curriculum.js': () => typeof extraTopicLab === 'function',
  'roadmap-labs.js': () => typeof bindTopicLab === 'function',
  'roadmap-plan.js': () => typeof renderRoadmapPlan === 'function',
  'roadmap.js': () => typeof renderRoadmapIndex === 'function',
  'course-checkpoints.js': () => typeof courseCheckpoints !== 'undefined',
  'learning-plan.js': () => typeof activePlan === 'function',
  'topic-exercises.js': () => typeof topicExercises !== 'undefined',
  'theory-extensions.js': () => typeof theoryExtensions !== 'undefined',
  'study-topics.js': () => typeof investigations !== 'undefined',
  // isScriptLoaded catches the lookup error before a pack has executed.
  ...Object.fromEntries(studyPacks.map(({file,read})=>[file,read])),
  'study-labs.js': () => typeof bindStudyLab === 'function',
  'study-guide.js': () => typeof renderStudyGuide === 'function',
  'full-stack-topics.js': () => typeof fullStackCategories !== 'undefined',
  'course-topics.js': () => typeof courseTopicIndex !== 'undefined',
  'player.js': () => typeof renderLesson === 'function'
};

const scriptLoads = new Map();
const completedScripts = new Set();
let routeController = new AbortController();
let lastRouteKey = '';
let activeNavigationToken = 0;

function normalizeScriptKey(path) {
  return String(path || '').trim().replace(/^\.\//, '').split(/[?#]/)[0];
}

function hasScriptTag(key) {
  if (typeof document?.querySelectorAll !== 'function') return false;
  for (const el of document.querySelectorAll('script[src]') || []) {
    const src = el.getAttribute?.('src') ?? el.src ?? '';
    if (normalizeScriptKey(src) === key) return true;
  }
  return false;
}

function isScriptLoaded(path) {
  const key = normalizeScriptKey(path);
  if (!key) return true;
  if (completedScripts.has(key)) return true;
  const probe = SCRIPT_LOADED_PROBES[key];
  if (probe) {
    try {
      if (probe()) return true;
    } catch {}
  }
  return !scriptLoads.has(key) && hasScriptTag(key);
}

function areScriptsLoaded(paths = []) {
  for (const path of paths || []) {
    if (!isScriptLoaded(path)) return false;
  }
  return true;
}

function loadSingleScript(rawPath) {
  const path = String(rawPath || '').trim();
  const key = normalizeScriptKey(path);
  if (!key) return Promise.resolve();
  if (scriptLoads.has(key)) return scriptLoads.get(key);
  if (isScriptLoaded(key)) {
    completedScripts.add(key);
    const done = Promise.resolve();
    scriptLoads.set(key, done);
    return done;
  }
  const task = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = path;
    script.async = false;
    script.onload = () => {
      completedScripts.add(key);
      resolve();
    };
    script.onerror = () => {
      scriptLoads.delete(key);
      script.remove?.();
      reject(new Error('Failed to load script: ' + path));
    };
    (document.head || document.documentElement || document.body).append(script);
  });
  scriptLoads.set(key, task);
  return task;
}

/**
 * Sequentially load missing scripts, deduplicating concurrent or repeated calls.
 * @param {string[]} paths
 * @returns {Promise<void>}
 */
async function ensureScripts(paths = []) {
  const seen = new Set();
  for (const rawPath of paths || []) {
    const key = normalizeScriptKey(rawPath);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    await loadSingleScript(rawPath);
  }
}

/**
 * Parse URL search parameters and merge file:// #filters= state cleanly.
 * @param {string} [search]
 * @param {string} [hash]
 * @param {string} [protocol]
 * @returns {URLSearchParams}
 */
function parseRouteParams(search = '', hash = '', protocol = '') {
  const params = new URLSearchParams(search || '');
  if (protocol === 'file:' && typeof hash === 'string' && hash.startsWith('#filters=')) {
    let raw = hash.slice(9);
    if (raw && !raw.includes('=')) {
      try { raw = decodeURIComponent(raw); } catch {}
    }
    const fallback = new URLSearchParams(raw);
    for (const key of ['q', 'level', 'eco']) {
      if (fallback.has(key)) params.set(key, fallback.get(key));
      else params.delete(key);
    }
    for (const [key, value] of fallback.entries()) {
      params.set(key, value);
    }
  }
  return params;
}

/**
 * Return true only for same-origin internal ?query SPA navigations.
 */
function isInternalSpaLink(anchor, event, baseHref) {
  if (!anchor) return false;
  if (event) {
    if (event.defaultPrevented) return false;
    if (event.button !== undefined && event.button !== 0) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  }
  const getAttr = typeof anchor.getAttribute === 'function'
    ? name => anchor.getAttribute(name)
    : () => null;
  const target = String(getAttr('target') || anchor.target || '').trim().toLowerCase();
  if (target && target !== '_self') return false;
  const hasDownload = typeof anchor.hasAttribute === 'function'
    ? anchor.hasAttribute('download')
    : Boolean(anchor.download);
  if (hasDownload) return false;

  const rawHref = typeof anchor.getAttribute === 'function' ? getAttr('href') : anchor.href;
  if (rawHref == null) return false;
  const trimmed = String(rawHref).trim();
  if (!trimmed || trimmed.startsWith('#')) return false;

  const base = baseHref || (typeof location !== 'undefined' ? location.href : 'https://orbit.school/');
  let baseUrl, destUrl;
  try {
    baseUrl = new URL(base);
    destUrl = new URL(trimmed, baseUrl);
  } catch {
    return false;
  }

  if (!['http:', 'https:', 'file:'].includes(destUrl.protocol)) return false;
  if (destUrl.protocol !== baseUrl.protocol) return false;
  if (baseUrl.protocol !== 'file:' && destUrl.origin !== baseUrl.origin) return false;
  if (destUrl.pathname !== baseUrl.pathname) return false;
  return trimmed.startsWith('?') || destUrl.search.length > 0 || trimmed.includes('?');
}

function currentRouteSignal() {
  return routeController.signal;
}

function nextRouteSignal() {
  routeController.abort();
  routeController = new AbortController();
  return routeController.signal;
}

function computeRouteKey() {
  if (typeof location === 'undefined') return '';
  const filterHash = location.protocol === 'file:' && typeof location.hash === 'string' && location.hash.startsWith('#filters=')
    ? location.hash
    : '';
  return (location.search || '') + filterHash;
}

function syncRouteKey() {
  lastRouteKey = computeRouteKey();
}

function replaceQueryState(nextParams) {
  const query = nextParams instanceof URLSearchParams ? nextParams.toString() : String(nextParams || '');
  try {
    history.replaceState(history.state, '', '?' + query);
  } catch {
    try {
      history.replaceState(history.state, '', '#filters=' + encodeURIComponent(query));
    } catch {}
  }
  syncRouteKey();
}

/**
 * Navigate via History API (with file:// #filters= or native fallback) and render the route.
 */
async function navigateTo(urlOrQuery, options = {}) {
  const { replace = false, focus = true, scroll = true } = options || {};
  const navToken = ++activeNavigationToken;
  const method = replace ? 'replaceState' : 'pushState';
  const baseHref = typeof location !== 'undefined' ? location.href : 'https://orbit.school/';
  let targetUrl;
  try {
    targetUrl = new URL(String(urlOrQuery ?? '?'), baseHref);
  } catch {
    location[replace ? 'replace' : 'assign'](urlOrQuery);
    return;
  }

  const relativeUrl = (targetUrl.search || '?') + (targetUrl.hash || '');
  let usedFallback = false;
  try {
    history[method]({ spa: true }, '', relativeUrl);
  } catch {
    if (typeof location !== 'undefined' && location.protocol === 'file:') {
      const currentSearch = new URLSearchParams(location.search || '');
      const nextSearch = new URLSearchParams(targetUrl.search || '');
      const hasConflictingSearch = [...currentSearch.keys()].some(
        key => !['path', 'q', 'level', 'eco'].includes(key) && !nextSearch.has(key)
      );
      if (!hasConflictingSearch && !targetUrl.hash) {
        try {
          history[method]({ spa: true }, '', '#filters=' + encodeURIComponent(nextSearch.toString()));
          usedFallback = true;
        } catch {}
      }
    }
    if (!usedFallback) {
      location[replace ? 'replace' : 'assign'](relativeUrl);
      return;
    }
  }

  if (typeof renderRoute === 'function') {
    await renderRoute();
  }
  if (navToken !== activeNavigationToken) return;
  syncRouteKey();

  if (targetUrl.hash) {
    let targetEl = null;
    try {
      const id = decodeURIComponent(targetUrl.hash.slice(1));
      targetEl = id ? document.getElementById(id) : null;
    } catch {}
    if (targetEl) {
      targetEl.scrollIntoView?.();
    }
  } else if (scroll && typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    window.scrollTo(0, 0);
  }

  if (focus) {
    const mainEl = document.querySelector?.('main') || document.getElementById?.('main');
    mainEl?.focus?.({ preventScroll: true });
  }
}

if (typeof document?.addEventListener === 'function') {
  document.addEventListener('click', event => {
    const targetEl = event.target?.nodeType === 1 ? event.target : event.target?.parentElement;
    const anchor = targetEl?.closest?.('a[href]');
    if (!anchor || !isInternalSpaLink(anchor, event)) return;
    event.preventDefault();
    navigateTo(anchor.getAttribute('href'));
  });

  document.addEventListener('submit', event => {
    if (event.defaultPrevented) return;
    const targetEl = event.target?.nodeType === 1 ? event.target : event.target?.parentElement;
    const form = targetEl?.closest?.('form.course-plan-picker');
    if (!form) return;
    const goal = form.querySelector?.('[name="goal"]')?.value;
    if (!goal) return;
    event.preventDefault();
    navigateTo('?view=plan&goal=' + encodeURIComponent(goal));
  });
}

if (typeof window?.addEventListener === 'function') {
  syncRouteKey();
  window.addEventListener('popstate', async () => {
    if (computeRouteKey() === lastRouteKey) return;
    const navToken = ++activeNavigationToken;
    if (typeof renderRoute === 'function') {
      await renderRoute();
    }
    if (navToken !== activeNavigationToken) return;
    syncRouteKey();
    syncRouteKey();
    const mainEl = document.querySelector?.('main') || document.getElementById?.('main');
    mainEl?.focus?.({ preventScroll: true });
  });
}
