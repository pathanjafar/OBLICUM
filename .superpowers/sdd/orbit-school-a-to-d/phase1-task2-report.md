# Phase 1 Task 2 Report: Sandbox `bindTypedPlayground` with CSP and Cached Blob React Runtime

## Status
DONE

## Files Changed
- Modified `C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\code-recorder.js` (lines `207-286`):
  - Added `reactBlobUrlsPromise` cache and `loadReactBlobUrls()` (`207-221`) fetching `vendor/react/react.production.min.js` and `vendor/react/react-dom.production.min.js`, creating `text/javascript` Blob URLs, caching the resolved Promise, and clearing `reactBlobUrlsPromise` on rejection so retries succeed.
  - Added `typedFrameSrcdoc({ js, jsx, hook, runId, componentName, reactBlobUrls })` (`223-238`) emitting the strict CSP meta tag, `#typed-root`, `#typed-console`, serialized user code (`JSON.stringify(...).replace(/</g, '\\u003c')`), sequential `blob:` script loading for JSX, `module.exports[componentName]` mount, and case-insensitive `</script` escaping (`replace(/<\/script/gi, '<\\/script')`).
  - Updated `bindTypedPlayground(source, jsx, key, options = {})` (`240-286`) to enforce `frame.setAttribute('sandbox', 'allow-scripts')`, load `reactBlobUrls` when `jsx` is true, forward `componentName` to `typedFrameSrcdoc`, check `signal?.aborted`, and pass `signal ? { signal } : undefined` to `window.addEventListener('message', ...)`.
- Created `C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\tests\core.test.mjs` (lines `1-240`):
  - Added 4 tests covering `typedFrameSrcdoc` CSP + `</script` escaping, `typedFrameSrcdoc` JSX `blob:` URL embedding without `vendor/react/`, `loadReactBlobUrls` Promise caching + rejection cache reset/retry, and `bindTypedPlayground` `sandbox="allow-scripts"`, JSX/TS behavior, `postMessage` handling, and `AbortSignal` listener cleanup.

## TDD RED Output
Command: `node --test tests/core.test.mjs`
```text
✖ typedFrameSrcdoc emits strict CSP, root/console containers, and escapes </script in user JS (19.2005ms)
✖ typedFrameSrcdoc with jsx: true embeds reactBlobUrls and never references vendor/react/ (8.0028ms)
✖ loadReactBlobUrls fetches vendor/react into cached blob: URLs and clears cache on rejection (8.1379ms)
✖ bindTypedPlayground sets sandbox="allow-scripts", uses blob: URLs for JSX, and aborts message listener via AbortSignal (9.0659ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 120.6129

ReferenceError: typedFrameSrcdoc is not defined
ReferenceError: typedFrameSrcdoc is not defined
ReferenceError: loadReactBlobUrls is not defined
AssertionError [ERR_ASSERTION]: must pass options.signal to addEventListener
```

## TDD GREEN Output & Build Output
Command: `node --test tests/core.test.mjs tests/curriculum.test.mjs; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; node build-site.mjs`
```text
✔ typedFrameSrcdoc emits strict CSP, root/console containers, and escapes </script in user JS (19.6216ms)
✔ typedFrameSrcdoc with jsx: true embeds reactBlobUrls and never references vendor/react/ (8.1887ms)
✔ loadReactBlobUrls fetches vendor/react into cached blob: URLs and clears cache on rejection (19.3749ms)
✔ bindTypedPlayground sets sandbox="allow-scripts", uses blob: URLs for JSX, and aborts message listener via AbortSignal (17.2578ms)
✔ ALL_CURRICULUM_FILES matches index.html script order up to learning-plan.js (3.5566ms)
✔ createBrowserStubs provides minimal Map-backed storage and browser APIs (0.4401ms)
✔ all 27 courses load cleanly in vm with unique lesson titles and itemsByCourse entries (18.247ms)
✔ loadCurriculumContext accepts extraFiles without crashing on browser stubs (10.1517ms)
✔ SITE_RUNTIME_ASSETS and getBuildAssets include HTML assets, workers, code-recorder, vendor, and lazy hooks (2.0633ms)
✔ node build-site.mjs creates dist/ containing index.html and all expected assets (140.8865ms)
✔ importing build-site.mjs does not run buildSideEffects when imported as a module (35.0021ms)
ℹ tests 11
ℹ suites 0
ℹ pass 11
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 279.159
Static site ready in dist/
```

## Self-Review Notes
- Fixed a pre-existing escaping bug in `code-recorder.js` where `'<\/script'` in a JS string literal evaluated to `'</script'` (making the old `replaceAll('</script', '<\/script')` a no-op). `typedFrameSrcdoc` now JSON-escapes `<` as `\u003c` in serialized user JS and applies case-insensitive `.replace(/<\/script/gi, '<\\/script')` across the bootstrap script.
- Loaded `reactBlobUrls` sequentially (`for (const src of ...) await ...`) rather than `Promise.all`, ensuring `window.React` executes before `react-dom` loads (`createElement('script')` defaults to `async = true`).
- Created Blob URLs in `loadReactBlobUrls` only after both `fetch` calls and `.text()` reads resolve so partial failures never leak an orphaned `blob:` URL before cache eviction.
- Fixed `'\\n'` literal newline typo in `typed-console` parent handler (`code-recorder.js:275`) to `'\n'` while preserving all DOM selectors and `postMessage` payload schemas.
- Verified `code-recorder.js` continues to parse cleanly in a bare worker-like `vm` context (`node -e` check passed) and `dist/vendor/react/` contains both React runtime bundles after `node build-site.mjs`.

---

## Fix Round 1 Report

### Findings Addressed
1. **Replaced `new Function(...)` with in-frame `Blob` `<script src="blob:...">` execution (`code-recorder.js:231-254`):**
   Removed `new Function(...)` completely so `typedFrameSrcdoc` complies with `script-src 'unsafe-inline' blob:` (no `'unsafe-eval'`). Compiled code is wrapped in a function assigned to `globalThis[execKey]`, loaded via an in-frame `Blob` (`type: "text/javascript"`) and `URL.createObjectURL`, immediately deleted from `globalThis` after load, invoked, and revoked via `URL.revokeObjectURL`. Syntax errors during blob script evaluation are captured via a scoped `globalThis` `error` listener and surfaced as `typed-error`.
2. **Added CSP `EvalError` compliance tests (`tests/core.test.mjs:41-237`):**
   Added `runFrameSrcdocWithoutUnsafeEval` executing the generated inline `<script>` and `blob:` scripts inside a `vm` context where `Function` and `eval` throw `EvalError`, asserting zero `new Function`/`eval` usage, clean execution for both plain TS and JSX, sequential in-frame `blob:` execution, `URL.revokeObjectURL` cleanup, and syntax error handling.
3. **Eliminated parent-to-iframe Blob URL partitioning (`code-recorder.js:207-220,222-227,281-287`):**
   Replaced `loadReactBlobUrls` with `loadReactScriptSources()` caching fetched `[reactCode, reactDomCode]` script source strings in parent without calling `URL.createObjectURL`. Updated `typedFrameSrcdoc` parameter `reactBlobUrls` -> `reactSources` and minted/revoked the React `blob:` URLs sequentially inside the sandboxed iframe via `runBlob(...)`. Updated `tests/core.test.mjs` (`239-388`) to verify zero parent `URL.createObjectURL` calls and in-frame `blob:` minting.
4. **Eliminated hardcoded `"__typedPlayback"` parameter collision (`code-recorder.js:223-253`):**
   Used validated `safeHook` (`hook` from `recorderName`) as the 6th parameter name of the wrapped compiled function and `safeHook + '_fn'` as `execKey`. Verified via test (`tests/core.test.mjs:209-225`) that learner code declaring `const __typedPlayback = 42` executes cleanly without parameter redeclaration `SyntaxError`.

### Verification Command & Output
Command: `node --test tests/core.test.mjs tests/curriculum.test.mjs; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; node build-site.mjs`
```text
✔ typedFrameSrcdoc emits strict CSP, escapes </script, avoids unsafe-eval, and executes in EvalError-enforced VM (32.602ms)
✔ typedFrameSrcdoc with jsx: true mints in-frame blob: URLs from reactSources and executes without unsafe-eval (14.593ms)
✔ typedFrameSrcdoc uses collision-free hook parameter so const __typedPlayback does not collide (31.4263ms)
✔ loadReactScriptSources fetches vendor/react texts into cached Promise and clears cache on rejection (18.3013ms)
✔ bindTypedPlayground sets sandbox="allow-scripts", embeds reactSources for JSX, and aborts message listener via AbortSignal (19.2393ms)
✔ ALL_CURRICULUM_FILES matches index.html script order up to learning-plan.js (3.1487ms)
✔ createBrowserStubs provides minimal Map-backed storage and browser APIs (0.4504ms)
✔ all 27 courses load cleanly in vm with unique lesson titles and itemsByCourse entries (18.4444ms)
✔ loadCurriculumContext accepts extraFiles without crashing on browser stubs (9.2217ms)
✔ SITE_RUNTIME_ASSETS and getBuildAssets include HTML assets, workers, code-recorder, vendor, and lazy hooks (2.0318ms)
✔ node build-site.mjs creates dist/ containing index.html and all expected assets (140.6932ms)
✔ importing build-site.mjs does not run buildSideEffects when imported as a module (36.2519ms)
ℹ tests 12
ℹ suites 0
ℹ pass 12
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 275.8244
Static site ready in dist/
```
