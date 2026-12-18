import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ROOT = new URL('../../', import.meta.url);

export const ALL_CURRICULUM_FILES = [
  'catalog.js',
  'lessons.js',
  'workshops.js',
  'web-topics.js',
  'online-courses.js',
  'course-path.js',
  'editor-ui.js',
  'progress.js',
  'sync.js',
  'review-queue.js',
  'dashboard.js',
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
  'course-topics.js'
];

function createStorage() {
  const store = new Map();
  return {
    getItem(key) {
      const k = String(key);
      return store.has(k) ? store.get(k) : null;
    },
    setItem(key, value) {
      store.set(String(key), String(value));
    },
    removeItem(key) {
      store.delete(String(key));
    },
    clear() {
      store.clear();
    },
    key(index) {
      return [...store.keys()][index] ?? null;
    },
    get length() {
      return store.size;
    }
  };
}

function createStubElement(tagName = 'div', queryCache = new Map()) {
  const attributes = new Map();
  const element = {
    tagName: String(tagName).toUpperCase(),
    localName: String(tagName).toLowerCase(),
    style: {},
    dataset: {},
    classList: {
      add() {},
      remove() {},
      toggle() { return false; },
      contains() { return false; }
    },
    children: [],
    childNodes: [],
    innerHTML: '',
    textContent: '',
    value: '',
    hidden: false,
    open: false,
    checked: false,
    rows: 0,
    srcdoc: '',
    contentWindow: {},
    setAttribute(name, val) {
      attributes.set(String(name), String(val));
    },
    getAttribute(name) {
      const key = String(name);
      return attributes.has(key) ? attributes.get(key) : null;
    },
    hasAttribute(name) {
      return attributes.has(String(name));
    },
    removeAttribute(name) {
      attributes.delete(String(name));
    },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() { return true; },
    querySelector(selector) {
      const key = String(selector);
      if (!queryCache.has(key)) queryCache.set(key, createStubElement('div', queryCache));
      return queryCache.get(key);
    },
    querySelectorAll() { return []; },
    closest() { return null; },
    append() {},
    prepend() {},
    after() {},
    before() {},
    remove() {},
    replaceChildren() {},
    focus() {},
    blur() {},
    click() {},
    showModal() { element.open = true; },
    close() { element.open = false; }
  };
  return element;
}

export function createBrowserStubs() {
  const localStorage = createStorage();
  const sessionStorage = createStorage();
  const queryCache = new Map();

  const location = {
    href: 'https://orbit.school/',
    origin: 'https://orbit.school',
    protocol: 'https:',
    host: 'orbit.school',
    hostname: 'orbit.school',
    pathname: '/',
    search: '',
    hash: '',
    assign() {},
    replace() {},
    reload() {}
  };

  const history = {
    state: null,
    length: 1,
    replaceState(state, _title, url) {
      this.state = state;
      if (typeof url === 'string') {
        if (url.startsWith('?')) {
          const hashIdx = url.indexOf('#');
          if (hashIdx >= 0) {
            location.search = url.slice(0, hashIdx);
            location.hash = url.slice(hashIdx);
          } else {
            location.search = url;
            location.hash = '';
          }
        } else if (url.startsWith('#')) {
          location.hash = url;
        }
      }
    },
    pushState(state, title, url) {
      this.replaceState(state, title, url);
    },
    back() {},
    forward() {},
    go() {}
  };

  const matchMedia = (query = '') => ({
    matches: false,
    media: String(query),
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() { return false; }
  });

  const CSS = {
    escape: value => String(value).replace(/([^\w-])/g, '\\$1'),
    supports: () => false
  };

  const document = {
    title: '',
    hidden: false,
    visibilityState: 'visible',
    documentElement: createStubElement('html', queryCache),
    head: createStubElement('head', queryCache),
    body: createStubElement('body', queryCache),
    createElement: tag => createStubElement(tag, queryCache),
    createElementNS: (_ns, tag) => createStubElement(tag, queryCache),
    createTextNode: text => ({ textContent: String(text) }),
    querySelector(selector) {
      const key = String(selector);
      if (!queryCache.has(key)) queryCache.set(key, createStubElement('div', queryCache));
      return queryCache.get(key);
    },
    querySelectorAll() { return []; },
    getElementById(id) {
      return this.querySelector('#' + id);
    },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() { return true; }
  };

  const navigator = { userAgent: 'node-vm', clipboard: { writeText: async () => {} } };
  const requestAnimationFrame = fn => setTimeout(fn, 0);
  const cancelAnimationFrame = id => clearTimeout(id);

  const window = {
    document,
    localStorage,
    sessionStorage,
    location,
    history,
    matchMedia,
    URLSearchParams: globalThis.URLSearchParams,
    CSS,
    navigator,
    innerWidth: 1280,
    innerHeight: 800,
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() { return true; },
    postMessage() {},
    requestAnimationFrame,
    cancelAnimationFrame
  };
  window.window = window;
  window.self = window;

  return {
    window,
    document,
    localStorage,
    sessionStorage,
    location,
    history,
    matchMedia,
    URLSearchParams: globalThis.URLSearchParams,
    CSS,
    navigator,
    requestAnimationFrame,
    cancelAnimationFrame
  };
}

// Inventory and model tests must see exactly the same set of packs as the browser.
export function loadStudyContext(extraFiles = []) {
  const site = loadCurriculumContext(['router.js','study-labs.js',...extraFiles]);
  const models = Object.create(null);
  for (const pack of site.run('studyPacks')) {
    const source = readFileSync(new URL(pack.file, ROOT), 'utf8');
    vm.runInContext(source, site.ctx, {filename:pack.file});
    for (const [key,value] of Object.entries(pack.read())) {
      if (Object.hasOwn(models,key)) throw Error('Repeated study key '+key);
      models[key]=value;
    }
  }
  const resolve=site.run('studyModel');
  for (const item of site.run('investigations')) {
    if (!models[item.key] || resolve(item)!==models[item.key]) throw Error('Incorrect study pack for '+item.id);
  }
  return {...site,models};
}

export function loadCurriculumContext(extraFiles = [], stubs = createBrowserStubs()) {
  const ctx = vm.createContext({
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    URL: globalThis.URL,
    AbortController: globalThis.AbortController,
    Event: globalThis.Event,
    CustomEvent: globalThis.CustomEvent,
    TextEncoder: globalThis.TextEncoder,
    TextDecoder: globalThis.TextDecoder,
    btoa: globalThis.btoa,
    atob: globalThis.atob,
    CompressionStream: globalThis.CompressionStream,
    DecompressionStream: globalThis.DecompressionStream,
    Blob: globalThis.Blob,
    Response: globalThis.Response,
    performance: globalThis.performance,
    ...stubs
  });

  const extra = [...(extraFiles || [])];
  if (extra.includes('app.js') && !extra.includes('router.js')) {
    extra.splice(extra.indexOf('app.js'), 0, 'router.js');
  }
  if (extra.includes('app.js') && !extra.includes('offline-cache.js')) {
    extra.splice(extra.indexOf('app.js'), 0, 'offline-cache.js');
  }
  const baseFiles = [...ALL_CURRICULUM_FILES];
  const recorderIdx = baseFiles.indexOf('code-recorder.js');
  if (recorderIdx >= 0 && !baseFiles.includes('ts-shims.js')) {
    baseFiles.splice(recorderIdx, 0, 'ts-shims.js');
  }
  const files = [...new Set([...baseFiles, ...extra])];
  for (const file of files) {
    const source = readFileSync(new URL(file, ROOT), 'utf8');
    vm.runInContext(source, ctx, { filename: file });
  }

  return {
    ctx,
    run: expr => vm.runInContext(expr, ctx),
    stubs
  };
}
