# Phase 1 Task 2 Brief: Sandbox `bindTypedPlayground` with CSP and Cached Blob React Runtime

## Goal
Eliminate the unsandboxed iframe security gap in `code-recorder.js` (`bindTypedPlayground`) by enforcing `<iframe sandbox="allow-scripts">` and strict CSP, while loading `vendor/react/*.js` via parent-fetched Blob URLs (`blob:`) and binding message listeners cleanly with `AbortSignal`.

## Files
- Modify: `code-recorder.js:198-258`
- Create: `tests/core.test.mjs`

## Interfaces
- Consumes: `vendor/react/react.production.min.js`, `vendor/react/react-dom.production.min.js`, `compileTypedSource` (`code-recorder.js:163`), `createCodeRecorder` (`code-recorder.js:15`).
- Produces in `code-recorder.js`:
  - `loadReactBlobUrls()` -> cached `Promise<[string, string]>` fetching `vendor/react/react.production.min.js` and `vendor/react/react-dom.production.min.js` into `blob:` URLs (clears cache on rejection so retries work).
  - `typedFrameSrcdoc({ js, jsx, hook, runId, componentName, reactBlobUrls })` -> pure string returning HTML `srcdoc` containing CSP `<meta>`, `#typed-root`, `#typed-console`, and bootstrap script using `reactBlobUrls` when `jsx` is true.
  - Updated `bindTypedPlayground(source, jsx, key, options = {})` where `options.signal` (`AbortSignal`) is forwarded to `window.addEventListener('message', ..., options.signal ? { signal: options.signal } : undefined)` and `frame.setAttribute('sandbox', 'allow-scripts')`.

## Requirements & TDD Steps
1. **RED:** Create `tests/core.test.mjs` loading `code-recorder.js` (via `loadCurriculumContext` or `vm`) and testing:
   - `typedFrameSrcdoc` emits exact CSP: `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">`.
   - With `jsx: true` and `reactBlobUrls: ['blob:http://localhost/react', 'blob:http://localhost/react-dom']`, generated `srcdoc` references the `blob:` URLs, never relative `vendor/react/` paths, and escapes `</script` inside user JS (`</script>` in code becomes `<\/script>` or JSON-escaped safely).
   - `bindTypedPlayground` sets `sandbox="allow-scripts"` on the created `iframe` and cleans up its `message` listener when `AbortController.abort()` fires.
2. Run `node --test tests/core.test.mjs` and confirm it FAILS (`typedFrameSrcdoc is not defined`).
3. **GREEN:** Implement `loadReactBlobUrls`, `typedFrameSrcdoc`, and update `bindTypedPlayground` in `code-recorder.js`.
   - Keep `componentName` regex extraction (`code.value.match(/export\s+(?:default\s+)?(?:function|class|const|let|var)\s+(\w+)/)?.[1] || code.value.match(/export\s*\{\s*(\w+)/)?.[1] || 'default'`) intact (passing it to `typedFrameSrcdoc`).
   - Preserve exact existing `#typed-code`, `[data-typed-run]`, `[data-typed-status]`, `[data-typed-output]`, `[data-typed-result]`, `[data-typed-runner]` selectors and `postMessage` payload shapes (`typed-trace`, `typed-console`, `typed-error`, `typed-done`).
4. Run `node --test tests/core.test.mjs tests/curriculum.test.mjs` and `node build-site.mjs` and verify ALL tests pass cleanly.

## Global Constraints
- Never run learner code in an unsandboxed iframe or parent window; all preview iframes use `sandbox="allow-scripts"` and strict CSP.
- Pure static `dist/`, zero new npm dependencies.
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write full report to `.superpowers/sdd/orbit-school-a-to-d/phase1-task2-report.md`.
