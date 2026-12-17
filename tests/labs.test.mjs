import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createBrowserStubs, loadCurriculumContext } from './helpers/load-site.mjs';
import { codeHash } from '../tools/record-traces.mjs';

const ROOT = new URL('../', import.meta.url);
const STD_LIB_JSON = readFileSync(new URL('vendor/typescript/standard-library.json', ROOT), 'utf8');
const TS_SOURCE = readFileSync(new URL('vendor/typescript/typescript.js', ROOT), 'utf8');
const ACORN_SOURCE = readFileSync(new URL('vendor/acorn/acorn.js', ROOT), 'utf8');
const CODE_RECORDER_SOURCE = readFileSync(new URL('code-recorder.js', ROOT), 'utf8');

async function compileInTsWorkerHarness({ source, jsx = false, hook = '__typedPlayback', files, ambientPreamble, allowTopLevelReturn, autoWrapReact, compilerOptions } = {}) {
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
    data: { source, jsx, hook, files, ambientPreamble, allowTopLevelReturn, autoWrapReact, compilerOptions }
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

test('backend investigations run all Node and request fixtures and preserve MongoDB invariants',async()=>{
  const {run}=loadCurriculumContext(['study-backend.js','study-labs.js']);
  const models=run('backendStudyExamples');
  const evalInContext=(code,scope)=>vm.runInNewContext(code,{
    URL,URLSearchParams,TextEncoder,TextDecoder,Uint8Array,setTimeout,clearTimeout,queueMicrotask,...scope
  });
  for(const [key,d] of Object.entries(models)){
    if(!d.node)continue;
    for(let i=0;i<d.options.length;i++){
      const [source,expected]=d.example(i);
      const result=await run('executeNodeModule')(source,d.requests?.(i),{evalInContext});
      assert.equal(run('nodeStudyOutput')(result),expected,key+' scenario '+i);
    }
  }
  assert.equal(models.indexes.frames(1).at(-1).at(-1),'99, 90');
  for(const i of [0,2]){
    for(const [,,available,reserved] of models.stock.frames(i)){
      assert.ok(Number(available)>=0);
      assert.equal(Number(available)+Number(reserved),i===0?1:2);
    }
  }
  assert.equal(models.stock.frames(1).at(-1)[2],'-1');
});

test('React investigation previews compile as strict TSX',async()=>{
  const {run}=loadCurriculumContext(['study-react.js']);
  const errors=[];
  for (const [key,d] of Object.entries(run('reactStudyExamples'))) {
    const result=await compileInTsWorkerHarness({source:d.code,jsx:true,autoWrapReact:true});
    if(result.error)errors.push([key,result.line,result.error]);
    else assert.doesNotThrow(()=>new vm.Script(result.code),key);
  }
  assert.deepEqual(errors,[]);
});

test('roadmap-react: all 26 snippets compile with zero pre-emit diagnostics under strict TSX', async () => {
  const { run } = loadCurriculumContext();
  const tracks = run('roadmapContent');
  const reactTrack = tracks.find(t => t.slug === 'react');
  assert.ok(reactTrack, 'roadmap-react track must exist');
  assert.equal(reactTrack.topics.length, 26);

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

test('reactExercises covers all 32 React labs, compiles under strict TSX, and assertion runner runs in EvalError-enforced VM', async () => {
  const { run } = loadCurriculumContext();
  const reactExercises = run('reactExercises');
  const roadmapTracks = run('roadmapContent');
  const catalogLessons = run('lessons');
  const expectedTitles = [
    ...roadmapTracks.find(t => t.slug === 'react').topics.map(t => t.title),
    ...catalogLessons.react.map(u => u.title),
    ...catalogLessons['react-advanced'].map(u => u.title)
  ];

  assert.equal(Object.keys(reactExercises).length, 32);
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

  // Starter of svelte::Bind a numeric input must fail on cleared input while solution passes
  const svelteBindLab = frameworkLab('svelte', 'Bind a numeric input');
  const svelteStarterRes = evaluateFrameworkSnippet({
    framework: svelteBindLab.framework,
    source: svelteBindLab.starter,
    assertions: svelteBindLab.assertions,
    evaluate: evalInVm
  });
  assert.equal(svelteStarterRes.passed, false, 'svelte::Bind a numeric input starter must fail on cleared input');
  const svelteSolutionRes = evaluateFrameworkSnippet({
    framework: svelteBindLab.framework,
    source: svelteBindLab.solution,
    assertions: svelteBindLab.assertions,
    evaluate: evalInVm
  });
  assert.equal(svelteSolutionRes.passed, true, 'svelte::Bind a numeric input solution must pass all assertions');
});

test('evaluateFrameworkInFrameHtml posts fw-error cleanly on syntax and runtime errors inside EvalError-enforced VM', async () => {
  const { run } = loadCurriculumContext();
  const evaluateFrameworkInFrameHtml = run('evaluateFrameworkInFrameHtml');

  async function runFwFrame(html) {
    const scriptStart = html.lastIndexOf('<script>') + '<script>'.length;
    const scriptEnd = html.lastIndexOf('</script>');
    const scriptBody = html.slice(scriptStart, scriptEnd);

    const blobTexts = new Map();
    const messages = [];
    let nextBlobId = 1;
    const events = new EventTarget();
    const makeDomNode = () => ({
      innerHTML: '',
      textContent: '',
      querySelector() { return null; },
      querySelectorAll() { return []; }
    });
    const fwRoot = makeDomNode();
    const fwConsole = makeDomNode();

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
      Number,
      Boolean,
      Math,
      Object,
      Array,
      Map,
      Set,
      RegExp,
      CustomEvent: globalThis.CustomEvent,
      Event: globalThis.Event,
      Function: function () {
        throw new EvalError("Refused to evaluate a string as JavaScript because 'unsafe-eval' is not allowed.");
      },
      eval: function () {
        throw new EvalError("Refused to evaluate a string as JavaScript because 'unsafe-eval' is not allowed.");
      },
      URL: {
        createObjectURL(blob) {
          const url = `blob:null/fw-frame-${nextBlobId++}`;
          blobTexts.set(url, blob.text());
          return url;
        },
        revokeObjectURL() {}
      },
      parent: {
        postMessage(data) {
          messages.push(JSON.parse(JSON.stringify(data)));
        }
      },
      document: {
        querySelector(sel) {
          if (sel === '#fw-root') return fwRoot;
          if (sel === '#fw-console') return fwConsole;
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
      if (messages.some(m => m.kind === 'fw-done' || m.kind === 'fw-error')) break;
      await new Promise(resolve => setTimeout(resolve, 5));
    }
    return { messages, fwRoot, fwConsole };
  }

  // 1. Runtime error inside user code posts fw-error
  const runtimeHtml = evaluateFrameworkInFrameHtml({
    framework: 'angular',
    source: 'throw new Error("Boom runtime");',
    runId: 11
  });
  const runtimeRes = await runFwFrame(runtimeHtml);
  const runtimeErr = runtimeRes.messages.find(m => m.kind === 'fw-error');
  assert.ok(runtimeErr, `expected fw-error for runtime failure, got ${JSON.stringify(runtimeRes.messages)}`);
  assert.equal(runtimeErr.id, 11);
  assert.match(runtimeErr.error, /Boom runtime/);

  // 2. Syntax error in blob script posts fw-error via error event listener
  const syntaxHtml = evaluateFrameworkInFrameHtml({
    framework: 'angular',
    source: 'const x = ;',
    runId: 12
  });
  const syntaxRes = await runFwFrame(syntaxHtml);
  const syntaxErr = syntaxRes.messages.find(m => m.kind === 'fw-error');
  assert.ok(syntaxErr, `expected fw-error for syntax failure, got ${JSON.stringify(syntaxRes.messages)}`);
  assert.equal(syntaxErr.id, 12);
  assert.ok(syntaxErr.error.length > 0);
});

test('runPreviewCheckSuite executes CSS cascade, ARIA status, form submit, and fn checks inside EvalError-enforced VM', async () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js']);
  const runPreviewCheckSuite = run('runPreviewCheckSuite');
  const previewCheckScript = run('previewCheckScript');
  assert.equal(typeof runPreviewCheckSuite, 'function');
  assert.equal(typeof previewCheckScript, 'function');

  function makeVmDom() {
    function makeNode(tag, opts = {}) {
      const attrs = new Map(Object.entries(opts.attrs || {}));
      let textVal = opts.textContent || '';
      const listeners = new Map();
      const node = {
        nodeType: 1,
        tagName: tag.toUpperCase(),
        localName: tag.toLowerCase(),
        id: opts.id || '',
        value: opts.value || '',
        checked: Boolean(opts.checked),
        children: [],
        style: opts.style || {},
        computed: opts.computed || {},
        rectWidth: opts.rectWidth,
        onclick: null,
        oninput: null,
        onchange: null,
        get hidden() { return attrs.has('hidden'); },
        set hidden(v) { if (v) attrs.set('hidden', ''); else attrs.delete('hidden'); },
        get textContent() { return textVal; },
        set textContent(v) { textVal = String(v ?? ''); },
        getAttribute(k) { return k === 'id' ? (node.id || null) : (attrs.has(k) ? attrs.get(k) : null); },
        hasAttribute(k) { return k === 'id' ? Boolean(node.id) : attrs.has(k); },
        setAttribute(k, v) { if (k === 'id') node.id = String(v); else attrs.set(k, String(v)); },
        removeAttribute(k) { attrs.delete(k); },
        getBoundingClientRect() { return { width: Number.isFinite(node.rectWidth) ? node.rectWidth : 100 }; },
        addEventListener(type, fn) {
          if (!listeners.has(type)) listeners.set(type, []);
          listeners.get(type).push(fn);
        },
        dispatchEvent(ev) {
          for (const fn of listeners.get(ev.type) || []) fn.call(node, ev);
          if (ev.type === 'click' && typeof node.onclick === 'function') node.onclick(ev);
          if (ev.type === 'input' && typeof node.oninput === 'function') node.oninput(ev);
          if (ev.type === 'change' && typeof node.onchange === 'function') node.onchange(ev);
          return !ev.defaultPrevented;
        },
        click() {
          node.dispatchEvent(new Event('click', { bubbles: true, cancelable: true }));
        }
      };
      return node;
    }

    const heading = makeNode('h2', {
      textContent: 'CSS Grid',
      computed: { color: 'rgb(163, 19, 131)', display: 'block' }
    });
    const plainH2 = makeNode('h2', {
      textContent: 'HTML Basics',
      computed: { color: 'rgb(85, 85, 85)', display: 'block' }
    });
    const filtersBtn = makeNode('button', {
      textContent: 'Filters',
      attrs: { 'aria-expanded': 'false', 'aria-controls': 'menu' }
    });
    const menu = makeNode('ul', { id: 'menu', attrs: { hidden: '' } });
    const status = makeNode('div', {
      textContent: 'Lead saved',
      attrs: { role: 'status', 'aria-live': 'polite' }
    });
    filtersBtn.onclick = () => {
      const open = filtersBtn.getAttribute('aria-expanded') !== 'true';
      filtersBtn.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
      status.textContent = open ? 'Filters open' : 'Filters closed';
    };

    const form = makeNode('form');
    const queryInput = makeNode('input', { attrs: { name: 'q' } });
    const formStatus = makeNode('p', { attrs: { role: 'status' } });
    form.addEventListener('submit', e => {
      e.preventDefault();
      formStatus.textContent = queryInput.value.trim();
    });

    const cards = [
      makeNode('article', { computed: { display: 'grid' }, rectWidth: 300 }),
      makeNode('article', { computed: { display: 'grid' }, rectWidth: 300 })
    ];

    const selectorMap = new Map([
      ['.card h2.featured', [heading]],
      ['.card h2:not(.featured)', [plainH2]],
      ['button[aria-controls="menu"]', [filtersBtn]],
      ['#menu', [menu]],
      ['[role="status"]', [status]],
      ['form', [form]],
      ['input[name="q"]', [queryInput]],
      ['#form-status', [formStatus]],
      ['.card', cards]
    ]);
    form.querySelector = sel => (selectorMap.get(sel) || [])[0] || null;

    return {
      document: {
        documentElement: makeNode('html'),
        querySelector(sel) { return (selectorMap.get(sel) || [])[0] || null; },
        querySelectorAll(sel) { return selectorMap.get(sel) || []; }
      },
      getComputedStyle(el) {
        return {
          getPropertyValue(prop) { return el.computed?.[prop] || el.style?.[prop] || ''; },
          ...el.computed
        };
      }
    };
  }

  const checks = [
    { name: 'Featured color is #a31383', selector: '.card h2.featured', style: 'color', styleEquals: '#a31383' },
    { name: 'Ordinary h2 is not #a31383', selector: '.card h2:not(.featured)', style: 'color', notEquals: '#a31383' },
    { name: 'ARIA click expands button', action: 'click', selector: 'button[aria-controls="menu"]', attr: 'aria-expanded', attrEquals: 'true' },
    { name: 'ARIA menu unhides', selector: '#menu', attr: 'hidden', attrEquals: null },
    { name: 'ARIA status announces change', selector: '[role="status"]', role: 'status', textIncludes: 'Filters open' },
    { name: 'Form submit prevents reload', action: 'submit', selector: 'form', fields: { 'input[name="q"]': '  CSS  ' }, prevented: true, target: '#form-status', textIncludes: 'CSS' },
    { name: 'Card count and width', selector: '.card', count: 2, minWidth: 300 },
    { name: 'Custom fn trims form status', fn: doc => doc.querySelector('#form-status')?.textContent === 'CSS' }
  ];

  const scriptTag = previewCheckScript(checks);
  assert.doesNotMatch(scriptTag, /\b(?:eval|new\s+Function)\b/);
  const scriptBody = scriptTag.replace(/^<script>/, '').replace(/<\/script>$/, '');

  const dom = makeVmDom();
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
    Math,
    RegExp,
    Map,
    Set,
    setTimeout,
    clearTimeout,
    Function: function () { throw new EvalError('unsafe-eval disabled'); },
    eval: function () { throw new EvalError('unsafe-eval disabled'); },
    document: dom.document,
    getComputedStyle: dom.getComputedStyle,
    parent: { postMessage(msg) { posted.push(JSON.parse(JSON.stringify(msg))); } }
  });
  vmCtx.globalThis = vmCtx;
  vmCtx.window = vmCtx;

  vm.runInContext(scriptBody, vmCtx);
  const msg = posted.find(m => m.kind === 'orbit-preview-check');
  assert.ok(msg, `expected orbit-preview-check message, got ${JSON.stringify(posted)}`);
  assert.equal(msg.results.length, checks.length);
  for (const res of msg.results) {
    assert.equal(res.passed, true, `check failed: ${JSON.stringify(res)}`);
  }
});

test('bindEditor supports both checkConfig === true (testCourseFinder) and declarative checkConfig objects with #project-report', async () => {
  function setupBindEditorContext(checkConfig) {
    const stubs = createBrowserStubs();
    const windowEvents = new EventTarget();
    stubs.window.addEventListener = (type, listener, options) => windowEvents.addEventListener(type, listener, options);
    stubs.window.removeEventListener = (type, listener, options) => windowEvents.removeEventListener(type, listener, options);
    stubs.window.dispatchEvent = event => windowEvents.dispatchEvent(event);

    const nodes = new Map();
    function makeControl(tag, id = '') {
      const target = new EventTarget();
      const attrs = new Map();
      const children = [];
      const el = Object.assign(target, {
        tagName: tag.toUpperCase(),
        localName: tag.toLowerCase(),
        id,
        className: '',
        type: '',
        textContent: '',
        value: '',
        rows: 0,
        srcdoc: '',
        contentWindow: { marker: id || tag },
        style: {},
        dataset: {},
        children,
        parentNode: null,
        classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
        setAttribute(k, v) { attrs.set(String(k), String(v)); },
        getAttribute(k) { return attrs.has(String(k)) ? attrs.get(String(k)) : null; },
        hasAttribute(k) { return attrs.has(String(k)); },
        removeAttribute(k) { attrs.delete(String(k)); },
        after(sibling) {
          sibling.parentNode = el.parentNode;
          if (el.id === 'run') nodes.set(sibling.hasAttribute('data-preview-check') ? '[data-preview-check]' : '#legacy-check', sibling);
          if (sibling.id) nodes.set('#' + sibling.id, sibling);
        },
        before() {},
        append(...items) { children.push(...items); },
        replaceChildren(...items) { children.splice(0, children.length, ...items); },
        querySelector(sel) { return nodes.get(sel) || null; },
        querySelectorAll() { return []; },
        closest() { return null; },
        click() { el.onclick?.(); el.dispatchEvent(new Event('click')); }
      });
      if (id) nodes.set('#' + id, el);
      return el;
    }

    const codeEl = makeControl('textarea', 'code');
    const runBtn = makeControl('button', 'run');
    const resetBtn = makeControl('button', 'reset-code');
    const statusEl = makeControl('span', 'run-status');
    const outputFrame = makeControl('iframe', 'output');
    const actionsDiv = makeControl('div');
    actionsDiv.className = 'actions';
    actionsDiv.append(runBtn, resetBtn, statusEl);
    nodes.set('.actions', actionsDiv);

    stubs.document.createElement = tag => makeControl(tag);
    stubs.document.querySelector = sel => nodes.get(sel) || makeControl('div');

    const controller = new AbortController();
    const { ctx, run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], stubs);
    ctx.enhanceCodeEditor = () => ({ clearError() {}, updateGutter() {} });
    ctx.bindExecutionPlayback = () => ({ reset() {}, append() {}, finish() {} });
    ctx.attachSnapshotShareButton = () => {};
    ctx.tracedPreviewDocument = async (source, _id, checks) => `<doc>${source}${checks}</doc>`;
    run('bindEditor')('<p>Starter</p>', 'test.draft', checkConfig, { signal: controller.signal });
    return { stubs, nodes, outputFrame, controller };
  }

  // 1. Legacy checkConfig === true preserves "Test my search" + orbit-search-check
  const legacy = setupBindEditorContext(true);
  const legacyBtn = legacy.nodes.get('#legacy-check');
  const legacyReport = legacy.nodes.get('#project-report');
  assert.ok(legacyBtn, 'checkConfig === true must render check button after #run');
  assert.equal(legacyBtn.textContent, 'Test my search');
  assert.ok(legacyReport, 'checkConfig === true must render #project-report');
  legacyBtn.click();
  await new Promise(r => setTimeout(r, 0));
  assert.match(legacy.outputFrame.srcdoc, /testCourseFinder/);
  const legacyMsg = new Event('message');
  legacyMsg.source = legacy.outputFrame.contentWindow;
  legacyMsg.data = { kind: 'orbit-search-check', results: ['Blank input — passed', 'WEB css — passed'] };
  legacy.stubs.window.dispatchEvent(legacyMsg);
  assert.equal(legacyReport.textContent, 'Blank input — passed · WEB css — passed');

  // 2. Generalized declarative checkConfig object renders [data-preview-check] + orbit-preview-check
  const custom = setupBindEditorContext({
    label: 'Check cascade',
    checks: [{ name: 'Featured magenta', selector: '.card .featured', style: 'color', styleEquals: '#a31383' }]
  });
  const checkBtn = custom.nodes.get('[data-preview-check]');
  const report = custom.nodes.get('#project-report');
  assert.ok(checkBtn, 'object checkConfig must render [data-preview-check] button');
  assert.equal(checkBtn.textContent, 'Check cascade');
  assert.ok(report, 'object checkConfig must render #project-report');
  assert.equal(report.getAttribute('role'), 'status');
  checkBtn.click();
  await new Promise(r => setTimeout(r, 0));
  assert.match(custom.outputFrame.srcdoc, /runPreviewCheckSuite/);
  assert.doesNotMatch(custom.outputFrame.srcdoc, /\b(?:eval|new\s+Function)\b/);

  const okMsg = new Event('message');
  okMsg.source = custom.outputFrame.contentWindow;
  okMsg.data = {
    kind: 'orbit-preview-check',
    results: [{ name: 'Featured magenta', passed: true }]
  };
  custom.stubs.window.dispatchEvent(okMsg);
  assert.match(report.textContent, /1\/1 passed/);
  assert.match(report.textContent, /Featured magenta/);

  // Wrong source must be ignored
  const foreignMsg = new Event('message');
  foreignMsg.source = { other: true };
  foreignMsg.data = { kind: 'orbit-preview-check', results: [{ name: 'Spoofed', passed: false }] };
  custom.stubs.window.dispatchEvent(foreignMsg);
  assert.match(report.textContent, /1\/1 passed/);

  // Aborted signal ignores later messages
  custom.controller.abort();
  const afterAbort = new Event('message');
  afterAbort.source = custom.outputFrame.contentWindow;
  afterAbort.data = { kind: 'orbit-preview-check', results: [{ name: 'Late', passed: false }] };
  custom.stubs.window.dispatchEvent(afterAbort);
  assert.match(report.textContent, /1\/1 passed/);

  // 3. player.js renderLesson forwards current.checks object and boolean true to bindEditor
  const playerCalls = [];
  const pStubs = createBrowserStubs();
  const pLoaded = loadCurriculumContext(['router.js', 'player.js', 'app.js'], pStubs);
  pLoaded.ctx.bindEditor = (_code, _key, checkArg) => { playerCalls.push(checkArg); };
  pLoaded.ctx.bindDraft = () => {};
  pLoaded.run('params = new URLSearchParams("course=roadmap-html&lesson=9&step=4"); renderLesson(courses.find(c => c.slug === "roadmap-html"), 8);');
  assert.equal(typeof playerCalls[0], 'object');
  assert.equal(playerCalls[0].label, 'Check ARIA state');
  assert.ok(Array.isArray(playerCalls[0].checks) && playerCalls[0].checks.length === 4);

  pLoaded.run('params = new URLSearchParams("course=modern-web-development&lesson=12&step=5"); renderLesson(courses.find(c => c.slug === "modern-web-development"), 11);');
  assert.equal(playerCalls[1], true);
});

test('all 41 HTML, CSS, and modern-web-development previews trace cleanly via parse5/acorn and offline/storage/VTT/ARIA previews execute in EvalError-enforced VM', async () => {
  const parse5Source = readFileSync(new URL('vendor/parse5/parse5.js', ROOT), 'utf8');
  const { ctx, run } = loadCurriculumContext(['router.js', 'player.js', 'app.js']);
  vm.runInContext(ACORN_SOURCE, ctx, { filename: 'vendor/acorn/acorn.js' });
  vm.runInContext(parse5Source, ctx, { filename: 'vendor/parse5/parse5.js' });
  ctx.loadTraceLibrary = async () => {};

  const previews = run(`(() => {
    const out = [];
    for (const slug of ['roadmap-html', 'roadmap-css', 'modern-web-development']) {
      const c = courses.find(x => x.slug === slug);
      lessons[slug].forEach((u, i) => {
        const steps = addLessonActivities(c, u, lessonSteps(c, i, u));
        const practice = steps.find(s => s.kind === 'Practice');
        out.push({ slug, title: u.title, code: practice.code, checks: practice.checks || null });
      });
    }
    return out;
  })()`);

  assert.equal(previews.length, 41);
  const tracedPreviewDocument = run('tracedPreviewDocument');
  const instrumentJavaScript = run('instrumentJavaScript');
  const lessonHtmlParser = run('lessonHtmlParser');

  for (const item of previews) {
    assert.doesNotMatch(item.code, /\b(?:eval\s*\(|new\s+Function\b)/, `${item.slug}::${item.title} must not use eval/new Function`);
    const tree = lessonHtmlParser.parse(item.code, { sourceCodeLocationInfo: true });
    const stack = [tree];
    while (stack.length) {
      const node = stack.pop();
      if (node.tagName === 'script' && node.sourceCodeLocation?.startTag && node.sourceCodeLocation?.endTag) {
        const js = item.code.slice(node.sourceCodeLocation.startTag.endOffset, node.sourceCodeLocation.endTag.startOffset);
        if (js.trim()) {
          assert.doesNotThrow(
            () => instrumentJavaScript(js, '__hook'),
            `${item.slug}::${item.title} inline script failed acorn instrumentation`
          );
        }
      }
      for (const child of node.childNodes || []) stack.push(child);
    }
    const traced = await tracedPreviewDocument(item.code, 1, '');
    assert.match(traced, /Content-Security-Policy/, `${item.slug}::${item.title} must produce CSP srcdoc`);
  }

  function makeInteractiveDoc(elementsBySelector) {
    function makeEl(tag, opts = {}) {
      const attrs = new Map(Object.entries(opts.attrs || {}));
      const listeners = new Map();
      let textVal = opts.textContent || '';
      const dataset = new Proxy({}, {
        set(_t, prop, val) { attrs.set('data-' + String(prop), String(val)); return true; },
        get(_t, prop) { return attrs.get('data-' + String(prop)); },
        deleteProperty(_t, prop) { attrs.delete('data-' + String(prop)); return true; }
      });
      const el = {
        nodeType: 1,
        tagName: tag.toUpperCase(),
        localName: tag.toLowerCase(),
        id: opts.id || '',
        value: opts.value ?? '',
        checked: Boolean(opts.checked),
        dataset,
        style: {},
        onclick: null,
        onchange: null,
        oninput: null,
        get hidden() { return attrs.has('hidden'); },
        set hidden(v) { if (v) attrs.set('hidden', ''); else attrs.delete('hidden'); },
        get textContent() { return textVal; },
        set textContent(v) { textVal = String(v ?? ''); },
        getAttribute(k) { return k === 'id' ? (el.id || null) : (attrs.has(k) ? attrs.get(k) : null); },
        hasAttribute(k) { return k === 'id' ? Boolean(el.id) : attrs.has(k); },
        setAttribute(k, v) { if (k === 'id') el.id = String(v); else attrs.set(k, String(v)); },
        removeAttribute(k) { attrs.delete(k); },
        addEventListener(type, fn) {
          if (!listeners.has(type)) listeners.set(type, []);
          listeners.get(type).push(fn);
        },
        dispatchEvent(ev) {
          for (const fn of listeners.get(ev.type) || []) fn.call(el, ev);
          if (ev.type === 'click' && typeof el.onclick === 'function') el.onclick(ev);
          if (ev.type === 'input' && typeof el.oninput === 'function') el.oninput(ev);
          if (ev.type === 'change' && typeof el.onchange === 'function') el.onchange(ev);
          return !ev.defaultPrevented;
        },
        click() { el.dispatchEvent(new Event('click', { bubbles: true, cancelable: true })); }
      };
      return el;
    }

    const htmlEl = makeEl('html');
    const map = new Map();
    for (const [sel, spec] of Object.entries(elementsBySelector)) {
      map.set(sel, makeEl(spec.tag, spec));
    }
    return {
      makeEl,
      htmlEl,
      map,
      document: {
        documentElement: htmlEl,
        querySelector(sel) {
          if (sel === 'html') return htmlEl;
          return map.get(sel) || null;
        },
        querySelectorAll(sel) {
          const one = map.get(sel);
          return one ? [one] : [];
        }
      }
    };
  }

  function extractInlineScript(html) {
    const s = html.indexOf('<script>') + '<script>'.length;
    const e = html.lastIndexOf('</script>');
    return html.slice(s, e);
  }

  const previewCheckScript = run('previewCheckScript');

  // 1. Store a reading preference: opaque-origin localStorage SecurityError polyfill + reload checks
  const prefItem = previews.find(p => p.title === 'Store a reading preference');
  const runPref = code => {
    const dom = makeInteractiveDoc({
      'select': { tag: 'select', value: 'normal' },
      '[role=status]': { tag: 'p' },
      '#reload-preview': { tag: 'button' },
      '#clear-storage': { tag: 'button' }
    });
    dom.map.set('[role="status"]', dom.map.get('[role=status]'));
    const posted = [];
    const frameCtx = vm.createContext({
      Error, EvalError, Event, Map, Set, Array, Object, String, Number, Boolean, JSON, Math, RegExp, Promise,
      Function: function () { throw new EvalError('unsafe-eval disabled'); },
      eval: function () { throw new EvalError('unsafe-eval disabled'); },
      document: dom.document,
      parent: { postMessage(m) { posted.push(JSON.parse(JSON.stringify(m))); } }
    });
    Object.defineProperty(frameCtx, 'localStorage', {
      configurable: true,
      get() { throw new Error('SecurityError: Access is denied for this document.'); }
    });
    frameCtx.window = frameCtx;
    frameCtx.globalThis = frameCtx;
    vm.runInContext(extractInlineScript(code), frameCtx);
    const checkBody = previewCheckScript(prefItem.checks.checks).replace(/^<script>/, '').replace(/<\/script>$/, '');
    vm.runInContext(checkBody, frameCtx);
    return posted.find(m => m.kind === 'orbit-preview-check');
  };

  const prefStarterMsg = runPref(prefItem.code);
  assert.equal(prefStarterMsg.passed, false, 'Store a reading preference starter must fail reload check before learner edit');
  const solvedPrefCode = prefItem.code
    .replace('apply("normal"); // Replace with localStorage.getItem("reading-size").', 'apply(localStorage.getItem("reading-size"));')
    .replace('// Save field.value under "reading-size" in localStorage.', 'localStorage.setItem("reading-size", field.value);');
  const prefSolvedMsg = runPref(solvedPrefCode);
  assert.equal(prefSolvedMsg.passed, true, `Store a reading preference solution failed: ${JSON.stringify(prefSolvedMsg)}`);

  // 2. Give a video a caption track: VTT simulator + checks
  const vttItem = previews.find(p => p.title === 'Give a video a caption track');
  const vttTextMatch = vttItem.code.match(/<textarea id="vtt"[^>]*>([\s\S]*?)<\/textarea>/);
  const vttDom = makeInteractiveDoc({
    '#scrubber': { tag: 'input', value: '1' },
    '#time-readout': { tag: 'span' },
    '#cue-output': { tag: 'output', attrs: { role: 'status' } },
    '#captions-on': { tag: 'input', checked: true },
    '#vtt': { tag: 'textarea', value: vttTextMatch[1] }
  });
  const vttPosted = [];
  const vttCtx = vm.createContext({
    Error, EvalError, Event, Map, Set, Array, Object, String, Number, Boolean, JSON, Math, RegExp, Promise,
    Function: function () { throw new EvalError('unsafe-eval disabled'); },
    eval: function () { throw new EvalError('unsafe-eval disabled'); },
    document: vttDom.document,
    parent: { postMessage(m) { vttPosted.push(JSON.parse(JSON.stringify(m))); } }
  });
  vttCtx.window = vttCtx;
  vttCtx.globalThis = vttCtx;
  vm.runInContext(extractInlineScript(vttItem.code), vttCtx);
  const vttCheckBody = previewCheckScript(vttItem.checks.checks).replace(/^<script>/, '').replace(/<\/script>$/, '');
  vm.runInContext(vttCheckBody, vttCtx);
  const vttMsg = vttPosted.find(m => m.kind === 'orbit-preview-check');
  assert.equal(vttMsg.passed, true, `Give a video a caption track checks failed: ${JSON.stringify(vttMsg)}`);

  // 3. Read an offline copy: offline miss -> online populate -> offline hit
  const offlineItem = previews.find(p => p.title === 'Read an offline copy');
  const offDom = makeInteractiveDoc({
    '#offline': { tag: 'input', checked: true },
    '#load': { tag: 'button' },
    '#clear-cache': { tag: 'button' },
    '#cache-status': { tag: 'p', textContent: 'Cache: empty' },
    '#cache-result': { tag: 'output' }
  });
  const offCtx = vm.createContext({
    Error, EvalError, TypeError, Event, Map, Set, Array, Object, String, Number, Boolean, JSON, Math, RegExp, Promise, Response,
    Function: function () { throw new EvalError('unsafe-eval disabled'); },
    eval: function () { throw new EvalError('unsafe-eval disabled'); },
    document: offDom.document
  });
  offCtx.window = offCtx;
  offCtx.globalThis = offCtx;
  vm.runInContext(extractInlineScript(offlineItem.code), offCtx);
  await offDom.map.get('#load').onclick();
  assert.match(offDom.map.get('#cache-result').textContent, /Error: Network offline/);
  offDom.map.get('#offline').checked = false;
  await offDom.map.get('#load').onclick();
  assert.equal(offDom.map.get('#cache-status').textContent, 'Cache: stored /courses.json');
  assert.equal(offDom.map.get('#cache-result').textContent, 'Loaded: HTML, CSS, Offline Apps');
  offDom.map.get('#offline').checked = true;
  await offDom.map.get('#load').onclick();
  assert.equal(offDom.map.get('#cache-result').textContent, 'Loaded: HTML, CSS, Offline Apps');

  // 4. ARIA roadmap topic: toggle script + checks
  const ariaItem = previews.find(p => p.slug === 'roadmap-html' && p.title === 'ARIA');
  const ariaDom = makeInteractiveDoc({
    'button[aria-controls="menu"]': { tag: 'button', attrs: { 'aria-expanded': 'false', 'aria-controls': 'menu' } },
    '#menu': { tag: 'ul', id: 'menu', attrs: { hidden: '' } },
    '[role="status"]': { tag: 'div', textContent: 'Lead saved', attrs: { role: 'status', 'aria-live': 'polite' } }
  });
  ariaDom.map.set('[aria-controls="menu"]', ariaDom.map.get('button[aria-controls="menu"]'));
  const ariaPosted = [];
  const ariaCtx = vm.createContext({
    Error, EvalError, Event, Map, Set, Array, Object, String, Number, Boolean, JSON, Math, RegExp, Promise,
    Function: function () { throw new EvalError('unsafe-eval disabled'); },
    eval: function () { throw new EvalError('unsafe-eval disabled'); },
    document: ariaDom.document,
    parent: { postMessage(m) { ariaPosted.push(JSON.parse(JSON.stringify(m))); } }
  });
  ariaCtx.window = ariaCtx;
  ariaCtx.globalThis = ariaCtx;
  vm.runInContext(extractInlineScript(ariaItem.code), ariaCtx);
  const ariaCheckBody = previewCheckScript(ariaItem.checks.checks).replace(/^<script>/, '').replace(/<\/script>$/, '');
  vm.runInContext(ariaCheckBody, ariaCtx);
  const ariaMsg = ariaPosted.find(m => m.kind === 'orbit-preview-check');
  assert.equal(ariaMsg.passed, true, `ARIA checks failed: ${JSON.stringify(ariaMsg)}`);
});

test('nodeExercises covers all 18 Node.js labs (3 nodejs + 15 roadmap-node), solutions pass in VM, and starters fail', async () => {
  const { run } = loadCurriculumContext();
  const nodeExercises = run('nodeExercises');
  const executeNodeModule = run('executeNodeModule');
  const gradeNodeTestCase = run('gradeNodeTestCase');
  const transformNodeSource = run('transformNodeSource');
  const createVirtualNodeRuntime = run('createVirtualNodeRuntime');
  const topicLab = run('topicLab');
  const courseLab = run('courseLab');

  assert.equal(typeof nodeExercises, 'object');
  assert.equal(typeof executeNodeModule, 'function');
  assert.equal(typeof gradeNodeTestCase, 'function');
  assert.equal(typeof transformNodeSource, 'function');
  assert.equal(typeof createVirtualNodeRuntime, 'function');

  const expectedTitles = [
    // nodejs catalog (3)
    'Wait for a file before parsing it',
    'Process records one line at a time',
    'Return distinct HTTP results',
    // roadmap-node (15)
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

  assert.equal(Object.keys(nodeExercises).length, 18);
  assert.deepEqual(Object.keys(nodeExercises).sort(), [...expectedTitles].sort());

  for (const title of expectedTitles.slice(0, 3)) {
    assert.equal(courseLab('nodejs', title)?.title, title);
  }
  for (const title of expectedTitles.slice(3)) {
    assert.equal(topicLab('node', title)?.title, title);
  }

  const evalInContext = (code, scope) => {
    const sandbox = Object.assign({
      Object, Array, Map, Set, WeakMap, WeakSet, Date, RegExp, Math, JSON,
      String, Number, Boolean, Symbol, Promise, Error, TypeError, SyntaxError, RangeError,
      URL, URLSearchParams, TextEncoder, TextDecoder,
      Uint8Array, ArrayBuffer, setTimeout, clearTimeout, queueMicrotask,
      parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent
    }, scope);
    return vm.runInNewContext(code, sandbox, { filename: 'node-lab.js' });
  };

  for (const title of expectedTitles) {
    const lab = nodeExercises[title];
    assert.equal(lab.language, 'Node.js');
    assert.ok(lab.task && lab.starter && lab.solution && Array.isArray(lab.cases) && lab.cases.length >= 2, `incomplete Node lab "${title}"`);

    for (let i = 0; i < lab.cases.length; i++) {
      const testCase = lab.cases[i];
      const mergedCase = lab.files && !testCase.files ? { ...testCase, files: lab.files } : testCase;
      const reply = await executeNodeModule(lab.solution, mergedCase, { evalInContext, timeoutMs: 250 });
      const grade = gradeNodeTestCase(reply, mergedCase);
      assert.equal(grade.passed, true, `Node solution failed "${title}" case ${i + 1}: ${grade.failures.join('; ')} | error=${reply.error}`);
    }
  }

  // Verify specific status codes, JSON bodies, Prisma CRUD, stream sums, POSIX vs Win32 paths, and auth token round-trip
  const runCase = async (title, testCase, sourceOverride) => {
    const lab = nodeExercises[title];
    const res = await executeNodeModule(sourceOverride || lab.solution, testCase, { evalInContext, timeoutMs: 250 });
    return JSON.parse(JSON.stringify(res));
  };

  const httpCatalogRes = await runCase('Return distinct HTTP results', {
    requests: [{ method: 'GET', url: '/courses' }, { method: 'GET', url: '/missing' }]
  });
  assert.equal(httpCatalogRes.responses[0].status, 200);
  assert.deepEqual(httpCatalogRes.responses[0].json, []);
  assert.equal(httpCatalogRes.responses[1].status, 404);
  assert.deepEqual(httpCatalogRes.responses[1].json, { error: 'Route unavailable' });

  const lineSumRes = await runCase('Process records one line at a time', nodeExercises['Process records one line at a time'].cases[0]);
  assert.equal(lineSumRes.result, 8);

  const posixPathRes = await runCase('Files and paths', nodeExercises['Files and paths'].cases[0]);
  assert.equal(posixPathRes.result.file, 'data/leads.json');
  const win32PathRes = await runCase('Files and paths', nodeExercises['Files and paths'].cases[1]);
  assert.equal(win32PathRes.result.file, 'data\\leads.json');

  const prismaRes = await runCase('Connecting a database with Prisma', {
    requests: [
      { method: 'POST', url: '/leads', body: { name: 'Asha', phone: '9876543210' } },
      { method: 'GET', url: '/leads/1' },
      { method: 'GET', url: '/leads/999' }
    ]
  });
  assert.equal(prismaRes.responses[0].status, 201);
  assert.equal(prismaRes.responses[1].status, 200);
  assert.equal(prismaRes.responses[2].status, 404);
  assert.equal(prismaRes.prisma.lead.length, 1);

  // Direct Prisma CRUD query check (update, delete, orderBy, take, skip, count)
  const rt = createVirtualNodeRuntime();
  const { PrismaClient } = rt.requireModule('@prisma/client');
  const prisma = new PrismaClient();
  const l1 = await prisma.lead.create({ data: { name: 'Ada', phone: '1111111111', status: 'NEW' } });
  const l2 = await prisma.lead.create({ data: { name: 'Kai', phone: '2222222222', status: 'WON' } });
  await prisma.lead.create({ data: { name: 'Noor', phone: '3333333333', status: 'NEW' } });
  assert.equal(await prisma.lead.count({ where: { status: 'NEW' } }), 2);
  const page = await prisma.lead.findMany({ where: { status: 'NEW' }, orderBy: { id: 'desc' }, skip: 1, take: 1 });
  assert.equal(page.length, 1);
  assert.equal(page[0].id, l1.id);
  const updated = await prisma.lead.update({ where: { id: l2.id }, data: { name: 'Kai Updated' } });
  assert.equal(updated.name, 'Kai Updated');
  await prisma.lead.delete({ where: { id: l2.id } });
  assert.equal(await prisma.lead.count(), 2);

  // Auth full flow: signup -> login -> extract JWT -> GET /me -> 200 + hashed password
  const signupAndLogin = await runCase('Authentication: passwords and JWT', {
    requests: [
      { method: 'POST', url: '/signup', body: { email: 'ada@orbit.test', password: 'secret' } },
      { method: 'POST', url: '/login', body: { email: 'ada@orbit.test', password: 'secret' } }
    ]
  });
  assert.equal(signupAndLogin.responses[0].status, 201);
  assert.equal(signupAndLogin.responses[1].status, 200);
  const token = signupAndLogin.responses[1].json.token;
  assert.ok(typeof token === 'string' && token.split('.').length === 3);
  assert.notEqual(signupAndLogin.prisma.user[0].password, 'secret');
  const meCheck = await runCase('Authentication: passwords and JWT', {
    run: async (runtime) => {
      await runtime.invokeRequest('POST', '/signup', { body: { email: 'ada@orbit.test', password: 'secret' } });
      const login = await runtime.invokeRequest('POST', '/login', { body: { email: 'ada@orbit.test', password: 'secret' } });
      return runtime.invokeRequest('GET', '/me', { headers: { authorization: `Bearer ${login.json.token}` } });
    }
  });
  assert.equal(meCheck.result.status, 200);
  assert.equal(meCheck.result.json.user.sub, 1);

  // Rate limiter 429 and CORS header enforcement
  const secRes = await runCase('Security and rate limiting', nodeExercises['Security and rate limiting'].cases[0]);
  assert.equal(secRes.responses[0].status, 200);
  assert.equal(secRes.responses[2].status, 429);
  const evilCorsRes = await runCase('Security and rate limiting', nodeExercises['Security and rate limiting'].cases[1]);
  assert.equal(evilCorsRes.responses[0].headers['access-control-allow-origin'], undefined);

  // Starter failures on key exercises
  for (const title of [
    'Wait for a file before parsing it',
    'Process records one line at a time',
    'Return distinct HTTP results',
    'Express: routes',
    'Express: middleware',
    'Validating input',
    'Authentication: passwords and JWT',
    'Error-handling middleware',
    'Configuration and environments',
    'Testing an API',
    'Streams',
    'Security and rate limiting'
  ]) {
    const lab = nodeExercises[title];
    const results = [];
    for (const tc of lab.cases) {
      const mergedCase = lab.files && !tc.files ? { ...tc, files: lab.files } : tc;
      const reply = await executeNodeModule(lab.starter, mergedCase, { evalInContext, timeoutMs: 120 });
      results.push(gradeNodeTestCase(reply, mergedCase).passed);
    }
    assert.equal(results.every(Boolean), false, `Node starter unexpectedly passed all cases for "${title}"`);
  }
});

test('node-runner negative checks: hanging middleware 504 timeout, no open server handles, main-thread block, and node-worker isolation', async () => {
  const { run, stubs } = loadCurriculumContext();
  const executeNodeModule = run('executeNodeModule');
  const nodeLabMarkup = run('nodeLabMarkup');
  const nodeExercises = run('nodeExercises');

  const evalInContext = (code, scope) => vm.runInNewContext(code, Object.assign({
    Object, Array, Map, Set, Date, RegExp, Math, JSON, String, Number, Boolean, Promise, Error, TypeError,
    URL, URLSearchParams, TextEncoder, TextDecoder, Uint8Array, setTimeout, clearTimeout, queueMicrotask
  }, scope));

  // 1. Hanging middleware missing next() resolves cleanly with 504 timeout error
  const hangSource = `
    import express from "express";
    const app = express();
    app.use((req, res, next) => { /* intentionally forget next() */ });
    app.get("/ping", (req, res) => res.json({ ok: true }));
  `;
  const hangRes = await executeNodeModule(hangSource, {
    requests: [{ method: 'GET', url: '/ping', timeoutMs: 80 }]
  }, { evalInContext, timeoutMs: 80 });
  assert.equal(hangRes.responses.length, 1);
  assert.equal(hangRes.responses[0].status, 504);
  assert.match(hangRes.responses[0].error, /Middleware timed out: missing next\(\) or response\./);

  // 2. Main-thread execution without evalInContext in a browser document context is blocked
  assert.ok(stubs.document);
  const blockedRes = await executeNodeModule('export default 1;', null, {});
  assert.match(blockedRes.error, /main thread|worker|evalInContext/i);

  // 3. nodeLabMarkup renders Simulated Node.js sandbox + Request tester + Stop + Share controls
  const expressMarkup = nodeLabMarkup(nodeExercises['Express: routes']);
  assert.match(expressMarkup, /Simulated Node\.js sandbox/);
  assert.match(expressMarkup, /id="node-req-method"/);
  assert.match(expressMarkup, /id="node-req-path"/);
  assert.match(expressMarkup, /id="node-req-body"/);
  assert.match(expressMarkup, /id="node-req-send"/);
  assert.match(expressMarkup, /id="lab-stop"/);

  const nonHttpMarkup = nodeLabMarkup(nodeExercises['Files and paths']);
  assert.match(nonHttpMarkup, /Simulated Node\.js sandbox/);
  assert.doesNotMatch(nonHttpMarkup, /id="node-req-send"/);

  // 4. node-worker.js loads in WorkerGlobalScope (typeof document === 'undefined'), blocks fetch/XHR/WS/ES, and emits trace + result
  const workerCode = readFileSync(new URL('../node-worker.js', import.meta.url), 'utf8');
  const nodeRunnerCode = readFileSync(new URL('../node-runner.js', import.meta.url), 'utf8');
  const posted = [];
  const workerCtx = vm.createContext({
    Object, Array, Map, Set, WeakMap, WeakSet, Date, RegExp, Math, JSON,
    String, Number, Boolean, Symbol, Promise, Error, TypeError, SyntaxError, RangeError,
    URL, URLSearchParams, TextEncoder, TextDecoder, Uint8Array, ArrayBuffer,
    setTimeout, clearTimeout, queueMicrotask, console,
    parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent,
    fetch: () => Promise.resolve({ ok: true }),
    XMLHttpRequest: function () {},
    WebSocket: function () {},
    EventSource: function () {},
    importScripts(...paths) {
      for (const p of paths) {
        if (p.includes('acorn.js')) vm.runInContext(ACORN_SOURCE, workerCtx, { filename: p });
        else if (p.includes('code-recorder.js')) vm.runInContext(CODE_RECORDER_SOURCE, workerCtx, { filename: p });
        else if (p.includes('node-runner.js')) vm.runInContext(nodeRunnerCode, workerCtx, { filename: p });
      }
    },
    postMessage(msg) {
      posted.push(JSON.parse(JSON.stringify(msg)));
    }
  });
  workerCtx.self = workerCtx;
  workerCtx.globalThis = workerCtx;
  workerCtx.WorkerGlobalScope = function WorkerGlobalScope() {};

  vm.runInContext(workerCode, workerCtx, { filename: 'node-worker.js' });
  await workerCtx.self.onmessage({
    data: {
      source: 'const x = 21 * 2;\nconsole.log(x);\nexport default x;',
      trace: true
    }
  });
  assert.ok(posted.some(m => m.trace && Array.isArray(m.trace.frames) && m.trace.frames.length > 0), 'node-worker must post trace frames');
  const finalMsg = posted.find(m => !m.trace);
  assert.ok(finalMsg, 'node-worker must post final result');
  assert.equal(finalMsg.result, 42);
  assert.deepEqual(finalMsg.logs, ['42']);

  // Network APIs shadowed in worker must reject/throw
  posted.length = 0;
  await workerCtx.self.onmessage({
    data: {
      source: 'await fetch("https://evil.example.com");',
      trace: false
    }
  });
  const netBlockedMsg = posted.find(m => !m.trace);
  assert.match(netBlockedMsg.error, /Network access is disabled/i);

  // 5. bindNodeLab wires #lab-run, #lab-test, #lab-stop (worker.terminate), #node-req-send, and Share code link
  const uiNodes = new Map();
  function makeUiEl(tag, id = '') {
    const target = new EventTarget();
    const attrs = new Map();
    const children = [];
    const el = Object.assign(target, {
      tagName: tag.toUpperCase(),
      localName: tag.toLowerCase(),
      id,
      className: '',
      value: '',
      textContent: '',
      hidden: false,
      disabled: false,
      children,
      style: {},
      dataset: {},
      classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
      setAttribute(k, v) { attrs.set(String(k), String(v)); },
      getAttribute(k) { return attrs.has(String(k)) ? attrs.get(String(k)) : null; },
      hasAttribute(k) { return attrs.has(String(k)); },
      removeAttribute(k) { attrs.delete(String(k)); },
      append(...items) {
        for (const item of items) {
          if (item && typeof item === 'object') item.parentElement = el;
        }
        children.push(...items);
      },
      before() {},
      after() {},
      replaceChildren(...items) { children.splice(0, children.length, ...items); },
      closest(sel) {
        let cur = el;
        while (cur) {
          if (sel === '.actions' && cur.className === 'actions') return cur;
          cur = cur.parentElement;
        }
        return null;
      },
      querySelector(sel) {
        if (sel === '.actions') return uiNodes.get('.actions');
        return uiNodes.get(sel) || null;
      },
      querySelectorAll() { return []; },
      click() { el.onclick?.(); el.dispatchEvent(new Event('click')); }
    });
    if (id) uiNodes.set('#' + id, el);
    return el;
  }

  const labCode = makeUiEl('textarea', 'lab-code');
  const labCase = makeUiEl('select', 'lab-case'); labCase.value = '0';
  const labInput = makeUiEl('pre', 'lab-input');
  const labLog = makeUiEl('pre', 'lab-log');
  const labRun = makeUiEl('button', 'lab-run');
  const labTest = makeUiEl('button', 'lab-test');
  const labStop = makeUiEl('button', 'lab-stop'); labStop.hidden = true;
  const reqMethod = makeUiEl('select', 'node-req-method'); reqMethod.value = 'POST';
  const reqPath = makeUiEl('input', 'node-req-path'); reqPath.value = '/leads';
  const reqBody = makeUiEl('textarea', 'node-req-body'); reqBody.value = '{"name":"Asha"}';
  const reqSend = makeUiEl('button', 'node-req-send');
  const actionsDiv = makeUiEl('div'); actionsDiv.className = 'actions';
  actionsDiv.append(labRun, labTest, labStop);
  uiNodes.set('.actions', actionsDiv);
  uiNodes.set('.python-playback', makeUiEl('section'));

  const spawnedWorkers = [];
  class MockNodeWorker {
    constructor(url) {
      this.url = url;
      this.terminated = false;
      this.posted = [];
      spawnedWorkers.push(this);
    }
    postMessage(payload) {
      this.posted.push(payload);
      if (payload.action === 'request') {
        queueMicrotask(() => {
          this.onmessage?.({
            data: {
              responses: [{ status: 201, headers: { 'content-type': 'application/json' }, body: '{"id":1}', json: { id: 1 } }],
              logs: []
            }
          });
        });
      }
    }
    terminate() {
      this.terminated = true;
    }
  }

  const uiStubs = createBrowserStubs();
  uiStubs.document.querySelector = sel => uiNodes.get(sel) || makeUiEl('div');
  uiStubs.document.createElement = tag => makeUiEl(tag);
  uiStubs.Worker = MockNodeWorker;
  const uiCtx = loadCurriculumContext(['router.js', 'player.js', 'app.js'], uiStubs);
  uiCtx.ctx.enhanceCodeEditor = () => ({ clearError() {}, highlightLine() {} });
  uiCtx.ctx.bindExecutionPlayback = () => ({ reset() {}, append() {}, finish() {} });
  uiCtx.ctx.bindDraft = () => {};

  const ctrl = new AbortController();
  uiCtx.run('bindNodeLab')(nodeExercises['Express: routes'], 'orbit.work.node.test', { signal: ctrl.signal });
  assert.ok(actionsDiv.children.some(ch => String(ch.className).includes('snapshot-share-btn')), 'bindNodeLab must attach Share code link button');

  // Request tester sends { action: 'request' } to worker and prints 201 status
  reqSend.click();
  await new Promise(r => setTimeout(r, 15));
  assert.equal(spawnedWorkers.length, 1);
  assert.equal(spawnedWorkers[0].url, 'node-worker.js?v=1');
  assert.equal(spawnedWorkers[0].posted[0].action, 'request');
  assert.equal(spawnedWorkers[0].posted[0].request.method, 'POST');
  assert.equal(spawnedWorkers[0].posted[0].request.url, '/leads');
  assert.match(labLog.textContent, /201/);

  // Clicking #lab-run starts worker; clicking #lab-stop terminates worker cleanly
  labRun.click();
  assert.equal(spawnedWorkers.length, 2);
  assert.equal(labStop.hidden, false);
  labStop.click();
  assert.equal(spawnedWorkers[1].terminated, true);
  assert.equal(labStop.hidden, true);
  assert.match(labLog.textContent, /Execution stopped/);
  ctrl.abort();

  // 6. Expected-error passing case in bindNodeLab must NOT highlight an error line or prepend a [Line ...] jump button
  const highlightCalls = [];
  const errNodes = new Map();
  const errCode = makeUiEl('textarea', 'lab-code'); errNodes.set('#lab-code', errCode);
  const errCase = makeUiEl('select', 'lab-case'); errCase.value = '2'; errNodes.set('#lab-case', errCase);
  const errInput = makeUiEl('pre', 'lab-input'); errNodes.set('#lab-input', errInput);
  const errLog = makeUiEl('pre', 'lab-log'); errNodes.set('#lab-log', errLog);
  const errRun = makeUiEl('button', 'lab-run'); errNodes.set('#lab-run', errRun);
  const errTest = makeUiEl('button', 'lab-test'); errNodes.set('#lab-test', errTest);
  const errStop = makeUiEl('button', 'lab-stop'); errStop.hidden = true; errNodes.set('#lab-stop', errStop);
  const errActions = makeUiEl('div'); errActions.className = 'actions';
  errActions.append(errRun, errTest, errStop);
  errNodes.set('.actions', errActions);
  errNodes.set('.python-playback', makeUiEl('section'));

  class ExpectedErrorMockWorker {
    postMessage(payload) {
      queueMicrotask(() => {
        const exp = payload?.testCase?.expect;
        if (exp?.errorMatches) {
          this.onmessage?.({
            data: {
              result: undefined,
              responses: [],
              logs: [],
              files: {},
              error: "ENOENT: no such file or directory, open 'missing.json'",
              line: 4
            }
          });
        } else {
          this.onmessage?.({
            data: {
              result: exp?.resultEquals,
              responses: [],
              logs: [],
              files: payload?.testCase?.files || {}
            }
          });
        }
      });
    }
    terminate() {}
  }

  const errStubs = createBrowserStubs();
  errStubs.document.querySelector = sel => errNodes.get(sel) || makeUiEl('div');
  errStubs.document.createElement = tag => makeUiEl(tag);
  errStubs.Worker = ExpectedErrorMockWorker;
  const errCtx = loadCurriculumContext(['router.js', 'player.js', 'app.js'], errStubs);
  errCtx.ctx.enhanceCodeEditor = () => ({
    clearError() {},
    highlightLine(line) { highlightCalls.push(line); }
  });
  errCtx.ctx.bindExecutionPlayback = () => ({ reset() {}, append() {}, finish() {} });
  errCtx.ctx.bindDraft = () => {};

  const errCtrl = new AbortController();
  const waitFileLab = errCtx.run('nodeExercises')['Wait for a file before parsing it'];
  errCtx.run('bindNodeLab')(waitFileLab, 'orbit.work.node.expected-err', { signal: errCtrl.signal });
  errCode.value = waitFileLab.solution;
  errRun.click();
  await new Promise(r => setTimeout(r, 20));
  assert.equal(highlightCalls.length, 0, 'passing expected-error case must not highlight an error line');
  assert.equal(errLog.children.length, 0, 'passing expected-error case must not prepend a [Line ...] jump button');
  assert.match(errLog.textContent, /Case 3.*Passed/);

  errTest.click();
  await new Promise(r => setTimeout(r, 30));
  assert.equal(highlightCalls.length, 0, 'Check all cases with passing expected-error case must not highlight an error line');
  assert.equal(errLog.children.length, 0, 'Check all cases with passing expected-error case must not prepend a [Line ...] jump button');
  assert.match(errLog.textContent, /Case 1.*Passed[\s\S]*Case 2.*Passed[\s\S]*Case 3.*Passed/);
  errCtrl.abort();
});


// ---------------------------------------------------------------------------
// Phase 3 Task 6: SQL EXPLAIN QUERY PLAN + deterministic simulators
// ---------------------------------------------------------------------------

const plain = value => JSON.parse(JSON.stringify(value));

function runSqlTraceWorker(message) {
  const posted = [];
  const ctx = { console, setTimeout, clearTimeout };
  ctx.self = ctx;
  ctx.postMessage = msg => posted.push(msg);
  ctx.importScripts = (...paths) => {
    for (const p of paths) vm.runInContext(readFileSync(new URL('../' + p, import.meta.url), 'utf8'), ctx, { filename: p });
  };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL('../sql-trace-worker.js', import.meta.url), 'utf8'), ctx, { filename: 'sql-trace-worker.js' });
  return ctx.onmessage({ data: message }).then(() => posted);
}

test('sql-trace-worker reports EXPLAIN QUERY PLAN: SCAN before index, SEARCH USING INDEX after', async () => {
  const { run } = loadCurriculumContext();
  const seed = run('LEADS_EXPLAIN_SEED');
  const query = "SELECT id, name FROM leads WHERE status = 'won';";
  const before = (await runSqlTraceWorker({ seed, source: query, explain: true, quiet: true })).at(-1);
  assert.equal(before.error, undefined);
  assert.ok(before.plan.some(p => /^SCAN leads/.test(p)), JSON.stringify(before.plan));
  assert.equal(before.rowsExamined, 1000);
  assert.equal(before.result.length, 250);

  const after = (await runSqlTraceWorker({ seed, source: 'CREATE INDEX idx_leads_status ON leads(status);\n' + query, explain: true, quiet: true })).at(-1);
  assert.ok(after.plan.some(p => /^SEARCH leads USING INDEX idx_leads_status/.test(p)), JSON.stringify(after.plan));
  assert.equal(after.rowsExamined, 250);

  const traced = await runSqlTraceWorker({ seed: 'CREATE TABLE t(x);', source: 'INSERT INTO t VALUES (1); SELECT * FROM t;' });
  assert.ok(traced.some(m => m.trace), 'default mode still emits trace frames');
  assert.equal(traced.at(-1).plan, undefined, 'plan only returned when explain is requested');
});

test('simulators: git DAG stage/commit/branch/merge', () => {
  const { run } = loadCurriculumContext();
  const out = run(`(() => {
    const g = createGitModel();
    const emptyCommit = g.commit('nothing').ok;
    const unstaged = g.stage('app.js').ok;
    g.edit('app.js'); g.stage('app.js'); const c1 = g.commit('one');
    g.branch('feature'); g.checkout('feature'); g.edit('b.js'); g.stage('b.js'); g.commit('two');
    g.checkout('main'); const ff = g.merge('feature');
    g.edit('c.js'); g.stage('c.js'); g.commit('three');
    g.checkout('feature'); g.edit('d.js'); g.stage('d.js'); g.commit('four');
    g.checkout('main'); const mc = g.merge('feature');
    const merge = g.state.commits.find(c => c.id === mc.id);
    return { emptyCommit, unstaged, c1: c1.ok, ff: ff.kind, mc: mc.kind, parents: merge.parents.length, files: Object.keys(merge.files).sort(), log: g.log().length };
  })()`);
  assert.equal(out.emptyCommit, false);
  assert.equal(out.unstaged, false);
  assert.equal(out.c1, true);
  assert.equal(out.ff, 'fast-forward');
  assert.equal(out.mc, 'merge-commit');
  assert.equal(out.parents, 2);
  assert.deepEqual(plain(out.files), ['app.js', 'b.js', 'c.js', 'd.js']);
  assert.ok(out.log >= 5);
});

test('simulators: token bucket bursts, sliding window, quorum and circuit breaker', () => {
  const { run } = loadCurriculumContext();
  const burst = run('simulateTokenBucket({capacity:5,refillPerSecond:1}, Array.from({length:8},(_,i)=>i)).map(r=>r.allowed)');
  assert.deepEqual(plain(burst), [true, true, true, true, true, false, false, false]);
  const refill = run('simulateTokenBucket({capacity:5,refillPerSecond:1}, [0,1,2,3,4,5,2005,2006,2007]).map(r=>r.allowed)');
  assert.deepEqual(plain(refill), [true, true, true, true, true, false, true, true, false]);
  const window = run('simulateSlidingWindow({limit:2,windowMs:1000},[0,10,20,1000,1010]).map(r=>r.allowed)');
  assert.deepEqual(plain(window), [true, true, false, true, true]);
  assert.equal(run('quorum(3,2,2).overlap'), true);
  assert.equal(run('quorum(3,1,1).overlap'), false);
  assert.equal(run('quorum(5,3,2).writeFailuresTolerated'), 2);
  const breaker = run(`simulateCircuitBreaker({failureThreshold:3,cooldownMs:5000},[{t:0,ok:false},{t:1,ok:false},{t:2,ok:false},{t:3,ok:true},{t:6000,ok:true}]).map(s=>s.state+':'+s.result)`);
  assert.deepEqual(plain(breaker), ['closed:failure', 'closed:failure', 'open:failure', 'open:rejected fast', 'closed:success']);
  const saga = run('runSaga(SAGA_STEPS, 2)');
  assert.equal(saga.committed, false);
  assert.deepEqual(plain(saga.log.filter(s => s.status === 'compensated').map(s => s.step)), ['Refund card', 'Release seat']);
});

test('simulators: consistent hashing moves fewer keys than modulo hashing', () => {
  const { run } = loadCurriculumContext();
  const out = run(`(() => {
    const keys = Array.from({length:2000},(_,i)=>'lead:'+i);
    const before = ['a','b','c'], after = ['a','b','c','d'];
    return { ring: movedFraction(keys,before,after,'ring'), modulo: movedFraction(keys,before,after,'modulo') };
  })()`);
  assert.ok(out.ring < out.modulo, JSON.stringify(out));
  assert.ok(out.ring > 0.1 && out.ring < 0.4, 'ring moves about 1/4 of keys: ' + out.ring);
  assert.ok(out.modulo > 0.6, 'modulo moves most keys: ' + out.modulo);
});

test('simulators: cache stale window, Dockerfile cache line and OWASP access control check', () => {
  const { run } = loadCurriculumContext();
  const ttl = run("cacheStaleWindow({strategy:'ttl-only',ttl:60,writeAt:10,readTimes:[5,15,30,65]})");
  assert.equal(ttl.staleWindow, 50);
  assert.equal(ttl.staleReads, 2);
  assert.equal(run("cacheStaleWindow({strategy:'invalidate-on-write',ttl:60,writeAt:10,readTimes:[5,15,30,65]}).staleWindow"), 0);
  assert.equal(run("cacheStaleWindow({strategy:'write-through',ttl:60,writeAt:10,readTimes:[15]}).staleReads"), 0);

  const good = run("dockerCacheAnalysis(dockerfileFor('good'), ['src/server.js'])");
  assert.equal(good.firstInvalidLine, 5, 'only COPY . . (line 5) and after rebuild');
  assert.equal(good.layers.find(l => l.text === 'RUN npm ci').cached, true);
  const deps = run("dockerCacheAnalysis(dockerfileFor('good'), ['package.json'])");
  assert.equal(deps.firstInvalidLine, 3);
  const bad = run("dockerCacheAnalysis(dockerfileFor('bad'), ['src/server.js'])");
  assert.equal(bad.firstInvalidLine, 3);
  assert.equal(bad.layers.find(l => l.text === 'RUN npm ci').cached, false);
  assert.equal(run("dockerCacheAnalysis(dockerfileFor('good'), []).firstInvalidLine"), null);

  const vulnerable = "app.get('/leads/:id', async (req, res) => {\n  const lead = await db.lead.findUnique({ where: { id: req.params.id } });\n  res.json(lead);\n});";
  const compared = "app.get('/leads/:id', async (req, res) => {\n  const lead = await db.lead.findUnique({ where: { id: req.params.id } });\n  if (!lead || lead.ownerId !== req.user.id) return res.status(404).end();\n  res.json(lead);\n});";
  const scoped = "app.get('/leads/:id', async (req, res) => {\n  const lead = await db.lead.findFirst({ where: { id: req.params.id, ownerId: req.user.id } });\n  if (!lead) return res.status(404).end();\n  res.json(lead);\n});";
  const noDeny = "app.get('/leads/:id', async (req, res) => {\n  const lead = await db.lead.findUnique({ where: { id: req.params.id } });\n  if (lead.ownerId !== req.user.id) console.log('mismatch');\n  res.json(lead);\n});";
  assert.equal(run('checkAccessControl(' + JSON.stringify(vulnerable) + ').fixed'), false);
  assert.equal(run('checkAccessControl(' + JSON.stringify(compared) + ').fixed'), true);
  assert.equal(run('checkAccessControl(' + JSON.stringify(scoped) + ').fixed'), true);
  assert.equal(run('checkAccessControl(' + JSON.stringify(noDeny) + ').fixed'), false);
});

test('simulators: terminal, isolation, redis, jsonb, estimator and pyramid engines', () => {
  const { run } = loadCurriculumContext();
  const term = run("(() => { const t = createTerminalModel(); const a = t.run('cd orbit/src'); const b = t.run('pwd'); t.run('cd ../..'); return [a, b, t.cwd, t.run('cd nope'), t.run('cd orbit/package.json')]; })()");
  assert.deepEqual(plain(term.slice(0, 3)), ['', '/home/dev/orbit/src', '/home/dev']);
  assert.match(term[3], /No such file/);
  assert.match(term[4], /Not a directory/);
  assert.equal(run("transactionInterleave('read-committed').anomaly"), 'non-repeatable read');
  assert.equal(run("transactionInterleave('read-uncommitted').anomaly"), 'dirty read');
  assert.equal(run("transactionInterleave('repeatable-read').anomaly"), 'none');
  const redis = run("(() => { const r = createRedisModel(3); r.set('a',1); r.set('b',2); r.set('c',3); r.get('a'); r.set('d',4); r.set('s',5,10); r.advance(10); return { evicted: r.evicted, keys: r.keys(), ttl: r.ttl('s') }; })()");
  assert.deepEqual(plain(redis.evicted), ['b', 'c']);
  assert.equal(redis.ttl, -2, 'expired keys report -2');
  assert.deepEqual(plain(run("jsonbResults('contains').map(r=>r.id)")), [1, 2]);
  assert.deepEqual(plain(run("jsonbResults('city').map(r=>r.id)")), [1]);
  assert.equal(run("jsonbGet({a:{b:1}},['a','b'],true)"), '1');
  assert.equal(Math.round(run('estimateCapacity({dau:1e6,requestsPerUser:10}).avgQps')), 116);
  assert.equal(run('testingPyramidShape({unit:200,integration:40,e2e:8})'), 'pyramid');
  assert.equal(run('testingPyramidShape({unit:20,integration:40,e2e:300})'), 'ice-cream cone');
  assert.equal(run("networkSequence('tls').filter(m=>/SYN|Hello/.test(m.label)).length"), 4);
});

test('simulators wired into roadmap Observe steps, markup is accessible, and assets are shipped', () => {
  const { run } = loadCurriculumContext();
  const wired = run(`(() => {
    const out = {};
    for (const slug of ['roadmap-foundations','roadmap-databases','roadmap-system-design','roadmap-engineering']) {
      out[slug] = lessons[slug].filter(u => u.steps?.[1]?.simulator).map(u => u.steps[1].simulator.id);
    }
    return out;
  })()`);
  assert.ok(wired['roadmap-foundations'].includes('git'));
  assert.ok(wired['roadmap-databases'].includes('explain'));
  assert.ok(wired['roadmap-system-design'].includes('hashing'));
  assert.ok(wired['roadmap-engineering'].includes('owasp'));
  const total = Object.values(wired).flat();
  assert.ok(total.length >= 25, 'simulator topics: ' + total.length);
  assert.ok(new Set(total).size >= 17, 'distinct simulators: ' + new Set(total).size);

  const ids = run('Object.keys(SIMULATOR_DEFS)');
  for (const id of ids) {
    const html = run(`simulatorMarkup({id:${JSON.stringify(id)}})`);
    assert.match(html, /role="status" aria-live="polite"/, id);
    assert.match(html, /<details class="sim-check">/, id);
    assert.ok(!/<script/i.test(html), id);
  }
  assert.equal(run("topicSimulator('node','Streams')"), null);

  const swSource = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const routerSource = readFileSync(new URL('../router.js', import.meta.url), 'utf8');
  const buildSource = readFileSync(new URL('../build-site.mjs', import.meta.url), 'utf8');
  for (const [name, src] of [['sw.js', swSource], ['router.js', routerSource], ['build-site.mjs', buildSource]]) {
    assert.ok(src.includes("'simulators.js'"), name + ' must list simulators.js');
  }
  assert.ok(routerSource.indexOf("'simulators.js',") < routerSource.indexOf("'roadmap.js',"), 'simulators.js loads before roadmap.js');
});

// ---------------------------------------------------------------------------
// Phase 4 Task 4: capstone Python importer (FastAPI shim) and Node API checks
// ---------------------------------------------------------------------------

test('capstone phase 5: FastAPI/requests shim runs importer.py under Python 3 with dry run, import and header-only file', async () => {
  const { execFileSync } = await import('node:child_process');
  const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { run } = loadCurriculumContext();
  const runPhase = (which, leads = []) => {
    const program = JSON.parse(run(`JSON.stringify(pythonCapstoneProgram({ ...CAPSTONE_PHASE_KITS[4].files, ...(${which === 'reference'} ? CAPSTONE_PHASE_KITS[4].reference : {}) }, ${JSON.stringify(leads)}))`));
    const dir = mkdtempSync(join(tmpdir(), 'orbit-py-'));
    try {
      const runner = join(dir, 'run_checks.py');
      // Mirror python-worker.js: run the source, then evaluate each assert separately.
      writeFileSync(runner, [
        'import ast, json, os, sys',
        'os.chdir(sys.argv[1])',
        'req = json.load(open(sys.argv[2], encoding="utf-8"))',
        'env = {"__name__": "__main__"}',
        'exec(compile(req["source"], "lesson.py", "exec"), env)',
        'for node in ast.parse(req["tests"]).body:',
        '    try:',
        '        ok = bool(eval(compile(ast.Expression(node.test), "case.py", "eval"), env))',
        '    except Exception as error:',
        '        ok = False',
        '    print(("Passed" if ok else "Try again") + " · " + ast.unparse(node.test))'
      ].join('\n'));
      const reqFile = join(dir, 'req.json');
      writeFileSync(reqFile, JSON.stringify(program));
      return execFileSync('python', [runner, dir, reqFile], { encoding: 'utf8' });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  };
  const reference = runPhase('reference', [{ id: 1, name: 'Existing', status: 'new' }]);
  const lines = reference.split('\n').filter(l => /^(Passed|Try again)/.test(l));
  assert.equal(lines.length, 4, reference);
  assert.ok(lines.every(l => l.startsWith('Passed')), reference);
  const store = JSON.parse(reference.match(/^CAPSTONE_STORE=(.*)$/m)[1]);
  assert.deepEqual(store.map(l => l.name), ['Existing', 'Ada', 'Noor'], 'imports append to the shared Phase 4 lead store');
  const starter = runPhase('files');
  assert.ok(starter.split('\n').filter(l => l.startsWith('Try again')).length >= 2, starter);
});

test('capstone phase 4: reference Express server passes the API checks inside the node-worker sandbox; starter fails', async () => {
  const { run } = loadCurriculumContext();
  const workerCode = readFileSync(new URL('../node-worker.js', import.meta.url), 'utf8');
  const nodeRunnerCode = readFileSync(new URL('../node-runner.js', import.meta.url), 'utf8');
  const acorn = readFileSync(new URL('../vendor/acorn/acorn.js', import.meta.url), 'utf8');
  const recorder = readFileSync(new URL('../code-recorder.js', import.meta.url), 'utf8');
  const posted = [];
  const workerCtx = vm.createContext({
    Object, Array, Map, Set, WeakMap, WeakSet, Date, RegExp, Math, JSON, String, Number, Boolean, Symbol, Promise,
    Error, TypeError, SyntaxError, RangeError, URL, URLSearchParams, TextEncoder, TextDecoder, Uint8Array, ArrayBuffer,
    setTimeout, clearTimeout, queueMicrotask, console, parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent,
    fetch: () => Promise.resolve({ ok: true }), XMLHttpRequest: function () {}, WebSocket: function () {}, EventSource: function () {},
    importScripts(...paths) {
      for (const p of paths) {
        if (p.includes('acorn.js')) vm.runInContext(acorn, workerCtx, { filename: p });
        else if (p.includes('code-recorder.js')) vm.runInContext(recorder, workerCtx, { filename: p });
        else if (p.includes('node-runner.js')) vm.runInContext(nodeRunnerCode, workerCtx, { filename: p });
      }
    },
    postMessage(msg) { posted.push(JSON.parse(JSON.stringify(msg))); }
  });
  workerCtx.self = workerCtx; workerCtx.globalThis = workerCtx; workerCtx.WorkerGlobalScope = function WorkerGlobalScope() {};
  vm.runInContext(workerCode, workerCtx, { filename: 'node-worker.js' });
  const requests = JSON.parse(run('JSON.stringify(CAPSTONE_API_REQUESTS)'));
  const grade = async which => {
    posted.length = 0;
    const source = JSON.parse(run(`JSON.stringify(CAPSTONE_PHASE_KITS[3].${which}['server.js'])`));
    await workerCtx.self.onmessage({ data: { source, testCase: { requests }, execTimeoutMs: 4000 } });
    const reply = posted.find(m => !m.trace);
    return JSON.parse(run(`JSON.stringify(gradeApiResponses(${JSON.stringify(reply.responses)}))`));
  };
  const reference = await grade('reference');
  assert.ok(reference.every(r => r.pass), JSON.stringify(reference));
  const starter = await grade('files');
  assert.ok(starter.every(r => !r.pass), 'an unimplemented POST must not pass any check: ' + JSON.stringify(starter));
});

// ---------------------------------------------------------------------------
// Final Review Fix Wave (RED -> GREEN)
// ---------------------------------------------------------------------------

test('node-runner.js #lab-stop settles pending runInWorker promises, aborts multi-case loop, and restores button state', async () => {
  const uiNodes = new Map();
  function makeUiEl(tag, id = '') {
    const target = new EventTarget();
    const attrs = new Map();
    const children = [];
    const el = Object.assign(target, {
      tagName: tag.toUpperCase(),
      localName: tag.toLowerCase(),
      id,
      className: '',
      value: '',
      textContent: '',
      hidden: false,
      disabled: false,
      children,
      style: {},
      dataset: {},
      classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
      setAttribute(k, v) { attrs.set(String(k), String(v)); },
      getAttribute(k) { return attrs.has(String(k)) ? attrs.get(String(k)) : null; },
      hasAttribute(k) { return attrs.has(String(k)); },
      removeAttribute(k) { attrs.delete(String(k)); },
      append(...items) {
        for (const item of items) {
          if (item && typeof item === 'object') item.parentElement = el;
        }
        children.push(...items);
      },
      before() {},
      after() {},
      replaceChildren(...items) { children.splice(0, children.length, ...items); },
      closest() { return null; },
      querySelector(sel) { return uiNodes.get(sel) || null; },
      querySelectorAll() { return []; },
      click() { el.onclick?.(); el.dispatchEvent(new Event('click')); }
    });
    if (id) uiNodes.set('#' + id, el);
    return el;
  }

  const labCode = makeUiEl('textarea', 'lab-code');
  const labCase = makeUiEl('select', 'lab-case'); labCase.value = '0';
  const labInput = makeUiEl('pre', 'lab-input');
  const labLog = makeUiEl('pre', 'lab-log');
  const labRun = makeUiEl('button', 'lab-run');
  const labTest = makeUiEl('button', 'lab-test');
  const labStop = makeUiEl('button', 'lab-stop'); labStop.hidden = true;
  const actionsDiv = makeUiEl('div'); actionsDiv.className = 'actions';
  actionsDiv.append(labRun, labTest, labStop);
  uiNodes.set('.actions', actionsDiv);
  uiNodes.set('.python-playback', makeUiEl('section'));

  const spawnedWorkers = [];
  class HangingNodeWorker {
    constructor(url) {
      this.url = url;
      this.terminated = false;
      spawnedWorkers.push(this);
    }
    postMessage() {}
    terminate() { this.terminated = true; }
  }

  const uiStubs = createBrowserStubs();
  uiStubs.document.querySelector = sel => uiNodes.get(sel) || makeUiEl('div');
  uiStubs.document.createElement = tag => makeUiEl(tag);
  uiStubs.Worker = HangingNodeWorker;
  const uiCtx = loadCurriculumContext(['router.js', 'player.js', 'app.js'], uiStubs);
  uiCtx.ctx.enhanceCodeEditor = () => ({ clearError() {}, highlightLine() {} });
  let finishCalls = 0;
  uiCtx.ctx.bindExecutionPlayback = () => ({ reset() {}, append() {}, finish() { finishCalls++; } });
  uiCtx.ctx.bindDraft = () => {};

  const ctrl = new AbortController();
  uiCtx.run('bindNodeLab')(uiCtx.run("nodeExercises['Express: routes']"), 'orbit.work.node.stop-test', { signal: ctrl.signal });

  const runPromise = labTest.onclick();
  assert.equal(spawnedWorkers.length, 1);
  assert.equal(labRun.disabled, true);
  assert.equal(labTest.disabled, true);
  assert.equal(labStop.hidden, false);

  labStop.click();
  const outcome = await Promise.race([
    Promise.resolve(runPromise).then(() => 'settled'),
    new Promise(r => setTimeout(() => r('hung'), 50))
  ]);
  assert.equal(outcome, 'settled', '#lab-stop must settle the pending runInWorker promise');
  assert.equal(spawnedWorkers.length, 1, '#lab-stop must stop multi-case loop without spawning case 2');
  assert.equal(spawnedWorkers[0].terminated, true);
  assert.equal(labRun.disabled, false);
  assert.equal(labTest.disabled, false);
  assert.equal(labStop.hidden, true);
  assert.equal(labLog.textContent, 'Execution stopped.');
  assert.ok(finishCalls >= 1);
  ctrl.abort();
});

test('roadmap.js Loading performance preview selects blocking, defer, and async from <script src> attributes', () => {
  const { run } = loadCurriculumContext();
  const makeFixture = run('roadmapHtmlFixtures["Loading performance"]');

  function runLoadingPerf(headMarkup) {
    const html = makeFixture({ text: headMarkup });
    const scriptStart = html.lastIndexOf('<script>') + '<script>'.length;
    const scriptEnd = html.lastIndexOf('</script>');
    const scriptBody = html.slice(scriptStart, scriptEnd);

    const isAsync = /<script\b[^>]*\basync\b/i.test(headMarkup);
    const isDefer = /<script\b[^>]*\bdefer\b/i.test(headMarkup);
    const hasSrc = /<script\b[^>]*\bsrc=/i.test(headMarkup);
    const hasPreload = /<link\b[^>]*rel=["']preload["']/i.test(headMarkup);

    const scriptNode = {
      hasAttribute(attr) {
        if (attr === 'async') return isAsync;
        if (attr === 'defer') return isDefer;
        if (attr === 'src') return hasSrc;
        return false;
      }
    };
    const mode = { value: 'defer', onchange: null };
    const preload = { checked: true, onchange: null };
    const hero = { checked: true, onchange: null };
    const timeline = { children: [], replaceChildren(...nodes) { this.children = nodes; } };

    const ctx = vm.createContext({
      Boolean,
      document: {
        createElement() { return { style: {}, textContent: '' }; },
        querySelector(sel) {
          if (sel === '#script-mode') return mode;
          if (sel === '#preload-font') return preload;
          if (sel === '#eager-hero') return hero;
          if (sel === '#timeline') return timeline;
          if (sel === 'script[src]') return hasSrc ? scriptNode : null;
          if (sel === 'script[defer]') return isDefer ? scriptNode : null;
          if (sel === 'link[rel="preload"]') return hasPreload ? {} : null;
          return null;
        }
      }
    });
    vm.runInContext(scriptBody, ctx);
    return { mode: mode.value, rows: timeline.children.map(c => c.textContent) };
  }

  const blocking = runLoadingPerf('<head><script src="/app.js"></script></head>');
  assert.equal(blocking.mode, 'blocking');
  assert.match(blocking.rows[0], /PAUSED/);

  const asyncRes = runLoadingPerf('<head><script src="/app.js" async></script></head>');
  assert.equal(asyncRes.mode, 'async');
  assert.match(asyncRes.rows[0], /interrupts HTML parse/);

  const deferRes = runLoadingPerf('<head><script src="/app.js" defer></script></head>');
  assert.equal(deferRes.mode, 'defer');
  assert.match(deferRes.rows[0], /runs after parse/);
});

test('ts-react-labs.js and framework-runners.js interactive preview iframes use sandbox="allow-scripts allow-forms" with form-action none CSP', () => {
  const tsReact = readFileSync(new URL('../ts-react-labs.js', import.meta.url), 'utf8');
  const fwRunners = readFileSync(new URL('../framework-runners.js', import.meta.url), 'utf8');
  const recorder = readFileSync(new URL('../code-recorder.js', import.meta.url), 'utf8');

  assert.match(recorder, /setAttribute\('sandbox',\s*'allow-scripts allow-forms'\)/);
  assert.match(tsReact, /setAttribute\('sandbox',\s*'allow-scripts allow-forms'\)/);
  assert.match(fwRunners, /setAttribute\('sandbox',\s*'allow-scripts allow-forms'\)/);
  assert.match(recorder, /form-action \\?'none\\?'/);
  assert.match(fwRunners, /form-action \\?'none\\?'/);
  assert.ok(!/allow-same-origin/.test(recorder + tsReact + fwRunners), 'sandboxed previews must never allow-same-origin');
});

// ---------------------------------------------------------------------------
// Track 1 & 2 & 3 Upgrades: 84 New Labs, Generalized Framework Compiler, Node Multi-Export
// ---------------------------------------------------------------------------

test('84 new interactive labs (69 JS + 8 SQLite + 7 Node.js) fail on starter and pass 100% on solution', async () => {
  const { run } = loadCurriculumContext();
  const labValue = run('labValue');

  // 1. All 69 EXTRA_TOPIC_LABS JS labs
  const extraJsLabs = run(`(() => {
    const out = [];
    for (const [track, map] of Object.entries(EXTRA_TOPIC_LABS)) {
      for (const [title, lab] of Object.entries(map)) {
        if (lab.language === 'JavaScript') out.push({ track, title, lab });
      }
    }
    return out;
  })()`);
  assert.equal(extraJsLabs.length, 69);

  for (const { track, title, lab } of extraJsLabs) {
    assert.ok(lab.task && lab.starter && lab.solution && Array.isArray(lab.cases) && lab.cases.length >= 2, `incomplete JS lab ${track}::${title}`);
    const solFn = vm.runInNewContext(`${lab.solution}\nsolve;`, { Object, Array, Map, Set, JSON, Math, String, Number, Boolean, RegExp, Date, Promise, Error });
    const stFn = vm.runInNewContext(`${lab.starter}\nsolve;`, { Object, Array, Map, Set, JSON, Math, String, Number, Boolean, RegExp, Date, Promise, Error });
    for (let i = 0; i < lab.cases.length; i++) {
      const [inp, exp] = lab.cases[i];
      const got = await solFn(JSON.parse(JSON.stringify(inp)));
      assert.equal(JSON.stringify(labValue(got)), JSON.stringify(labValue(exp)), `JS solution failed ${track}::${title} case ${i + 1}`);
    }
    let starterPassedAll = true;
    for (const [inp, exp] of lab.cases) {
      try {
        const got = await stFn(JSON.parse(JSON.stringify(inp)));
        if (JSON.stringify(labValue(got)) !== JSON.stringify(labValue(exp))) { starterPassedAll = false; break; }
      } catch { starterPassedAll = false; break; }
    }
    assert.equal(starterPassedAll, false, `JS starter unexpectedly passed all cases for ${track}::${title}`);
  }

  // 2. All 8 SQLite labs (3 postgresql-for-developers + 5 roadmap-databases) in worker.sql-asm.js
  const workerAsm = readFileSync(new URL('../vendor/sql-js/worker.sql-asm.js', import.meta.url), 'utf8');
  const sqlWorkerSrc = readFileSync(new URL('../sql-trace-worker.js', import.meta.url), 'utf8');
  async function execSql(schema, seed, sql) {
    const msgs = [];
    const ctx = vm.createContext({
      Uint8Array, ArrayBuffer, Int32Array, Float64Array, Math, Object, Array, String, Number, Boolean, Error, JSON, RegExp, Date, Promise,
      console, setTimeout, clearTimeout,
      importScripts: p => { if (p.includes('worker.sql-asm')) vm.runInContext(workerAsm, ctx); },
      postMessage: m => msgs.push(m)
    });
    ctx.self = ctx;
    ctx.globalThis = ctx;
    vm.runInContext(sqlWorkerSrc, ctx);
    ctx.onmessage({ data: { seed: (schema || '') + seed, source: sql, quiet: true } });
    for (let i = 0; i < 40 && !msgs.some(m => !m.trace); i++) await new Promise(r => setTimeout(r, 10));
    return msgs.find(m => !m.trace);
  }

  const extraSqlLabs = run(`(() => {
    const out = [];
    for (const [slug, map] of Object.entries(EXTRA_COURSE_LABS)) {
      for (const [title, lab] of Object.entries(map)) out.push({ scope: slug, title, lab });
    }
    for (const [track, map] of Object.entries(EXTRA_TOPIC_LABS)) {
      for (const [title, lab] of Object.entries(map)) {
        if (lab.language === 'SQLite') out.push({ scope: track, title, lab });
      }
    }
    return out;
  })()`);
  assert.equal(extraSqlLabs.length, 8);

  for (const { scope, title, lab } of extraSqlLabs) {
    for (let i = 0; i < lab.cases.length; i++) {
      const [seed, exp] = lab.cases[i];
      const res = await execSql(lab.schema, seed, lab.solution);
      assert.equal(res.error, undefined, `SQL solution error ${scope}::${title}: ${res.error}`);
      assert.equal(JSON.stringify(res.result), JSON.stringify(exp), `SQL solution mismatch ${scope}::${title} case ${i + 1}`);
    }
    let starterPassedAll = true;
    for (const [seed, exp] of lab.cases) {
      const res = await execSql(lab.schema, seed, lab.starter);
      if (res.error || JSON.stringify(res.result) !== JSON.stringify(exp)) { starterPassedAll = false; break; }
    }
    assert.equal(starterPassedAll, false, `SQL starter unexpectedly passed all cases for ${scope}::${title}`);
  }

  // 3. All 7 EXTRA_NODE_EXERCISES executed inside node-runner VM
  const executeNodeModule = run('executeNodeModule');
  const gradeNodeTestCase = run('gradeNodeTestCase');
  const extraNodeLabs = run('EXTRA_NODE_EXERCISES');
  assert.equal(Object.keys(extraNodeLabs).length, 7);

  const evalInContext = (code, scope) => vm.runInNewContext(code, Object.assign({
    Object, Array, Map, Set, WeakMap, WeakSet, Date, RegExp, Math, JSON,
    String, Number, Boolean, Symbol, Promise, Error, TypeError, SyntaxError, RangeError,
    URL, URLSearchParams, TextEncoder, TextDecoder, Uint8Array, ArrayBuffer, setTimeout, clearTimeout, queueMicrotask,
    parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent
  }, scope), { filename: 'extra-node-lab.js' });

  for (const [title, lab] of Object.entries(extraNodeLabs)) {
    for (let i = 0; i < lab.cases.length; i++) {
      const reply = await executeNodeModule(lab.solution, lab.cases[i], { evalInContext, timeoutMs: 250 });
      const grade = gradeNodeTestCase(reply, lab.cases[i]);
      assert.equal(grade.passed, true, `Extra Node solution failed ${title} case ${i + 1}: ${grade.failures.join('; ')}`);
    }
    let starterPassedAll = true;
    for (const tc of lab.cases) {
      const reply = await executeNodeModule(lab.starter, tc, { evalInContext, timeoutMs: 250 });
      const grade = gradeNodeTestCase(reply, tc);
      if (!grade.passed) { starterPassedAll = false; break; }
    }
    assert.equal(starterPassedAll, false, `Extra Node starter unexpectedly passed for ${title}`);
  }
});

test('framework-runners.js generalizes arbitrary Vue, Svelte, Angular, and Lit templates/expressions without eval', () => {
  const { run } = loadCurriculumContext();
  const evaluateFrameworkSnippet = run('evaluateFrameworkSnippet');
  const evaluateFrameworkInFrameHtml = run('evaluateFrameworkInFrameHtml');
  const evalInVm = code => vm.runInNewContext(code, {
    console, Object, Array, Map, Set, JSON, Math, String, Number, Boolean, Promise, Error,
    CustomEvent: globalThis.CustomEvent, Event: globalThis.Event
  });

  // Vue: v-model + v-for + @click + v-if + filter expression
  const vueRes = evaluateFrameworkSnippet({
    framework: 'vue',
    source: `<script setup>
import { ref, computed } from "vue";
const count = ref(2);
const filter = ref("a");
const items = [{ name: "Alpha" }, { name: "Beta" }, { name: "Css" }];
const matches = computed(() => items.filter(x => x.name.toLowerCase().includes(filter.value.toLowerCase())));
</script>
<template>
  <button @click="count += 3">Count: {{ count * 10 }}</button>
  <input v-model="filter">
  <p v-if="matches.length > 0">Matches: {{ matches.length }}</p><p v-else>Empty</p>
  <ul><li v-for="item in matches">{{ item.name.toUpperCase() }}</li></ul>
</template>`,
    interactions: [{ action: 'click', selector: '[data-fw-click="0"]' }],
    evaluate: evalInVm
  });
  assert.equal(vueRes.error, undefined);
  assert.match(vueRes.html, /Count: 50/);
  assert.match(vueRes.html, /Matches: 2/);
  assert.match(vueRes.html, /ALPHA.*BETA/s);

  // Svelte: balanced $state/$derived + multiple onclick buttons + {#if}/{:else} + {expr}
  const svelteRes = evaluateFrameworkSnippet({
    framework: 'svelte',
    source: `<script>
  let nums = $state([1, 2].map(x => x + 1));
  let step = $state(1);
  let total = $derived((step ?? 0) * 100);
</script>
<button onclick={() => step += 2}>Inc</button>
<button onclick={() => step = 0}>Zero</button>
{#if step > 1}<p>High: {total + nums[0]}</p>{:else}<p>Low</p>{/if}`,
    interactions: [{ action: 'click', selector: '[data-fw-click="0"]' }],
    evaluate: evalInVm
  });
  assert.equal(svelteRes.error, undefined);
  assert.match(svelteRes.html, /High: 302/);

  // Angular: @if/@else + (click) + {{ expr }} + #ref input
  const ngRes = evaluateFrameworkSnippet({
    framework: 'angular',
    source: `count = signal(4);
<button (click)="count.set(count() + 2)">Inc</button>
@if (count() > 5) { <p>Over: {{ count() * 2 }}</p> } @else { <p>Under</p> }`,
    interactions: [{ action: 'click', selector: '[data-fw-click="0"]' }],
    evaluate: evalInVm
  });
  assert.equal(ngRes.error, undefined);
  assert.match(ngRes.html, /Over: 12/);

  // Ensure zero eval / Function introduced inside generated iframe HTML
  const frameHtml = evaluateFrameworkInFrameHtml({
    framework: 'vue',
    source: '<script setup>const n = ref(1);</script><template><p>{{ n * 3 }}</p></template>',
    runId: 1
  });
  assert.doesNotMatch(frameHtml, /\bnew\s+Function\b|\beval\s*\(/);
});

test('node-runner.js supports multi-declarator exports, export { a, b as alias }, and lab env/argv/pathMode defaults', async () => {
  const { run } = loadCurriculumContext();
  const executeNodeModule = run('executeNodeModule');
  const evalFn = (c, s) => vm.runInNewContext(c, Object.assign({ Object, Array, String, Number, Boolean, Error, JSON, Promise, process: s.process }, s));

  const expReply = await executeNodeModule(
    'import { a, b, renamedB } from "./mod.js";\nexport default [a, b, renamedB];',
    { files: { './mod.js': 'export const a = 1, b = 2;\nexport { a, b as renamedB };' } },
    { evalInContext: evalFn, timeoutMs: 250 }
  );
  assert.equal(expReply.error, undefined);
  assert.equal(JSON.stringify(expReply.result), '[1,2,2]');

  // Verify executeNodeModule honours case/lab argv and env
  const runReply = await executeNodeModule(
    'export default process.env.ORBIT_MODE + ":" + process.argv[2];',
    { env: { ORBIT_MODE: 'prod' }, argv: ['node', 'app.js', '--check'] },
    { evalInContext: evalFn, timeoutMs: 250 }
  );
  assert.equal(runReply.result, 'prod:--check');
});

test('Java: every example and every combination of gap choices has a recorded run of the current code', () => {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], createBrowserStubs());
  const { runs, topics, exercises } = JSON.parse(run(`JSON.stringify({
    runs: javaRuns,
    topics: javaTrack.topics.map(t => [t.title, t.parts.find(p => p.kind === 'code').text]),
    exercises: Object.entries(javaExercises).map(([title, x]) => ({ title, right: x.right.join(''), source: JSON.stringify([x.code, x.gaps]),
      holes: new Set(x.code.match(/\\{\\{\\d\\}\\}/g)).size, gaps: x.gaps.length, lab: topicLab('java', title), picks: javaPicks(x).map(p => p.join('')),
      texts: Object.fromEntries(Object.entries(javaRuns.exercises[title].runs).map(([p, r]) => [p, javaRunText(r)])) }))
  })`));
  assert.deepEqual(exercises.map(x => x.title), topics.map(([title]) => title), 'one exercise per lesson, in order');
  for (const [title, code] of topics) {
    assert.equal(runs.examples[title].hash, codeHash(code), `${title} changed. Run: node tools/record-traces.mjs`);
    assert.ok(runs.examples[title].out, title);
  }
  for (const x of exercises) {
    assert.equal(runs.exercises[x.title].hash, codeHash(x.source), `${x.title} changed. Run: node tools/record-traces.mjs`);
    assert.equal(x.holes, x.gaps, x.title);
    assert.deepEqual(Object.keys(x.texts).sort(), x.picks.sort(), x.title);
    assert.notEqual(x.lab.starter, x.lab.solution, x.title);
    // Only the right choices reach the goal, so the starting choices do not.
    assert.deepEqual(x.picks.filter(p => x.texts[p] === runs.exercises[x.title].runs[x.right].out), [x.right], x.title);
  }
});
