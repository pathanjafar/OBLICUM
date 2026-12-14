import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { loadCurriculumContext } from './helpers/load-site.mjs';

const ROOT = new URL('../', import.meta.url);
const STD_LIB_JSON = readFileSync(new URL('vendor/typescript/standard-library.json', ROOT), 'utf8');
const TS_SOURCE = readFileSync(new URL('vendor/typescript/typescript.js', ROOT), 'utf8');
const ACORN_SOURCE = readFileSync(new URL('vendor/acorn/acorn.js', ROOT), 'utf8');
const CODE_RECORDER_SOURCE = readFileSync(new URL('code-recorder.js', ROOT), 'utf8');

async function compileInTsWorkerHarness({ source, jsx = false, hook = '__typedPlayback', files, ambientPreamble, allowTopLevelReturn, autoWrapReact } = {}) {
  const tsShimsSource = readFileSync(new URL('ts-shims.js', ROOT), 'utf8');
  const workerSource = readFileSync(new URL('typescript-worker.js', ROOT), 'utf8');
  const posted = [];
  const ctx = vm.createContext({
    console,
    importScripts(...paths) {
      for (const p of paths) {
        if (p.includes('typescript.js')) vm.runInContext(TS_SOURCE, ctx, { filename: p });
        else if (p.includes('acorn.js')) vm.runInContext(ACORN_SOURCE, ctx, { filename: p });
        else if (p.includes('ts-shims.js')) vm.runInContext(tsShimsSource, ctx, { filename: p });
        else if (p.includes('code-recorder.js')) vm.runInContext(CODE_RECORDER_SOURCE, ctx, { filename: p });
      }
    },
    fetch: async url => {
      if (String(url).includes('standard-library.json')) {
        return { ok: true, json: async () => JSON.parse(STD_LIB_JSON) };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    },
    postMessage(msg) {
      posted.push(msg);
    }
  });
  ctx.self = ctx;
  ctx.globalThis = ctx;

  vm.runInContext(workerSource, ctx, { filename: 'typescript-worker.js' });
  await ctx.self.onmessage({
    data: { source, jsx, hook, files, ambientPreamble, allowTopLevelReturn, autoWrapReact }
  });
  assert.equal(posted.length, 1, 'typescript-worker must post exactly one result message');
  return posted[0];
}

async function runFrameSrcdocWithoutUnsafeEval(html) {
  const scriptStart = html.indexOf('<script>') + '<script>'.length;
  const scriptEnd = html.lastIndexOf('</script>');
  const scriptBody = html.slice(scriptStart, scriptEnd);

  const blobTexts = new Map();
  const createdUrls = [];
  const revokedUrls = [];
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
    setInterval,
    clearInterval,
    Error,
    EvalError,
    Promise,
    JSON,
    String,
    Number,
    Boolean,
    RegExp,
    Math,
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
        const url = `blob:null/lab-frame-${nextBlobId++}`;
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
      title: '',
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

  for (let i = 0; i < 40; i++) {
    if (messages.some(m => m.kind === 'typed-done' || m.kind === 'typed-error')) break;
    await new Promise(resolve => setTimeout(resolve, 5));
  }

  return { messages, rootEl, consoleEl, createdUrls, revokedUrls };
}

test('roadmap-typescript: 4 intentional error snippets report accurate TypeScript diagnostics', async () => {
  const { run } = loadCurriculumContext();
  const tracks = run('roadmapContent');
  const tsTrack = tracks.find(t => t.slug === 'typescript');
  assert.ok(tsTrack, 'roadmap-typescript track must exist');

  const expectedErrors = [
    { index: 0, title: 'What TypeScript is and why', line: 6, pattern: /string.*not assignable.*number/i },
    { index: 2, title: 'Interfaces and type aliases', line: 20, pattern: /missing.*phone/i },
    { index: 3, title: 'Union, literal and optional types', line: 10, pattern: /not assignable to type 'LeadStatus'/i },
    { index: 12, title: 'Template literal types', line: 7, pattern: /"batch:archive".*not assignable to parameter of type/i }
  ];

  for (const spec of expectedErrors) {
    const topic = tsTrack.topics[spec.index];
    assert.equal(topic.title, spec.title);
    const code = topic.parts.find(p => p.kind === 'code').text;
    const result = await compileInTsWorkerHarness({ source: code, jsx: false });
    assert.ok(result.error, `expected TS diagnostic for "${spec.title}", got code`);
    assert.equal(result.line, spec.line, `expected line ${spec.line} for "${spec.title}", got ${result.line} (${result.error})`);
    assert.match(result.error, spec.pattern, `unexpected diagnostic for "${spec.title}": ${result.error}`);
  }
});

test('roadmap-typescript: all 10 valid .ts snippets compile cleanly and tsconfig parses as JSON', async () => {
  const { run } = loadCurriculumContext();
  const tracks = run('roadmapContent');
  const tsTrack = tracks.find(t => t.slug === 'typescript');

  const errorIndices = new Set([0, 2, 3, 12]);
  let validTsCount = 0;

  for (let i = 0; i < tsTrack.topics.length; i++) {
    const topic = tsTrack.topics[i];
    const codePart = topic.parts.find(p => p.kind === 'code');
    assert.ok(codePart, `missing code part for "${topic.title}"`);

    if (codePart.lang === 'json') {
      assert.equal(topic.title, 'tsconfig and strict mode');
      const parsed = JSON.parse(codePart.text);
      assert.equal(parsed.compilerOptions.strict, true);
      continue;
    }

    if (errorIndices.has(i)) continue;
    validTsCount++;

    const result = await compileInTsWorkerHarness({ source: codePart.text, jsx: false });
    assert.equal(result.error, undefined, `unexpected error in "${topic.title}": ${result.error} (line ${result.line})`);
    assert.equal(typeof result.code, 'string', `missing compiled JS for "${topic.title}"`);
    assert.ok(Array.isArray(result.diagnostics), `missing diagnostics array for "${topic.title}"`);
    assert.equal(result.diagnostics.length, 0);
    assert.doesNotThrow(
      () => new vm.Script(result.code),
      `instrumented JS must parse cleanly for "${topic.title}"`
    );
  }

  assert.equal(validTsCount, 10);
});

test('roadmap-react: all 21 snippets compile with zero pre-emit diagnostics under strict TSX', async () => {
  const { run } = loadCurriculumContext();
  const tracks = run('roadmapContent');
  const reactTrack = tracks.find(t => t.slug === 'react');
  assert.ok(reactTrack, 'roadmap-react track must exist');
  assert.equal(reactTrack.topics.length, 21);

  for (const topic of reactTrack.topics) {
    const codePart = topic.parts.find(p => p.kind === 'code');
    assert.ok(codePart, `missing code part for "${topic.title}"`);
    const isJsx = codePart.lang === 'tsx' || codePart.lang === 'jsx';
    const result = await compileInTsWorkerHarness({ source: codePart.text, jsx: isJsx });
    assert.equal(
      result.error,
      undefined,
      `unexpected TS error in "${topic.title}" (${codePart.lang}): ${result.error} (line ${result.line})`
    );
    assert.equal(typeof result.code, 'string', `missing compiled JS for "${topic.title}"`);
    assert.doesNotThrow(
      () => new vm.Script(result.code),
      `instrumented JS must parse cleanly for "${topic.title}"`
    );
  }
});

test('typedFrameSrcdoc resolves shimmed modules inside EvalError-enforced VM without throwing legacy React-only error', async () => {
  const { run } = loadCurriculumContext();
  const typedFrameSrcdoc = run('typedFrameSrcdoc');

  const reactSources = [
    'globalThis.React = { Fragment: "Fragment", createElement: function(type, props) { return typeof type === "function" ? type(props || {}) : { type: type, props: props || {} }; } };',
    'globalThis.ReactDOM = { createRoot: function(el) { return { render: function(node) { el.rendered = node; } }; } };'
  ];

  const userJs = [
    'const router = require("react-router-dom");',
    'const { z } = require("zod");',
    'const { create } = require("zustand");',
    'const rtl = require("@testing-library/react");',
    'const schema = z.object({ name: z.string().min(2) });',
    'const parsed = schema.safeParse({ name: "Asha" });',
    'const useStore = create((set) => ({ count: 1 }));',
    'console.log(Boolean(router.BrowserRouter), parsed.success, useStore().count, typeof rtl.render);',
    'exports.default = function Demo() { return { ok: true }; };'
  ].join('\n');

  const html = typedFrameSrcdoc({
    js: userJs,
    jsx: true,
    hook: '__typedPlayback',
    runId: 42,
    componentName: 'Demo',
    reactSources,
    autoWrapReact: true
  });

  const result = await runFrameSrcdocWithoutUnsafeEval(html);
  assert.ok(!result.messages.some(m => m.kind === 'typed-error'), `unexpected typed-error: ${JSON.stringify(result.messages)}`);
  assert.deepEqual(result.messages, [
    { kind: 'typed-console', id: 42, text: 'true true 1 function' },
    { kind: 'typed-done', id: 42 }
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(result.rootEl.rendered)), { ok: true });
});

test('typedFrameSrcdoc autoWrapReact runs React test snippets and compileTypedSource forwards options and aborts cleanly', async () => {
  const { run, stubs } = loadCurriculumContext([], undefined);
  const typedFrameSrcdoc = run('typedFrameSrcdoc');

  const reactSources = [
    'globalThis.React = { Fragment: "Fragment", createElement: function(type, props, ...kids) { return { type: type, props: props || {}, kids: kids }; } };',
    'globalThis.ReactDOM = { createRoot: function(el) { return { render: function(node) { el.rendered = node; } }; } };'
  ];

  const { run: run2 } = loadCurriculumContext();
  const tracks = run2('roadmapContent');
  const reactTrack = tracks.find(t => t.slug === 'react');
  const testSnippet = reactTrack.topics[18].parts.find(p => p.kind === 'code').text;
  const compiledTest = await compileInTsWorkerHarness({ source: testSnippet, jsx: true });
  assert.equal(compiledTest.error, undefined);

  const html = typedFrameSrcdoc({
    js: compiledTest.code,
    jsx: true,
    hook: '__typedPlayback',
    runId: 77,
    componentName: 'default',
    reactSources,
    autoWrapReact: true
  });

  const execRes = await runFrameSrcdocWithoutUnsafeEval(html);
  assert.ok(!execRes.messages.some(m => m.kind === 'typed-error'), `unexpected typed-error: ${JSON.stringify(execRes.messages)}`);
  assert.ok(execRes.messages.some(m => m.kind === 'typed-console' && /PASS:\s*submits a valid lead/.test(m.text)));
  assert.ok(execRes.messages.some(m => m.kind === 'typed-done' && m.id === 77));

  // compileTypedSource option forwarding + AbortSignal termination
  const postedPayloads = [];
  let terminated = false;
  class SpyWorker {
    postMessage(payload) { postedPayloads.push(payload); }
    terminate() { terminated = true; }
  }
  const { run: runSpy } = loadCurriculumContext([], Object.assign(stubs, { Worker: SpyWorker }));
  const compileTypedSource = runSpy('compileTypedSource');
  const controller = new AbortController();
  const pending = compileTypedSource('const x = 1;', false, '__hook', {
    files: { 'extra.d.ts': 'declare const x: number;' },
    ambientPreamble: 'declare const y: number;',
    signal: controller.signal
  });
  assert.equal(postedPayloads.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(postedPayloads[0].files)), { 'extra.d.ts': 'declare const x: number;' });
  assert.equal(postedPayloads[0].ambientPreamble, 'declare const y: number;');
  controller.abort();
  const abortedResult = await pending;
  assert.equal(terminated, true);
  assert.match(abortedResult.error, /aborted/i);
});

test('autoWrapReact compiles and mounts unexported, fragment, and async roadmap-react snippets without throwing', async () => {
  const { run } = loadCurriculumContext();
  const typedFrameSrcdoc = run('typedFrameSrcdoc');
  const tracks = run('roadmapContent');
  const reactTrack = tracks.find(t => t.slug === 'react');
  assert.ok(reactTrack, 'roadmap-react track must exist');

  const reactSources = [
    [
      'globalThis.React = {',
      '  Fragment: "Fragment",',
      '  createElement: function(type, props, ...kids) {',
      '    const merged = Object.assign({}, props || {}, kids.length ? { children: kids.length === 1 ? kids[0] : kids } : {});',
      '    if (typeof type === "function") return type(merged);',
      '    return { type: type, props: merged };',
      '  },',
      '  useState: function(init) { return [typeof init === "function" ? init() : init, function() {}]; },',
      '  useEffect: function() {},',
      '  useRef: function(init) { return { current: init }; },',
      '  createContext: function(val) { return { Provider: function(p) { return p.children; }, _v: val }; },',
      '  useContext: function(ctx) { return ctx && ctx._v; },',
      '  memo: function(c) { return c; },',
      '  useMemo: function(fn) { return fn(); },',
      '  useCallback: function(fn) { return fn; },',
      '  lazy: function(fn) { return fn; },',
      '  Suspense: function(p) { return p.children; }',
      '};'
    ].join('\n'),
    [
      'globalThis.ReactDOM = {',
      '  createRoot: function(el) {',
      '    return {',
      '      render: function(node) {',
      '        function resolve(n) {',
      '          if (n && typeof n === "object" && typeof n.type === "function") return resolve(n.type(n.props || {}));',
      '          return n;',
      '        }',
      '        el.rendered = resolve(node);',
      '      }',
      '    };',
      '  }',
      '};'
    ].join('\n')
  ];

  const titles = [
    'Props',
    'Handling events',
    'Lists and keys',
    'Accessibility in components',
    'Next.js: App Router and server components'
  ];

  for (const title of titles) {
    const topic = reactTrack.topics.find(t => t.title === title);
    assert.ok(topic, `missing roadmap-react topic "${title}"`);
    const code = topic.parts.find(p => p.kind === 'code').text;
    const compiled = await compileInTsWorkerHarness({ source: code, jsx: true, autoWrapReact: true });
    assert.equal(compiled.error, undefined, `compile error in "${title}": ${compiled.error} (line ${compiled.line})`);

    const html = typedFrameSrcdoc({
      js: compiled.code,
      jsx: true,
      hook: '__typedPlayback',
      runId: 100 + titles.indexOf(title),
      componentName: 'default',
      reactSources,
      autoWrapReact: true
    });

    const execRes = await runFrameSrcdocWithoutUnsafeEval(html);
    assert.ok(
      !execRes.messages.some(m => m.kind === 'typed-error'),
      `runtime error in "${title}": ${JSON.stringify(execRes.messages)}`
    );
    assert.ok(
      execRes.messages.some(m => m.kind === 'typed-done'),
      `"${title}" must post typed-done`
    );
    assert.notEqual(execRes.rootEl.rendered, null, `"${title}" must mount rendered content into #typed-root`);
    assert.notEqual(execRes.rootEl.rendered, undefined, `"${title}" must mount non-undefined content`);
  }
});

test('tsconfigCheckerMarkup and bindTsconfigChecker toggle compiler flags, validate JSON, and respect AbortSignal', () => {
  const listeners = new Map();
  function makeControl(tag, props = {}) {
    const target = new EventTarget();
    const attrs = new Map();
    return Object.assign(target, {
      tagName: tag.toUpperCase(),
      value: props.value ?? '',
      checked: Boolean(props.checked),
      textContent: '',
      innerHTML: '',
      options: props.options || [],
      setAttribute(k, v) { attrs.set(String(k), String(v)); },
      getAttribute(k) { return attrs.has(String(k)) ? attrs.get(String(k)) : null; },
      removeAttribute(k) { attrs.delete(String(k)); },
      addEventListener(type, fn, opts) {
        listeners.set(`${tag}:${type}:${attrs.get('data-tsconfig-flag') || props.id || ''}`, (listeners.get(`${tag}:${type}:${attrs.get('data-tsconfig-flag') || props.id || ''}`) || 0) + 1);
        EventTarget.prototype.addEventListener.call(this, type, fn, opts);
      }
    });
  }

  const textarea = makeControl('textarea', { id: 'tsconfig-json' });
  const statusEl = makeControl('pre');
  const explainEl = makeControl('ul');
  const strictBox = makeControl('input', { checked: true });
  strictBox.setAttribute('data-tsconfig-flag', 'strict');
  const indexedBox = makeControl('input', { checked: true });
  indexedBox.setAttribute('data-tsconfig-flag', 'noUncheckedIndexedAccess');
  const pathsBox = makeControl('input', { checked: true });
  pathsBox.setAttribute('data-tsconfig-flag', 'paths');
  const targetSelect = makeControl('select', {
    value: 'ES2022',
    options: [{ value: 'ES2022' }, { value: 'ES2020' }, { value: 'ES2017' }]
  });

  const starterJson = JSON.stringify({
    compilerOptions: {
      target: 'ES2022',
      strict: true,
      noUncheckedIndexedAccess: true,
      baseUrl: '.',
      paths: { '@/*': ['src/*'] }
    }
  }, null, 2);
  textarea.value = starterJson;

  const container = {
    querySelector(sel) {
      if (sel === '#tsconfig-json') return textarea;
      if (sel === '[data-tsconfig-status]') return statusEl;
      if (sel === '[data-tsconfig-explain]') return explainEl;
      if (sel === '[data-tsconfig-flag="strict"]') return strictBox;
      if (sel === '[data-tsconfig-flag="noUncheckedIndexedAccess"]') return indexedBox;
      if (sel === '[data-tsconfig-flag="paths"]') return pathsBox;
      if (sel === '[data-tsconfig-target]') return targetSelect;
      return null;
    }
  };

  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js']);
  const markup = run('tsconfigCheckerMarkup')(starterJson);
  assert.match(markup, /tsconfig-checker/);
  assert.match(markup, /data-tsconfig-flag="strict"/);
  assert.match(markup, /data-tsconfig-flag="noUncheckedIndexedAccess"/);
  assert.match(markup, /data-tsconfig-flag="paths"/);
  assert.match(markup, /data-tsconfig-target/);

  const controller = new AbortController();
  run('bindTsconfigChecker')(container, { signal: controller.signal });
  assert.match(statusEl.textContent, /Valid JSON/);
  assert.match(explainEl.innerHTML, /null\/undefined dereferences/i);

  // Toggle strict off -> JSON updates and explanation reflects change
  strictBox.checked = false;
  strictBox.dispatchEvent(new Event('change'));
  assert.equal(JSON.parse(textarea.value).compilerOptions.strict, false);
  assert.match(statusEl.textContent, /strict: off/);

  // Invalid JSON -> reports syntax error and sets aria-invalid
  textarea.value = '{ invalid json';
  textarea.dispatchEvent(new Event('input'));
  assert.equal(textarea.getAttribute('aria-invalid'), 'true');
  assert.match(statusEl.textContent, /Invalid JSON/i);

  // Aborting signal stops listener updates
  controller.abort();
  textarea.value = starterJson;
  textarea.dispatchEvent(new Event('input'));
  assert.match(statusEl.textContent, /Invalid JSON/i);
});

test('tsExercises covers all 18 TypeScript labs, solutions compile and pass 100% of cases, and starters fail a case or diagnostic', async () => {
  const { run } = loadCurriculumContext();
  const tsExercises = run('tsExercises');
  const roadmapTracks = run('roadmapContent');
  const catalogLessons = run('lessons');
  const expectedTitles = [
    ...roadmapTracks.find(t => t.slug === 'typescript').topics.map(t => t.title),
    ...catalogLessons.typescript.map(u => u.title)
  ];

  assert.equal(Object.keys(tsExercises).length, 18);
  assert.deepEqual(Object.keys(tsExercises).sort(), [...expectedTitles].sort());

  const runTsSolutionCheck = run('runTsSolutionCheck');
  assert.equal(typeof runTsSolutionCheck, 'function');

  for (const title of expectedTitles) {
    const lab = tsExercises[title];
    assert.equal(lab.language, 'TypeScript');
    assert.ok(lab.task && lab.starter && lab.solution && Array.isArray(lab.cases) && lab.cases.length >= 2, `incomplete TS lab "${title}"`);

    if (lab.mode === 'tsconfig') {
      const solRes = await runTsSolutionCheck(lab.solution, lab.cases, {
        mode: 'tsconfig',
        compileProbe: (probeSource, compilerOptions) => compileInTsWorkerHarness({ source: probeSource, jsx: false, compilerOptions })
      });
      assert.equal(solRes.passed, true, `tsconfig solution failed "${title}": ${JSON.stringify(solRes)}`);

      const starterRes = await runTsSolutionCheck(lab.starter, lab.cases, {
        mode: 'tsconfig',
        compileProbe: (probeSource, compilerOptions) => compileInTsWorkerHarness({ source: probeSource, jsx: false, compilerOptions })
      });
      assert.equal(starterRes.passed, false, `tsconfig starter unexpectedly passed "${title}"`);
      continue;
    }

    const compiledSol = await compileInTsWorkerHarness({ source: lab.solution, jsx: false });
    assert.equal(compiledSol.error, undefined, `TS solution compile error in "${title}": ${compiledSol.error} (line ${compiledSol.line})`);

    const evalCompiledTs = code => {
      const shims = run('createRuntimeModuleShims')(null, null, { log() {} });
      const recorder = run('createCodeRecorder')(() => {}, 'example.ts');
      const module = { exports: {} };
      const fn = vm.runInNewContext(
        `(function(require, module, exports) {\n${code}\n; return typeof solve === "function" ? solve : (module.exports.solve || module.exports.default);\n})`,
        { console, Object, Array, Map, Set, JSON, Math, String, Number, Boolean, Promise, Error, TypeError, SyntaxError, RegExp, __typedPlayback: recorder }
      );
      return fn(name => shims[name] || {}, module, module.exports);
    };

    const solExec = await runTsSolutionCheck(compiledSol.code, lab.cases, { evaluate: evalCompiledTs });
    assert.equal(solExec.passed, true, `TS solution cases failed for "${title}": ${JSON.stringify(solExec)}`);

    const compiledStarter = await compileInTsWorkerHarness({ source: lab.starter, jsx: false });
    if (compiledStarter.error) {
      if (lab.expectDiagnostic) {
        assert.ok(
          compiledStarter.error.toLowerCase().includes(lab.expectDiagnostic.toLowerCase()),
          `starter diagnostic mismatch for "${title}": ${compiledStarter.error}`
        );
      }
    } else {
      assert.equal(lab.expectDiagnostic, undefined, `expected starter diagnostic for "${title}"`);
      const starterExec = await runTsSolutionCheck(compiledStarter.code, lab.cases, { evaluate: evalCompiledTs });
      assert.equal(starterExec.passed, false, `TS starter unexpectedly passed all cases for "${title}"`);
    }
  }
});

test('reactExercises covers all 27 React labs, compiles under strict TSX, and assertion runner runs in EvalError-enforced VM', async () => {
  const { run } = loadCurriculumContext();
  const reactExercises = run('reactExercises');
  const roadmapTracks = run('roadmapContent');
  const catalogLessons = run('lessons');
  const expectedTitles = [
    ...roadmapTracks.find(t => t.slug === 'react').topics.map(t => t.title),
    ...catalogLessons.react.map(u => u.title),
    ...catalogLessons['react-advanced'].map(u => u.title)
  ];

  assert.equal(Object.keys(reactExercises).length, 27);
  assert.deepEqual(Object.keys(reactExercises).sort(), [...expectedTitles].sort());

  const buildReactAssertionRunnerScript = run('buildReactAssertionRunnerScript');
  assert.equal(typeof buildReactAssertionRunnerScript, 'function');

  for (const title of expectedTitles) {
    const lab = reactExercises[title];
    assert.equal(lab.language, 'React');
    assert.ok(lab.task && lab.starter && lab.solution && Array.isArray(lab.assertions) && lab.assertions.length > 0, `incomplete React lab "${title}"`);

    const compiled = await compileInTsWorkerHarness({ source: lab.solution, jsx: true, autoWrapReact: true });
    assert.equal(compiled.error, undefined, `React solution TSX error in "${title}": ${compiled.error} (line ${compiled.line})`);
    assert.doesNotThrow(() => new vm.Script(compiled.code), `compiled React JS must parse cleanly for "${title}"`);
  }

  // Verify buildReactAssertionRunnerScript executes in an EvalError-enforced VM without eval/new Function
  const sampleAssertions = [
    { expectText: { selector: 'button', includes: 'Seats: 1' } },
    { action: 'click', selector: 'button' },
    { expectText: { selector: 'button', includes: 'Seats: 2' } },
    { action: 'type', selector: 'input', value: 'script' },
    { expectCount: { selector: 'li', count: 2 } }
  ];
  const runnerScript = buildReactAssertionRunnerScript(sampleAssertions, { runId: 99 });
  assert.doesNotMatch(runnerScript, /\b(?:eval|new\s+Function)\b/);

  let seats = 1;
  let query = '';
  const items = [{ textContent: 'TypeScript' }, { textContent: 'JavaScript' }];
  const btnEl = {
    tagName: 'BUTTON',
    get textContent() { return `Seats: ${seats}`; },
    click() { seats += 1; },
    dispatchEvent() { return true; }
  };
  const inputEl = {
    tagName: 'INPUT',
    value: '',
    dispatchEvent(ev) {
      if (ev.type === 'input') query = inputEl.value;
      return true;
    }
  };
  const rootNode = {
    querySelector(sel) {
      if (sel === 'button') return btnEl;
      if (sel === 'input') return inputEl;
      return null;
    },
    querySelectorAll(sel) {
      if (sel === 'li') return items.filter(i => i.textContent.toLowerCase().includes(query.toLowerCase()));
      return [];
    }
  };
  const posted = [];
  const vmCtx = vm.createContext({
    Promise,
    Error,
    EvalError,
    Event,
    JSON,
    String,
    Number,
    Boolean,
    Array,
    Object,
    setTimeout,
    clearTimeout,
    Function: function () { throw new EvalError('unsafe-eval disabled'); },
    eval: function () { throw new EvalError('unsafe-eval disabled'); },
    document: {
      querySelector(sel) { return sel === '#typed-root' ? rootNode : null; }
    },
    parent: {
      postMessage(msg) { posted.push(JSON.parse(JSON.stringify(msg))); }
    }
  });
  vmCtx.globalThis = vmCtx;
  vm.runInContext(runnerScript, vmCtx);
  for (let i = 0; i < 30 && !posted.some(m => m.kind === 'react-assertions'); i++) {
    await new Promise(r => setTimeout(r, 10));
  }
  const msg = posted.find(m => m.kind === 'react-assertions');
  assert.ok(msg, 'expected react-assertions message from EvalError-enforced VM');
  assert.equal(msg.passed, true, `assertion runner failed: ${JSON.stringify(msg)}`);
});

test('frameworkExercises covers all 21 framework lessons and micro-runtimes evaluate all 21 solutions cleanly', async () => {
  const { run } = loadCurriculumContext();
  const frameworkExercises = run('frameworkExercises');
  const frameworkLab = run('frameworkLab');
  const evaluateFrameworkSnippet = run('evaluateFrameworkSnippet');
  const transformFrameworkSource = run('transformFrameworkSource');
  const evaluateFrameworkInFrameHtml = run('evaluateFrameworkInFrameHtml');
  const catalogLessons = run('lessons');

  const frameworkSlugs = [
    'angular',
    'angular-advanced',
    'vue',
    'svelte',
    'solidjs',
    'lit',
    'web-frameworks-seminar'
  ];

  assert.equal(Object.keys(frameworkExercises).length, 21);
  assert.equal(typeof frameworkLab, 'function');
  assert.equal(typeof evaluateFrameworkSnippet, 'function');
  assert.equal(typeof transformFrameworkSource, 'function');
  assert.equal(typeof evaluateFrameworkInFrameHtml, 'function');

  const evalInVm = code => vm.runInNewContext(code, {
    console, Object, Array, Map, Set, JSON, Math, String, Number, Boolean, Promise, Error, CustomEvent: globalThis.CustomEvent, Event: globalThis.Event
  });

  for (const slug of frameworkSlugs) {
    const units = catalogLessons[slug];
    assert.equal(units.length, 3, `${slug} must have 3 lessons`);
    for (const unit of units) {
      const lab = frameworkLab(slug, unit.title);
      assert.ok(lab, `missing frameworkExercises lab for ${slug}::${unit.title}`);
      assert.ok(lab.starter && lab.solution && lab.task, `incomplete lab for ${slug}::${unit.title}`);

      const transformed = transformFrameworkSource(lab.framework, lab.solution);
      assert.ok(transformed && typeof transformed.code === 'string', `transformFrameworkSource failed for ${slug}::${unit.title}`);

      const res = evaluateFrameworkSnippet({
        framework: lab.framework,
        source: lab.solution,
        interactions: lab.interactions || [],
        evaluate: evalInVm
      });
      assert.match(res.label, /^Simulated .+ micro-runtime$/);
      assert.equal(res.error, undefined, `unexpected error in ${slug}::${unit.title}: ${res.error}`);

      const frameHtml = evaluateFrameworkInFrameHtml({
        framework: lab.framework,
        source: lab.solution,
        interactions: lab.interactions || [],
        runId: 1
      });
      assert.match(frameHtml, /Content-Security-Policy/);
      assert.doesNotMatch(frameHtml, /\bnew\s+Function\b|\beval\s*\(/);
    }
  }

  // Assert specific required DOM/state outputs called out in specification
  const runSol = (slug, title, interactions) => {
    const lab = frameworkLab(slug, title);
    return evaluateFrameworkSnippet({
      framework: lab.framework,
      source: lab.solution,
      interactions: interactions ?? lab.interactions ?? [],
      evaluate: evalInVm
    });
  };

  assert.match(runSol('angular', 'Calculate a value from a signal').text, /90/);
  assert.match(runSol('angular', 'Bind a number input to a booking').text, /Reserved seats:\s*3/);
  const angFilter = runSol('angular', 'Render results and an empty state', [
    { action: 'type', selector: 'input', value: 'css' }
  ]);
  assert.match(angFilter.text, /CSS/);
  const angEmpty = runSol('angular', 'Render results and an empty state', [
    { action: 'type', selector: 'input', value: 'none' }
  ]);
  assert.match(angEmpty.text, /No matching courses\./);

  assert.match(runSol('vue', 'Keep shared state in a Pinia store').text, /1/);
  const vueFilter = runSol('vue', 'Edit a filter with v-model', [
    { action: 'type', selector: 'input', value: 'IN' }
  ]);
  assert.match(vueFilter.text, /Pinia/);

  assert.match(runSol('svelte', 'Bind a numeric input', [
    { action: 'type', selector: 'input', value: '3' }
  ]).text, /75/);
  assert.match(runSol('svelte', 'Load a record from a SvelteKit route', [
    { action: 'route', path: '/courses/css' }
  ]).text, /CSS Grid/);
  assert.match(runSol('svelte', 'Load a record from a SvelteKit route', [
    { action: 'route', path: '/courses/unknown' }
  ]).text, /404/);

  assert.match(runSol('solidjs', 'Read a signal inside a memo').text, /\["CSS",\s*"React"\]/);
  assert.match(runSol('solidjs', 'Find a lost reactive read').text, /120/);

  const litUpdate = runSol('lit', 'Make a custom element update');
  assert.match(litUpdate.text, /Seats:\s*5/);
  const litEvent = runSol('lit', 'Observe a custom element\u2019s event');
  assert.ok(litEvent.events.some(e => e.type === 'seat-change'), 'expected seat-change event');

  const semButtons = runSol('web-frameworks-seminar', 'Compare how two buttons update', [
    { action: 'click', selector: '[data-framework="react"] button' },
    { action: 'click', selector: '[data-framework="svelte"] button' }
  ]);
  assert.match(semButtons.text, /React:\s*1.*Svelte:\s*1/s);

  const semDecision = runSol('web-frameworks-seminar', 'Run a framework decision exercise', [
    { action: 'type', selector: 'input[data-row="Vue"]', value: 'keep note' },
    { action: 'click', selector: '[data-action="sort"]' }
  ]);
  assert.match(semDecision.html, /Angular.*Vue/s);
  assert.match(semDecision.text, /keep note/);
});
