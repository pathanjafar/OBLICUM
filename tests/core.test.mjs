import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createBrowserStubs, loadCurriculumContext } from './helpers/load-site.mjs';

const EXPECTED_CSP = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' blob:; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">';

function createPlaygroundContext({ fetchImpl, WorkerImpl, bindDraft = () => {}, urlStub } = {}) {
  const stubs = createBrowserStubs();
  const windowEvents = new EventTarget();
  const addListenerCalls = [];

  stubs.window.addEventListener = (type, listener, options) => {
    addListenerCalls.push({ type, listener, options });
    windowEvents.addEventListener(type, listener, options);
  };
  stubs.window.removeEventListener = (type, listener, options) => {
    windowEvents.removeEventListener(type, listener, options);
  };
  stubs.window.dispatchEvent = event => windowEvents.dispatchEvent(event);

  const createdFrames = [];
  const origCreateElement = stubs.document.createElement;
  stubs.document.createElement = tag => {
    const el = origCreateElement(tag);
    if (String(tag).toLowerCase() === 'iframe') createdFrames.push(el);
    return el;
  };
  stubs.document.createDocumentFragment = () => stubs.document.createElement('fragment');

  stubs.bindDraft = bindDraft;
  stubs.Blob = globalThis.Blob;
  stubs.URL = urlStub || globalThis.URL;
  if (fetchImpl) stubs.fetch = fetchImpl;
  if (WorkerImpl) stubs.Worker = WorkerImpl;

  const loaded = loadCurriculumContext([], stubs);
  return { ...loaded, addListenerCalls, createdFrames };
}

async function runFrameSrcdocWithoutUnsafeEval(html) {
  const scriptStart = html.indexOf('<script>') + '<script>'.length;
  const scriptEnd = html.lastIndexOf('</script>');
  const scriptBody = html.slice(scriptStart, scriptEnd);

  const blobTexts = new Map();
  const createdUrls = [];
  const revokedUrls = [];
  const executedScripts = [];
  const messages = [];
  const rootEl = { rendered: null };
  const consoleEl = { textContent: '' };
  let nextBlobId = 1;

  const events = new EventTarget();
  const frameCtx = vm.createContext({
    console,
    Blob: globalThis.Blob,
    queueMicrotask,
    setTimeout,
    clearTimeout,
    Error,
    EvalError,
    Promise,
    JSON,
    String,
    Object,
    Array,
    Map,
    Set,
    WeakMap,
    Function: function () {
      throw new EvalError("Refused to evaluate a string as JavaScript because 'unsafe-eval' is not allowed.");
    },
    eval: function () {
      throw new EvalError("Refused to evaluate a string as JavaScript because 'unsafe-eval' is not allowed.");
    },
    URL: {
      createObjectURL(blob) {
        const url = `blob:null/in-frame-${nextBlobId++}`;
        createdUrls.push(url);
        blobTexts.set(url, blob.text());
        return url;
      },
      revokeObjectURL(url) {
        revokedUrls.push(url);
      }
    },
    parent: {
      postMessage(data) {
        messages.push(JSON.parse(JSON.stringify(data)));
      }
    },
    document: {
      querySelector(selector) {
        if (selector === '#typed-root') return rootEl;
        if (selector === '#typed-console') return consoleEl;
        return null;
      },
      createElement(tag) {
        return { tagName: String(tag).toUpperCase(), src: '', onload: null, onerror: null };
      },
      head: {
        append(scriptEl) {
          Promise.resolve(blobTexts.get(scriptEl.src)).then(code => {
            executedScripts.push(code);
            try {
              vm.runInContext(code, frameCtx);
              scriptEl.onload?.();
            } catch (err) {
              const errEvent = new Event('error');
              errEvent.error = err;
              errEvent.message = err.message;
              events.dispatchEvent(errEvent);
              scriptEl.onload?.();
            }
          });
        }
      }
    },
    addEventListener: events.addEventListener.bind(events),
    removeEventListener: events.removeEventListener.bind(events)
  });
  frameCtx.globalThis = frameCtx;
  frameCtx.window = frameCtx;

  vm.runInContext(scriptBody, frameCtx);

  // Wait for async IIFE + blob script microtasks to settle with typed-done or typed-error
  for (let i = 0; i < 40; i++) {
    if (messages.some(m => m.kind === 'typed-done' || m.kind === 'typed-error')) break;
    await new Promise(resolve => setTimeout(resolve, 5));
  }

  return { messages, rootEl, consoleEl, createdUrls, revokedUrls, executedScripts };
}

test('typedFrameSrcdoc emits strict CSP, escapes </script, avoids unsafe-eval, and executes in EvalError-enforced VM', async () => {
  const { run } = loadCurriculumContext();
  const typedFrameSrcdoc = run('typedFrameSrcdoc');
  assert.equal(typeof typedFrameSrcdoc, 'function');

  const userJs = 'console.log("</script><img src=x onerror=alert(1)>");\nconst upper = "</SCRIPT>";';
  const html = typedFrameSrcdoc({
    js: userJs,
    jsx: false,
    hook: '__typedPlayback',
    runId: 7
  });

  assert.ok(html.includes(EXPECTED_CSP), 'srcdoc must contain exact strict CSP meta tag');
  assert.ok(html.includes('id="typed-root"'), 'srcdoc must contain #typed-root');
  assert.ok(html.includes('id="typed-console"'), 'srcdoc must contain #typed-console');
  assert.ok(!html.includes('vendor/react/'), 'non-JSX srcdoc must not reference vendor/react/');
  assert.ok(!/\bnew\s+Function\b/.test(html), 'srcdoc must not use new Function under CSP without unsafe-eval');
  assert.ok(!/\beval\s*\(/.test(html), 'srcdoc must not use eval under CSP without unsafe-eval');

  const scriptCloseMatches = html.match(/<\/script/gi) || [];
  assert.equal(scriptCloseMatches.length, 1, 'only the final closing </script> tag may match </script');
  assert.ok(html.endsWith('</script>'), 'srcdoc must end with closing </script>');

  const scriptStart = html.indexOf('<script>') + '<script>'.length;
  const scriptEnd = html.lastIndexOf('</script>');
  const scriptBody = html.slice(scriptStart, scriptEnd);
  assert.doesNotThrow(() => new vm.Script(scriptBody), 'generated inline script must parse cleanly');

  const result = await runFrameSrcdocWithoutUnsafeEval(html);
  assert.deepEqual(result.messages, [
    { kind: 'typed-console', id: 7, text: '</script><img src=x onerror=alert(1)>' },
    { kind: 'typed-done', id: 7 }
  ]);
  assert.equal(result.createdUrls.length, 1);
  assert.deepEqual(result.revokedUrls, result.createdUrls, 'created blob URL must be revoked after load');
});

test('typedFrameSrcdoc with jsx: true mints in-frame blob: URLs from reactSources and executes without unsafe-eval', async () => {
  const { run } = loadCurriculumContext();
  const typedFrameSrcdoc = run('typedFrameSrcdoc');

  const reactSources = [
    'globalThis.React = { createElement: Comp => Comp() };',
    'globalThis.ReactDOM = { createRoot: el => ({ render: node => { el.rendered = node; } }) };'
  ];
  const html = typedFrameSrcdoc({
    js: 'exports.App = function App() { return { ok: true }; };',
    jsx: true,
    hook: '__lessonPlayback',
    runId: 3,
    componentName: 'App',
    reactSources
  });

  assert.ok(html.includes(EXPECTED_CSP), 'JSX srcdoc must contain exact strict CSP meta tag');
  assert.ok(!html.includes('vendor/react/'), 'JSX srcdoc must never reference relative vendor/react/ paths');
  assert.ok(!/\bnew\s+Function\b/.test(html), 'JSX srcdoc must not use new Function');
  assert.ok(!/\beval\s*\(/.test(html), 'JSX srcdoc must not use eval');
  assert.ok(html.includes('URL.createObjectURL'), 'JSX srcdoc must mint blob: URLs inside the iframe');
  assert.ok(html.includes('App'), 'JSX srcdoc must reference extracted componentName');

  const result = await runFrameSrcdocWithoutUnsafeEval(html);
  assert.deepEqual(result.messages, [{ kind: 'typed-done', id: 3 }]);
  assert.deepEqual(JSON.parse(JSON.stringify(result.rootEl.rendered)), { ok: true });
  assert.equal(result.createdUrls.length, 3, 'should mint blob URLs for react, react-dom, and compiled JS');
  assert.deepEqual(result.revokedUrls, result.createdUrls, 'all in-frame blob URLs must be revoked');
  assert.equal(result.executedScripts[0], reactSources[0]);
  assert.equal(result.executedScripts[1], reactSources[1]);
});

test('typedFrameSrcdoc uses collision-free hook parameter so const __typedPlayback does not collide', async () => {
  const { run } = loadCurriculumContext();
  const typedFrameSrcdoc = run('typedFrameSrcdoc');

  const html = typedFrameSrcdoc({
    js: 'const __typedPlayback = 42; console.log(__typedPlayback);',
    jsx: false,
    hook: '__lessonPlayback',
    runId: 9
  });

  const result = await runFrameSrcdocWithoutUnsafeEval(html);
  assert.deepEqual(result.messages, [
    { kind: 'typed-console', id: 9, text: '42' },
    { kind: 'typed-done', id: 9 }
  ]);

  const badHtml = typedFrameSrcdoc({
    js: 'const broken = (;',
    jsx: false,
    hook: '__lessonPlayback',
    runId: 10
  });
  const badResult = await runFrameSrcdocWithoutUnsafeEval(badHtml);
  assert.equal(badResult.messages.length, 1);
  assert.equal(badResult.messages[0].kind, 'typed-error');
  assert.equal(badResult.messages[0].id, 10);
  assert.deepEqual(badResult.revokedUrls, badResult.createdUrls, 'blob URL must be revoked even on syntax error');
});

test('loadReactScriptSources fetches vendor/react texts into cached Promise and clears cache on rejection', async () => {
  const fetchedPaths = [];
  let parentCreateObjectUrlCalls = 0;
  const { run } = createPlaygroundContext({
    fetchImpl: async path => {
      fetchedPaths.push(path);
      return {
        ok: true,
        text: async () => `// stub for ${path}`
      };
    },
    urlStub: {
      createObjectURL() {
        parentCreateObjectUrlCalls++;
        return 'blob:unexpected';
      }
    }
  });

  const loadReactScriptSources = run('loadReactScriptSources');
  assert.equal(typeof loadReactScriptSources, 'function');

  const p1 = loadReactScriptSources();
  const p2 = loadReactScriptSources();
  assert.equal(p1, p2, 'concurrent calls must share cached Promise');

  const sources = await p1;
  assert.deepEqual([...sources], [
    '// stub for vendor/react/react.production.min.js',
    '// stub for vendor/react/react-dom.production.min.js'
  ]);
  assert.equal(parentCreateObjectUrlCalls, 0, 'parent must not mint blob URLs');
  assert.deepEqual(fetchedPaths, [
    'vendor/react/react.production.min.js',
    'vendor/react/react-dom.production.min.js'
  ]);

  const cachedSources = await loadReactScriptSources();
  assert.deepEqual(cachedSources, sources);
  assert.equal(fetchedPaths.length, 2, 'cached calls must not re-fetch');

  let failOnce = true;
  const retryFetches = [];
  const retryCtx = createPlaygroundContext({
    fetchImpl: async path => {
      retryFetches.push(path);
      if (failOnce) {
        return { ok: false, status: 503, text: async () => 'Service Unavailable' };
      }
      return { ok: true, text: async () => `// recovered ${path}` };
    }
  });

  const loadRetry = retryCtx.run('loadReactScriptSources');
  await assert.rejects(() => loadRetry(), /React runtime unavailable/);
  failOnce = false;

  const recoveredSources = await loadRetry();
  assert.deepEqual([...recoveredSources], [
    '// recovered vendor/react/react.production.min.js',
    '// recovered vendor/react/react-dom.production.min.js'
  ]);
  assert.equal(retryFetches.length, 4, 'cache must clear after rejection so retries fetch again');
});

test('bindTypedPlayground sets sandbox="allow-scripts allow-forms", embeds reactSources for JSX, and aborts message listener via AbortSignal', async () => {
  const fetched = [];
  let parentCreateObjectUrlCalls = 0;
  class FakeWorker {
    postMessage(payload) {
      queueMicrotask(() => {
        this.onmessage?.({
          data: { code: `exports.Demo = function Demo(){ return null; }; // ${payload.jsx}` }
        });
      });
    }
    terminate() {}
  }

  const { run, stubs, addListenerCalls, createdFrames } = createPlaygroundContext({
    fetchImpl: async path => {
      fetched.push(path);
      return { ok: true, text: async () => `/* react-bundle:${path} */` };
    },
    WorkerImpl: FakeWorker,
    urlStub: {
      createObjectURL() {
        parentCreateObjectUrlCalls++;
        return 'blob:unexpected';
      }
    }
  });

  const source = 'export function Demo() { return null; }';
  const codeEl = stubs.document.querySelector('#typed-code');
  const outEl = stubs.document.querySelector('[data-typed-output]');
  const runBtn = stubs.document.querySelector('[data-typed-run]');
  codeEl.value = source;

  const controller = new AbortController();
  run('bindTypedPlayground')(source, true, 'lesson.demo', { signal: controller.signal });

  const messageRegistration = addListenerCalls.find(call => call.type === 'message');
  assert.ok(messageRegistration, 'bindTypedPlayground must register a window message listener');
  assert.equal(messageRegistration.options?.signal, controller.signal, 'must pass options.signal to addEventListener');

  await runBtn.onclick();

  assert.equal(createdFrames.length, 1, 'running playground must create an iframe');
  const frame = createdFrames[0];
  assert.equal(frame.getAttribute('sandbox'), 'allow-scripts allow-forms', 'iframe must enforce sandbox="allow-scripts allow-forms"');
  assert.ok(frame.srcdoc.includes(EXPECTED_CSP), 'iframe srcdoc must include exact CSP');
  assert.ok(frame.srcdoc.includes('/* react-bundle:vendor/react/react.production.min.js */'));
  assert.ok(frame.srcdoc.includes('/* react-bundle:vendor/react/react-dom.production.min.js */'));
  assert.ok(frame.srcdoc.includes('URL.createObjectURL'), 'JSX iframe srcdoc must create blob URLs inside iframe');
  assert.equal(parentCreateObjectUrlCalls, 0, 'parent must not mint blob URLs');
  assert.equal(fetched.length, 2);

  const traceEvent = new Event('message');
  traceEvent.source = frame.contentWindow;
  traceEvent.data = {
    kind: 'typed-trace',
    id: 1,
    trace: { frames: [{ file: 'example.ts', line: 1, scope: 'Demo', caption: 'Function entered', values: {}, before: {}, added: [] }] }
  };
  stubs.window.dispatchEvent(traceEvent);

  const beforeEvent = new Event('message');
  beforeEvent.source = frame.contentWindow;
  beforeEvent.data = { kind: 'typed-console', id: 1, text: 'hello before abort' };
  stubs.window.dispatchEvent(beforeEvent);
  assert.equal(outEl.textContent, 'hello before abort');

  const doneEvent = new Event('message');
  doneEvent.source = frame.contentWindow;
  doneEvent.data = { kind: 'typed-done', id: 1 };
  stubs.window.dispatchEvent(doneEvent);
  assert.equal(
    stubs.document.querySelector('[data-typed-status]').textContent,
    'Run complete. Step through what changed.'
  );

  controller.abort();

  const afterEvent = new Event('message');
  afterEvent.source = frame.contentWindow;
  afterEvent.data = { kind: 'typed-console', id: 1, text: 'should be ignored' };
  stubs.window.dispatchEvent(afterEvent);
  assert.equal(outEl.textContent, 'hello before abort', 'aborted listener must ignore subsequent messages');

  const afterErrorEvent = new Event('message');
  afterErrorEvent.source = frame.contentWindow;
  afterErrorEvent.data = { kind: 'typed-error', id: 1, line: 1, error: 'ignored error' };
  stubs.window.dispatchEvent(afterErrorEvent);
  assert.equal(outEl.textContent, 'hello before abort', 'aborted listener must ignore typed-error messages');

  // Also ensure non-JSX playground without options works and does not fetch React
  const tsCtx = createPlaygroundContext({
    fetchImpl: async () => { throw new Error('should not fetch React for non-JSX'); },
    WorkerImpl: FakeWorker
  });
  const tsCode = tsCtx.stubs.document.querySelector('#typed-code');
  const tsRunBtn = tsCtx.stubs.document.querySelector('[data-typed-run]');
  tsCode.value = 'const n: number = 42;';
  tsCtx.run('bindTypedPlayground')('const n: number = 42;', false, 'lesson.ts');
  await tsRunBtn.onclick();

  assert.equal(tsCtx.createdFrames.length, 1);
  assert.equal(tsCtx.createdFrames[0].getAttribute('sandbox'), 'allow-scripts allow-forms');
  assert.ok(tsCtx.createdFrames[0].srcdoc.includes(EXPECTED_CSP));
  assert.ok(!tsCtx.createdFrames[0].srcdoc.includes('vendor/react/'));
});

function createDomStubsForEditor() {
  const stubs = createBrowserStubs();
  const windowEvents = new EventTarget();
  stubs.window.addEventListener = (type, listener, options) => windowEvents.addEventListener(type, listener, options);
  stubs.window.removeEventListener = (type, listener, options) => windowEvents.removeEventListener(type, listener, options);
  stubs.window.dispatchEvent = event => windowEvents.dispatchEvent(event);

  function matchesSimple(el, part) {
    if (!el || el.nodeType !== 1) return false;
    let rest = part.trim();
    if (!rest) return false;
    const tagMatch = rest.match(/^[a-zA-Z][\w-]*/);
    if (tagMatch) {
      if (el.localName !== tagMatch[0].toLowerCase()) return false;
      rest = rest.slice(tagMatch[0].length);
    }
    while (rest) {
      if (rest[0] === '#') {
        const m = rest.slice(1).match(/^[\w-]+/);
        if (!m || el.id !== m[0]) return false;
        rest = rest.slice(1 + m[0].length);
      } else if (rest[0] === '.') {
        const m = rest.slice(1).match(/^[\w-]+/);
        if (!m || !el.classList.contains(m[0])) return false;
        rest = rest.slice(1 + m[0].length);
      } else if (rest[0] === '[') {
        const close = rest.indexOf(']');
        if (close < 0) return false;
        const inner = rest.slice(1, close);
        const eq = inner.indexOf('=');
        if (eq < 0) {
          if (!el.hasAttribute(inner.trim())) return false;
        } else {
          const attr = inner.slice(0, eq).trim();
          const val = inner.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
          if (el.getAttribute(attr) !== val) return false;
        }
        rest = rest.slice(close + 1);
      } else {
        return false;
      }
    }
    return true;
  }

  function matchesSelector(el, selector) {
    const groups = String(selector).split(',').map(s => s.trim()).filter(Boolean);
    return groups.some(group => {
      const parts = group.split(/\s+/).filter(Boolean);
      if (!parts.length || !matchesSimple(el, parts[parts.length - 1])) return false;
      let cur = el.parentNode;
      for (let i = parts.length - 2; i >= 0; i--) {
        while (cur && !matchesSimple(cur, parts[i])) cur = cur.parentNode;
        if (!cur) return false;
        cur = cur.parentNode;
      }
      return true;
    });
  }

  function walk(root, predicate, out = []) {
    for (const child of root.children || []) {
      if (predicate(child)) out.push(child);
      walk(child, predicate, out);
    }
    return out;
  }

  function makeEl(tagName = 'div') {
    const attrs = new Map();
    const classes = new Set();
    const listeners = new Map();
    let textVal = '';
    const el = {
      nodeType: 1,
      tagName: String(tagName).toUpperCase(),
      localName: String(tagName).toLowerCase(),
      parentNode: null,
      get parentElement() { return el.parentNode?.nodeType === 1 ? el.parentNode : null; },
      children: [],
      childNodes: [],
      style: {},
      dataset: {},
      value: '',
      selectionStart: 0,
      selectionEnd: 0,
      scrollTop: 0,
      scrollHeight: 0,
      clientHeight: 0,
      rows: 0,
      hidden: false,
      disabled: false,
      focused: false,
      onclick: null,
      onchange: null,
      oninput: null,
      srcdoc: '',
      contentWindow: {},
      get id() { return attrs.get('id') || ''; },
      set id(v) { attrs.set('id', String(v)); },
      get className() { return [...classes].join(' '); },
      set className(v) {
        classes.clear();
        for (const c of String(v || '').split(/\s+/).filter(Boolean)) classes.add(c);
      },
      classList: {
        add(...names) { for (const n of names) if (n) classes.add(String(n)); },
        remove(...names) { for (const n of names) classes.delete(String(n)); },
        toggle(n, force) {
          const has = classes.has(n);
          const next = force === undefined ? !has : Boolean(force);
          if (next) classes.add(n); else classes.delete(n);
          return next;
        },
        contains(n) { return classes.has(String(n)); }
      },
      get textContent() {
        if (el.childNodes.length === 0) return textVal;
        return el.childNodes.map(c => c.textContent ?? '').join('');
      },
      set textContent(v) {
        textVal = String(v ?? '');
        for (const child of el.children) child.parentNode = null;
        el.children = [];
        el.childNodes = [];
      },
      setAttribute(name, val) {
        const k = String(name);
        const s = String(val);
        attrs.set(k, s);
        if (k === 'class') el.className = s;
        if (k.startsWith('data-')) {
          const camel = k.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
          el.dataset[camel] = s;
        }
      },
      getAttribute(name) {
        const k = String(name);
        if (k === 'class') return el.className || null;
        if (k.startsWith('data-')) {
          const camel = k.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
          if (camel in el.dataset) return String(el.dataset[camel]);
        }
        return attrs.has(k) ? attrs.get(k) : null;
      },
      hasAttribute(name) {
        return el.getAttribute(name) !== null;
      },
      removeAttribute(name) {
        const k = String(name);
        attrs.delete(k);
        if (k.startsWith('data-')) {
          const camel = k.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
          delete el.dataset[camel];
        }
      },
      addEventListener(type, fn, opts) {
        const signal = typeof opts === 'object' ? opts?.signal : undefined;
        if (signal?.aborted) return;
        const entry = { fn, once: Boolean(typeof opts === 'object' && opts?.once), opts };
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(entry);
        signal?.addEventListener('abort', () => {
          const arr = listeners.get(type);
          if (!arr) return;
          const idx = arr.indexOf(entry);
          if (idx >= 0) arr.splice(idx, 1);
        }, { once: true });
      },
      removeEventListener(type, fn) {
        const arr = listeners.get(type);
        if (!arr) return;
        const idx = arr.findIndex(e => e.fn === fn);
        if (idx >= 0) arr.splice(idx, 1);
      },
      dispatchEvent(event) {
        Object.defineProperty(event, 'target', { value: el, configurable: true });
        const arr = [...(listeners.get(event.type) || [])];
        for (const entry of arr) {
          if (entry.once) el.removeEventListener(event.type, entry.fn);
          entry.fn.call(el, event);
        }
        if (event.type === 'click' && typeof el.onclick === 'function') el.onclick(event);
        if (event.type === 'input' && typeof el.oninput === 'function') el.oninput(event);
        if (event.type === 'change' && typeof el.onchange === 'function') el.onchange(event);
        return !event.defaultPrevented;
      },
      setSelectionRange(start, end) {
        el.selectionStart = start;
        el.selectionEnd = end;
      },
      focus() { el.focused = true; },
      blur() { el.focused = false; },
      click() { el.dispatchEvent(new Event('click', { bubbles: true, cancelable: true })); },
      closest(sel) {
        let cur = el;
        while (cur) {
          if (matchesSelector(cur, sel)) return cur;
          cur = cur.parentNode;
        }
        return null;
      },
      querySelector(sel) { return walk(el, n => matchesSelector(n, sel))[0] || null; },
      querySelectorAll(sel) { return walk(el, n => matchesSelector(n, sel)); },
      append(...nodes) {
        for (const node of nodes) {
          if (typeof node === 'string') {
            el.childNodes.push({ nodeType: 3, textContent: node, parentNode: el });
            continue;
          }
          node.remove?.();
          node.parentNode = el;
          el.children.push(node);
          el.childNodes.push(node);
        }
      },
      prepend(...nodes) {
        const items = nodes.map(n => typeof n === 'string' ? { nodeType: 3, textContent: n, parentNode: el } : n);
        for (const n of items) {
          if (n.nodeType === 1) { n.remove?.(); n.parentNode = el; }
        }
        el.children.unshift(...items.filter(n => n.nodeType === 1));
        el.childNodes.unshift(...items);
      },
      before(...nodes) {
        if (!el.parentNode) return;
        const p = el.parentNode;
        const items = nodes.map(n => typeof n === 'string' ? { nodeType: 3, textContent: n, parentNode: p } : n);
        for (const n of items) {
          if (n.nodeType === 1) { n.remove?.(); n.parentNode = p; }
        }
        const ci = p.children.indexOf(el);
        const ni = p.childNodes.indexOf(el);
        p.children.splice(ci >= 0 ? ci : 0, 0, ...items.filter(n => n.nodeType === 1));
        p.childNodes.splice(ni >= 0 ? ni : 0, 0, ...items);
      },
      after(...nodes) {
        if (!el.parentNode) return;
        const p = el.parentNode;
        const items = nodes.map(n => typeof n === 'string' ? { nodeType: 3, textContent: n, parentNode: p } : n);
        for (const n of items) {
          if (n.nodeType === 1) { n.remove?.(); n.parentNode = p; }
        }
        const ci = p.children.indexOf(el);
        const ni = p.childNodes.indexOf(el);
        p.children.splice(ci >= 0 ? ci + 1 : p.children.length, 0, ...items.filter(n => n.nodeType === 1));
        p.childNodes.splice(ni >= 0 ? ni + 1 : p.childNodes.length, 0, ...items);
      },
      replaceChildren(...nodes) {
        for (const c of el.children) c.parentNode = null;
        el.children = [];
        el.childNodes = [];
        textVal = '';
        el.append(...nodes);
      },
      replaceWith(...nodes) {
        if (!el.parentNode) return;
        el.before(...nodes);
        el.remove();
      },
      remove() {
        if (!el.parentNode) return;
        const p = el.parentNode;
        p.children = p.children.filter(c => c !== el);
        p.childNodes = p.childNodes.filter(c => c !== el);
        el.parentNode = null;
      },
      showModal() { el.open = true; },
      close() { el.open = false; }
    };
    return el;
  }

  const body = makeEl('body');
  const fallbackCache = new Map();
  stubs.document.body = body;
  stubs.document.documentElement = makeEl('html');
  stubs.document.head = makeEl('head');
  stubs.document.createElement = tag => makeEl(tag);
  stubs.document.createTextNode = text => ({ nodeType: 3, textContent: String(text) });
  stubs.document.createDocumentFragment = () => makeEl('fragment');
  stubs.document.querySelector = sel => {
    const found = body.querySelector(sel);
    if (found) return found;
    if (!fallbackCache.has(sel)) fallbackCache.set(sel, makeEl('div'));
    return fallbackCache.get(sel);
  };
  stubs.document.querySelectorAll = sel => body.querySelectorAll(sel);
  stubs.document.getElementById = id => stubs.document.querySelector('#' + id);

  return { stubs, makeEl, body };
}

test('editor-ui pure helpers: lineNumbersText, lineOffset, and applyIndentEdit', () => {
  const { run } = loadCurriculumContext();
  const lineNumbersText = run('lineNumbersText');
  const lineOffset = run('lineOffset');
  const applyIndentEdit = run('applyIndentEdit');

  assert.equal(lineNumbersText('a\nb\nc'), '1\n2\n3');
  assert.equal(lineNumbersText(''), '1');
  assert.equal(lineNumbersText('one\r\ntwo\r\nthree'), '1\n2\n3');

  assert.deepEqual({ ...lineOffset('first\nsecond\nthird', 2) }, { start: 6, end: 12 });
  assert.deepEqual({ ...lineOffset('first\nsecond\nthird', 0) }, { start: 0, end: 5 });
  assert.deepEqual({ ...lineOffset('first\nsecond\nthird', 99) }, { start: 13, end: 18 });
  assert.deepEqual({ ...lineOffset('', 1) }, { start: 0, end: 0 });

  assert.deepEqual({ ...applyIndentEdit('a\nb', 0, 0, false) }, {
    value: '  a\nb',
    selectionStart: 2,
    selectionEnd: 2
  });

  const multiIndent = applyIndentEdit('a\nb\nc', 0, 3, false);
  assert.equal(multiIndent.value, '  a\n  b\nc');
  assert.equal(multiIndent.selectionStart, 0);
  assert.equal(multiIndent.selectionEnd, 7);

  const partialIndent = applyIndentEdit('a\nb\nc', 1, 3, false);
  assert.equal(partialIndent.value, '  a\n  b\nc');
  assert.equal(partialIndent.selectionStart, 3);
  assert.equal(partialIndent.selectionEnd, 7);

  const multiOutdent = applyIndentEdit('  a\n b\nc', 0, 8, true);
  assert.equal(multiOutdent.value, 'a\nb\nc');
  assert.equal(multiOutdent.selectionStart, 0);
  assert.equal(multiOutdent.selectionEnd, 5);

  assert.deepEqual({ ...applyIndentEdit('a\nb', 0, 3, true) }, {
    value: 'a\nb',
    selectionStart: 0,
    selectionEnd: 3
  });
});

test('enhanceCodeEditor enforces non-trapping Tab/Esc accessibility, Ctrl/Cmd+Enter run, reset, and focusLine', () => {
  const { stubs, makeEl, body } = createDomStubsForEditor();
  const { run } = loadCurriculumContext([], stubs);
  const enhanceCodeEditor = run('enhanceCodeEditor');

  const safeNoop = enhanceCodeEditor(null);
  assert.equal(safeNoop.getTabMode(), 'navigate');
  assert.doesNotThrow(() => {
    safeNoop.updateGutter();
    safeNoop.highlightLine(2);
    safeNoop.clearError();
    safeNoop.focusLine(2);
    safeNoop.reset();
    safeNoop.destroy();
  });

  const host = makeEl('section');
  const textarea = makeEl('textarea');
  textarea.id = 'demo-code';
  textarea.value = 'first\nsecond\nthird';
  const statusEl = makeEl('span');
  statusEl.setAttribute('role', 'status');
  host.append(textarea, statusEl);
  body.append(host);

  let runCalls = 0;
  let inputEvents = 0;
  textarea.addEventListener('input', () => { inputEvents++; });

  const controller = new AbortController();
  const api = enhanceCodeEditor(textarea, {
    starter: 'first\nsecond\nthird',
    draftKey: 'demo.draft',
    onRun: () => { runCalls++; },
    statusEl,
    showReset: true,
    signal: controller.signal
  });

  const shell = host.querySelector('.code-editor-shell');
  assert.ok(shell, 'textarea must be wrapped in .code-editor-shell');
  assert.ok(shell.querySelector('.editor-toolbar'), '.editor-toolbar must exist');
  const gutter = shell.querySelector('.editor-gutter');
  assert.ok(gutter, '.editor-gutter must exist');
  assert.equal(gutter.getAttribute('aria-hidden'), 'true');
  assert.equal(gutter.children.length, 3);
  assert.equal(shell.querySelector('.editor-body').children.includes(textarea), true);

  assert.equal(api.getTabMode(), 'navigate', 'must start in navigate mode so Tab never traps focus');
  const tabInNav = new Event('keydown', { cancelable: true });
  tabInNav.key = 'Tab';
  textarea.dispatchEvent(tabInNav);
  assert.equal(tabInNav.defaultPrevented, false, 'Tab in navigate mode must NOT preventDefault');
  assert.equal(textarea.value, 'first\nsecond\nthird');

  const escToIndent = new Event('keydown', { cancelable: true });
  escToIndent.key = 'Escape';
  textarea.dispatchEvent(escToIndent);
  assert.equal(api.getTabMode(), 'indent');
  const liveStatus = shell.querySelector('[role="status"]');
  assert.match(liveStatus.textContent, /indent/i);

  textarea.setSelectionRange(0, 0);
  const tabInIndent = new Event('keydown', { cancelable: true });
  tabInIndent.key = 'Tab';
  textarea.dispatchEvent(tabInIndent);
  assert.equal(tabInIndent.defaultPrevented, true, 'Tab in indent mode must preventDefault');
  assert.equal(textarea.value, '  first\nsecond\nthird');
  assert.equal(textarea.selectionStart, 2);
  assert.equal(textarea.selectionEnd, 2);

  const shiftTab = new Event('keydown', { cancelable: true });
  shiftTab.key = 'Tab';
  shiftTab.shiftKey = true;
  textarea.dispatchEvent(shiftTab);
  assert.equal(shiftTab.defaultPrevented, true);
  assert.equal(textarea.value, 'first\nsecond\nthird');

  const escToNav = new Event('keydown', { cancelable: true });
  escToNav.key = 'Escape';
  textarea.dispatchEvent(escToNav);
  assert.equal(api.getTabMode(), 'navigate');
  assert.match(liveStatus.textContent, /focus/i);

  const tabAfterEsc = new Event('keydown', { cancelable: true });
  tabAfterEsc.key = 'Tab';
  textarea.dispatchEvent(tabAfterEsc);
  assert.equal(tabAfterEsc.defaultPrevented, false, 'Tab after second Esc must leave editor without trapping focus');

  const ctrlEnter = new Event('keydown', { cancelable: true });
  ctrlEnter.key = 'Enter';
  ctrlEnter.ctrlKey = true;
  textarea.dispatchEvent(ctrlEnter);
  assert.equal(ctrlEnter.defaultPrevented, true);
  assert.equal(runCalls, 1);

  const metaEnter = new Event('keydown', { cancelable: true });
  metaEnter.key = 'Enter';
  metaEnter.metaKey = true;
  textarea.dispatchEvent(metaEnter);
  assert.equal(runCalls, 2);

  api.focusLine(2);
  assert.equal(textarea.focused, true);
  assert.equal(textarea.selectionStart, 6);
  assert.equal(textarea.selectionEnd, 12);
  assert.equal(gutter.children[1].classList.contains('editor-error-line'), true);

  textarea.value = 'changed';
  api.updateGutter();
  assert.equal(gutter.children.length, 1);
  const beforeResetEvents = inputEvents;
  stubs.localStorage.setItem('demo.draft', 'changed');
  api.reset();
  assert.equal(textarea.value, 'first\nsecond\nthird');
  assert.equal(inputEvents, beforeResetEvents + 1);
  assert.equal(gutter.children.length, 3);
  assert.equal(gutter.children[1].classList.contains('editor-error-line'), false);
  assert.equal(stubs.localStorage.getItem('demo.draft'), null);
  assert.match(statusEl.textContent, /restored/i);

  controller.abort();
  const ctrlEnterAfterAbort = new Event('keydown', { cancelable: true });
  ctrlEnterAfterAbort.key = 'Enter';
  ctrlEnterAfterAbort.ctrlKey = true;
  textarea.dispatchEvent(ctrlEnterAfterAbort);
  assert.equal(runCalls, 2, 'aborted signal must detach editor keydown listeners');
});

function mountMockPlayback(makeEl, container) {
  const panel = makeEl('section');
  panel.className = 'python-playback';
  const loc = makeEl('strong'); loc.setAttribute('data-py-location', '');
  const step = makeEl('span'); step.setAttribute('data-py-step', '');
  const source = makeEl('ol'); source.className = 'py-executed-source';
  const event = makeEl('p'); event.className = 'py-event';
  const vars = makeEl('dl'); vars.className = 'py-variables';
  const printed = makeEl('pre'); printed.className = 'py-printed';
  const back = makeEl('button'); back.setAttribute('data-py-back', '');
  const play = makeEl('button'); play.setAttribute('data-py-play', '');
  const next = makeEl('button'); next.setAttribute('data-py-next', '');
  const slider = makeEl('input'); slider.setAttribute('data-py-position', '');
  const stale = makeEl('p'); stale.className = 'trace-stale';
  const limit = makeEl('p'); limit.className = 'py-limit';
  panel.append(stale, loc, step, source, event, vars, printed, back, play, next, slider, limit);
  container.append(panel);
  return { panel, play };
}

test('playgrounds integrate enhanceCodeEditor, single Reset button, and clickable [data-jump-line] errors', async () => {
  // 1. TypeScript / React playground (code-recorder.js)
  let workerMode = 'compile-error';
  class MockWorker {
    postMessage() {
      queueMicrotask(() => {
        if (workerMode === 'compile-error') {
          this.onmessage?.({ data: { error: 'Type mismatch', line: 2 } });
        } else {
          this.onmessage?.({ data: { code: 'console.log("ok");' } });
        }
      });
    }
    terminate() {}
  }
  const tsDom = createDomStubsForEditor();
  tsDom.stubs.Worker = MockWorker;
  tsDom.stubs.bindDraft = (field, key) => {
    field.value = tsDom.stubs.localStorage.getItem(key) ?? field.value;
    field.addEventListener('input', () => tsDom.stubs.localStorage.setItem(key, field.value));
  };
  const tsSection = tsDom.makeEl('section');
  tsSection.className = 'road-reading typed-playground';
  const tsCode = tsDom.makeEl('textarea');
  tsCode.id = 'typed-code';
  tsCode.value = 'const a = 1;\nconst b: number = "bad";\nconst c = 3;';
  const tsRun = tsDom.makeEl('button');
  tsRun.setAttribute('data-typed-run', '');
  const tsStatus = tsDom.makeEl('span');
  tsStatus.setAttribute('data-typed-status', '');
  const tsOut = tsDom.makeEl('pre');
  tsOut.setAttribute('data-typed-output', '');
  const tsRunner = tsDom.makeEl('div');
  tsRunner.setAttribute('data-typed-runner', '');
  tsSection.append(tsCode, tsRun, tsStatus, tsOut, tsRunner);
  const { play: tsPlayBtn } = mountMockPlayback(tsDom.makeEl, tsSection);
  tsDom.body.append(tsSection);

  const tsCtx = loadCurriculumContext([], tsDom.stubs);
  const starterTs = tsCode.value;
  tsCtx.run('bindTypedPlayground')(starterTs, false, 'lesson.ts');

  assert.ok(tsSection.querySelector('.code-editor-shell'), 'typed playground must mount .code-editor-shell');
  assert.ok(tsSection.querySelector('[data-editor-reset]'), 'typed playground must expose reset button');

  await tsRun.onclick();
  const jumpBtn = tsOut.querySelector('[data-jump-line]');
  assert.ok(jumpBtn, 'TypeScript compile error must render clickable [data-jump-line] button');
  assert.equal(jumpBtn.dataset.jumpLine, '2');
  assert.equal(tsSection.querySelector('.editor-gutter').children[1].classList.contains('editor-error-line'), true);
  assert.equal(tsPlayBtn.textContent, 'Replay trace', 'playback.finish() must settle single-frame compile error');
  assert.equal(tsPlayBtn.disabled, true);
  jumpBtn.click();
  assert.equal(tsCode.focused, true);
  assert.equal(tsCode.selectionStart, 13);
  assert.equal(tsCode.selectionEnd, 37);

  // Also test runtime typed-error message renders clickable [data-jump-line]
  workerMode = 'runtime';
  await tsRun.onclick();
  const frame = tsRunner.querySelector('iframe');
  const errEvt = new Event('message');
  errEvt.source = frame.contentWindow;
  errEvt.data = { kind: 'typed-error', id: 2, line: 3, error: 'ReferenceError: boom' };
  tsDom.stubs.window.dispatchEvent(errEvt);
  const runtimeJump = tsOut.querySelector('[data-jump-line]');
  assert.ok(runtimeJump, 'typed-error with line must render clickable [data-jump-line] button');
  assert.equal(runtimeJump.dataset.jumpLine, '3');
  assert.equal(tsSection.querySelector('.editor-gutter').children[2].classList.contains('editor-error-line'), true);

  // 2. HTML editor (app.js): single Reset button (#reset-code) and no duplicate toolbar Reset
  const htmlDom = createDomStubsForEditor();
  htmlDom.stubs.location.search = '?view=plan';
  htmlDom.stubs.fetch = async () => ({ ok: false, text: async () => '' });
  const htmlCtx = loadCurriculumContext(['player.js', 'app.js'], htmlDom.stubs);
  const htmlWrap = htmlDom.makeEl('div');
  const htmlCode = htmlDom.makeEl('textarea');
  htmlCode.id = 'code';
  const htmlRun = htmlDom.makeEl('button');
  htmlRun.id = 'run';
  const htmlReset = htmlDom.makeEl('button');
  htmlReset.id = 'reset-code';
  const htmlStatus = htmlDom.makeEl('span');
  htmlStatus.id = 'run-status';
  const htmlFrame = htmlDom.makeEl('iframe');
  htmlFrame.id = 'output';
  htmlWrap.append(htmlCode, htmlRun, htmlReset, htmlStatus, htmlFrame);
  mountMockPlayback(htmlDom.makeEl, htmlWrap);
  htmlDom.body.append(htmlWrap);

  htmlCtx.run('bindEditor')('<p>hi</p>\n<p>there</p>', 'draft.html', false);
  assert.ok(htmlWrap.querySelector('.code-editor-shell'), 'HTML editor must mount .code-editor-shell');
  assert.equal(htmlWrap.querySelectorAll('[data-editor-reset]').length, 0, 'HTML editor must NOT render duplicate Reset button when #reset-code exists');
  htmlCode.value = 'edited';
  htmlCode.dispatchEvent(new Event('input', { bubbles: true }));
  assert.equal(htmlWrap.querySelector('.editor-gutter').children.length, 1);
  htmlReset.click();
  assert.equal(htmlCode.value, '<p>hi</p>\n<p>there</p>');
  assert.equal(htmlWrap.querySelector('.editor-gutter').children.length, 2);

  // 3. JS/SQL lab (roadmap-labs.js) & Python lab (python-playground.js)
  const labDom = createDomStubsForEditor();
  labDom.stubs.bindDraft = (field, key) => {
    field.value = labDom.stubs.localStorage.getItem(key) ?? field.value;
    field.addEventListener('input', () => labDom.stubs.localStorage.setItem(key, field.value));
  };
  const labCtx = loadCurriculumContext([], labDom.stubs);
  const labSec = labDom.makeEl('section');
  const labCode = labDom.makeEl('textarea');
  labCode.id = 'lab-code';
  const labCase = labDom.makeEl('select');
  labCase.id = 'lab-case';
  labCase.value = '0';
  const labInput = labDom.makeEl('pre');
  labInput.id = 'lab-input';
  const labRun = labDom.makeEl('button');
  labRun.id = 'lab-run';
  const labTest = labDom.makeEl('button');
  labTest.id = 'lab-test';
  const labLog = labDom.makeEl('pre');
  labLog.id = 'lab-log';
  labSec.append(labCase, labInput, labCode, labRun, labTest, labLog);
  mountMockPlayback(labDom.makeEl, labSec);
  labDom.body.append(labSec);

  labCtx.run('bindTopicLab')({
    language: 'JavaScript',
    starter: 'async function solve(input) {\n  return input;\n}',
    cases: [[1, 1]]
  }, 'topic.js');
  assert.ok(labSec.querySelector('.code-editor-shell'));
  const labResetBtn = labSec.querySelector('[data-editor-reset]');
  assert.ok(labResetBtn, 'topic lab must render Reset starter button');
  labCode.value = 'broken';
  labResetBtn.click();
  assert.equal(labCode.value, 'async function solve(input) {\n  return input;\n}');

  // Verify JS Run case { error, line } resolves firstErrorLine, highlights gutter, and jumps on click
  labDom.stubs.document.head.append = scriptEl => {
    if (String(scriptEl.src).includes('acorn')) {
      vm.runInContext(readFileSync(new URL('../vendor/acorn/acorn.js', import.meta.url), 'utf8'), labCtx.ctx);
    }
    queueMicrotask(() => scriptEl.onload?.());
  };
  const origLabBodyAppend = labDom.body.append.bind(labDom.body);
  labDom.body.append = (...nodes) => {
    origLabBodyAppend(...nodes);
    for (const node of nodes) {
      if (node?.localName === 'iframe') {
        node.contentWindow = {
          postMessage() {
            queueMicrotask(() => {
              const errMsg = new Event('message');
              errMsg.source = node.contentWindow;
              errMsg.data = { error: 'ReferenceError: missingVar is not defined', line: 2 };
              labDom.stubs.window.dispatchEvent(errMsg);
            });
          }
        };
        queueMicrotask(() => node.onload?.());
      }
    }
  };
  labCode.value = 'async function solve(input) {\n  return missingVar;\n}';
  labCode.dispatchEvent(new Event('input', { bubbles: true }));
  await labRun.onclick();
  const jsJump = labLog.querySelector('[data-jump-line]');
  assert.ok(jsJump, 'JS Run case error must render clickable [data-jump-line] button');
  assert.equal(jsJump.dataset.jumpLine, '2');
  assert.equal(labSec.querySelector('.editor-gutter').children[1].classList.contains('editor-error-line'), true);
  jsJump.click();
  assert.equal(labCode.focused, true);
  assert.equal(labCode.selectionStart, 30);
  assert.equal(labCode.selectionEnd, 50);

  // Verify SQL Run case trace error line resolution, gutter highlight, and [data-jump-line] focus/select
  class SqlErrorWorker {
    postMessage() {
      queueMicrotask(() => {
        this.onmessage?.({
          data: {
            trace: {
              frames: [{ file: 'example.sql', line: 2, scope: 'SQLite', caption: 'SQLite error: no such table: missing_table', values: {}, before: {}, added: [] }]
            }
          }
        });
        this.onmessage?.({ data: { error: 'no such table: missing_table' } });
      });
    }
    terminate() {}
  }
  const sqlDom = createDomStubsForEditor();
  sqlDom.stubs.Worker = SqlErrorWorker;
  sqlDom.stubs.bindDraft = (field, key) => {
    field.value = sqlDom.stubs.localStorage.getItem(key) ?? field.value;
    field.addEventListener('input', () => sqlDom.stubs.localStorage.setItem(key, field.value));
  };
  const sqlCtx = loadCurriculumContext([], sqlDom.stubs);
  const sqlSec = sqlDom.makeEl('section');
  const sqlCode = sqlDom.makeEl('textarea');
  sqlCode.id = 'lab-code';
  const sqlCase = sqlDom.makeEl('select');
  sqlCase.id = 'lab-case';
  sqlCase.value = '0';
  const sqlInput = sqlDom.makeEl('pre');
  sqlInput.id = 'lab-input';
  const sqlRun = sqlDom.makeEl('button');
  sqlRun.id = 'lab-run';
  const sqlTest = sqlDom.makeEl('button');
  sqlTest.id = 'lab-test';
  const sqlLog = sqlDom.makeEl('pre');
  sqlLog.id = 'lab-log';
  sqlSec.append(sqlCase, sqlInput, sqlCode, sqlRun, sqlTest, sqlLog);
  mountMockPlayback(sqlDom.makeEl, sqlSec);
  sqlDom.body.append(sqlSec);

  sqlCtx.run('bindTopicLab')({
    language: 'SQLite',
    title: 'Tables',
    starter: 'SELECT id\nFROM missing_table\nORDER BY id;',
    cases: [['', [[1]]]]
  }, 'topic.sql');
  await sqlRun.onclick();
  const sqlJump = sqlLog.querySelector('[data-jump-line]');
  assert.ok(sqlJump, 'SQL Run case error must render clickable [data-jump-line] button');
  assert.equal(sqlJump.dataset.jumpLine, '2');
  assert.equal(sqlSec.querySelector('.editor-gutter').children[1].classList.contains('editor-error-line'), true);
  sqlJump.click();
  assert.equal(sqlCode.focused, true);
  assert.equal(sqlCode.selectionStart, 10);
  assert.equal(sqlCode.selectionEnd, 28);

  // Python lab keeps #lab-input clean and enhances #lab-code
  class PyErrorWorker {
    postMessage() {
      queueMicrotask(() => {
        this.onmessage?.({
          data: {
            text: 'Traceback (most recent call last):\n  File "lesson.py", line 2, in solve\nZeroDivisionError: division by zero',
            failed: true
          }
        });
      });
    }
    terminate() {}
  }
  const pyDom = createDomStubsForEditor();
  pyDom.stubs.Worker = PyErrorWorker;
  pyDom.stubs.bindDraft = (field, key) => {
    field.value = pyDom.stubs.localStorage.getItem(key) ?? field.value;
    field.addEventListener('input', () => pyDom.stubs.localStorage.setItem(key, field.value));
  };
  const pyCtx = loadCurriculumContext([], pyDom.stubs);
  const pySec = pyDom.makeEl('section');
  const pyCode = pyDom.makeEl('textarea');
  pyCode.id = 'lab-code';
  const pySample = pyDom.makeEl('textarea');
  pySample.id = 'lab-input';
  const pyRun = pyDom.makeEl('button');
  pyRun.id = 'lab-run';
  const pyTest = pyDom.makeEl('button');
  pyTest.id = 'lab-test';
  const pyStop = pyDom.makeEl('button');
  pyStop.id = 'lab-stop';
  const pyLog = pyDom.makeEl('pre');
  pyLog.id = 'lab-log';
  pySec.append(pyCode, pySample, pyRun, pyTest, pyStop, pyLog);
  mountMockPlayback(pyDom.makeEl, pySec);
  pyDom.body.append(pySec);

  pyCtx.run('bindPythonLab')({
    language: 'Python',
    starter: 'def solve(x):\n    return x',
    sample: 'print(solve(1))',
    tests: 'assert solve(1) == 1',
    hint: 'Return x'
  }, 'topic.py');
  assert.equal(pySec.querySelectorAll('.code-editor-shell').length, 1, 'only #lab-code should be wrapped, keeping #lab-input clean');
  assert.ok(pySec.querySelector('[data-editor-reset]'));
  pyCode.value = 'def solve(x):\n    pass';
  pySec.querySelector('[data-editor-reset]').click();
  assert.equal(pyCode.value, 'def solve(x):\n    return x');

  // Toolbar Tab button click toggles tabMode cleanly as well
  const tabBtn = pySec.querySelector('.editor-tab-toggle');
  assert.equal(tabBtn.getAttribute('aria-pressed'), 'false');
  tabBtn.click();
  assert.equal(tabBtn.getAttribute('aria-pressed'), 'true');
  tabBtn.click();
  assert.equal(tabBtn.getAttribute('aria-pressed'), 'false');

  // Python error traceback renders clickable [data-jump-line] button
  pyRun.click();
  await new Promise(resolve => setTimeout(resolve, 10));
  const pyJump = pyLog.querySelector('[data-jump-line]');
  assert.ok(pyJump, 'Python error traceback must render [data-jump-line] button');
  assert.equal(pyJump.dataset.jumpLine, '2');
  assert.equal(pySec.querySelector('.editor-gutter').children[1].classList.contains('editor-error-line'), true);
  pyJump.click();
  assert.equal(pyCode.focused, true);
  assert.equal(pyCode.selectionStart, 14);
  assert.equal(pyCode.selectionEnd, 26);
});

function createRouterTestEnv({ extraFiles = ['router.js'], locationInit } = {}) {
  const dom = createDomStubsForEditor();
  if (locationInit) Object.assign(dom.stubs.location, locationInit);

  const documentEvents = new EventTarget();
  const windowEvents = new EventTarget();
  const docListenerCalls = [];
  const winListenerCalls = [];

  dom.stubs.document.addEventListener = (type, listener, options) => {
    docListenerCalls.push({ type, listener, options });
    documentEvents.addEventListener(type, listener, options);
  };
  dom.stubs.document.removeEventListener = (type, listener, options) => {
    documentEvents.removeEventListener(type, listener, options);
  };
  dom.stubs.document.dispatchEvent = event => documentEvents.dispatchEvent(event);

  dom.stubs.window.addEventListener = (type, listener, options) => {
    winListenerCalls.push({ type, listener, options });
    windowEvents.addEventListener(type, listener, options);
  };
  dom.stubs.window.removeEventListener = (type, listener, options) => {
    windowEvents.removeEventListener(type, listener, options);
  };
  dom.stubs.window.dispatchEvent = event => windowEvents.dispatchEvent(event);

  const appendedScripts = [];
  const origHeadAppend = dom.stubs.document.head.append.bind(dom.stubs.document.head);
  dom.stubs.document.head.append = (...nodes) => {
    origHeadAppend(...nodes);
    for (const node of nodes) {
      if (node?.localName === 'script') {
        appendedScripts.push(node.src || node.getAttribute?.('src') || '');
        queueMicrotask(() => node.onload?.());
      }
    }
  };

  // Build minimal DOM shell matching index.html for app.js tests
  const header = dom.makeEl('header');
  const nav = dom.makeEl('nav');
  for (const [id, href] of [
    ['plan-link', '?view=plan'],
    ['catalog-link', '?view=all'],
    ['path-link', '?path=web'],
    ['roadmap-link', '?view=roadmap'],
    ['online-link', '?view=online'],
    ['saved-link', '?view=saved']
  ]) {
    const a = dom.makeEl('a');
    a.id = id;
    a.setAttribute('href', href);
    if (id === 'saved-link') {
      const count = dom.makeEl('span');
      count.id = 'saved-count';
      count.textContent = '0';
      a.append(count);
    }
    nav.append(a);
  }
  const tools = dom.makeEl('div'); tools.className = 'tools';
  const syncLink = dom.makeEl('a'); syncLink.id = 'sync-link'; syncLink.className = 'tool-link'; syncLink.setAttribute('href', '?view=sync'); syncLink.textContent = 'Sync';
  const searchOpen = dom.makeEl('button'); searchOpen.id = 'search-open';
  const themeBtn = dom.makeEl('button'); themeBtn.id = 'theme';
  tools.append(syncLink, searchOpen, themeBtn);
  header.append(nav, tools);

  const mainEl = dom.makeEl('main');
  mainEl.id = 'main';
  mainEl.className = 'wrap';
  mainEl.setAttribute('tabindex', '-1');
  const focusCalls = [];
  const origFocus = mainEl.focus.bind(mainEl);
  mainEl.focus = opts => {
    focusCalls.push(opts);
    origFocus();
  };

  const finder = dom.makeEl('dialog'); finder.id = 'finder';
  finder.showModal = () => { finder.open = true; finder.setAttribute('open', ''); };
  finder.close = () => { finder.open = false; finder.removeAttribute('open'); };
  const origDocQuerySelector = dom.stubs.document.querySelector;
  dom.stubs.document.querySelector = sel => sel === 'dialog[open]' ? dom.body.querySelector(sel) : origDocQuerySelector(sel);
  const closeSearch = dom.makeEl('button'); closeSearch.id = 'close-search';
  const findQuery = dom.makeEl('input'); findQuery.id = 'find-query';
  const findList = dom.makeEl('div'); findList.id = 'find-list';
  finder.append(closeSearch, findQuery, findList);

  dom.body.append(header, mainEl, finder);

  const loaded = loadCurriculumContext(extraFiles, dom.stubs);
  return {
    ...loaded,
    dom,
    mainEl,
    nav,
    finder,
    findQuery,
    findList,
    focusCalls,
    appendedScripts,
    docListenerCalls,
    winListenerCalls
  };
}

test('router.js isInternalSpaLink classifies internal SPA queries vs external, hash, download, target, and modifier clicks', () => {
  const { run } = createRouterTestEnv();
  const isInternalSpaLink = run('isInternalSpaLink');
  assert.equal(typeof isInternalSpaLink, 'function');

  const makeAnchor = (href, attrs = {}) => ({
    href,
    target: attrs.target || '',
    getAttribute(name) {
      if (name === 'href') return href;
      if (name === 'target') return attrs.target ?? null;
      return Object.hasOwn(attrs, name) ? attrs[name] : null;
    },
    hasAttribute(name) {
      return name in attrs && attrs[name] !== false && attrs[name] !== null;
    }
  });

  assert.equal(isInternalSpaLink(makeAnchor('?view=roadmap')), true);
  assert.equal(isInternalSpaLink(makeAnchor('?course=react&lesson=1&step=2')), true);
  assert.equal(isInternalSpaLink(makeAnchor('?')), true);
  assert.equal(isInternalSpaLink(makeAnchor('https://orbit.school/?view=plan'), undefined, 'https://orbit.school/'), true);

  assert.equal(isInternalSpaLink(makeAnchor('https://oblicum.com/training/online/html')), false);
  assert.equal(isInternalSpaLink(makeAnchor('#outline')), false);
  assert.equal(isInternalSpaLink(makeAnchor('?view=roadmap', { target: '_blank' })), false);
  assert.equal(isInternalSpaLink(makeAnchor('?view=roadmap', { download: '' })), false);
  assert.equal(isInternalSpaLink(makeAnchor('?view=roadmap'), { ctrlKey: true, button: 0 }), false);
  assert.equal(isInternalSpaLink(makeAnchor('?view=roadmap'), { metaKey: true, button: 0 }), false);
  assert.equal(isInternalSpaLink(makeAnchor('?view=roadmap'), { shiftKey: true, button: 0 }), false);
  assert.equal(isInternalSpaLink(makeAnchor('?view=roadmap'), { altKey: true, button: 0 }), false);
  assert.equal(isInternalSpaLink(makeAnchor('?view=roadmap'), { button: 1 }), false);
  assert.equal(isInternalSpaLink(makeAnchor('?view=roadmap'), { defaultPrevented: true, button: 0 }), false);
});

test('router.js parseRouteParams merges file: #filters= cleanly and preserves search params', () => {
  const { run } = createRouterTestEnv();
  const parseRouteParams = run('parseRouteParams');
  assert.equal(typeof parseRouteParams, 'function');

  const merged = parseRouteParams('?path=web', '#filters=q%3Dcss%26level%3Dintermediate', 'file:');
  assert.equal(merged.get('path'), 'web');
  assert.equal(merged.get('q'), 'css');
  assert.equal(merged.get('level'), 'intermediate');

  const httpParams = parseRouteParams('?path=web', '#filters=q%3Dcss%26level%3Dintermediate', 'https:');
  assert.equal(httpParams.get('path'), 'web');
  assert.equal(httpParams.get('q'), null);
  assert.equal(httpParams.get('level'), null);
});

test('router.js ensureScripts deduplicates script tags in sequential order and resolves immediately for loaded VM globals', async () => {
  const { run, appendedScripts, dom } = createRouterTestEnv();
  const ensureScripts = run('ensureScripts');
  const LAZY_CURRICULUM_SCRIPTS = run('LAZY_CURRICULUM_SCRIPTS');

  assert.equal(Array.isArray(LAZY_CURRICULUM_SCRIPTS), true);
  assert.equal(LAZY_CURRICULUM_SCRIPTS.length, 48);
  assert.equal(LAZY_CURRICULUM_SCRIPTS[0], 'roadmap-content.js');
  assert.equal(LAZY_CURRICULUM_SCRIPTS[LAZY_CURRICULUM_SCRIPTS.length - 1], 'player.js');

  await ensureScripts(['a.js', 'b.js']);
  await ensureScripts(['a.js', 'b.js']);
  assert.deepEqual(appendedScripts, ['a.js', 'b.js'], 'calling ensureScripts twice must append each script only once in order');

  // Concurrent calls must also deduplicate
  await Promise.all([
    ensureScripts(['c.js', 'd.js']),
    ensureScripts(['c.js', 'd.js'])
  ]);
  assert.deepEqual(appendedScripts, ['a.js', 'b.js', 'c.js', 'd.js']);

  // Existing curriculum globals in test VM must resolve without creating <script> tags
  const beforeVmCheck = appendedScripts.length;
  await ensureScripts(LAZY_CURRICULUM_SCRIPTS);
  assert.deepEqual(
    appendedScripts.slice(beforeVmCheck),
    ['player.js'],
    'only player.js (not in ALL_CURRICULUM_FILES) should be appended'
  );
  await ensureScripts(LAZY_CURRICULUM_SCRIPTS);
  assert.equal(appendedScripts.length, beforeVmCheck + 1, 'second call must not append player.js again');
  assert.equal(dom.stubs.document.head.children.filter(el => el.localName === 'script').length, 5);

  // Failed script load clears cache so retry appends a fresh <script> tag
  let failOnce = true;
  dom.stubs.document.head.append = (...nodes) => {
    for (const node of nodes) {
      if (node?.localName === 'script') {
        appendedScripts.push(node.src || '');
        queueMicrotask(() => {
          if (failOnce) {
            failOnce = false;
            node.onerror?.();
          } else {
            node.onload?.();
          }
        });
      }
    }
  };
  await assert.rejects(() => ensureScripts(['flaky.js']), /Failed to load script/);
  await ensureScripts(['flaky.js']);
  assert.deepEqual(appendedScripts.slice(-2), ['flaky.js', 'flaky.js']);
});

function mountMockTracePanel(makeEl, container) {
  const tp = makeEl('section'); tp.className = 'trace-panel';
  const tb = makeEl('div'); tb.className = 'trace-board';
  const tc = makeEl('p'); tc.className = 'trace-caption';
  const ts = makeEl('code'); ts.className = 'trace-statement';
  const tcnt = makeEl('span'); tcnt.className = 'trace-count';
  const tplay = makeEl('button'); tplay.setAttribute('data-trace-play', '');
  const tprev = makeEl('button'); tprev.setAttribute('data-trace-prev', '');
  const tnext = makeEl('button'); tnext.setAttribute('data-trace-next', '');
  const tprog = makeEl('div'); tprog.className = 'trace-progress';
  const tform = makeEl('form'); tform.className = 'trace-edit';
  const tin = makeEl('input'); tin.id = 'trace-input';
  const tmsg = makeEl('small');
  tform.append(tin, tmsg);
  const tq = makeEl('div'); tq.className = 'trace-question';
  tp.append(tb, tc, ts, tcnt, tplay, tprev, tnext, tprog, tform, tq);
  container.append(tp);
  return { tp, tplay };
}

test('router.js nextRouteSignal and navigateTo abort previous route signals so keydown/message/visibilitychange listeners never accumulate', async () => {
  const env = createRouterTestEnv({ extraFiles: ['router.js', 'player.js', 'app.js'] });
  const { run, stubs, mainEl, nav, focusCalls } = env;
  mountMockTracePanel(env.dom.makeEl, mainEl);

  const nextRouteSignal = run('nextRouteSignal');
  const currentRouteSignal = run('currentRouteSignal');
  const navigateTo = run('navigateTo');
  assert.equal(typeof nextRouteSignal, 'function');
  assert.equal(typeof currentRouteSignal, 'function');
  assert.equal(typeof navigateTo, 'function');

  // Direct AbortSignal lifecycle test
  let keyHits = 0;
  let msgHits = 0;
  const sig1 = nextRouteSignal();
  assert.equal(sig1.aborted, false);
  stubs.document.addEventListener('keydown', () => { keyHits++; }, { signal: sig1 });
  stubs.window.addEventListener('message', () => { msgHits++; }, { signal: sig1 });

  const sig2 = nextRouteSignal();
  assert.equal(sig1.aborted, true, 'first AbortSignal must abort when nextRouteSignal is called again');
  assert.equal(sig2.aborted, false, 'active AbortSignal must remain un-aborted');
  stubs.document.addEventListener('keydown', () => { keyHits++; }, { signal: sig2 });
  stubs.window.addEventListener('message', () => { msgHits++; }, { signal: sig2 });

  stubs.document.dispatchEvent(new Event('keydown'));
  stubs.window.dispatchEvent(new Event('message'));
  assert.equal(keyHits, 1, 'keydown listener must fire only once for the active route');
  assert.equal(msgHits, 1, 'message listener must fire only once for the active route');

  // Full SPA route transitions across lessons and views via navigateTo
  await navigateTo('?course=modern-web-development&lesson=1&step=1');
  const lessonSig1 = currentRouteSignal();
  assert.equal(lessonSig1.aborted, false);
  assert.equal(mainEl.classList.contains('player-wrap'), true);
  assert.deepEqual({ ...focusCalls.at(-1) }, { preventScroll: true });
  assert.equal(nav.querySelector('#catalog-link').getAttribute('aria-current'), 'page', 'a lesson stays under Courses');
  assert.equal(nav.querySelector('#path-link').getAttribute('aria-current'), null);

  await navigateTo('?course=modern-web-development&lesson=1&step=2');
  assert.equal(lessonSig1.aborted, true, 'navigating to next step must abort previous lesson signal');
  const lessonSig2 = currentRouteSignal();
  assert.equal(lessonSig2.aborted, false);

  // Dispatch ArrowRight once — should advance from step=2 to step=3 ONLY ONCE, never skip to step=4
  const arrow = new Event('keydown', { cancelable: true });
  arrow.key = 'ArrowRight';
  stubs.document.dispatchEvent(arrow);
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.match(stubs.location.search, /\bstep=3\b/);

  // Transition back to ?path=web: player-wrap class and #catalog-link aria-current must clear
  await navigateTo('?path=web');
  assert.equal(mainEl.classList.contains('player-wrap'), false);
  assert.equal(nav.querySelector('#catalog-link').getAttribute('aria-current'), null);
  assert.equal(nav.querySelector('#path-link').getAttribute('aria-current'), 'page');

  // Click interception: internal SPA link prevents default & navigates; #outline and external links do not
  const spaLink = env.dom.makeEl('a');
  spaLink.setAttribute('href', '?view=roadmap');
  nav.append(spaLink);
  const spaClick = new Event('click', { bubbles: true, cancelable: true });
  Object.defineProperty(spaClick, 'target', { value: spaLink });
  stubs.document.dispatchEvent(spaClick);
  assert.equal(spaClick.defaultPrevented, true);
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(stubs.location.search, '?view=roadmap');
  assert.equal(nav.querySelector('#path-link').getAttribute('aria-current'), 'page');

  const hashLink = env.dom.makeEl('a');
  hashLink.setAttribute('href', '#outline');
  nav.append(hashLink);
  const hashClick = new Event('click', { bubbles: true, cancelable: true });
  Object.defineProperty(hashClick, 'target', { value: hashLink });
  stubs.document.dispatchEvent(hashClick);
  assert.equal(hashClick.defaultPrevented, false);

  const extLink = env.dom.makeEl('a');
  extLink.setAttribute('href', 'https://oblicum.com/training');
  nav.append(extLink);
  const extClick = new Event('click', { bubbles: true, cancelable: true });
  Object.defineProperty(extClick, 'target', { value: extLink });
  stubs.document.dispatchEvent(extClick);
  assert.equal(extClick.defaultPrevented, false);

  // popstate skips non-#filters= hash jumps and renders on route changes
  const beforePopSig = currentRouteSignal();
  stubs.location.hash = '#outline';
  stubs.window.dispatchEvent(new Event('popstate'));
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(currentRouteSignal(), beforePopSig, 'pure #hash popstate must not re-render route');

  stubs.location.search = '?path=web';
  stubs.location.hash = '';
  stubs.window.dispatchEvent(new Event('popstate'));
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(beforePopSig.aborted, true, 'route change on popstate must abort previous signal and re-render');
});

test('navigateTo falls back to file:// #filters= or native navigation when pushState throws', async () => {
  const env = createRouterTestEnv({
    extraFiles: ['router.js', 'player.js', 'app.js'],
    locationInit: {
      href: 'file:///C:/school/index.html',
      origin: 'null',
      protocol: 'file:',
      pathname: '/C:/school/index.html',
      search: '',
      hash: ''
    }
  });
  const nativeAssigned = [];
  env.stubs.location.assign = url => nativeAssigned.push(url);
  env.stubs.history.pushState = (_state, _title, url) => {
    if (String(url).startsWith('?')) throw new Error('SecurityError');
    env.stubs.location.hash = String(url);
  };

  await env.run('navigateTo')('?view=roadmap');
  assert.equal(env.stubs.location.hash, '#filters=view%3Droadmap');
  assert.equal(nativeAssigned.length, 0);
  assert.equal(env.nav.querySelector('#path-link').getAttribute('aria-current'), 'page');

  // If location.search has a conflicting route param that is dropped, falls back natively
  env.stubs.location.search = '?course=react';
  await env.run('navigateTo')('?view=all');
  assert.deepEqual(nativeAssigned, ['?view=all']);
});

test('eager-only boot on ?path=web renders without lazy scripts and lazy-loads on openFinder/view=roadmap', async () => {
  const dom = createDomStubsForEditor();
  dom.stubs.location.search = '?path=web';
  const documentEvents = new EventTarget();
  const windowEvents = new EventTarget();
  dom.stubs.document.addEventListener = (t, l, o) => documentEvents.addEventListener(t, l, o);
  dom.stubs.document.removeEventListener = (t, l, o) => documentEvents.removeEventListener(t, l, o);
  dom.stubs.document.dispatchEvent = e => documentEvents.dispatchEvent(e);
  dom.stubs.window.addEventListener = (t, l, o) => windowEvents.addEventListener(t, l, o);
  dom.stubs.window.removeEventListener = (t, l, o) => windowEvents.removeEventListener(t, l, o);
  dom.stubs.window.dispatchEvent = e => windowEvents.dispatchEvent(e);

  const header = dom.makeEl('header');
  const nav = dom.makeEl('nav');
  for (const id of ['plan-link', 'catalog-link', 'path-link', 'roadmap-link', 'online-link', 'saved-link']) {
    const a = dom.makeEl('a'); a.id = id;
    if (id === 'saved-link') { const c = dom.makeEl('span'); c.id = 'saved-count'; a.append(c); }
    nav.append(a);
  }
  const tools = dom.makeEl('div'); tools.className = 'tools';
  const syncLink = dom.makeEl('a'); syncLink.id = 'sync-link'; syncLink.className = 'tool-link'; syncLink.setAttribute('href', '?view=sync'); syncLink.textContent = 'Sync';
  const searchOpen = dom.makeEl('button'); searchOpen.id = 'search-open';
  const themeBtn = dom.makeEl('button'); themeBtn.id = 'theme';
  tools.append(syncLink, searchOpen, themeBtn);
  header.append(nav, tools);
  const mainEl = dom.makeEl('main'); mainEl.id = 'main'; mainEl.setAttribute('tabindex', '-1');
  const finder = dom.makeEl('dialog'); finder.id = 'finder';
  finder.showModal = () => { finder.open = true; finder.setAttribute('open', ''); };
  finder.close = () => { finder.open = false; finder.removeAttribute('open'); };
  const origDocQuerySelector = dom.stubs.document.querySelector;
  dom.stubs.document.querySelector = sel => sel === 'dialog[open]' ? dom.body.querySelector(sel) : origDocQuerySelector(sel);
  const closeSearch = dom.makeEl('button'); closeSearch.id = 'close-search';
  const findQuery = dom.makeEl('input'); findQuery.id = 'find-query';
  const findList = dom.makeEl('div'); findList.id = 'find-list';
  finder.append(closeSearch, findQuery, findList);
  dom.body.append(header, mainEl, finder);

  const ctx = vm.createContext({
    console, setTimeout, clearTimeout, setInterval, clearInterval,
    URL: globalThis.URL, AbortController: globalThis.AbortController,
    Event: globalThis.Event, CustomEvent: globalThis.CustomEvent,
    performance: globalThis.performance,
    ...dom.stubs
  });

  const appended = [];
  dom.stubs.document.head.append = (...nodes) => {
    for (const node of nodes) {
      if (node?.localName === 'script') {
        const src = node.src;
        appended.push(src);
        const code = readFileSync(new URL('../' + src, import.meta.url), 'utf8');
        vm.runInContext(code, ctx, { filename: src });
        queueMicrotask(() => node.onload?.());
      }
    }
  };

  for (const file of ['catalog.js', 'lessons.js', 'workshops.js', 'web-topics.js', 'online-courses.js', 'course-path.js', 'editor-ui.js', 'router.js', 'app.js']) {
    const code = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    vm.runInContext(code, ctx, { filename: file });
  }

  // Initial ?path=web boot must NOT append any lazy scripts
  assert.equal(appended.length, 0);
  assert.equal(vm.runInContext('courses.length', ctx), 21);
  assert.ok(mainEl.innerHTML.includes('<h1>Learning path</h1>'));
  assert.equal(nav.querySelector('#path-link').getAttribute('aria-current'), 'page');

  // Opening Search awaits ensureScripts(LAZY_CURRICULUM_SCRIPTS) and finds all 33 courses
  await vm.runInContext('openFinder()', ctx);
  assert.deepEqual(appended, [...vm.runInContext('LAZY_CURRICULUM_SCRIPTS', ctx)]);
  assert.equal(vm.runInContext('courses.length', ctx), 33);
  findQuery.value = 'stacks';
  findQuery.oninput();
  assert.ok(findList.innerHTML.includes('Stacks'));
});

test('openFinder awaits ensureScripts and searches all 27 courses; worked example, trace panel & labs clean up on abort', async () => {
  const env = createRouterTestEnv({ extraFiles: ['router.js', 'player.js', 'app.js'] });
  const { run, dom, finder, findQuery, findList, stubs } = env;

  // openFinder populates all 27 courses and 258+ topics cleanly
  await run('openFinder')();
  assert.equal(finder.open, true);
  findQuery.value = 'stacks';
  findQuery.oninput();
  assert.ok(findList.innerHTML.includes('Stacks'), 'search must find lazy roadmap topics');

  // bindWorkedExample cleans up visibilitychange/pagehide/timers on route abort
  const controller = new AbortController();
  const workedHost = dom.makeEl('section');
  workedHost.className = 'worked-demo';
  const phases = dom.makeEl('div'); phases.className = 'worked-phases';
  const btnP0 = dom.makeEl('button'); btnP0.setAttribute('data-phase-index', '0');
  const btnP1 = dom.makeEl('button'); btnP1.setAttribute('data-phase-index', '1');
  phases.append(btnP0, btnP1);
  const caption = dom.makeEl('p'); caption.className = 'worked-caption';
  const playBtn = dom.makeEl('button'); playBtn.setAttribute('data-work-play', '');
  workedHost.append(phases, caption, playBtn);
  dom.body.append(workedHost);

  const beforeVisCalls = env.docListenerCalls.filter(c => c.type === 'visibilitychange').length;
  run('bindWorkedExample')({
    title: 'Demo',
    labels: ['A'],
    phases: ['One', 'Two'],
    notes: ['First', 'Second'],
    lanes: [['a1', 'a2']]
  }, { signal: controller.signal });
  const visEntry = env.docListenerCalls.slice(beforeVisCalls).find(c => c.type === 'visibilitychange');
  assert.equal(visEntry?.options?.signal, controller.signal, 'bindWorkedExample must bind visibilitychange with route signal');

  playBtn.onclick();
  assert.equal(playBtn.textContent, 'Pause');
  controller.abort();
  stubs.document.hidden = true;
  stubs.document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(playBtn.textContent, 'Pause', 'aborted visibilitychange listener must not fire');

  // bindTracePanel cleans up IntersectionObserver, timers, visibilitychange & pagehide on route abort
  const traceCtrl = new AbortController();
  let observerDisconnected = false;
  let observedTarget = null;
  stubs.IntersectionObserver = class {
    observe(target) { observedTarget = target; }
    disconnect() { observerDisconnected = true; }
  };
  const traceEnv = createRouterTestEnv({ extraFiles: ['router.js', 'player.js', 'app.js'] });
  traceEnv.ctx.IntersectionObserver = stubs.IntersectionObserver;
  const { tp, tplay } = mountMockTracePanel(traceEnv.dom.makeEl, traceEnv.dom.body);

  const beforeTraceVis = traceEnv.docListenerCalls.filter(c => c.type === 'visibilitychange').length;
  traceEnv.run('bindTracePanel')({
    title: 'Trace Demo',
    format: 'JSON',
    initial: [1, 2],
    build: () => [],
    frames: [
      { caption: 'Step 1', statement: 'x = 1', rows: [{ label: 'Values', values: [1], active: [0] }] },
      { caption: 'Step 2', statement: 'x = 2', rows: [{ label: 'Values', values: [2], active: [0] }] }
    ]
  }, { signal: traceCtrl.signal });
  assert.equal(observedTarget, tp);
  const traceVis = traceEnv.docListenerCalls.slice(beforeTraceVis).find(c => c.type === 'visibilitychange');
  assert.equal(traceVis?.options?.signal, traceCtrl.signal);
  tplay.onclick();
  assert.equal(tplay.textContent, 'Pause');
  traceCtrl.abort();
  assert.equal(observerDisconnected, true, 'aborting trace panel signal must disconnect IntersectionObserver');

  // bindPythonLab terminates active worker & clears pagehide on abort
  let terminated = 0;
  class HangingPyWorker {
    postMessage() {}
    terminate() { terminated++; }
  }
  const pyCtrl = new AbortController();
  const pyEnv = createRouterTestEnv({ extraFiles: ['router.js', 'player.js', 'app.js'] });
  pyEnv.ctx.Worker = HangingPyWorker;
  const pySec = pyEnv.dom.makeEl('section');
  const pyCode = pyEnv.dom.makeEl('textarea'); pyCode.id = 'lab-code';
  const pyIn = pyEnv.dom.makeEl('textarea'); pyIn.id = 'lab-input';
  const pyRun = pyEnv.dom.makeEl('button'); pyRun.id = 'lab-run';
  const pyTest = pyEnv.dom.makeEl('button'); pyTest.id = 'lab-test';
  const pyStop = pyEnv.dom.makeEl('button'); pyStop.id = 'lab-stop';
  const pyLog = pyEnv.dom.makeEl('pre'); pyLog.id = 'lab-log';
  pySec.append(pyCode, pyIn, pyRun, pyTest, pyStop, pyLog);
  mountMockPlayback(pyEnv.dom.makeEl, pySec);
  pyEnv.dom.body.append(pySec);

  pyEnv.run('bindPythonLab')({
    language: 'Python',
    starter: 'def f(): pass',
    sample: 'f()',
    tests: 'assert True',
    hint: 'ok'
  }, 'py.abort', { signal: pyCtrl.signal });
  pyRun.onclick();
  assert.equal(terminated, 0);
  pyCtrl.abort();
  assert.equal(terminated, 1, 'aborting Python lab signal must terminate active worker');
});

function createMockCacheStorage({ baseHref = 'https://orbit.school/', fetchImpl } = {}) {
  const stores = new Map();
  const normalizeUrl = req => {
    const raw = typeof req === 'string' ? req : req?.url;
    return baseHref ? new URL(String(raw), baseHref).href : String(raw);
  };
  const makeCache = map => ({
    async match(req, opts = {}) {
      const key = normalizeUrl(req);
      if (map.has(key)) return map.get(key);
      if (opts?.ignoreSearch) {
        const clean = key.split('?')[0];
        for (const [k, v] of map.entries()) {
          if (k.split('?')[0] === clean) return v;
        }
      }
      return undefined;
    },
    async put(req, res) {
      map.set(normalizeUrl(req), res);
    },
    async addAll(urls) {
      for (const u of urls) {
        const target = normalizeUrl(u);
        const res = fetchImpl ? await fetchImpl(target) : { ok: true, status: 200, url: target, clone() { return this; } };
        if (!res || !res.ok) throw new Error(`Failed to fetch ${target}`);
        map.set(target, res);
      }
    },
    async keys() {
      return [...map.keys()].map(url => ({ url }));
    },
    async delete(req) {
      return map.delete(normalizeUrl(req));
    }
  });

  return {
    stores,
    cachesApi: {
      async open(name) {
        if (!stores.has(name)) stores.set(name, new Map());
        return makeCache(stores.get(name));
      },
      async has(name) {
        return stores.has(name);
      },
      async keys() {
        return [...stores.keys()];
      },
      async delete(name) {
        return stores.delete(name);
      }
    }
  };
}

test('registerServiceWorker skips file: and missing serviceWorker, and registers sw.js on https:', async () => {
  const { run } = loadCurriculumContext(['offline-cache.js']);
  const registerServiceWorker = run('registerServiceWorker');
  assert.equal(typeof registerServiceWorker, 'function');

  let registerCalls = [];
  const swNav = {
    serviceWorker: {
      async register(path) {
        registerCalls.push(path);
        return { scope: 'https://orbit.school/' };
      }
    }
  };

  assert.equal(await registerServiceWorker(swNav, { protocol: 'file:' }), null);
  assert.equal(registerCalls.length, 0, 'file: protocol must never call serviceWorker.register');

  assert.equal(await registerServiceWorker({}, { protocol: 'https:' }), null);
  assert.equal(await registerServiceWorker(null, { protocol: 'https:' }), null);

  const reg = await registerServiceWorker(swNav, { protocol: 'https:' });
  assert.deepEqual(registerCalls, ['sw.js']);
  assert.deepEqual(reg, { scope: 'https://orbit.school/' });

  const failingNav = {
    serviceWorker: {
      async register() {
        throw new Error('Registration blocked');
      }
    }
  };
  assert.equal(await registerServiceWorker(failingNav, { protocol: 'https:' }), null);
});

test('offlineCacheManager handles missing APIs/file: safely, counts status, precaches missing vendor URLs with progress, and clears cache', async () => {
  const { run } = loadCurriculumContext(['offline-cache.js']);
  const offlineCacheManager = run('offlineCacheManager');
  assert.equal(typeof offlineCacheManager, 'function');

  // Graceful degradation when caches/serviceWorker are absent or on file:
  const fileMgr = offlineCacheManager({
    cachesApi: createMockCacheStorage().cachesApi,
    fetchImpl: async () => { throw new Error('must not fetch on file:'); },
    navigatorObj: { serviceWorker: {} },
    locationObj: { protocol: 'file:' }
  });
  assert.equal(fileMgr.isSupported(), false);
  const fileStatus = await fileMgr.getOfflineStatus();
  assert.equal(fileStatus.supported, false);
  assert.equal(fileStatus.cached, 0);
  assert.equal(fileStatus.total, 0);
  const filePrecache = await fileMgr.precacheAllVendorAssets();
  assert.equal(filePrecache.downloaded, 0);
  assert.equal(await fileMgr.clearRuntimeCache(), false);

  const noCachesMgr = offlineCacheManager({
    cachesApi: null,
    fetchImpl: null,
    navigatorObj: { serviceWorker: {} },
    locationObj: { protocol: 'https:' }
  });
  assert.equal(noCachesMgr.isSupported(), false);
  assert.equal((await noCachesMgr.getOfflineStatus()).cached, 0);
  assert.equal(await noCachesMgr.clearRuntimeCache(), false);

  const noSwMgr = offlineCacheManager({
    cachesApi: createMockCacheStorage().cachesApi,
    fetchImpl: null,
    navigatorObj: {},
    locationObj: { protocol: 'https:' }
  });
  assert.equal(noSwMgr.isSupported(), false);

  // Full workflow with mocked caches + fetch
  const manifestEntries = [
    'vendor/acorn/acorn.js',
    'vendor/react/react.production.min.js',
    'vendor/pyodide/pyodide.js'
  ];
  const fetchedUrls = [];
  const { cachesApi, stores } = createMockCacheStorage({ baseHref: null });
  const preCache = await cachesApi.open('orbit-vendor-v1');
  await preCache.put('vendor/acorn/acorn.js', { ok: true, body: 'cached-acorn', clone() { return this; } });

  const mgr = offlineCacheManager({
    cachesApi,
    navigatorObj: { serviceWorker: {} },
    locationObj: { protocol: 'https:', href: 'https://orbit.school/' },
    fetchImpl: async url => {
      fetchedUrls.push(url);
      if (url === 'vendor-manifest.json') {
        return { ok: true, json: async () => manifestEntries };
      }
      return { ok: true, status: 200, body: `downloaded:${url}`, clone() { return this; } };
    }
  });

  assert.equal(mgr.isSupported(), true);

  const before = await mgr.getOfflineStatus();
  assert.equal(before.supported, true);
  assert.equal(before.cached, 1);
  assert.equal(before.total, 3);
  assert.equal(before.ready, false);

  fetchedUrls.length = 0;
  const progressEvents = [];
  const summary = await mgr.precacheAllVendorAssets(p => progressEvents.push(p));

  assert.deepEqual(fetchedUrls, [
    'vendor-manifest.json',
    'vendor/react/react.production.min.js',
    'vendor/pyodide/pyodide.js'
  ], 'already-cached vendor/acorn/acorn.js must be skipped');
  assert.equal(progressEvents.length, 3);
  assert.equal(progressEvents.at(-1).completed, 3);
  assert.equal(progressEvents.at(-1).total, 3);
  assert.equal(summary.cached, 3);
  assert.equal(summary.total, 3);
  assert.equal(summary.downloaded, 2);
  assert.equal(summary.skipped, 1);
  assert.equal(summary.failed, 0);

  const after = await mgr.getOfflineStatus();
  assert.equal(after.cached, 3);
  assert.equal(after.total, 3);
  assert.equal(after.ready, true);

  assert.equal(await mgr.clearRuntimeCache(), true);
  assert.equal(stores.has('orbit-vendor-v1'), false);

  const cleared = await mgr.getOfflineStatus();
  assert.equal(cleared.cached, 0);
  assert.equal(cleared.total, 3);
  assert.equal(cleared.ready, false);
});

test('sw.js routes /vendor/ cache-first, app shell stale-while-revalidate with ignoreSearch, ignores POST/cross-origin, and prunes stale caches on activate', async () => {
  const swSource = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

  let failShellFetch = false;
  const networkCalls = [];
  const fetchMock = async req => {
    const url = typeof req === 'string' ? req : req.url;
    networkCalls.push(url);
    if (failShellFetch && !url.includes('/vendor/')) {
      throw new Error('Offline');
    }
    return {
      ok: true,
      status: 200,
      body: `fresh:${url}`,
      clone() { return { ...this }; }
    };
  };

  const { cachesApi, stores } = createMockCacheStorage({
    baseHref: 'https://orbit.school/',
    fetchImpl: fetchMock
  });

  const listeners = new Map();
  let claimCalls = 0;
  const reloaded = [];
  let skipWaitingCalls = 0;

  const swScope = {
    console,
    URL: globalThis.URL,
    Promise,
    Set,
    Map,
    Array,
    Object,
    String,
    Boolean,
    location: new URL('https://orbit.school/sw.js'),
    registration: { scope: 'https://orbit.school/' },
    caches: cachesApi,
    fetch: fetchMock,
    clients: {
      async matchAll() {
        return [{ url: 'https://orbit.school/?course=css', navigate(url) { reloaded.push(url); return Promise.resolve(); } }];
      },
      async claim() {
        claimCalls++;
      }
    },
    skipWaiting() {
      skipWaitingCalls++;
      return Promise.resolve();
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    }
  };
  swScope.self = swScope;
  swScope.globalThis = swScope;

  vm.runInNewContext(swSource, swScope, { filename: 'sw.js' });

  // 1. Install caches shell assets into orbit-shell-v21 without downloading vendor/
  const installPromises = [];
  for (const fn of listeners.get('install') || []) {
    fn({ waitUntil(p) { installPromises.push(p); } });
  }
  await Promise.all(installPromises);
  assert.ok(skipWaitingCalls >= 0);

  const shellStore = stores.get('orbit-shell-v21');
  assert.ok(shellStore, 'install must create orbit-shell-v21');
  assert.ok(shellStore.has('https://orbit.school/app.js'), 'install must cache app.js');
  assert.ok(shellStore.has('https://orbit.school/player.css'), 'install must cache player.css');
  assert.equal([...shellStore.keys()].some(k => k.includes('/vendor/')), false, 'install must NOT precache 39.6 MB vendor/');

  // 2. Activate prunes outdated caches while preserving orbit-shell-v21 & orbit-vendor-v1, and calls clients.claim()
  await cachesApi.open('orbit-shell-v0');
  await cachesApi.open('stale-temp-cache');
  await cachesApi.open('orbit-vendor-v1');

  const activatePromises = [];
  for (const fn of listeners.get('activate') || []) {
    fn({ waitUntil(p) { activatePromises.push(p); } });
  }
  await Promise.all(activatePromises);

  assert.equal(stores.has('orbit-shell-v0'), false, 'outdated cache orbit-shell-v0 must be deleted');
  assert.equal(stores.has('stale-temp-cache'), true, 'unrelated caches must be kept');
  assert.equal(stores.has('orbit-shell-v21'), true, 'orbit-shell-v21 must be kept');
  assert.equal(stores.has('orbit-vendor-v1'), true, 'orbit-vendor-v1 must be kept');
  assert.equal(claimCalls, 1, 'activate must call clients.claim()');
  assert.deepEqual(reloaded, ['https://orbit.school/?course=css'], 'a page running the old scripts must reload once');

  function dispatchFetch(request) {
    let responsePromise = null;
    const waitPromises = [];
    const event = {
      request,
      respondWith(p) { responsePromise = Promise.resolve(p); },
      waitUntil(p) { waitPromises.push(Promise.resolve(p)); }
    };
    for (const fn of listeners.get('fetch') || []) fn(event);
    return { responsePromise, waitPromises };
  }

  // 3. Vendor requests route cache-first in orbit-vendor-v1
  networkCalls.length = 0;
  const vendorUrl = 'https://orbit.school/vendor/acorn/acorn.js';
  const v1 = dispatchFetch({ url: vendorUrl, method: 'GET' });
  assert.ok(v1.responsePromise, 'same-origin vendor GET must be intercepted');
  const v1Res = await v1.responsePromise;
  assert.equal(v1Res.body, `fresh:${vendorUrl}`);
  assert.deepEqual(networkCalls, [vendorUrl]);

  networkCalls.length = 0;
  const v2 = dispatchFetch({ url: vendorUrl, method: 'GET' });
  const v2Res = await v2.responsePromise;
  assert.equal(v2Res.body, `fresh:${vendorUrl}`);
  assert.equal(networkCalls.length, 0, 'cached vendor asset must be served cache-first without hitting fetch');

  // 4. App shell requests use stale-while-revalidate + ignoreSearch fallback for ?v= query strings
  networkCalls.length = 0;
  shellStore.set('https://orbit.school/app.js', { ok: true, status: 200, body: 'stale:app.js', clone() { return { ...this }; } });
  const appReqUrl = 'https://orbit.school/app.js?v=code-playback';
  const s1 = dispatchFetch({ url: appReqUrl, method: 'GET' });
  assert.ok(s1.responsePromise, 'same-origin shell GET must be intercepted');
  const s1Res = await s1.responsePromise;
  assert.equal(s1Res.body, 'stale:app.js', 'must serve cached shell asset immediately via ignoreSearch fallback');
  await Promise.all(s1.waitPromises);
  assert.deepEqual(networkCalls, [appReqUrl], 'stale-while-revalidate must revalidate in background');
  assert.equal(shellStore.get(appReqUrl)?.body, `fresh:${appReqUrl}`, 'revalidation must update cache');

  // Offline fallback for ?v= query string
  failShellFetch = true;
  shellStore.set('https://orbit.school/player.css', { ok: true, status: 200, body: 'cached:player.css', clone() { return { ...this }; } });
  const cssOffline = dispatchFetch({ url: 'https://orbit.school/player.css?v=course-plans', method: 'GET' });
  const cssRes = await cssOffline.responsePromise;
  assert.equal(cssRes.body, 'cached:player.css', 'offline ?v= asset must resolve from cache via ignoreSearch');
  await Promise.all(cssOffline.waitPromises);
  failShellFetch = false;

  // 5. Non-GET and cross-origin requests are ignored (pass through)
  const postEvt = dispatchFetch({ url: 'https://orbit.school/api/progress', method: 'POST' });
  assert.equal(postEvt.responsePromise, null, 'POST requests must be ignored');

  const crossEvt = dispatchFetch({ url: 'https://cdn.example.com/lib.js', method: 'GET' });
  assert.equal(crossEvt.responsePromise, null, 'cross-origin requests must be ignored');
});

test('progress.js computes per-course, overall dynamic category, and last-activity progress accurately', () => {
  const stubs = createBrowserStubs();
  const storage = stubs.localStorage;
  storage.setItem('orbit-school.completed.typescript', '[0,2]');
  storage.setItem('orbit.plan.course-typescript.typescript.Narrow a result before using it.check', 'passed');
  storage.setItem('orbit.roadmap.project.v1', '[0,1]');
  storage.setItem('orbit.plan.goal', 'web');
  storage.setItem('orbit.plan.web.last', 'orbit.plan.web.roadmap-javascript.Functions');
  storage.setItem('orbit.plan.web.roadmap-javascript.Functions.step', '3');

  const { run } = loadCurriculumContext([], stubs);
  const getCourseProgress = run('getCourseProgress');
  const getOverallProgress = run('getOverallProgress');
  const getLastActivity = run('getLastActivity');

  assert.deepEqual(
    { ...getCourseProgress('typescript', storage) },
    {
      completedCount: 2,
      totalLessons: 3,
      checkpointsPassed: 1,
      checkpointsTotal: 3,
      percent: 67
    }
  );

  const courses = run('courses');
  const lessons = run('lessons');
  const leadTrackerPhases = run('leadTrackerPhases');
  const expectedWebTotal = courses
    .filter(c => !c.roadmap && !c.online)
    .reduce((sum, c) => sum + lessons[c.slug].length, 0);
  const expectedOnlineTotal = courses
    .filter(c => c.online)
    .reduce((sum, c) => sum + lessons[c.slug].length, 0);
  const expectedRoadmapTotal = courses
    .filter(c => c.roadmap)
    .reduce((sum, c) => sum + lessons[c.slug].length, 0);

  assert.deepEqual(
    { ...getOverallProgress(storage) },
    {
      webCompleted: 2,
      webTotal: expectedWebTotal,
      onlineCompleted: 0,
      onlineTotal: expectedOnlineTotal,
      roadmapCompleted: 0,
      roadmapTotal: expectedRoadmapTotal,
      milestonesDone: 2,
      milestonesTotal: leadTrackerPhases.length
    }
  );
  assert.equal(leadTrackerPhases.length, 7);

  assert.deepEqual(
    { ...getLastActivity(storage) },
    {
      goal: 'web',
      courseSlug: 'roadmap-javascript',
      lessonIndex: 5,
      step: 3,
      title: 'Functions'
    }
  );
});

test('progress.js handles dot-containing lesson titles, corrupted JSON, out-of-range indices, and lazy-boot absence safely', () => {
  const stubs = createBrowserStubs();
  const storage = stubs.localStorage;
  storage.setItem('orbit-school.completed.typescript', '[0, 0, -1, 99, "1", null, 2]');
  storage.setItem('orbit-school.completed.react', '{corrupted-json');
  storage.setItem('orbit.roadmap.project.v1', '[0, 1, -2, 7, 100, "3", 1]');
  storage.setItem('orbit.plan.goal', 'course-roadmap-react');
  storage.setItem(
    'orbit.plan.course-roadmap-react.last',
    'orbit.plan.course-roadmap-react.roadmap-react.Next.js: App Router and server components'
  );
  storage.setItem(
    'orbit.plan.course-roadmap-react.roadmap-react.Next.js: App Router and server components.step',
    '2'
  );

  const { run } = loadCurriculumContext([], stubs);
  const getCourseProgress = run('getCourseProgress');
  const getOverallProgress = run('getOverallProgress');
  const getLastActivity = run('getLastActivity');
  const lessons = run('lessons');

  assert.deepEqual(
    { ...getCourseProgress('typescript', storage) },
    {
      completedCount: 2,
      totalLessons: 3,
      checkpointsPassed: 0,
      checkpointsTotal: 3,
      percent: 67
    }
  );
  assert.equal(getCourseProgress('react', storage).completedCount, 0);
  assert.equal(getCourseProgress('react', storage).percent, 0);
  assert.deepEqual(
    { ...getCourseProgress('nonexistent-course', storage) },
    {
      completedCount: 0,
      totalLessons: 0,
      checkpointsPassed: 0,
      checkpointsTotal: 0,
      percent: 0
    }
  );

  assert.equal(getOverallProgress(storage).milestonesDone, 2);

  const nextJsIndex = lessons['roadmap-react'].findIndex(
    u => u.title === 'Next.js: App Router and server components'
  );
  assert.ok(nextJsIndex >= 0);
  assert.deepEqual(
    { ...getLastActivity(storage) },
    {
      goal: 'course-roadmap-react',
      courseSlug: 'roadmap-react',
      lessonIndex: nextJsIndex,
      step: 2,
      title: 'Next.js: App Router and server components'
    }
  );

  // Also verify roadmap-node dot-containing title ('What Node.js is') and corrupted step fallback
  storage.setItem('orbit.plan.goal', 'course-roadmap-node');
  storage.setItem(
    'orbit.plan.course-roadmap-node.last',
    'orbit.plan.course-roadmap-node.roadmap-node.What Node.js is'
  );
  storage.setItem(
    'orbit.plan.course-roadmap-node.roadmap-node.What Node.js is.step',
    'not-a-number'
  );
  assert.deepEqual(
    { ...getLastActivity(storage) },
    {
      goal: 'course-roadmap-node',
      courseSlug: 'roadmap-node',
      lessonIndex: 0,
      step: 0,
      title: 'What Node.js is'
    }
  );

  // Corrupted milestone JSON and missing last activity never throw
  storage.setItem('orbit.roadmap.project.v1', '{not-valid');
  assert.equal(getOverallProgress(storage).milestonesDone, 0);
  storage.setItem('orbit.plan.goal', 'unknown-goal');
  assert.equal(getLastActivity(storage), null);

  // Lazy-boot safety: progress.js works before learning-plan.js, roadmap-plan.js, roadmap.js load
  const eagerStubs = createBrowserStubs();
  eagerStubs.localStorage.setItem('orbit-school.completed.typescript', '[1]');
  eagerStubs.localStorage.setItem(
    'orbit.plan.course-typescript.typescript.Preserve types through a lookup.check',
    'passed'
  );
  const eagerCtx = vm.createContext({
    console,
    URL: globalThis.URL,
    ...eagerStubs
  });
  for (const file of ['catalog.js', 'lessons.js', 'workshops.js', 'web-topics.js', 'progress.js']) {
    vm.runInContext(readFileSync(new URL('../' + file, import.meta.url), 'utf8'), eagerCtx, { filename: file });
  }
  const eagerCourse = vm.runInContext("getCourseProgress('typescript')", eagerCtx);
  assert.deepEqual(
    { ...eagerCourse },
    {
      completedCount: 1,
      totalLessons: 3,
      checkpointsPassed: 1,
      checkpointsTotal: 3,
      percent: 33
    }
  );
  const eagerOverall = vm.runInContext('getOverallProgress()', eagerCtx);
  assert.equal(eagerOverall.roadmapTotal, 0);
  assert.equal(eagerOverall.milestonesTotal, 0);
  assert.equal(eagerOverall.webCompleted, 1);
  assert.equal(vm.runInContext('getLastActivity()', eagerCtx), null);
});

test('player uses one final question across workshop and roadmap lessons', async () => {
  function mountReviewDom(dom, mainEl) {
    const recallBox = dom.makeEl('section');
    recallBox.className = 'road-reading plan-recall';
    const passBtn = dom.makeEl('button');
    passBtn.dataset.recall = 'pass';
    const retryBtn = dom.makeEl('button');
    retryBtn.dataset.recall = 'retry';
    const recallStatus = dom.makeEl('p');
    recallStatus.setAttribute('role', 'status');
    const revisitLink = dom.makeEl('a');
    recallBox.append(passBtn, retryBtn, recallStatus, revisitLink);

    const nextLink = dom.makeEl('a');
    const finishResult = dom.makeEl('p');
    finishResult.id = 'finish-result';

    const lessonNav = dom.makeEl('div');
    lessonNav.className = 'lesson-nav';
    const navSpan = dom.makeEl('span');
    lessonNav.append(navSpan);

    const shareBtn = dom.makeEl('button');
    shareBtn.id = 'share-step';
    const shareResult = dom.makeEl('span');
    shareResult.id = 'share-result';

    const nodes = [recallBox, nextLink, finishResult, lessonNav, shareBtn, shareResult];
    mainEl.replaceChildren(...nodes);
    const prevDocQuery = dom.stubs.document.querySelector.bind(dom.stubs.document);
    dom.stubs.document.querySelector = sel => {
      if (sel === '.plan-recall') return recallBox;
      if (sel === '#next-lesson') return nextLink;
      if (sel === '#finish-result') return finishResult;
      if (sel === '.lesson-nav > span') return navSpan;
      if (sel === '#share-step') return shareBtn;
      if (sel === '#share-result') return shareResult;
      return prevDocQuery(sel);
    };
    return { passBtn, retryBtn, nextLink, finishResult };
  }

  const env1 = createRouterTestEnv({ extraFiles: ['router.js', 'player.js', 'app.js'] });
  const reviewDom1 = mountReviewDom(env1.dom, env1.mainEl);
  await env1.run('navigateTo')('?course=typescript&lesson=2&step=4');

  assert.match(env1.mainEl.innerHTML, /Skip for now/);
  assert.equal(env1.stubs.localStorage.getItem('orbit-school.completed.typescript'), null);
  reviewDom1.passBtn.onclick();
  assert.deepEqual(
    JSON.parse(env1.stubs.localStorage.getItem('orbit-school.completed.typescript')),
    [1]
  );
  assert.equal(reviewDom1.nextLink.className, 'primary');
  assert.match(reviewDom1.finishResult.textContent, /Lesson complete/);

  const env2 = createRouterTestEnv({ extraFiles: ['router.js', 'player.js', 'app.js'] });
  const reviewDom2 = mountReviewDom(env2.dom, env2.mainEl);
  await env2.run('navigateTo')('?course=roadmap-javascript&lesson=6&step=5');

  assert.doesNotMatch(env2.mainEl.innerHTML, /data-choice=|finish-step/);
  reviewDom2.retryBtn.onclick();
  assert.equal(env2.stubs.localStorage.getItem('orbit-school.completed.roadmap-javascript'), null);
  assert.equal(reviewDom2.passBtn.disabled, false);
  reviewDom2.passBtn.onclick();
  assert.deepEqual(
    JSON.parse(env2.stubs.localStorage.getItem('orbit-school.completed.roadmap-javascript')),
    [5]
  );
  assert.equal(reviewDom2.passBtn.disabled, true);
  assert.match(env2.run("learningPlanMarkup('course-roadmap-javascript')"), /1 of 29 lessons completed/);
  assert.equal(env2.run("currentStudyTarget().action"), 'Start next lesson');
});

test('sync.js exportProgressBackup, validateBackupPayload, summarizeBackupDiff, and applyBackupImport enforce validation and smart merge/replace', () => {
  const { run, stubs } = loadCurriculumContext();
  const exportProgressBackup = run('exportProgressBackup');
  const validateBackupPayload = run('validateBackupPayload');
  const summarizeBackupDiff = run('summarizeBackupDiff');
  const applyBackupImport = run('applyBackupImport');

  assert.equal(typeof exportProgressBackup, 'function');
  assert.equal(typeof validateBackupPayload, 'function');
  assert.equal(typeof summarizeBackupDiff, 'function');
  assert.equal(typeof applyBackupImport, 'function');

  // 1. exportProgressBackup omits orbit.sync.token and non-Orbit keys
  const storage = stubs.localStorage;
  storage.setItem('orbit-school.completed.typescript', '[0]');
  storage.setItem('orbit-school.saved.v1', '["html"]');
  storage.setItem('orbit.plan.goal', 'web');
  storage.setItem('orbit.sync.token', 'secret-token-should-not-export');
  storage.setItem('other.key', 'ignored');
  storage.setItem('foo', 'bar');

  const exported = exportProgressBackup(storage);
  assert.equal(exported.schema, 'orbit-school.backup.v1');
  assert.equal(typeof exported.exportedAt, 'string');
  assert.ok(!Number.isNaN(Date.parse(exported.exportedAt)));
  assert.deepEqual(
    { ...exported.data },
    {
      'orbit-school.completed.typescript': '[0]',
      'orbit-school.saved.v1': '["html"]',
      'orbit.plan.goal': 'web'
    }
  );
  assert.equal('orbit.sync.token' in exported.data, false);
  assert.equal('other.key' in exported.data, false);
  assert.equal('foo' in exported.data, false);

  // 2. validateBackupPayload rejects invalid schema, non-object data, __proto__/constructor/prototype, non-string values, non-Orbit keys, and orbit.sync.token
  assert.equal(validateBackupPayload('not-json').ok, false);
  assert.equal(validateBackupPayload(null).ok, false);
  assert.equal(validateBackupPayload({ schema: 'wrong.v0', data: {} }).ok, false);
  assert.equal(validateBackupPayload({ schema: 'orbit-school.backup.v1', data: null }).ok, false);
  assert.equal(validateBackupPayload({ schema: 'orbit-school.backup.v1', data: [] }).ok, false);
  assert.equal(validateBackupPayload({ schema: 'orbit-school.backup.v1', data: 'str' }).ok, false);

  const protoJson = '{"schema":"orbit-school.backup.v1","data":{"__proto__":"bad"}}';
  assert.equal(validateBackupPayload(protoJson).ok, false);
  assert.equal(validateBackupPayload(JSON.parse(protoJson)).ok, false);
  assert.equal(validateBackupPayload('{"schema":"orbit-school.backup.v1","data":{"constructor":"bad"}}').ok, false);
  assert.equal(validateBackupPayload('{"schema":"orbit-school.backup.v1","data":{"prototype":"bad"}}').ok, false);

  assert.equal(
    validateBackupPayload({ schema: 'orbit-school.backup.v1', data: { 'orbit.plan.goal': 123 } }).ok,
    false
  );
  assert.equal(
    validateBackupPayload({ schema: 'orbit-school.backup.v1', data: { 'other.key': 'x' } }).ok,
    false
  );
  assert.equal(
    validateBackupPayload({ schema: 'orbit-school.backup.v1', data: { 'orbit.sync.token': 'leak' } }).ok,
    false
  );

  const validCheck = validateBackupPayload(JSON.stringify(exported));
  assert.equal(validCheck.ok, true);
  assert.equal(validCheck.payload.schema, 'orbit-school.backup.v1');
  assert.equal(validCheck.payload.data['orbit.plan.goal'], 'web');

  // 3. summarizeBackupDiff computes accurate counts
  const mergeEnv = createBrowserStubs().localStorage;
  mergeEnv.setItem('orbit-school.completed.typescript', '[0]');
  mergeEnv.setItem('orbit-school.saved.v1', '["html"]');
  mergeEnv.setItem('orbit.roadmap.project.v1', '[0]');
  mergeEnv.setItem('orbit.plan.course-typescript.typescript.Narrowing.check', 'passed');
  mergeEnv.setItem('orbit.plan.course-typescript.typescript.Basics.check', 'retry');
  mergeEnv.setItem('orbit.work.lesson1', 'non-empty local draft');
  mergeEnv.setItem('orbit.roadmap.project.v1.evidence.0', 'local evidence');
  mergeEnv.setItem('orbit.sync.token', 'keep-this-secret');
  mergeEnv.setItem('unrelated.local', 'keep-unrelated');

  const incomingPayload = {
    schema: 'orbit-school.backup.v1',
    exportedAt: '2026-12-14T10:00:00.000Z',
    data: {
      'orbit-school.completed.typescript': '[0,1,2]',
      'orbit-school.completed.html': '[0]',
      'orbit-school.saved.v1': '["html","css"]',
      'orbit.roadmap.project.v1': '[0,2]',
      'orbit.plan.course-typescript.typescript.Narrowing.check': 'retry',
      'orbit.plan.course-typescript.typescript.Basics.check': 'passed',
      'orbit.plan.course-typescript.typescript.Extra.check': 'passed',
      'orbit.work.lesson1': '   ',
      'orbit.roadmap.project.v1.evidence.0': 'updated evidence',
      'orbit.work.lesson2': 'brand new draft',
      'orbit.plan.goal': 'fullstack'
    }
  };

  const diff = summarizeBackupDiff(incomingPayload, mergeEnv);
  assert.deepEqual(
    { ...diff },
    {
      addedCompleted: 3, // [1,2] in typescript + [0] in html
      addedCheckpoints: 2, // Basics (retry -> passed) + Extra (missing -> passed)
      updatedDrafts: 2, // evidence.0 updated + lesson2 added; lesson1 whitespace ignored
      newKeys: 4 // completed.html, Extra.check, work.lesson2, plan.goal
    }
  );

  // 4. applyBackupImport(..., 'merge') unions array sets, preserves passed over retry, preserves non-empty local draft over empty import
  const mergeRes = applyBackupImport(incomingPayload, 'merge', mergeEnv);
  assert.ok(mergeRes.appliedKeys >= 6);
  assert.deepEqual(JSON.parse(mergeEnv.getItem('orbit-school.completed.typescript')), [0, 1, 2]);
  assert.deepEqual(JSON.parse(mergeEnv.getItem('orbit-school.completed.html')), [0]);
  assert.deepEqual(JSON.parse(mergeEnv.getItem('orbit-school.saved.v1')), ['html', 'css']);
  assert.deepEqual(JSON.parse(mergeEnv.getItem('orbit.roadmap.project.v1')), [0, 2]);
  assert.equal(mergeEnv.getItem('orbit.plan.course-typescript.typescript.Narrowing.check'), 'passed');
  assert.equal(mergeEnv.getItem('orbit.plan.course-typescript.typescript.Basics.check'), 'passed');
  assert.equal(mergeEnv.getItem('orbit.work.lesson1'), 'non-empty local draft');
  assert.equal(mergeEnv.getItem('orbit.roadmap.project.v1.evidence.0'), 'updated evidence');
  assert.equal(mergeEnv.getItem('orbit.work.lesson2'), 'brand new draft');
  assert.equal(mergeEnv.getItem('orbit.plan.goal'), 'fullstack');
  assert.equal(mergeEnv.getItem('orbit.sync.token'), 'keep-this-secret');

  // Corrupted local/incoming JSON array sets are guarded cleanly
  mergeEnv.setItem('orbit-school.completed.css', '{corrupt');
  applyBackupImport({
    schema: 'orbit-school.backup.v1',
    exportedAt: '2026-12-14T10:00:00.000Z',
    data: {
      'orbit-school.completed.css': '[1]',
      'orbit-school.completed.html': '{corrupt-incoming'
    }
  }, 'merge', mergeEnv);
  assert.deepEqual(JSON.parse(mergeEnv.getItem('orbit-school.completed.css')), [1]);
  assert.deepEqual(JSON.parse(mergeEnv.getItem('orbit-school.completed.html')), [0]);

  // 5. applyBackupImport(..., 'replace') wipes orbit.*/orbit-school.* EXCEPT orbit.sync.token
  const replaceRes = applyBackupImport({
    schema: 'orbit-school.backup.v1',
    exportedAt: '2026-12-14T10:00:00.000Z',
    data: {
      'orbit.plan.goal': 'python'
    }
  }, 'replace', mergeEnv);
  assert.equal(replaceRes.appliedKeys, 1);
  assert.equal(mergeEnv.getItem('orbit.plan.goal'), 'python');
  assert.equal(mergeEnv.getItem('orbit-school.completed.typescript'), null);
  assert.equal(mergeEnv.getItem('orbit-school.saved.v1'), null);
  assert.equal(mergeEnv.getItem('orbit.work.lesson1'), null);
  assert.equal(mergeEnv.getItem('orbit.sync.token'), 'keep-this-secret');
  assert.equal(mergeEnv.getItem('unrelated.local'), 'keep-unrelated');
});

test('?view=sync route renders renderSyncView(), marks #sync-link aria-current="page", and wires import diff + offlineCacheManager', async () => {
  const env = createRouterTestEnv({ extraFiles: ['router.js', 'player.js', 'app.js'] });
  const { run, stubs, mainEl, dom } = env;

  const { cachesApi } = createMockCacheStorage({ baseHref: null });
  const manifestEntries = ['vendor/acorn/acorn.js', 'vendor/pyodide/pyodide.js'];
  stubs.offlineCacheManager = () => run('offlineCacheManager')({
    cachesApi,
    navigatorObj: { serviceWorker: {} },
    locationObj: { protocol: 'https:', href: 'https://orbit.school/' },
    fetchImpl: async url => {
      if (url === 'vendor-manifest.json') {
        return { ok: true, json: async () => manifestEntries };
      }
      return { ok: true, status: 200, body: `cached:${url}`, clone() { return this; } };
    }
  });
  // Override global offlineCacheManager inside VM context to use our mock deps
  vm.runInContext(`
    var __origOfflineCacheManager = offlineCacheManager;
    offlineCacheManager = function() {
      return __origOfflineCacheManager({
        cachesApi: globalThis.__mockCachesApi,
        navigatorObj: { serviceWorker: {} },
        locationObj: { protocol: 'https:', href: 'https://orbit.school/' },
        fetchImpl: globalThis.__mockFetchImpl
      });
    };
  `, env.ctx);
  env.ctx.__mockCachesApi = cachesApi;
  env.ctx.__mockFetchImpl = async url => {
    if (url === 'vendor-manifest.json') {
      return { ok: true, json: async () => manifestEntries };
    }
    return { ok: true, status: 200, body: `cached:${url}`, clone() { return this; } };
  };

  // Mount rich DOM helpers for renderSyncView innerHTML inspection
  let renderedMarkup = '';
  const origInnerHtmlDesc = Object.getOwnPropertyDescriptor(mainEl, 'innerHTML');
  const exportBtn = dom.makeEl('button'); exportBtn.id = 'sync-export-btn';
  const exportStatus = dom.makeEl('p'); exportStatus.id = 'sync-export-status'; exportStatus.setAttribute('role', 'status');
  const fileInput = dom.makeEl('input'); fileInput.id = 'sync-import-file'; fileInput.type = 'file';
  const previewBox = dom.makeEl('div'); previewBox.id = 'sync-import-preview'; previewBox.hidden = true;
  const actionsBox = dom.makeEl('div'); actionsBox.id = 'sync-import-actions'; actionsBox.hidden = true;
  const mergeBtn = dom.makeEl('button'); mergeBtn.id = 'sync-merge-btn';
  const replaceBtn = dom.makeEl('button'); replaceBtn.id = 'sync-replace-btn';
  const importStatus = dom.makeEl('p'); importStatus.id = 'sync-import-status'; importStatus.setAttribute('role', 'status');
  const offlineSummary = dom.makeEl('p'); offlineSummary.id = 'sync-offline-summary'; offlineSummary.setAttribute('role', 'status');
  const offlineProgress = dom.makeEl('progress'); offlineProgress.id = 'sync-offline-progress'; offlineProgress.hidden = true;
  const offlineDownload = dom.makeEl('button'); offlineDownload.id = 'sync-offline-download';
  const offlineClear = dom.makeEl('button'); offlineClear.id = 'sync-offline-clear';
  const offlineStatus = dom.makeEl('p'); offlineStatus.id = 'sync-offline-status'; offlineStatus.setAttribute('role', 'status');
  const progressSummary = dom.makeEl('dl'); progressSummary.id = 'sync-progress-summary';

  Object.defineProperty(mainEl, 'innerHTML', {
    get() { return renderedMarkup; },
    set(val) {
      renderedMarkup = String(val);
      mainEl.replaceChildren(
        progressSummary,
        exportBtn, exportStatus,
        fileInput, previewBox, actionsBox, mergeBtn, replaceBtn, importStatus,
        offlineSummary, offlineProgress, offlineDownload, offlineClear, offlineStatus
      );
    }
  });

  await run('navigateTo')('?view=sync');
  await new Promise(resolve => setTimeout(resolve, 20));

  const syncLink = dom.body.querySelector('#sync-link');
  const pathLink = env.nav.querySelector('#path-link');
  assert.equal(syncLink.getAttribute('aria-current'), 'page');
  assert.equal(pathLink.getAttribute('aria-current'), null);
  assert.match(renderedMarkup, /sync-export-btn/);
  assert.match(renderedMarkup, /sync-import-file/);
  assert.match(renderedMarkup, /sync-offline-download/);
  assert.match(renderedMarkup, /sync-offline-clear/);
  assert.match(offlineSummary.textContent, /0 \/ 2/);

  // Simulate selecting a valid backup JSON file
  const backupJson = JSON.stringify({
    schema: 'orbit-school.backup.v1',
    exportedAt: '2026-12-14T10:00:00.000Z',
    data: {
      'orbit-school.completed.typescript': '[0,1]',
      'orbit.plan.goal': 'web'
    }
  });
  fileInput.files = [{ text: async () => backupJson }];
  fileInput.dispatchEvent(new Event('change'));
  await new Promise(resolve => setTimeout(resolve, 20));

  assert.equal(previewBox.hidden, false);
  assert.equal(actionsBox.hidden, false);
  assert.match(importStatus.textContent, /2 completed/i);

  mergeBtn.click();
  assert.deepEqual(JSON.parse(stubs.localStorage.getItem('orbit-school.completed.typescript')), [0, 1]);
  assert.equal(stubs.localStorage.getItem('orbit.plan.goal'), 'web');
  assert.match(importStatus.textContent, /merged/i);

  // Trigger offline download + clear
  offlineDownload.click();
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.match(offlineSummary.textContent, /2 \/ 2/);
  assert.match(offlineStatus.textContent, /cached/i);

  offlineClear.click();
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.match(offlineSummary.textContent, /0 \/ 2/);
  assert.match(offlineStatus.textContent, /cleared/i);

  if (origInnerHtmlDesc) Object.defineProperty(mainEl, 'innerHTML', origInnerHtmlDesc);
});

test('sync.js encodeCodeSnapshot and decodeCodeSnapshot round-trip Unicode, enforce 16 KB limit, and handle raw fallback + corrupt inputs', async () => {
  // 1. Native CompressionStream (v1:)
  const { run } = loadCurriculumContext();
  const encodeCodeSnapshot = run('encodeCodeSnapshot');
  const decodeCodeSnapshot = run('decodeCodeSnapshot');
  assert.equal(typeof encodeCodeSnapshot, 'function');
  assert.equal(typeof decodeCodeSnapshot, 'function');

  const sample = {
    course: 'roadmap-python',
    lesson: 3,
    step: 2,
    code: 'def greet(name):\n    return f"Ada — 5★ {name}"',
    input: 'print(greet("Noor ★"))'
  };

  const encoded = await encodeCodeSnapshot(sample);
  assert.ok(encoded.startsWith('v1:'), 'Expected v1: prefix with CompressionStream');
  assert.ok(encoded.length <= 16384);

  assert.deepEqual({ ...(await decodeCodeSnapshot(encoded)) }, sample);
  assert.deepEqual({ ...(await decodeCodeSnapshot('#snapshot=' + encoded)) }, sample);

  // 2. Fallback when CompressionStream is unavailable (raw:)
  const rawStubs = createBrowserStubs();
  rawStubs.CompressionStream = undefined;
  rawStubs.DecompressionStream = undefined;
  const rawCtx = loadCurriculumContext([], rawStubs);
  const encodeRaw = rawCtx.run('encodeCodeSnapshot');
  const decodeRaw = rawCtx.run('decodeCodeSnapshot');

  const rawEncoded = await encodeRaw(sample);
  assert.ok(rawEncoded.startsWith('raw:'), 'Expected raw: prefix when CompressionStream is undefined');
  assert.deepEqual({ ...(await decodeRaw(rawEncoded)) }, sample);
  assert.deepEqual({ ...(await decodeRaw('#snapshot=' + rawEncoded)) }, sample);

  // Also ensure compressed ctx can decode raw: payloads
  assert.deepEqual({ ...(await decodeCodeSnapshot(rawEncoded)) }, sample);

  // 3. Enforce 16,384-byte max on encoded output
  const largeRawPayload = { course: 'typescript', lesson: 1, step: 0, code: 'x'.repeat(13000), input: '' };
  await assert.rejects(
    () => encodeRaw(largeRawPayload),
    /16,?384|16\s*KB|limit|large|length|size/i
  );

  // High-entropy incompressible payload exceeding 16 KB even with deflate
  let entropy = '';
  let seed = 0x12345678;
  for (let i = 0; i < 24000; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    entropy += String.fromCharCode(33 + (seed % 90));
  }
  await assert.rejects(
    () => encodeCodeSnapshot({ course: 'typescript', lesson: 1, step: 0, code: entropy, input: '' }),
    /16,?384|16\s*KB|limit|large|length|size/i
  );

  // 4. Malformed / corrupted / empty inputs return null cleanly
  assert.equal(await decodeCodeSnapshot(''), null);
  assert.equal(await decodeCodeSnapshot('   '), null);
  assert.equal(await decodeCodeSnapshot('#snapshot='), null);
  assert.equal(await decodeCodeSnapshot('v1:!!!'), null);
  assert.equal(await decodeCodeSnapshot('raw:not-json'), null);
  assert.equal(await decodeCodeSnapshot('unknown:AAAA'), null);
  assert.equal(await decodeCodeSnapshot('raw:' + btoa('123')), null);
  assert.equal(await decodeCodeSnapshot('raw:' + btoa('{"course":"x"}')), null);
  assert.equal(await decodeRaw('v1:AAAA'), null);
});

test('sync.js attachSnapshotShareButton copies #snapshot= URL, preserves goal, shows fallback input on clipboard rejection, and respects AbortSignal', async () => {
  const dom = createDomStubsForEditor();
  dom.stubs.location.href = 'https://orbit.school/?goal=web&course=typescript&lesson=2&step=1';
  dom.stubs.location.search = '?goal=web&course=typescript&lesson=2&step=1';
  const copied = [];
  dom.stubs.navigator.clipboard = {
    writeText: async text => { copied.push(text); }
  };

  const { run } = loadCurriculumContext([], dom.stubs);
  const attachSnapshotShareButton = run('attachSnapshotShareButton');
  const decodeCodeSnapshot = run('decodeCodeSnapshot');
  assert.equal(typeof attachSnapshotShareButton, 'function');

  const container = dom.makeEl('div');
  container.className = 'actions';
  dom.body.append(container);

  const ac = new AbortController();
  const getter = () => ({ course: 'typescript', lesson: 2, step: 1, code: 'const msg = "Ada — 5★";', input: '' });
  attachSnapshotShareButton(container, getter, { signal: ac.signal });
  // Duplicate attach skipped
  attachSnapshotShareButton(container, getter, { signal: ac.signal });

  const btns = container.querySelectorAll('.snapshot-share-btn');
  assert.equal(btns.length, 1);
  assert.equal(btns[0].textContent, 'Share code link');
  assert.equal(btns[0].getAttribute('type') || btns[0].type, 'button');

  btns[0].click();
  await new Promise(resolve => setTimeout(resolve, 25));

  assert.equal(copied.length, 1);
  const sharedUrl = new URL(copied[0]);
  assert.equal(sharedUrl.searchParams.get('goal'), 'web');
  assert.equal(sharedUrl.searchParams.get('course'), 'typescript');
  assert.equal(sharedUrl.searchParams.get('lesson'), '2');
  assert.equal(sharedUrl.searchParams.get('step'), '1');
  assert.ok(sharedUrl.hash.startsWith('#snapshot='));
  const decoded = await decodeCodeSnapshot(sharedUrl.hash);
  assert.equal(decoded.code, 'const msg = "Ada — 5★";');

  const status = container.querySelector('[role="status"]');
  assert.ok(status && status.textContent.length > 0);

  // Clipboard rejection renders selectable fallback URL input
  dom.stubs.navigator.clipboard = {
    writeText: async () => { throw new Error('Clipboard denied'); }
  };
  btns[0].click();
  await new Promise(resolve => setTimeout(resolve, 25));

  const fallbackInput = container.querySelector('.snapshot-fallback-url');
  assert.ok(fallbackInput, 'Expected .snapshot-fallback-url input when clipboard fails');
  assert.equal(fallbackInput.readOnly || fallbackInput.hasAttribute('readonly'), true);
  assert.ok(fallbackInput.value.includes('#snapshot='));

  // Aborting signal removes click listener
  ac.abort();
  const prevValue = fallbackInput.value;
  dom.stubs.navigator.clipboard = { writeText: async text => { copied.push(text); } };
  btns[0].click();
  await new Promise(resolve => setTimeout(resolve, 15));
  assert.equal(copied.length, 1);
  assert.equal(fallbackInput.value, prevValue);
});

test('All four playgrounds attach Share code link button and player.js prompts before backing up and loading #snapshot=', async () => {
  // 1. Verify all 4 playground binders attach .snapshot-share-btn
  const pgDom = createDomStubsForEditor();
  const copiedUrls = [];
  pgDom.stubs.navigator.clipboard = { writeText: async t => { copiedUrls.push(t); } };
  pgDom.stubs.fetch = async () => ({ ok: false, text: async () => '' });
  pgDom.stubs.bindDraft = (field, key) => {
    field.value = pgDom.stubs.localStorage.getItem(key) ?? field.value;
    field.addEventListener('input', () => pgDom.stubs.localStorage.setItem(key, field.value));
  };
  const pgCtx = loadCurriculumContext(['router.js', 'player.js', 'app.js'], pgDom.stubs);
  pgDom.stubs.location.href = 'https://orbit.school/?course=roadmap-python&lesson=1&step=2';
  pgDom.stubs.location.search = '?course=roadmap-python&lesson=1&step=2';

  // 1a. HTML playground (bindEditor)
  const htmlPanel = pgDom.makeEl('section'); htmlPanel.className = 'source-panel';
  const htmlCode = pgDom.makeEl('textarea'); htmlCode.id = 'code';
  const htmlActions = pgDom.makeEl('div'); htmlActions.className = 'actions';
  const htmlRun = pgDom.makeEl('button'); htmlRun.id = 'run';
  const htmlReset = pgDom.makeEl('button'); htmlReset.id = 'reset-code';
  const htmlStatus = pgDom.makeEl('span'); htmlStatus.id = 'run-status'; htmlStatus.setAttribute('role', 'status');
  const htmlOut = pgDom.makeEl('iframe'); htmlOut.id = 'output';
  htmlActions.append(htmlRun, htmlReset, htmlStatus);
  htmlPanel.append(htmlCode, htmlActions, htmlOut);
  mountMockPlayback(pgDom.makeEl, htmlPanel);
  pgDom.body.replaceChildren(htmlPanel);
  pgCtx.run('bindEditor')('<p>hi</p>', 'orbit.work.html.test', false);
  assert.ok(htmlActions.querySelector('.snapshot-share-btn'), 'HTML playground should have Share code link');

  // 1b. Typed playground (bindTypedPlayground)
  const typedSection = pgDom.makeEl('section'); typedSection.className = 'road-reading typed-playground';
  const typedCode = pgDom.makeEl('textarea'); typedCode.id = 'typed-code'; typedCode.value = 'const x: number = 1;';
  const typedActions = pgDom.makeEl('div'); typedActions.className = 'actions';
  const typedRun = pgDom.makeEl('button'); typedRun.setAttribute('data-typed-run', '');
  const typedStatus = pgDom.makeEl('span'); typedStatus.setAttribute('data-typed-status', '');
  const typedOut = pgDom.makeEl('pre'); typedOut.setAttribute('data-typed-output', '');
  typedActions.append(typedRun, typedStatus);
  typedSection.append(typedCode, typedActions, typedOut);
  mountMockPlayback(pgDom.makeEl, typedSection);
  pgDom.body.replaceChildren(typedSection);
  pgCtx.run('bindTypedPlayground')('const x: number = 1;', false, 'orbit.work.ts.test');
  assert.ok(typedActions.querySelector('.snapshot-share-btn'), 'Typed playground should have Share code link');

  // 1c. JS/SQL lab (bindTopicLab)
  const jsSection = pgDom.makeEl('section'); jsSection.className = 'road-reading lab';
  const jsCode = pgDom.makeEl('textarea'); jsCode.id = 'lab-code';
  const jsSelect = pgDom.makeEl('select'); jsSelect.id = 'lab-case'; jsSelect.value = '0';
  const jsInput = pgDom.makeEl('pre'); jsInput.id = 'lab-input';
  const jsActions = pgDom.makeEl('div'); jsActions.className = 'actions';
  const jsRun = pgDom.makeEl('button'); jsRun.id = 'lab-run';
  const jsTest = pgDom.makeEl('button'); jsTest.id = 'lab-test';
  const jsLog = pgDom.makeEl('pre'); jsLog.id = 'lab-log';
  jsActions.append(jsRun, jsTest);
  jsSection.append(jsSelect, jsInput, jsCode, jsActions, jsLog);
  mountMockPlayback(pgDom.makeEl, jsSection);
  pgDom.body.replaceChildren(jsSection);
  pgCtx.run('bindTopicLab')({ language: 'JavaScript', title: 'Test', starter: 'function solve(x){return x;}', cases: [[1, 1]] }, 'orbit.work.js.test');
  assert.ok(jsActions.querySelector('.snapshot-share-btn'), 'JS/SQL lab should have Share code link');

  // 1d. Python lab (bindPythonLab)
  const pySection = pgDom.makeEl('section'); pySection.className = 'road-reading lab';
  const pyCode = pgDom.makeEl('textarea'); pyCode.id = 'lab-code';
  const pyInput = pgDom.makeEl('textarea'); pyInput.id = 'lab-input';
  const pyActions = pgDom.makeEl('div'); pyActions.className = 'actions';
  const pyRun = pgDom.makeEl('button'); pyRun.id = 'lab-run';
  const pyTest = pgDom.makeEl('button'); pyTest.id = 'lab-test';
  const pyStop = pgDom.makeEl('button'); pyStop.id = 'lab-stop';
  const pyLog = pgDom.makeEl('pre'); pyLog.id = 'lab-log';
  pyActions.append(pyRun, pyTest, pyStop);
  pySection.append(pyCode, pyInput, pyActions, pyLog);
  mountMockPlayback(pgDom.makeEl, pySection);
  pgDom.body.replaceChildren(pySection);
  pgCtx.run('bindPythonLab')({ language: 'Python', title: 'Py', starter: 'def f():\n    return 1', sample: 'print(f())', tests: 'assert f()==1', hint: 'h' }, 'orbit.work.py.test');
  const pyShare = pyActions.querySelector('.snapshot-share-btn');
  assert.ok(pyShare, 'Python lab should have Share code link');
  pyCode.value = 'def f():\n    return 42';
  pyInput.value = 'print(f()) # custom';
  pyShare.click();
  await new Promise(resolve => setTimeout(resolve, 25));
  assert.equal(copiedUrls.length, 1);
  const pyShared = await pgCtx.run('decodeCodeSnapshot')(new URL(copiedUrls[0]).hash);
  assert.equal(pyShared.code, 'def f():\n    return 42');
  assert.equal(pyShared.input, 'print(f()) # custom');
  assert.equal(pyShared.course, 'roadmap-python');

  // 2. player.js renderLesson with #snapshot= shows prompt without overwriting existing draft, then backs up on Load
  const env = createRouterTestEnv({ extraFiles: ['router.js', 'player.js', 'app.js'] });
  const { run, stubs, mainEl, dom } = env;
  const courseList = run('courses');
  const lessonsMap = run('lessons');
  const pyCourse = courseList.find(c => c.slug === 'roadmap-python');
  const pyUnit = lessonsMap['roadmap-python'][0];
  const pyPracticeIdx = run(`addLessonActivities(courses.find(c=>c.slug==='roadmap-python'), lessons['roadmap-python'][0], lessonSteps(courses.find(c=>c.slug==='roadmap-python'), 0, lessons['roadmap-python'][0])).findIndex(s => s.lab) + 1`);
  const draftKey = `orbit.work.roadmap-python.${pyUnit.title}.lab`;
  const inputKey = `orbit.work.roadmap-python.${pyUnit.title}.python-input`;
  stubs.localStorage.setItem(draftKey, 'my existing python draft');
  stubs.localStorage.setItem(inputKey, 'my existing input');

  const encoded = await run('encodeCodeSnapshot')({
    course: 'roadmap-python',
    lesson: 1,
    step: pyPracticeIdx,
    code: 'shared python code',
    input: 'shared python input'
  });

  // Mount DOM elements representing the rendered .lesson-player with Python editor
  const playerWrap = dom.makeEl('div'); playerWrap.className = 'lesson-player';
  const grid = dom.makeEl('div'); grid.className = 'player-grid';
  const labEl = dom.makeEl('section'); labEl.className = 'road-reading lab';
  const labCode = dom.makeEl('textarea'); labCode.id = 'lab-code';
  const labInput = dom.makeEl('textarea'); labInput.id = 'lab-input';
  const labActions = dom.makeEl('div'); labActions.className = 'actions';
  const labRunBtn = dom.makeEl('button'); labRunBtn.id = 'lab-run';
  const labTestBtn = dom.makeEl('button'); labTestBtn.id = 'lab-test';
  const labStopBtn = dom.makeEl('button'); labStopBtn.id = 'lab-stop';
  const labLog = dom.makeEl('pre'); labLog.id = 'lab-log';
  const shareStepBtn = dom.makeEl('button'); shareStepBtn.id = 'share-step';
  const finishBtn = dom.makeEl('button'); finishBtn.id = 'finish-step';
  labActions.append(labRunBtn, labTestBtn, labStopBtn);
  labEl.append(labCode, labInput, labActions, labLog);
  mountMockPlayback(dom.makeEl, labEl);
  grid.append(labEl);
  playerWrap.append(shareStepBtn, finishBtn, grid);

  const origDesc = Object.getOwnPropertyDescriptor(mainEl, 'innerHTML');
  Object.defineProperty(mainEl, 'innerHTML', {
    get() { return ''; },
    set() { mainEl.replaceChildren(playerWrap); }
  });

  await run('navigateTo')(`?course=${pyCourse.slug}&lesson=1&step=${pyPracticeIdx}#snapshot=${encoded}`);
  await new Promise(resolve => setTimeout(resolve, 30));

  const loadBtn = mainEl.querySelector('#snapshot-load');
  const dismissBtn = mainEl.querySelector('#snapshot-dismiss');
  assert.ok(loadBtn, 'Expected #snapshot-load button in banner');
  assert.ok(dismissBtn, 'Expected #snapshot-dismiss button in banner');
  // Draft must NOT be overwritten before user clicks Load snapshot
  assert.equal(stubs.localStorage.getItem(draftKey), 'my existing python draft');
  assert.equal(labCode.value, 'my existing python draft');

  loadBtn.click();
  const backupRaw = stubs.localStorage.getItem('orbit.snapshot.backup');
  assert.ok(backupRaw, 'Expected orbit.snapshot.backup in localStorage');
  const backup = JSON.parse(backupRaw);
  assert.equal(backup.code, 'my existing python draft');
  assert.equal(backup.key, draftKey);
  assert.equal(backup.inputKey, inputKey);
  assert.equal(backup.inputValue, 'my existing input');
  assert.ok(typeof backup.savedAt === 'string' && !Number.isNaN(Date.parse(backup.savedAt)));

  assert.equal(labCode.value, 'shared python code');
  assert.equal(labInput.value, 'shared python input');
  assert.equal(stubs.localStorage.getItem(draftKey), 'shared python code');
  assert.equal(stubs.localStorage.getItem(inputKey), 'shared python input');
  assert.equal(stubs.location.hash, '');
  assert.equal(Boolean(mainEl.querySelector('#snapshot-load')), false);
  assert.match(mainEl.querySelector('.snapshot-banner').textContent, /Shared code loaded\. Previous draft backed up\./);

  // 3. Dismiss strips #snapshot= and removes .snapshot-banner without overwriting draft
  await run('navigateTo')(`?course=${pyCourse.slug}&lesson=1&step=${pyPracticeIdx}#snapshot=${encoded}`);
  await new Promise(resolve => setTimeout(resolve, 30));
  const dismiss2 = mainEl.querySelector('#snapshot-dismiss');
  assert.ok(dismiss2);
  dismiss2.click();
  assert.equal(stubs.location.hash, '');
  assert.equal(Boolean(mainEl.querySelector('.snapshot-banner')), false);
  assert.equal(stubs.localStorage.getItem(draftKey), 'shared python code');

  if (origDesc) Object.defineProperty(mainEl, 'innerHTML', origDesc);
});

test('sync.js gistSyncClient enforces token hygiene, pushes private Gist without token leakage, pulls with merge+repush, and maps HTTP errors', async () => {
  const secretToken = 'github_pat_SUPER_SECRET_12345';
  const calls = [];
  let remoteGistContent = null;

  const mockFetch = async (url, init = {}) => {
    calls.push({ url, method: init.method || 'GET', headers: init.headers || {}, body: init.body });
    if (url === 'https://api.github.com/gists' && init.method === 'POST') {
      const parsedBody = JSON.parse(init.body);
      remoteGistContent = parsedBody.files['orbit-school-progress.json'].content;
      return {
        ok: true,
        status: 201,
        json: async () => ({ id: 'gist-created-001', files: parsedBody.files })
      };
    }
    if (url === 'https://api.github.com/gists/gist-created-001' && (!init.method || init.method === 'GET')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'gist-created-001',
          files: {
            'orbit-school-progress.json': {
              truncated: false,
              content: remoteGistContent
            }
          }
        })
      };
    }
    if (url === 'https://api.github.com/gists/gist-created-001' && init.method === 'PATCH') {
      const parsedBody = JSON.parse(init.body);
      remoteGistContent = parsedBody.files['orbit-school-progress.json'].content;
      return {
        ok: true,
        status: 200,
        json: async () => ({ id: 'gist-created-001', files: parsedBody.files })
      };
    }
    return { ok: false, status: 500, json: async () => ({ message: 'Unexpected URL' }) };
  };

  const { run, stubs } = loadCurriculumContext();
  const gistSyncClient = run('gistSyncClient');
  assert.equal(typeof gistSyncClient, 'function');
  const client = gistSyncClient(mockFetch);

  // 1. Token storage hygiene: session-only vs remembered, trimming, and clearToken
  assert.deepEqual({ ...client.loadToken(stubs.localStorage, stubs.sessionStorage) }, { token: '', remembered: false });

  client.storeToken(`  ${secretToken}  `, false, stubs.localStorage, stubs.sessionStorage);
  assert.equal(stubs.sessionStorage.getItem('orbit.sync.token'), secretToken);
  assert.equal(stubs.localStorage.getItem('orbit.sync.token'), null);
  assert.deepEqual({ ...client.loadToken(stubs.localStorage, stubs.sessionStorage) }, { token: secretToken, remembered: false });

  client.storeToken(secretToken, true, stubs.localStorage, stubs.sessionStorage);
  assert.equal(stubs.localStorage.getItem('orbit.sync.token'), secretToken);
  assert.equal(stubs.sessionStorage.getItem('orbit.sync.token'), null);
  assert.deepEqual({ ...client.loadToken(stubs.localStorage, stubs.sessionStorage) }, { token: secretToken, remembered: true });

  client.storeToken('   ', true, stubs.localStorage, stubs.sessionStorage);
  assert.equal(stubs.localStorage.getItem('orbit.sync.token'), null);
  assert.equal(stubs.sessionStorage.getItem('orbit.sync.token'), null);

  stubs.localStorage.setItem('orbit.sync.token', secretToken);
  stubs.sessionStorage.setItem('orbit.sync.token', secretToken);
  client.clearToken(stubs.localStorage, stubs.sessionStorage);
  assert.equal(stubs.localStorage.getItem('orbit.sync.token'), null);
  assert.equal(stubs.sessionStorage.getItem('orbit.sync.token'), null);

  // 2. First push (no gistId) -> POST https://api.github.com/gists without leaking token
  stubs.localStorage.setItem('orbit.sync.token', secretToken);
  stubs.localStorage.setItem('orbit-school.completed.typescript', '[0]');
  stubs.localStorage.setItem('orbit.plan.goal', 'web');

  const pushRes = await client.push({ token: secretToken, storage: stubs.localStorage });
  assert.equal(pushRes.gistId, 'gist-created-001');
  assert.ok(!Number.isNaN(Date.parse(pushRes.syncedAt)));
  assert.equal(pushRes.dataKeys, 2);
  assert.equal(stubs.localStorage.getItem('orbit.sync.gistId'), 'gist-created-001');
  assert.equal(stubs.localStorage.getItem('orbit.sync.lastSyncedAt'), pushRes.syncedAt);

  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, 'POST');
  assert.equal(calls[0].url, 'https://api.github.com/gists');
  assert.equal(calls[0].headers.Authorization, `Bearer ${secretToken}`);
  assert.equal(calls[0].headers.Accept, 'application/vnd.github+json');
  assert.equal(calls[0].headers['Content-Type'], 'application/json');

  const uploadedBody = JSON.parse(calls[0].body);
  assert.equal(uploadedBody.description, 'Orbit School Progress Backup');
  assert.equal(uploadedBody.public, false);
  const uploadedContent = uploadedBody.files['orbit-school-progress.json'].content;
  assert.equal(uploadedContent.includes(secretToken), false, 'token must NEVER appear inside uploaded JSON payload');
  const uploadedBackup = JSON.parse(uploadedContent);
  assert.equal(uploadedBackup.schema, 'orbit-school.backup.v1');
  assert.equal('orbit.sync.token' in uploadedBackup.data, false);
  assert.equal(uploadedBackup.data['orbit-school.completed.typescript'], '[0]');

  // Subsequent push with gistId -> PATCH
  stubs.localStorage.setItem('orbit-school.completed.typescript', '[0,1]');
  const patchRes = await client.push({ token: secretToken, gistId: 'gist-created-001', storage: stubs.localStorage });
  assert.equal(patchRes.gistId, 'gist-created-001');
  assert.equal(calls[1].method, 'PATCH');
  assert.equal(calls[1].url, 'https://api.github.com/gists/gist-created-001');

  // 3. Pull merges remote completed lessons with local-only lessons and pushes merged union back
  const secondDeviceStorage = createBrowserStubs().localStorage;
  secondDeviceStorage.setItem('orbit-school.completed.typescript', '[2]');
  secondDeviceStorage.setItem('orbit.work.localDraft', 'keep my local draft');
  secondDeviceStorage.setItem('orbit.plan.course-typescript.typescript.Basics.check', 'passed');

  // Seed remote with [0,1] + html [0] + retry checkpoint
  remoteGistContent = JSON.stringify({
    schema: 'orbit-school.backup.v1',
    exportedAt: '2026-12-14T10:30:00.000Z',
    data: {
      'orbit-school.completed.typescript': '[0,1]',
      'orbit-school.completed.html': '[0]',
      'orbit.plan.course-typescript.typescript.Basics.check': 'retry'
    }
  }, null, 2);

  calls.length = 0;
  const pullRes = await client.pull({ token: secretToken, gistId: 'gist-created-001', storage: secondDeviceStorage });
  assert.equal(pullRes.gistId, 'gist-created-001');
  assert.ok(!Number.isNaN(Date.parse(pullRes.syncedAt)));
  assert.equal(pullRes.diff.addedCompleted, 3);
  assert.ok(pullRes.appliedKeys >= 2);
  assert.equal(secondDeviceStorage.getItem('orbit.sync.gistId'), 'gist-created-001');
  assert.equal(secondDeviceStorage.getItem('orbit.sync.lastSyncedAt'), pullRes.syncedAt);

  // Local merged state keeps local [2], local draft, and local 'passed' checkpoint
  assert.deepEqual(JSON.parse(secondDeviceStorage.getItem('orbit-school.completed.typescript')), [2, 0, 1]);
  assert.deepEqual(JSON.parse(secondDeviceStorage.getItem('orbit-school.completed.html')), [0]);
  assert.equal(secondDeviceStorage.getItem('orbit.work.localDraft'), 'keep my local draft');
  assert.equal(secondDeviceStorage.getItem('orbit.plan.course-typescript.typescript.Basics.check'), 'passed');

  // Verify GET followed by PATCH containing the merged union including local-only progress
  assert.equal(calls.length, 2);
  assert.equal(calls[0].method, 'GET');
  assert.equal(calls[0].url, 'https://api.github.com/gists/gist-created-001');
  assert.equal(calls[1].method, 'PATCH');
  assert.equal(calls[1].url, 'https://api.github.com/gists/gist-created-001');
  const pushedMerged = JSON.parse(JSON.parse(calls[1].body).files['orbit-school-progress.json'].content);
  assert.deepEqual(JSON.parse(pushedMerged.data['orbit-school.completed.typescript']), [2, 0, 1]);
  assert.equal(pushedMerged.data['orbit.work.localDraft'], 'keep my local draft');

  // 4. Truncated Gist file falls back to raw_url
  const truncClient = gistSyncClient(async (url, init = {}) => {
    if (url === 'https://api.github.com/gists/trunc-1' && (!init.method || init.method === 'GET')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'trunc-1',
          files: {
            'orbit-school-progress.json': {
              truncated: true,
              raw_url: 'https://gist.githubusercontent.com/raw/trunc-1/orbit-school-progress.json',
              content: ''
            }
          }
        })
      };
    }
    if (url === 'https://gist.githubusercontent.com/raw/trunc-1/orbit-school-progress.json') {
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({
          schema: 'orbit-school.backup.v1',
          exportedAt: '2026-12-14T10:30:00.000Z',
          data: { 'orbit-school.completed.css': '[0]' }
        })
      };
    }
    if (url === 'https://api.github.com/gists/trunc-1' && init.method === 'PATCH') {
      return { ok: true, status: 200, json: async () => ({ id: 'trunc-1' }) };
    }
    return { ok: false, status: 500 };
  });
  const truncStorage = createBrowserStubs().localStorage;
  await truncClient.pull({ token: secretToken, gistId: 'trunc-1', storage: truncStorage });
  assert.deepEqual(JSON.parse(truncStorage.getItem('orbit-school.completed.css')), [0]);

  // 5. HTTP 401/403/404 and missing file produce clear errors without leaking token
  for (const [status, pattern] of [
    [401, /401|auth/i],
    [403, /403|denied|scope|rate/i],
    [404, /404|not found/i]
  ]) {
    const errClient = gistSyncClient(async () => ({
      ok: false,
      status,
      json: async () => ({ message: `Echo ${secretToken} error` })
    }));
    await assert.rejects(
      () => errClient.push({ token: secretToken, storage: stubs.localStorage }),
      err => {
        assert.match(err.message, pattern);
        assert.equal(err.message.includes(secretToken), false, 'error must not leak token');
        return true;
      }
    );
    await assert.rejects(
      () => errClient.pull({ token: secretToken, gistId: 'abc', storage: stubs.localStorage }),
      err => {
        assert.match(err.message, pattern);
        assert.equal(err.message.includes(secretToken), false, 'error must not leak token');
        return true;
      }
    );
  }

  const missingFileClient = gistSyncClient(async () => ({
    ok: true,
    status: 200,
    json: async () => ({ id: 'no-file', files: { 'other.txt': { content: 'hi' } } })
  }));
  await assert.rejects(
    () => missingFileClient.pull({ token: secretToken, gistId: 'no-file', storage: stubs.localStorage }),
    /orbit-school-progress\.json/
  );
});

test('renderSyncView() renders GitHub Gist sync controls, pushes/pulls with UI refresh, and #gist-disconnect clears all tokens', async () => {
  const secretToken = 'github_pat_UI_SECRET_999';
  const env = createRouterTestEnv({ extraFiles: ['router.js', 'player.js', 'app.js'] });
  const { run, stubs, mainEl, dom } = env;

  const { cachesApi } = createMockCacheStorage({ baseHref: null });
  vm.runInContext(`
    var __origOfflineCacheManager2 = offlineCacheManager;
    offlineCacheManager = function() {
      return __origOfflineCacheManager2({
        cachesApi: globalThis.__mockCachesApi2,
        navigatorObj: { serviceWorker: {} },
        locationObj: { protocol: 'https:', href: 'https://orbit.school/' },
        fetchImpl: async () => ({ ok: true, json: async () => [] })
      });
    };
  `, env.ctx);
  env.ctx.__mockCachesApi2 = cachesApi;

  const fetchCalls = [];
  let remoteContent = null;
  stubs.fetch = async (url, init = {}) => {
    fetchCalls.push({ url, method: init.method || 'GET', body: init.body });
    if (url === 'https://api.github.com/gists' && init.method === 'POST') {
      remoteContent = JSON.parse(init.body).files['orbit-school-progress.json'].content;
      return { ok: true, status: 201, json: async () => ({ id: 'ui-gist-42' }) };
    }
    if (url === 'https://api.github.com/gists/ui-gist-42' && (!init.method || init.method === 'GET')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'ui-gist-42',
          files: { 'orbit-school-progress.json': { truncated: false, content: remoteContent } }
        })
      };
    }
    if (url === 'https://api.github.com/gists/ui-gist-42' && init.method === 'PATCH') {
      remoteContent = JSON.parse(init.body).files['orbit-school-progress.json'].content;
      return { ok: true, status: 200, json: async () => ({ id: 'ui-gist-42' }) };
    }
    return { ok: false, status: 404, json: async () => ({ message: 'Not Found' }) };
  };
  env.ctx.fetch = stubs.fetch;

  let renderedMarkup = '';
  const origInnerHtmlDesc = Object.getOwnPropertyDescriptor(mainEl, 'innerHTML');
  const progressSummary = dom.makeEl('dl'); progressSummary.id = 'sync-progress-summary';
  const gistTokenInput = dom.makeEl('input'); gistTokenInput.id = 'gist-token'; gistTokenInput.type = 'password';
  const gistRememberInput = dom.makeEl('input'); gistRememberInput.id = 'gist-remember'; gistRememberInput.type = 'checkbox'; gistRememberInput.checked = false;
  const gistIdInput = dom.makeEl('input'); gistIdInput.id = 'gist-id'; gistIdInput.type = 'text';
  const gistPushBtn = dom.makeEl('button'); gistPushBtn.id = 'gist-push';
  const gistPullBtn = dom.makeEl('button'); gistPullBtn.id = 'gist-pull';
  const gistDisconnectBtn = dom.makeEl('button'); gistDisconnectBtn.id = 'gist-disconnect';
  const gistLastSync = dom.makeEl('p'); gistLastSync.id = 'gist-last-sync';
  const gistStatus = dom.makeEl('p'); gistStatus.id = 'gist-status'; gistStatus.setAttribute('role', 'status');

  Object.defineProperty(mainEl, 'innerHTML', {
    get() { return renderedMarkup; },
    set(val) {
      renderedMarkup = String(val);
      mainEl.replaceChildren(
        progressSummary,
        gistTokenInput, gistRememberInput, gistIdInput,
        gistPushBtn, gistPullBtn, gistDisconnectBtn,
        gistLastSync, gistStatus
      );
    }
  });

  await run('navigateTo')('?view=sync');
  await new Promise(resolve => setTimeout(resolve, 20));

  assert.match(renderedMarkup, /id="gist-sync-panel"/);
  assert.match(renderedMarkup, /class="sync-panel sync-panel-wide"/);
  assert.match(renderedMarkup, /gists/i);
  assert.match(renderedMarkup, /id="gist-token"[^>]*type="password"/);
  assert.match(renderedMarkup, /autocomplete="off"/);
  assert.match(renderedMarkup, /id="gist-remember"[^>]*type="checkbox"/);
  assert.match(renderedMarkup, /Remember token in this browser/);
  assert.match(renderedMarkup, /id="gist-id"[^>]*placeholder="Auto-created on first push"/);
  assert.match(renderedMarkup, /id="gist-push"/);
  assert.match(renderedMarkup, /id="gist-pull"/);
  assert.match(renderedMarkup, /id="gist-disconnect"/);
  assert.match(renderedMarkup, /id="gist-last-sync"/);
  assert.match(renderedMarkup, /id="gist-status"[^>]*role="status"/);
  assert.match(gistLastSync.textContent, /Not synced yet/);

  // Push from UI with remember checked
  gistTokenInput.value = secretToken;
  gistRememberInput.checked = true;
  gistRememberInput.dispatchEvent(new Event('change'));
  assert.equal(stubs.localStorage.getItem('orbit.sync.token'), secretToken);
  assert.equal(stubs.sessionStorage.getItem('orbit.sync.token'), null);

  gistPushBtn.click();
  await new Promise(resolve => setTimeout(resolve, 25));
  assert.equal(gistIdInput.value, 'ui-gist-42');
  assert.equal(stubs.localStorage.getItem('orbit.sync.gistId'), 'ui-gist-42');
  assert.ok(gistLastSync.textContent.includes(stubs.localStorage.getItem('orbit.sync.lastSyncedAt')));
  assert.match(gistStatus.textContent, /ui-gist-42/);

  // Pull & Merge from UI updates progress summary & nav
  remoteContent = JSON.stringify({
    schema: 'orbit-school.backup.v1',
    exportedAt: '2026-12-14T11:00:00.000Z',
    data: {
      'orbit-school.completed.typescript': '[0,1]',
      'orbit-school.saved.v1': '["html","css"]'
    }
  });
  gistPullBtn.click();
  await new Promise(resolve => setTimeout(resolve, 25));
  assert.deepEqual(JSON.parse(stubs.localStorage.getItem('orbit-school.completed.typescript')), [0, 1]);
  assert.match(progressSummary.innerHTML, /2 \//);
  assert.equal(dom.body.querySelector('#saved-count').textContent, '2');
  assert.match(gistStatus.textContent, /Merged|2 completed/i);

  // Disconnect & forget token wipes BOTH localStorage and sessionStorage
  stubs.sessionStorage.setItem('orbit.sync.token', 'stale-session-token');
  stubs.localStorage.setItem('orbit.sync.token', secretToken);
  gistDisconnectBtn.click();
  assert.equal(stubs.localStorage.getItem('orbit.sync.token'), null);
  assert.equal(stubs.sessionStorage.getItem('orbit.sync.token'), null);
  assert.equal(gistTokenInput.value, '');
  assert.equal(gistRememberInput.checked, false);
  assert.match(gistStatus.textContent, /disconnected|forgot|cleared/i);

  if (origInnerHtmlDesc) Object.defineProperty(mainEl, 'innerHTML', origInnerHtmlDesc);
});

// ---------------------------------------------------------------------------
// Phase 4 Tasks 1–2: dashboard, card progress and SM-2-lite review queue
// ---------------------------------------------------------------------------

function memoryStorage(entries = {}) {
  const store = new Map(Object.entries(entries));
  return {
    getItem: k => (store.has(String(k)) ? store.get(String(k)) : null),
    setItem: (k, v) => { store.set(String(k), String(v)); },
    removeItem: k => { store.delete(String(k)); },
    key: i => [...store.keys()][i] ?? null,
    get length() { return store.size; },
    _dump: () => Object.fromEntries(store)
  };
}

test('cardProgressMarkup renders exact counts and an accessible progress element', () => {
  const { run, ctx } = loadCurriculumContext();
  const slug = 'roadmap-foundations';
  const total = run(`lessons[${JSON.stringify(slug)}].length`);
  ctx.__store = memoryStorage({ ['orbit-school.completed.' + slug]: JSON.stringify([0, 1]) });
  const html = run(`cardProgressMarkup(${JSON.stringify(slug)}, __store)`);
  assert.ok(html.includes(`2 of ${total} completed`), html);
  assert.ok(html.includes(`<progress value="2" max="${total}"`), html);
  assert.match(html, /aria-label="2 of \d+ completed"/);
  ctx.__empty = memoryStorage();
  assert.ok(run(`cardProgressMarkup(${JSON.stringify(slug)}, __empty)`).includes('Not started'));
  assert.equal(run('cardProgressMarkup("no-such-course", __empty)'), '');
});

test('dashboardSummaryData reports web, online, roadmap and lead tracker categories', () => {
  const { run, ctx } = loadCurriculumContext();
  ctx.__store = memoryStorage({
    'orbit-school.completed.online-html': JSON.stringify([0, 1, 2]),
    'orbit-school.completed.roadmap-databases': JSON.stringify([0]),
    'orbit.roadmap.project.v1': JSON.stringify([0, 3])
  });
  const data = JSON.parse(run('JSON.stringify(dashboardSummaryData(__store))'));
  const by = Object.fromEntries(data.categories.map(c => [c.id, c]));
  assert.deepEqual(Object.keys(by), ['web', 'online', 'roadmap', 'milestones']);
  assert.equal(by.online.done, 3);
  assert.equal(by.roadmap.done, 1);
  assert.equal(by.roadmap.total, 258);
  assert.equal(by.milestones.done, 2);
  assert.equal(by.milestones.total, 7);
  const onlineTotal = run('courses.filter(c => c.online).reduce((s, c) => s + lessons[c.slug].length, 0)');
  assert.equal(by.online.total, onlineTotal);
  assert.equal(by.online.percent, Math.round(300 / onlineTotal));
  assert.equal(data.dueReviews, 0);
});

test('recordCheckpointAttempt schedules 1 → 3 → 7 → 14 → 30 days and a miss resets to due now', () => {
  const { run, ctx } = loadCurriculumContext();
  const DAY = 86400000;
  ctx.__store = memoryStorage();
  const key = 'orbit.plan.web.modern-web-development.Give a form field a name.check';
  ctx.__key = key;
  let t = 1_000_000;
  const pass = () => JSON.parse(run(`JSON.stringify(recordCheckpointAttempt(__key, true, ${t}, __store))`));
  let e = pass();
  assert.equal(e.stepIndex, 0); assert.equal(e.nextDueAt, t + DAY);
  // Passing early does not advance the schedule.
  t += DAY / 2; e = pass();
  assert.equal(e.stepIndex, 0); assert.equal(e.intervalDays, 1);
  for (const [step, days] of [[1, 3], [2, 7], [3, 14], [4, 30], [4, 30]]) {
    t = e.nextDueAt; e = pass();
    assert.equal(e.stepIndex, step); assert.equal(e.intervalDays, days); assert.equal(e.nextDueAt, t + days * DAY);
  }
  t += 31 * DAY;
  const miss = JSON.parse(run(`JSON.stringify(recordCheckpointAttempt(__key, false, ${t}, __store))`));
  assert.equal(miss.stepIndex, 0); assert.equal(miss.intervalDays, 0); assert.equal(miss.misses, 1);
  assert.ok(miss.nextDueAt <= t);
  assert.equal(run(`getDueReviewCount(__store, ${t})`), 1);
  t += 1; e = pass();
  assert.equal(e.intervalDays, 1, 'a pass after a miss restarts at one day');
  const saved = JSON.parse(ctx.__store.getItem('orbit.srs.v1'));
  assert.equal(saved.version, 1);
  assert.ok(saved.items[key]);
});

test('getDueCheckpoints hydrates legacy answers and filters weak and per-course items', () => {
  const { run, ctx } = loadCurriculumContext();
  const now = 5_000_000;
  ctx.__store = memoryStorage({
    'orbit.plan.web.modern-web-development.Give a form field a name.check': 'retry',
    'orbit.plan.course-roadmap-python.roadmap-python.Strings and f-strings.check': 'retry',
    'orbit.plan.web.roadmap-javascript.Functions.check': 'passed',
    'orbit.plan.web.roadmap-javascript.Functions': 'some note'
  });
  const all = JSON.parse(run(`JSON.stringify(getDueCheckpoints({ storage: __store, nowMs: ${now} }).map(r => r.slug))`));
  assert.deepEqual(all.sort(), ['modern-web-development', 'roadmap-python']);
  const later = JSON.parse(run(`JSON.stringify(getDueCheckpoints({ storage: __store, nowMs: ${now + 86400000} }).map(r => r.slug))`));
  assert.deepEqual(later.sort(), ['modern-web-development', 'roadmap-javascript', 'roadmap-python'], 'legacy passed items fall due after one day');
  const py = JSON.parse(run(`JSON.stringify(getDueCheckpoints({ storage: __store, nowMs: ${now}, filter: 'roadmap-python' }).map(r => r.title))`));
  assert.deepEqual(py, ['Strings and f-strings']);
  run(`recordCheckpointAttempt('orbit.plan.web.modern-web-development.Give a form field a name.check', false, ${now}, __store)`);
  const weak = JSON.parse(run(`JSON.stringify(getDueCheckpoints({ storage: __store, nowMs: ${now}, filter: 'weak' }).map(r => [r.slug, r.entry.misses]))`));
  assert.deepEqual(weak[0], ['modern-web-development', 2], 'most-missed first');
  assert.equal(JSON.parse(run('JSON.stringify(parseCheckpointKey("orbit.plan.course-online-react.online-react.Render a component from data.check"))')).title, 'Render a component from data');
});

test('dashboard, review and portfolio views are routed and the nav carries a review badge', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /id="dashboard-link" href="\?view=dashboard"/);
  assert.match(html, /id="review-link" href="\?view=review">Review <span id="review-count" class="nav-badge" hidden>/);
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  for (const view of ['dashboard', 'review', 'portfolio']) assert.ok(app.includes(`view==='${view}'`), view);
  const player = readFileSync(new URL('../player.js', import.meta.url), 'utf8');
  assert.ok(player.includes("recordCheckpointAttempt(key,result==='passed')"));
});

// ---------------------------------------------------------------------------
// Phase 4 Task 3: line diff + 3-tier hints
// ---------------------------------------------------------------------------

test('computeLineDiff: identical, middle edits, empty input and large inputs', () => {
  const { run } = loadCurriculumContext();
  const diff = (a, b) => JSON.parse(run(`JSON.stringify(computeLineDiff(${JSON.stringify(a)}, ${JSON.stringify(b)}))`));
  assert.ok(diff('a\nb\nc', 'a\nb\nc').every(r => r.type === 'same'));
  const edited = diff('a\nb\nc\nd', 'a\nB\nc\nd\ne');
  assert.deepEqual(edited.map(r => r.type + ':' + r.text), ['same:a', 'del:b', 'add:B', 'same:c', 'same:d', 'add:e']);
  assert.deepEqual(diff('a\nb\nc', 'a\nc').map(r => r.type), ['same', 'del', 'same']);
  assert.deepEqual(diff('', 'x\ny').map(r => r.type), ['add', 'add']);
  assert.deepEqual(diff('x\ny', '').map(r => r.type), ['del', 'del']);
  assert.deepEqual(diff('', ''), []);
  assert.deepEqual(diff('a\r\nb\n', 'a\nb').map(r => r.type), ['same', 'same']);
  const big = Array.from({ length: 900 }, (_, i) => 'line ' + i).join('\n');
  const other = Array.from({ length: 900 }, (_, i) => 'row ' + i).join('\n');
  const started = Date.now();
  const rows = diff(big, other);
  assert.ok(Date.now() - started < 2000, 'large diff stays fast');
  assert.equal(rows.length, 1800);
  const mid = diff(big, big.replace('line 450', 'changed'));
  assert.equal(mid.filter(r => r.type !== 'same').length, 2);
});

test('renderDiffMarkup uses ins/del with +/- text markers and escapes code', () => {
  const { run } = loadCurriculumContext();
  const html = run(`renderDiffMarkup("let x = 1;\\n<b>", "let x = 2;\\n<b>")`);
  assert.match(html, /<del><span class="diff-sign" aria-hidden="true">-<\/span><code>let x = 1;<\/code><\/del>/);
  assert.match(html, /<ins><span class="diff-sign" aria-hidden="true">\+<\/span><code>let x = 2;<\/code><\/ins>/);
  assert.ok(!/<li class="diff-same">(?:<span class="diff-num">[^<]*<\/span>){2}<span class="diff-sign"/.test(html), 'unchanged rows keep sign and code in one grid cell');
  assert.ok(html.includes('&lt;b&gt;') && !html.includes('<code><b>'));
  assert.match(html, /data-diff-layout="split" aria-pressed="false"/);
  assert.ok(run('renderDiffMarkup("a", "a")').includes('matches the solution'));
});

test('deriveThreeTierHints gives three progressive hints without leaking the full solution early', () => {
  const { run } = loadCurriculumContext();
  const explicit = JSON.parse(run('JSON.stringify(deriveThreeTierHints({ hints: ["one", "two", "three", "four"] }))'));
  assert.deepEqual(explicit, ['one', 'two', 'three']);
  const lab = {
    language: 'Python', task: 'Return the names of won leads in order. Ignore blank names.',
    solution: 'def won_names(leads):\n    names = []\n    for lead in leads:\n        if lead["status"] == "won" and lead["name"].strip():\n            names.append(lead["name"])\n    return names',
    tests: 'assert won_names([]) == []\nassert won_names([{"name": "Ada", "status": "won"}]) == ["Ada"]'
  };
  const hints = JSON.parse(run(`JSON.stringify(deriveThreeTierHints(${JSON.stringify(lab)}))`));
  assert.equal(hints.length, 3);
  assert.equal(new Set(hints).size, 3);
  assert.ok(hints[0].includes('Return the names of won leads in order.'));
  assert.ok(hints[1].includes('a loop over the input'));
  assert.ok(hints[1].includes('assert won_names([]) == []'));
  for (const h of hints.slice(0, 2)) assert.ok(!h.includes('names.append(lead["name"])'), 'tiers 1–2 do not leak solution lines');
  assert.ok(hints[2].includes('def won_names(leads):') && !hints[2].includes('names.append'), 'tier 3 shows structure only');
  const sqlLab = JSON.parse(run(`JSON.stringify(deriveThreeTierHints(topicLab('databases', 'JOINs')))`));
  assert.ok(sqlLab[1].includes('JOIN'));
  const markup = run(`progressiveHintMarkup(${JSON.stringify(lab)})`);
  assert.match(markup, /Show hint \(1\/3\)/);
  assert.equal((markup.match(/<li hidden data-hint=/g) || []).length, 3);
});

// ---------------------------------------------------------------------------
// Phase 4 Task 4: capstone ZIP writer and static milestone checks
// ---------------------------------------------------------------------------

test('createZipArchive output passes Python zipfile.testzip with UTF-8 names and contents', async () => {
  const { execFileSync } = await import('node:child_process');
  const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { run, ctx } = loadCurriculumContext();
  const bytes = run(`createZipArchive([
    { name: 'index.html', content: '<h1>Leads</h1>' },
    { name: 'src/app.js', content: 'console.log("ok");' },
    { name: 'notes/café-ü.md', content: 'Ünïcode ✓ 名前' },
    { name: 'empty.txt', content: '' }
  ], { date: new Date(2026, 11, 14, 10, 30, 0) })`);
  assert.equal(run('crc32(new TextEncoder().encode("123456789"))'), 0xcbf43926, 'CRC32 check value');
  const dir = mkdtempSync(join(tmpdir(), 'orbit-zip-'));
  try {
    const file = join(dir, 'starter.zip');
    writeFileSync(file, Buffer.from(bytes));
    const script = [
      'import json, sys, zipfile',
      'z = zipfile.ZipFile(sys.argv[1])',
      'print(json.dumps({"bad": z.testzip(), "names": z.namelist(), "note": z.read("notes/café-ü.md").decode("utf-8"), "html": z.read("index.html").decode(), "date": list(z.getinfo("index.html").date_time)}))'
    ].join('\n');
    const out = JSON.parse(execFileSync('python', ['-c', script, file], { encoding: 'utf8' }));
    assert.equal(out.bad, null);
    assert.deepEqual(out.names, ['index.html', 'src/app.js', 'notes/café-ü.md', 'empty.txt']);
    assert.equal(out.note, 'Ünïcode ✓ 名前');
    assert.equal(out.html, '<h1>Leads</h1>');
    assert.deepEqual(out.date, [2026, 12, 14, 10, 30, 0]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
  void ctx;
});

test('capstone kits: 7 phases, starters fail and references pass the static checks', () => {
  const { run } = loadCurriculumContext();
  assert.equal(run('CAPSTONE_PHASE_KITS.length'), run('leadTrackerPhases.length'));
  assert.equal(run('CAPSTONE_PHASE_KITS.length'), 7);
  const react = which => JSON.parse(run(`JSON.stringify(reactStructureChecks(CAPSTONE_PHASE_KITS[2].${which}['App.jsx']))`));
  assert.ok(react('reference').every(r => r.pass), JSON.stringify(react('reference')));
  assert.ok(react('files').filter(r => !r.pass).length >= 3);
  assert.equal(react('files').find(r => /stable key/.test(r.name)).pass, false);
  const release = which => JSON.parse(run(`JSON.stringify(releaseChecks({ ...CAPSTONE_PHASE_KITS[5].files, ...CAPSTONE_PHASE_KITS[5].${which === 'reference' ? 'reference' : 'files'} }))`));
  assert.ok(release('reference').every(r => r.pass), JSON.stringify(release('reference')));
  assert.ok(release('files').every(r => !r.pass), JSON.stringify(release('files')));
  assert.equal(run('runbookCheck(CAPSTONE_PHASE_KITS[6].reference["runbook.md"]).pass'), true);
  assert.equal(run('runbookCheck(CAPSTONE_PHASE_KITS[6].files["runbook.md"]).pass'), false);
  assert.equal(run('leadsTypeCheck(CAPSTONE_PHASE_KITS[1].reference["leads.ts"]).pass'), true);
  assert.equal(run('leadsTypeCheck(CAPSTONE_PHASE_KITS[1].files["leads.ts"]).pass'), false);
  const api = JSON.parse(run(`JSON.stringify(gradeApiResponses([
    { status: 201, json: { id: 1, name: 'Ada' } }, { status: 200, json: [{ id: 1, name: 'Ada' }] },
    { status: 400, json: { error: 'name' } }, { status: 200, body: '[{"id":1,"name":"Ada"}]' }]))`));
  assert.ok(api.every(r => r.pass));
  const doc = run(`capstoneSrcdoc(0, CAPSTONE_PHASE_KITS[0].files, 'run-1')`);
  assert.ok(doc.startsWith('<meta http-equiv="Content-Security-Policy"'));
  assert.ok(!/<script src=/.test(doc), 'scripts are inlined so the CSP never loads files');
  assert.ok(doc.includes("capstoneRun:\"run-1\""));
  const plan = run('renderCapstoneWorkspace(0)');
  assert.match(plan, /role="tablist"/);
  assert.match(plan, /sandbox="allow-scripts allow-forms"/);
  assert.match(plan, /Download phase starter \(\.zip\)/);
});

// ---------------------------------------------------------------------------
// Phase 4 Task 5: portfolio export
// ---------------------------------------------------------------------------

test('buildPortfolioMarkdown and portfolioHtmlMarkup summarise progress and escape learner evidence', () => {
  const { run, ctx } = loadCurriculumContext();
  const slug = 'online-html';
  ctx.__store = memoryStorage({
    ['orbit-school.completed.' + slug]: JSON.stringify([0, 1, 2]),
    'orbit-school.completed.roadmap-databases': JSON.stringify([0]),
    'orbit.roadmap.project.v1': JSON.stringify([0]),
    'orbit.roadmap.project.v1.evidence.0': '<script>alert(1)</script> see [link](javascript:alert(1)) # heading',
    'orbit.plan.web.modern-css.Respond to the width of a component.check': 'passed',
    'orbit.plan.web.typescript.Narrow a result before using it.check': 'retry'
  });
  const md = run('buildPortfolioMarkdown(__store)');
  assert.match(md, /^# Orbit School completion portfolio/m);
  assert.match(md, /\| Online course lessons \| 3 \| \d+ \|/);
  assert.match(md, /\| Lead tracker milestones \| 1 \| 7 \|/);
  assert.match(md, /\| Checkpoints passed \| 1 \| 2 \|/);
  assert.ok(md.includes('- HTML Foundations (3 lessons)'));
  assert.match(md, /### 1\. Build the lead list \(verified\)/);
  assert.ok(!md.includes('<script>'), 'raw HTML is neutralised in Markdown');
  assert.ok(md.includes('&lt;script\\>alert\\(1\\)&lt;/script\\>'));
  assert.ok(md.includes('\\[link\\]\\(javascript:alert\\(1\\)\\)'), 'links in evidence cannot become live Markdown links');
  assert.ok(md.includes('> &lt;script\\>'), 'evidence is quoted');
  const html = run('portfolioHtmlMarkup(__store)');
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.match(html, /<dt>Checkpoints passed<\/dt><dd><strong>1<\/strong> \/ 2<\/dd>/);
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /@media print\{[\s\S]*header,footer,\.skip,\.no-print/);
});

test('HTML previews allow form submit events while CSP form-action blocks navigation', () => {
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const player = readFileSync(new URL('../player.js', import.meta.url), 'utf8');
  const recorder = readFileSync(new URL('../code-recorder.js', import.meta.url), 'utf8');
  const tsReact = readFileSync(new URL('../ts-react-labs.js', import.meta.url), 'utf8');
  const fwRunners = readFileSync(new URL('../framework-runners.js', import.meta.url), 'utf8');
  // Without allow-forms, Chromium never dispatches "submit" inside the sandbox, so form lessons cannot work.
  assert.match(app, /sandbox="allow-scripts allow-forms" title="Live exercise preview"/);
  assert.match(player, /sandbox="allow-scripts allow-forms" title="Running example"/);
  assert.match(recorder, /setAttribute\('sandbox','allow-scripts allow-forms'\)/);
  assert.match(tsReact, /setAttribute\('sandbox', 'allow-scripts allow-forms'\)/);
  assert.match(fwRunners, /setAttribute\('sandbox', 'allow-scripts allow-forms'\)/);
  for (const source of [app, recorder, fwRunners]) assert.match(source, /form-action \\?'none\\?'/);
  assert.ok(!/allow-same-origin/.test(app + player + recorder + tsReact + fwRunners), 'previews stay cross-origin');
});

test('review queue ignores checkpoint keys left behind by renamed lessons', () => {
  const { run, ctx } = loadCurriculumContext();
  ctx.__store = memoryStorage({});
  const now = Date.UTC(2026, 0, 10);
  run(`recordCheckpointAttempt('orbit.plan.web.roadmap-javascript.Functions.check', false, ${now}, __store)`);
  run(`recordCheckpointAttempt('orbit.plan.web.roadmap-javascript.A lesson that was renamed.check', false, ${now}, __store)`);
  assert.equal(run(`getDueCheckpoints({ storage: __store, nowMs: ${now} }).length`), 1);
  assert.equal(run(`getDueReviewCount(__store, ${now})`), 1);
});

// ---------------------------------------------------------------------------
// Final Review Fix Wave (RED -> GREEN)
// ---------------------------------------------------------------------------

test('capstone-lab.js updates editor gutter on init/tab switch/reset, clears compare box, resolves ./ scripts, and supports TS/props LeadList', () => {
  const dom = createDomStubsForEditor();
  const { run, ctx } = loadCurriculumContext([], dom.stubs);

  // 1. inlineCapstoneDocument strips leading ./ from script src
  const inlined = JSON.parse(run(`JSON.stringify(inlineCapstoneDocument({
    'index.html': '<main></main><script src="./app.js"></script>',
    'app.js': 'window.capLoaded = true;'
  }))`));
  assert.deepEqual(inlined.scripts, ['window.capLoaded = true;']);

  // 2. reactStructureChecks accepts TypeScript parameter props and (props) while enforcing leads + no useState
  const tsPropsApp = [
    'function LeadForm() { return <form />; }',
    'function LeadFilters() { return <select />; }',
    'function LeadList({ leads }: { leads: { id: number; name: string }[] }) {',
    '  if (!leads.length) return <p>No leads</p>;',
    '  return <ul>{leads.map(l => <li key={l.id}>{l.name}</li>)}</ul>;',
    '}',
    'export default function App() { const visible = [].filter(Boolean); return <LeadList leads={visible} />; }'
  ].join('\n');
  const tsCheck = JSON.parse(run(`JSON.stringify(reactStructureChecks(${JSON.stringify(tsPropsApp)}))`));
  assert.equal(tsCheck.find(r => /LeadList receives leads/.test(r.name)).pass, true, JSON.stringify(tsCheck));

  const plainPropsApp = tsPropsApp
    .replace('function LeadList({ leads }: { leads: { id: number; name: string }[] })', 'function LeadList(props)')
    .replace('!leads.length', '!props.leads.length')
    .replace('leads.map', 'props.leads.map');
  const propsCheck = JSON.parse(run(`JSON.stringify(reactStructureChecks(${JSON.stringify(plainPropsApp)}))`));
  assert.equal(propsCheck.find(r => /LeadList receives leads/.test(r.name)).pass, true, JSON.stringify(propsCheck));

  const statefulPropsApp = plainPropsApp.replace('if (!props.leads.length)', 'const [x] = useState(0); if (!props.leads.length)');
  const statefulCheck = JSON.parse(run(`JSON.stringify(reactStructureChecks(${JSON.stringify(statefulPropsApp)}))`));
  assert.equal(statefulCheck.find(r => /LeadList receives leads/.test(r.name)).pass, false);

  // 3. bindCapstoneWorkspace updates gutter on initial render, tab switch, reset, and clears .capstone-compare
  const root = dom.makeEl('section');
  root.className = 'capstone';
  const tablist = dom.makeEl('div');
  tablist.className = 'capstone-tabs';
  const kit = JSON.parse(run('JSON.stringify(CAPSTONE_PHASE_KITS[0])'));
  const fileNames = Object.keys(kit.files);
  const tabEls = {};
  for (let i = 0; i < fileNames.length; i++) {
    const name = fileNames[i];
    const btn = dom.makeEl('button');
    btn.id = 'cap-0-tab-' + i;
    btn.setAttribute('data-cap-file', name);
    tabEls[name] = btn;
    tablist.append(btn);
  }
  const panel = dom.makeEl('div');
  panel.setAttribute('role', 'tabpanel');
  const editor = dom.makeEl('textarea');
  editor.id = 'cap-0-editor';
  editor.className = 'capstone-editor';
  panel.append(editor);
  const actions = dom.makeEl('div');
  actions.className = 'actions capstone-actions';
  const runBtn = dom.makeEl('button'); runBtn.setAttribute('data-cap-run', '');
  const zipBtn = dom.makeEl('button'); zipBtn.setAttribute('data-cap-zip', '');
  const compareBtn = dom.makeEl('button'); compareBtn.setAttribute('data-cap-compare', '');
  const resetBtn = dom.makeEl('button'); resetBtn.setAttribute('data-cap-reset', '');
  actions.append(runBtn, zipBtn, compareBtn, resetBtn);
  const results = dom.makeEl('ol'); results.className = 'capstone-results';
  const status = dom.makeEl('p'); status.className = 'capstone-status';
  const compareBox = dom.makeEl('div'); compareBox.className = 'capstone-compare';
  root.append(tablist, panel, actions, results, status, compareBox);
  dom.body.append(root);

  ctx.__capRoot = root;
  run('bindCapstoneWorkspace(__capRoot, 0)');

  const indexLines = kit.files['index.html'].split('\n').length;
  assert.equal(
    root.querySelectorAll('.editor-gutter-line').length,
    indexLines,
    'initial gutter line count must match initial file (index.html)'
  );

  // Switch to app.js tab, verify gutter updates, open compare diff, then switch to styles.css and verify compare clears
  tabEls['app.js'].click();
  assert.equal(
    root.querySelectorAll('.editor-gutter-line').length,
    kit.files['app.js'].split('\n').length,
    'tab switch must update editor gutter line count to app.js'
  );
  compareBtn.click();
  assert.ok(compareBox.innerHTML.includes('diff-view'), 'compare button should render diff in .capstone-compare');

  // Highlight an error line on gutter, then switch tab -> error must clear and compare box must clear
  root.querySelector('.editor-gutter').children[0].classList.add('editor-error-line');
  tabEls['styles.css'].click();
  assert.equal(compareBox.innerHTML, '', 'switching tabs must clear stale .capstone-compare diff');
  assert.equal(
    root.querySelectorAll('.editor-gutter-line').length,
    kit.files['styles.css'].split('\n').length,
    'switching to styles.css must update gutter line count'
  );

  // Edit styles.css to single line, click reset -> value and gutter line count restore
  editor.value = 'body{}';
  editor.dispatchEvent(new Event('input', { bubbles: true }));
  assert.equal(root.querySelectorAll('.editor-gutter-line').length, 1);
  resetBtn.click();
  assert.equal(editor.value, kit.files['styles.css']);
  assert.equal(root.querySelectorAll('.editor-gutter-line').length, kit.files['styles.css'].split('\n').length);
});

test('capstone-lab.js and roadmap-plan.js abort runCapstoneFrame and guard onResult via AbortSignal', async () => {
  const dom = createDomStubsForEditor();
  const winListeners = [];
  const origAdd = dom.stubs.window.addEventListener;
  const origRemove = dom.stubs.window.removeEventListener;
  dom.stubs.window.addEventListener = (type, fn, opts) => {
    winListeners.push({ type, fn, opts });
    return origAdd(type, fn, opts);
  };
  dom.stubs.window.removeEventListener = (type, fn, opts) => origRemove(type, fn, opts);
  const { run, ctx } = loadCurriculumContext([], dom.stubs);

  const ctrl = new AbortController();
  const fakeFrame = { contentWindow: {}, srcdoc: '' };
  ctx.__capFrame = fakeFrame;
  ctx.__capSignal = ctrl.signal;
  const framePromise = run('runCapstoneFrame(0, CAPSTONE_PHASE_KITS[0].files, __capFrame, __capSignal)');
  await new Promise(r => setTimeout(r, 5));
  ctrl.abort();
  const settled = await Promise.race([
    framePromise.then(val => ({ status: 'settled', val })),
    new Promise(r => setTimeout(() => r({ status: 'hung' }), 60))
  ]);
  assert.equal(settled.status, 'settled', 'aborting signal must settle runCapstoneFrame immediately instead of waiting 5s');

  // Verify roadmap-plan.js passes signal and guards onResult when aborted
  const env = createRouterTestEnv({ extraFiles: ['router.js', 'player.js', 'app.js'] });
  const planCtrl = new AbortController();
  const capturedBindings = [];
  env.ctx.bindCapstoneWorkspace = (ws, n, opts) => { capturedBindings.push({ ws, n, opts }); };
  env.ctx.bindDraft = () => {};
  const phaseCountEl = env.dom.makeEl('p'); phaseCountEl.id = 'phase-count';
  const planChildren = [phaseCountEl];
  for (let i = 0; i < 7; i++) {
    const box = env.dom.makeEl('input'); box.type = 'checkbox'; box.setAttribute('data-phase', String(i));
    const ev = env.dom.makeEl('textarea'); ev.id = 'phase-' + i;
    const ws = env.dom.makeEl('section'); ws.setAttribute('data-capstone', String(i));
    planChildren.push(box, ev, ws);
  }
  let planHtml = '';
  Object.defineProperty(env.mainEl, 'innerHTML', {
    get() { return planHtml; },
    set(val) {
      planHtml = String(val);
      env.mainEl.replaceChildren(...planChildren);
    }
  });
  await env.run('ensureScripts(LAZY_CURRICULUM_SCRIPTS)');
  env.ctx.__planCtrl = planCtrl;
  env.run('renderRoadmapPlan({ signal: __planCtrl.signal })');
  assert.equal(capturedBindings.length, 7);
  assert.equal(capturedBindings[0].opts.signal, planCtrl.signal, 'renderRoadmapPlan must pass signal to bindCapstoneWorkspace');
  planCtrl.abort();
  capturedBindings[0].opts.onResult(true);
  assert.equal(env.stubs.localStorage.getItem('orbit.roadmap.project.v1'), null, 'aborted onResult must not persist milestone completion');
});

test('player.js renders Myers line diff on non-roadmap Review steps and progressive hints on HTML/CSS edit workshops', async () => {
  const env = createRouterTestEnv({ extraFiles: ['router.js', 'player.js', 'app.js'] });
  env.ctx.bindScenarioCheck = () => {};
  env.ctx.bindEditor = () => {};

  // Non-roadmap course with practice.lab (typescript)
  await env.run('navigateTo')('?course=typescript&lesson=1&step=4');
  assert.match(env.mainEl.innerHTML, /Compare your code with the solution/);
  assert.match(env.mainEl.innerHTML, /class="diff-view"/);

  // Online course with practice.lab (online-react)
  await env.run('navigateTo')('?course=online-react&lesson=1&step=4');
  assert.match(env.mainEl.innerHTML, /Compare your code with the solution/);
  assert.match(env.mainEl.innerHTML, /class="diff-view"/);

  // HTML/CSS edit workshop (modern-web-development lesson 5, step 3 Practice)
  await env.run('navigateTo')('?course=modern-web-development&lesson=5&step=3');
  assert.match(env.mainEl.innerHTML, /class="hint-steps"/);
  assert.match(env.mainEl.innerHTML, /Show hint \(1\/3\)/);
});

test('review-queue.js matches counts to renderable cards on unknown keys and dashboard.js survives non-array saved.v1', () => {
  const env = createRouterTestEnv({ extraFiles: ['router.js', 'player.js', 'app.js'] });
  env.stubs.localStorage.setItem('orbit-school.saved.v1', '{"corrupt":true}');
  assert.doesNotThrow(() => env.run('renderDashboard()'));
  assert.match(env.mainEl.innerHTML, /Your progress/);

  const now = Date.UTC(2026, 0, 10);
  env.run(`recordCheckpointAttempt('orbit.plan.web.roadmap-javascript.Functions.check', false, ${now})`);
  env.run(`recordCheckpointAttempt('orbit.plan.web.roadmap-javascript.Unknown legacy key.check', false, ${now})`);
  // Simulate a key that is missing from checkpointItemForKey (e.g. before lazy checkpointKeys loads or unmatched key)
  env.ctx.__origItemForKey = env.ctx.checkpointItemForKey;
  env.ctx.checkpointItemForKey = key => (key.includes('Unknown legacy key') ? null : env.ctx.__origItemForKey(key));
  env.ctx.getDueCheckpoints = ({ filter = 'all' } = {}) => {
    const state = env.run('readSrsState()');
    const all = Object.entries(state.items).map(([key, entry]) => ({ key, entry, ...env.run(`parseCheckpointKey(${JSON.stringify(key)})`) }));
    return filter === 'all' ? all : all.filter(r => r.slug === filter);
  };
  env.run('renderReviewQueue()');
  const cardCount = (env.mainEl.innerHTML.match(/class="review-card"/g) || []).length;
  assert.equal(cardCount, 1);
  assert.match(env.mainEl.innerHTML, /All due \(1\)/);
  assert.match(env.mainEl.innerHTML, />1 checkpoint due/);
});

test('sync.js buildGistHttpError reads Response text body once on non-JSON 5xx errors', async () => {
  const { run, ctx } = loadCurriculumContext();
  const token = 'ghp_SECRET_TOKEN_XYZ';
  let bodyUsed = false;
  const singleRead502 = {
    status: 502,
    async json() {
      if (bodyUsed) throw new TypeError('Body already used');
      bodyUsed = true;
      return JSON.parse('<html>502 Bad Gateway</html>');
    },
    async text() {
      if (bodyUsed) throw new TypeError('Body already used');
      bodyUsed = true;
      return `<html>502 Bad Gateway (${token})</html>`;
    }
  };
  ctx.__badRes = singleRead502;
  ctx.__tok = token;
  const err = await run('buildGistHttpError(__badRes, __tok)');
  assert.match(err.message, /502/);
  assert.match(err.message, /502 Bad Gateway/);
  assert.equal(err.message.includes(token), false, 'token must be redacted in fallback text error');
});

test('sw.js cacheFirst and staleWhileRevalidate survive QuotaExceededError during cache.put', async () => {
  const swSource = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const quotaErr = Object.assign(new Error('QuotaExceededError'), { name: 'QuotaExceededError' });
  const stores = new Map();
  const cachesApi = {
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      const map = stores.get(name);
      return {
        async match(req) {
          const k = typeof req === 'string' ? req : req.url;
          return map.get(k);
        },
        async put() {
          throw quotaErr;
        }
      };
    },
    async keys() { return [...stores.keys()]; },
    async delete(n) { return stores.delete(n); }
  };
  const swScope = {
    console, URL: globalThis.URL, Promise, Set, Map, Array, Object, String, Boolean,
    location: new URL('https://orbit.school/sw.js'),
    registration: { scope: 'https://orbit.school/' },
    caches: cachesApi,
    fetch: async req => ({ ok: true, status: 200, body: 'ok:' + (req.url || req), clone() { return { ...this }; } }),
    clients: { async claim() {} },
    skipWaiting: async () => {},
    addEventListener() {}
  };
  swScope.self = swScope;
  swScope.globalThis = swScope;
  vm.runInNewContext(swSource, swScope, { filename: 'sw.js' });

  const cfRes = await swScope.cacheFirst({ url: 'https://orbit.school/vendor/acorn/acorn.js' }, 'orbit-vendor-v1', cachesApi, swScope.fetch);
  assert.equal(cfRes.body, 'ok:https://orbit.school/vendor/acorn/acorn.js');

  const swr = swScope.staleWhileRevalidate({ url: 'https://orbit.school/app.js' }, 'orbit-shell-v21', cachesApi, swScope.fetch);
  const swrRes = await swr.responsePromise;
  assert.equal(swrRes.body, 'ok:https://orbit.school/app.js');
  await swr.backgroundPromise;
});

test('router.js navigateTo skips scroll and focus when superseded by a newer navigateTo during async ensureScripts', async () => {
  const env = createRouterTestEnv({ extraFiles: ['router.js', 'player.js', 'app.js'] });
  let scrollCalls = 0;
  env.stubs.window.scrollTo = () => { scrollCalls++; };

  let releaseFirst;
  const origEnsure = env.ctx.ensureScripts;
  let callNum = 0;
  env.ctx.areScriptsLoaded = () => false;
  env.ctx.ensureScripts = async paths => {
    callNum++;
    if (callNum === 1) {
      await new Promise(resolve => { releaseFirst = resolve; });
    }
    return origEnsure(paths);
  };

  const nav1 = env.run('navigateTo')('?view=roadmap');
  await new Promise(r => setTimeout(r, 5));
  await env.run('navigateTo')('?path=web');
  const focusCountAfterNav2 = env.focusCalls.length;
  const scrollCountAfterNav2 = scrollCalls;

  releaseFirst();
  await nav1;
  assert.equal(env.focusCalls.length, focusCountAfterNav2, 'superseded navigateTo must not steal focus');
  assert.equal(scrollCalls, scrollCountAfterNav2, 'superseded navigateTo must not scroll');
  assert.equal(env.stubs.location.search, '?path=web');
});

test('code-recorder.js typedFrameSrcdoc handles primitive throw null and throw undefined cleanly', async () => {
  const { run } = loadCurriculumContext();
  const typedFrameSrcdoc = run('typedFrameSrcdoc');

  const nullRes = await runFrameSrcdocWithoutUnsafeEval(typedFrameSrcdoc({ js: 'throw null;', jsx: false, runId: 17 }));
  assert.deepEqual(nullRes.messages, [{ kind: 'typed-error', id: 17, line: 1, error: 'null' }]);

  const undefRes = await runFrameSrcdocWithoutUnsafeEval(typedFrameSrcdoc({ js: 'throw undefined;', jsx: false, runId: 18 }));
  assert.deepEqual(undefRes.messages, [{ kind: 'typed-error', id: 18, line: 1, error: 'undefined' }]);
});

test('styles.css scopes sync utility classes under .sync-panel to outrank .sync-panel p and label', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.sync-panel \.sync-status\{/);
  assert.match(css, /\.sync-panel \.sync-check\{/);
  assert.match(css, /\.sync-panel \.sync-note,\s*\.sync-panel \.sync-meta\{/);
});

// ---------------------------------------------------------------------------
// Track 2 & 3: Certificates, Zero-Token QR Sync, Syntax Highlighting, Split Pane & PWA Build
// ---------------------------------------------------------------------------

test('portfolio.js issues escaped SVG completion certificates and honors ?view=portfolio&cert=<slug>', () => {
  const stubs = createBrowserStubs();
  stubs.location.search = '?view=portfolio&cert=online-typescript';
  stubs.localStorage.setItem('orbit-school.completed.online-html', JSON.stringify([0, 1, 2]));
  stubs.localStorage.setItem('orbit-school.completed.online-typescript', JSON.stringify([0, 1, 2]));
  stubs.localStorage.setItem('orbit.learner.name', 'Asha <script>alert(1)</script>');

  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], stubs);
  run('renderPortfolioView();');
  const html = run('main.innerHTML');

  assert.match(html, /Certificate of Completion/);
  assert.match(html, /TypeScript Essentials/);
  assert.match(html, /Asha &lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.equal(html.includes('<script>alert(1)</script>'), false);

  // Locked state when no course is completed yet
  const emptyStubs = createBrowserStubs();
  const emptyCtx = loadCurriculumContext(['router.js', 'player.js', 'app.js'], emptyStubs);
  emptyCtx.run('renderPortfolioView();');
  const emptyHtml = emptyCtx.run('main.innerHTML');
  assert.match(emptyHtml, /No completed courses yet/);
  assert.match(emptyHtml, /id="pf-cert-download" disabled/);
});

test('sync.js encodes valid ISO 18004 QR codes, round-trips #sync-backup= links, and strips secrets', async () => {
  const stubs = createBrowserStubs();
  stubs.location.href = 'https://orbit.school/?view=sync';
  stubs.localStorage.setItem('orbit-school.completed.online-html', JSON.stringify([0, 1, 2]));
  stubs.localStorage.setItem('orbit.learner.name', 'Riya Rao');
  stubs.localStorage.setItem('orbit.sync.token', 'github_pat_NEVER_EXPORT');

  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], stubs);
  const { url, encoded, payload } = await run('buildBackupShareUrl()');
  assert.ok(encoded.startsWith('v1:') || encoded.startsWith('raw:'));
  assert.equal(JSON.stringify(payload).includes('github_pat_NEVER_EXPORT'), false);
  assert.equal(payload.data['orbit.learner.name'], 'Riya Rao');

  const decoded = await run(`decodeBackupShareHash(${JSON.stringify(url)})`);
  assert.equal(decoded.ok, true);
  assert.equal(decoded.payload.data['orbit-school.completed.online-html'], '[0,1,2]');

  // Validate ISO 18004 QR matrix invariants (finder patterns, timing track, dark module, SVG output)
  const qr = run(`renderQrSvg(${JSON.stringify(url)})`);
  assert.ok(qr && qr.version >= 1 && qr.version <= 20);
  assert.equal(qr.size, 17 + 4 * qr.version);
  assert.match(qr.svg, /^<svg class="sync-qr-svg"/);
  assert.equal(qr.modules[8][4 * qr.version + 9] !== undefined, true);
  assert.equal(qr.modules[4 * qr.version + 9][8], 1, 'QR mandatory dark module must be 1');
  // Top-left 7x7 finder outer border must be dark
  for (let i = 0; i < 7; i++) {
    assert.equal(qr.modules[0][i], 1);
    assert.equal(qr.modules[i][0], 1);
  }
  // Horizontal timing pattern alternating on row 6
  assert.equal(qr.modules[6][8], 1);
  assert.equal(qr.modules[6][9], 0);

  // Incoming #sync-backup=... (even at root without ?view=sync) routes to Sync view with QR & paste controls
  const rxEnv = createRouterTestEnv({ extraFiles: ['router.js', 'player.js', 'app.js'] });
  rxEnv.stubs.location.href = 'https://orbit.school/#sync-backup=' + encoded;
  rxEnv.stubs.location.search = '';
  rxEnv.stubs.location.hash = '#sync-backup=' + encoded;
  await rxEnv.run('renderRoute()');
  await new Promise(r => setTimeout(r, 30));
  const rxMain = rxEnv.mainEl.innerHTML;
  assert.match(rxMain, /id="sync-qr-panel"/);
  assert.match(rxMain, /id="sync-paste-link"/);
});

test('editor-ui highlightCodeMarkup highlights syntax safely and player.js split resizer clamps and persists', () => {
  const stubs = createBrowserStubs();
  const splitGrid = {
    style: {
      vars: {},
      setProperty(k, v) { this.vars[k] = v; }
    }
  };
  const listeners = new Map();
  const resizer = {
    attrs: {},
    setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(type, fn) { listeners.set(type, fn); },
    dispatchEvent(ev) { listeners.get(ev.type)?.(ev); }
  };
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], stubs);
  const mainEl = run('main');
  const origQuery = mainEl.querySelector;
  mainEl.querySelector = sel => sel === '.player-resizer' ? resizer : sel === '.player-grid' ? splitGrid : origQuery.call(mainEl, sel);

  const highlighted = run(`highlightCodeMarkup('const msg = "<hi>"; // note', 'js')`);
  assert.match(highlighted, /<span class="tok-keyword">const<\/span>/);
  assert.match(highlighted, /<span class="tok-string">"&lt;hi&gt;"<\/span>/);
  assert.match(highlighted, /<span class="tok-comment">\/\/ note<\/span>/);
  assert.equal(highlighted.includes('<hi>'), false);

  // Render Python lesson step and verify sibling .editor-highlight + .player-resizer keyboard persistence
  run('params = new URLSearchParams("course=roadmap-python&lesson=1&step=4"); renderLesson(courses.find(c => c.slug === "roadmap-python"), 0);');
  const html = run('main.innerHTML');
  assert.ok(html.includes('class="player-resizer"'), 'Lesson grid renders split pane resizer');

  resizer.dispatchEvent({ type: 'keydown', key: 'ArrowLeft', preventDefault() {} });
  assert.equal(stubs.localStorage.getItem('orbit.ui.split'), '39');
  assert.equal(splitGrid.style.vars['--player-split'], '39%');
});

test('build-site.mjs bundles PNG PWA icons, woff2 fonts, OG metadata, and dist/sw.js digest cleanly', async () => {
  const icon192 = readFileSync(new URL('../dist/icon-192.png', import.meta.url));
  const icon512 = readFileSync(new URL('../dist/icon-512.png', import.meta.url));
  assert.deepEqual([...icon192.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.deepEqual([...icon512.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);

  const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.match(html, /property="og:title"/);
  assert.match(html, /href="icon-192\.png"/);

  const distCss = readFileSync(new URL('../dist/styles.css', import.meta.url), 'utf8');
  assert.match(distCss, /vendor\/fonts\/plus-jakarta-sans/);
  assert.match(distCss, /vendor\/fonts\/ibm-plex-mono/);

  const distSw = readFileSync(new URL('../dist/sw.js', import.meta.url), 'utf8');
  assert.match(distSw, /SHELL_CACHE\s*=\s*'orbit-shell-v21'/);
  assert.match(distSw, /\/\/ build-digest: [a-f0-9]{12}/);
});

test('Knowledge Tree covers every course lesson and exercise once, without crossing branches', () => {
  const { run } = loadCurriculumContext(['player.js', 'knowledge-tree.js']);
  const build = run('buildKnowledgeTree');
  const layout = run('layoutKnowledgeTree');
  const units = run('lessons');
  const extras = run('exercisesFor');
  for (const item of run('courses')) {
    const { root, order, nodes } = build(item);
    assert.equal(root.totals.lessons, units[item.slug].length);
    assert.equal(root.totals.exercises, extras(item.slug).length);
    assert.equal(root.title, item.title);
    assert.equal(order.length, nodes.size);
    for (const title of item.topics) assert.ok(order.some(n => n.title === title), title);
    for (const n of order.filter(n => n.kind === 'Topic')) assert.notEqual(n.explanation, item.description);
    assert.equal(order.filter(n => n.kind === 'Lesson').length, units[item.slug].length);
    units[item.slug].forEach((unit, index) => {
      const lesson = nodes.get('lesson-' + index);
      assert.equal(lesson.title, unit.title);
      assert.equal(lesson.href, '?course=' + item.slug + '&lesson=' + (index + 1));
    });
    assert.equal(order.filter(n => n.kind === 'Exercise').length, extras(item.slug).length);
    assert.ok(order.every(n => n.title && n.explanation && typeof n.code === 'string'));
    assert.equal(layout(root, new Set()).positions.size, 1);
    assert.equal(layout(root, new Set([root.id])).positions.size, 1 + root.children.length);
    const { positions, nodeWidth, width } = layout(root, new Set(nodes.keys()));
    assert.equal(positions.size, order.length);
    assert.equal(positions.get(root.id).x + nodeWidth / 2, width / 2);
    const levels = new Map();
    for (const { x, y, node } of positions.values()) {
      if (!node.parent) continue;
      const parent = positions.get(node.parent.id);
      const last = levels.get(y);
      assert.ok(y > parent.y);
      if (last) {
        assert.ok(x >= last.x + nodeWidth, 'non-overlapping siblings');
        assert.ok(parent.x >= last.parentX, 'same edge order at both ends');
      }
      levels.set(y, { x, parentX: parent.x });
    }
  }
});

test('Knowledge Tree searches explanations and code, and keeps practice separate from lessons', () => {
  const { run } = loadCurriculumContext(['player.js', 'knowledge-tree.js']);
  const build = run('buildKnowledgeTree'), search = run('treeMatches');
  const item = run('courses[0]');
  const tree = build(item, [
    { id:'module-1', explanation:'A test of searchable notes' },
    { id:'lesson-1', title:'Searchable notes', code:'const testValue = 42' }
  ]);
  assert.deepEqual(Array.from(search(tree.order, 'notes SEARCHABLE'), n => n.id), ['lesson-1','module-1']);
  assert.equal(search(tree.order, 'testValue')[0].id, 'lesson-1');
  const exercise = tree.order.find(node => node.exercise);
  exercise.exercise.done = true;
  run('summarizeTreeProgress')(tree.root);
  assert.equal(tree.root.totals.completed, 0);
  assert.equal(tree.root.totals.solved, 1);
  assert.equal(exercise.parent.totals.solved, 1);
  const focused = run('layoutKnowledgeTree')(exercise.parent, new Set([exercise.parent.id]));
  assert.equal(focused.positions.get(exercise.parent.id).depth, 0);
  assert.equal(focused.positions.get(exercise.id).depth, 1);
});

test('Full-stack map resolves every roadmap entry and keeps review separate from course completion', () => {
  const { run } = loadCurriculumContext(['player.js', 'knowledge-tree.js', 'full-stack-topics.js', 'full-stack-map.js', 'app.js']);
  const map = run('buildFullStackMap()');
  assert.equal(map.root.children.length, 5);
  assert.equal(map.root.children.flatMap(phase => phase.children).length, 24);
  const entries = run('fullStackCategories.flatMap(c => c.groups.flatMap(g => g.topics))');
  assert.equal(entries.length, 543);
  assert.equal(entries.filter(t => t.source?.length).length, 308);
  for (const entry of entries) assert.equal(map.nodes.get(entry.id).title, entry.title);
  assert.equal(map.nodes.size, map.order.length);
  assert.equal(map.order.filter(n => n.kind === 'Topic').length, 554);
  for (const node of map.order) {
    assert.ok(node.explanation?.trim(), node.id);
    if (node.kind !== 'Topic') continue;
    assert.ok(node.caseStudy?.example && node.caseStudy.question && node.caseStudy.task, node.id);
    for (const ref of node.references) assert.ok(ref.href, node.id);
    for (const target of node.related) assert.equal(map.nodes.get(target.id), target);
    assert.ok([...node.related].some(target => target.category !== node.category), node.id);
  }
  for (const [, rows] of map.root.routes) {
    for (const [, links] of rows) assert.ok(links.every(link => link && map.nodes.has(link.id)));
  }
  assert.equal(run('treeMatches')(map.order, 'useEffect')[0].id, 'useEffect');
  assert.equal(map.nodes.get('cleanup').parent.id, 'useEffect');
  run("persist(fullStackReviewKey, new Set(['cleanup']))");
  const updated = run('buildFullStackMap()');
  assert.equal(updated.nodes.get('cleanup').progress, 'Reviewed');
  assert.equal(updated.root.totals.completed, 0);
  assert.equal(updated.root.totals.solved, 0);
});

test('Every Knowledge Tree topic has a distinct diagram, scenario, snippet and two interview answers', () => {
  const { run } = loadCurriculumContext(['player.js','knowledge-tree.js','tree-topic-guides.js','tree-diagrams.js',
    'full-stack-topics.js','full-stack-map.js','app.js']);
  const map = run('buildFullStackMap()');
  const courseTopics = run("courses.flatMap(c => buildKnowledgeTree(c).order.filter(n => n.kind === 'Topic'))");
  const topics = [...map.order.filter(n => n.kind === 'Topic'), ...courseTopics];
  assert.equal(courseTopics.length, 50);
  assert.equal(topics.length, 604);
  assert.equal(run('Object.keys(treeTopicGuides).length'), topics.length);
  const questions = new Set(), answers = new Set(), scenes = new Set(), snippets = new Set();
  const diagrams = new Set();
  const layout = run('topicDiagramLayout');
  const render = run('topicGuideMarkup');
  for (const topic of topics) {
    const guide = topic.guide;
    assert.ok(guide?.format && guide.scene && topic.explanation.trim() && topic.code.trim(), topic.title);
    scenes.add(guide.scene);
    snippets.add(topic.code);
    for (const [q,a] of [[guide.prompt,guide.walkthrough],[guide.question,guide.answer]]) {
      assert.ok(q.endsWith('?') && a.trim(), topic.title);
      questions.add(q);
      answers.add(a);
    }
    const html = render(topic);
    const {rows,links,kind,labels} = layout(guide.diagram);
    assert.ok(labels.every(label => typeof label === 'string' && label.trim()), topic.id);
    const ids = Array.from(rows.flat()).sort((a,b) => a-b);
    const count = kind === 'exchange' ? 2 : labels.length;
    assert.deepEqual(ids, Array.from({length:count},(_,i) => i), topic.id);
    for (const {from,to} of links) {
      assert.ok(ids.includes(from) && ids.includes(to) && from !== to, topic.id);
    }
    if (kind !== 'layers') {
      assert.ok(ids.every(i => links.some(l => l.from === i || l.to === i)),topic.id);
    }
    assert.equal((html.match(/<g class="kt-figure-node /g) || []).length,count);
    assert.match(html, /class="kt-figure" [^>]*role="img" aria-label="[^"]+"/);
    assert.match(html, /data-action="diagram"/);
    diagrams.add(JSON.stringify(guide.diagram));
    assert.equal((html.match(/<summary>/g) || []).length, 2);
    assert.match(html, /data-action="copy"/);
  }
  assert.equal(scenes.size, topics.length);
  assert.equal(diagrams.size, topics.length);
  assert.equal(snippets.size, topics.length);
  assert.equal(questions.size, 2 * topics.length);
  assert.equal(answers.size, 2 * topics.length);
  const react = map.nodes.get('useEffect');
  assert.equal(run('treeMatches')(map.order,'selected parcel')[0], react);
  assert.equal(run('treeMatches')(map.order,'subscribe B parcel')[0], react);
  const edited = run('buildFullStackMap')([{id:react.id,code:'<img onerror="test">',explanation:'My notes'}]).nodes.get(react.id);
  assert.equal(edited.explanation,'My notes');
  assert.equal(edited.guide, react.guide);
  assert.doesNotMatch(render(edited), /<img/);
  assert.match(render(edited), /&lt;img/);
});

test('Knowledge Tree stores only edits, preserves the curriculum and rejects stale writes', () => {
  const { run } = loadCurriculumContext(['player.js', 'knowledge-tree.js']);
  const build = run('buildKnowledgeTree');
  const store = run('knowledgeTreeStore');
  const item = run('courses[0]');
  const edits = store(item.slug);
  const stale = store(item.slug);
  const original = build(item);
  edits.save(original.root, { title: 'Personal course', explanation: original.root.explanation });
  assert.deepEqual(Object.keys(edits.changes[0]), ['id', 'title']);
  assert.throws(() => stale.save(original.root, { title: 'Stale' }), /changed/);
  edits.save(original.nodes.get('lesson-0'), { explanation: 'Changed', code: '<example>' });
  const restored = build(item, store(item.slug).changes);
  assert.equal(restored.root.title, 'Personal course');
  assert.equal(restored.nodes.get('lesson-0').code, '<example>');
  assert.equal(restored.nodes.get('lesson-0').explanation, 'Changed');
  assert.equal(restored.order.length, original.order.length);
  assert.equal(item.title, original.root.title);
  assert.ok(Object.keys(run('exportProgressBackup().data')).some(key => key.endsWith(item.slug)));
  assert.equal(build(item, [{ id: 'unknown', parent: 'course', title: 'Extra' }]).nodes.size, original.nodes.size);
});

test('All 604 tree guides lead to real course destinations with reciprocal topic links', () => {
  const {run} = loadCurriculumContext(['player.js','knowledge-tree.js','tree-topic-guides.js',
    'tree-diagrams.js','full-stack-map.js','course-topic-checks.js','app.js']);
  const map = run('buildFullStackMap()');
  const courses = run('courses');
  const trees = new Map(courses.map(c => [c.slug,run('buildKnowledgeTree')(c)]));
  const index = run('courseTopicIndex');
  const sources = new Map();
  for (const [slug,tree] of [...trees, ['full-stack',map]]) {
    for (const topic of tree.order.filter(t => t.kind === 'Topic')) {
      sources.set(slug+'#'+topic.id, topic);
    }
  }
  assert.equal(sources.size,604);
  assert.equal(index.references.size,sources.size);
  const backlinks = run('topicBacklinks');
  for (const [key,topic] of sources) {
    const refs = index.references.get(key);
    assert.ok(refs?.length,key);
    for (const ref of refs) {
      const [slug,id] = ref.split('#');
      const target = trees.get(slug)?.nodes.get(id);
      assert.ok(target?.href,ref);
      assert.equal(target.href,run('courseReferenceHref')(ref),key);
      if (ref === refs[0]) assert.equal(topic.href,target.href,key);
      const [track,node] = key.split('#');
      assert.ok(backlinks(slug,id).includes('track='+track+'&amp;topic='+node+'"'),key);
    }
  }
  for (const record of run('fullStackCategories.flatMap(c => c.groups.flatMap(g => g.topics))')) {
    if (record.source) assert.deepEqual(index.references.get('full-stack#'+record.id),record.source);
  }
  assert.equal(map.nodes.get('16-webrtc').href,map.nodes.get('24-webrtc').href);
  assert.equal(map.nodes.get('18-mvc').href,map.nodes.get('12-mvc-architecture').href);
  assert.equal(map.nodes.get('cleanup').href,'?view=study&track=roadmap-react&exercise=explore-effects');
  const checks = run('courseTopicChecks');
  const extra = [...index.byCourse.values()].flat();
  assert.equal(extra.length,227);
  assert.equal(new Set(extra.map(t => t.href)).size,extra.length);
  assert.equal(new Set(extra.map(t => t.title.toLowerCase())).size,extra.length);
  assert.equal(Object.keys(checks).length,extra.length);
  const coreTitles = new Set(run('Object.values(lessons).flat().map(t => t.title.toLowerCase())'));
  for (const t of extra) {
    const key = t.key.replace(/^full-stack#/,'');
    assert.ok(!coreTitles.has(t.title.toLowerCase()),key);
    const [question,correct,other] = checks[key];
    assert.ok(question && correct && other && correct !== other,key);
    const node = trees.get(t.slug).nodes.get(t.id);
    assert.ok(node.guide?.diagram && node.code && node.explanation,key);
    assert.ok(run('courseTopicMatches')(t.slug,[t.title.toLowerCase()]).some(row=>row.href===t.href),key);
    assert.ok(run('topicLessonOutline')(courses.find(c=>c.slug===t.slug)).includes(t.href.replace('&','&amp;')),key);
  }
});
