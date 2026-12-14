# Phase 3 Task 1 Report: TypeScript Ambient `.d.ts`, Virtual Module Shims & Strict TSX Checking

## Summary
Implemented ambient `.d.ts` declarations, smart snippet preambles, multi-file/top-level wrapper preparation, runtime module shims, strict `ts.createProgram` type-checking for both `.ts` and `.tsx`/`.jsx` in `typescript-worker.js`, and upgraded `code-recorder.js` (`compileTypedSource`, `typedFrameSrcdoc`, `bindTypedPlayground`) plus PWA/build/test harness wiring. All 40 tests across `tests/labs.test.mjs`, `tests/core.test.mjs`, and `tests/curriculum.test.mjs` pass, and `node build-site.mjs` outputs a clean static build in `dist/`.

## Files Changed
- Created [ts-shims.js](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/ts-shims.js) (lines 1–1062)
  - `TS_AMBIENT_LIB` (lines 4–413): `playground-dom.d.ts`, `playground-react.d.ts`, and `playground-modules.d.ts` covering DOM/Fetch/Storage/URL/Response, React 18 JSX/hooks/events, and module declarations for `react`, `react-dom/client`, `react-router-dom`, `@tanstack/react-query`, `zustand`, `zustand/middleware`, `zod`, `react-hook-form`, `@hookform/resolvers/zod`, `@testing-library/react`, `@testing-library/user-event`, `@/lib/db`, `@/components/ui/button`, `@/components/ui/dialog`, and `@/components/ui/card`.
  - `buildAmbientPreamble` (lines 433–554): conditionally injects `Lead`/`LeadStatus` only when not declared locally in `source`, plus `req`/`res`, NestJS/TypeORM decorators, unimported React hooks/router components, `test`/`vi`/`expect`, snippet UI/data helpers, `db` when missing in split files, and empty `declare module` stubs for `declare global` augmentation snippets.
  - `splitMultiFileSnippet`, `inspectTopLevelControlFlow`, `prepareTypeScriptCompilation` (lines 556–698): splits multi-section snippets (`// LeadCard.jsx` + `// App.jsx`, `// app/leads/page.tsx` + `LeadFilter.tsx` + `route.ts`), wraps top-level `await` / `return` safely with `lineOffset` / `importEndLine` tracking, adds `export {};` for `declare global` scripts, and supplies virtual stub files for relative imports (`./NewLeadForm`, `./pages/ReportsPage`, etc.).
  - `createRuntimeModuleShims` & `RUNTIME_MODULE_SHIMS` (lines 704–1062): CSP-safe (zero `eval`/`new Function`) runtime shims for `require(name)` inside the sandboxed iframe.
- Modified [typescript-worker.js](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/typescript-worker.js) (lines 1–88)
  - Loads `ts-shims.js` via `importScripts`, caches `vendor/typescript/standard-library.json`, runs `ts.createProgram` with `strict: true`, `jsx: ts.JsxEmit.React`, `allowJs: true`, `experimentalDecorators: true`, `skipLibCheck: true`, `types: []` for both `.ts` and `.tsx`/`.jsx` (toggling `strictPropertyInitialization` off only for `@Entity`/`@Column`/`@PrimaryGeneratedColumn` TypeORM decorator snippets), maps diagnostic and trace line numbers back through `adjustLine`, and posts `{ code, map, diagnostics }` or `{ line, error }`.
- Modified [code-recorder.js](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/code-recorder.js) (lines 163–419)
  - Added `loadTsShims` (lines 163–173) for lazy browser loading without altering `LAZY_CURRICULUM_SCRIPTS`.
  - Updated `compileTypedSource` (lines 175–198) to forward `{ files, ambientPreamble, allowTopLevelReturn, expectError }` and terminate the worker on `signal` abort.
  - Updated `typedFrameSrcdoc` (lines 253–347) to embed `createRuntimeModuleShims` in the CSP-safe inline script, resolve all shimmed modules in `require(name)`, supply guarded snippet/test globals (`test`, `vi`, `expect`, hooks, router/UI helpers), and support `autoWrapReact` (mounting exported components or rendering test `PASS`/`FAIL` summaries).
  - Updated `bindTypedPlayground` (lines 382–398) to pass `{ signal }`, await `loadTsShims()`, and pass `autoWrapReact: jsx`.
- Modified [sw.js](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/sw.js) (lines 44–47): added `'ts-shims.js'` to `SHELL_ASSETS`.
- Modified [build-site.mjs](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/build-site.mjs) (lines 14–16): added `'ts-shims.js'` to `SITE_RUNTIME_ASSETS`.
- Modified [tests/helpers/load-site.mjs](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/helpers/load-site.mjs) (lines 281–287): loads `'ts-shims.js'` immediately before `'code-recorder.js'` in `loadCurriculumContext` (preserving `ALL_CURRICULUM_FILES` parity with `LAZY_CURRICULUM_SCRIPTS`).
- Created [tests/labs.test.mjs](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/labs.test.mjs) (lines 1–328): worker-harness and iframe-VM tests covering all 15 `roadmap-typescript` topics, all 21 `roadmap-react` topics, runtime `require(...)` shims, `autoWrapReact` test execution, and `compileTypedSource` option forwarding + `AbortSignal` termination.

## TDD RED Output
Command: `node --test tests/labs.test.mjs`
Result: 4 failing tests (0 passing):
- `roadmap-typescript: 4 intentional error snippets report accurate TypeScript diagnostics` -> `ENOENT: no such file or directory, open '...\\ts-shims.js'`
- `roadmap-typescript: all 10 valid .ts snippets compile cleanly and tsconfig parses as JSON` -> `ENOENT: no such file or directory, open '...\\ts-shims.js'`
- `roadmap-react: all 21 snippets compile with zero pre-emit diagnostics under strict TSX` -> `ENOENT: no such file or directory, open '...\\ts-shims.js'`
- `typedFrameSrcdoc resolves shimmed modules inside EvalError-enforced VM without throwing legacy React-only error` -> `unexpected typed-error: [{"kind":"typed-error","id":42,"line":1,"error":"This preview only includes React and React DOM."}]`

## TDD GREEN & Build Output
Command: `node --test tests/labs.test.mjs tests/core.test.mjs tests/curriculum.test.mjs; if ($LASTEXITCODE -eq 0) { node build-site.mjs }`
Result:
- `tests 40`, `pass 40`, `fail 0`, `duration_ms 3341.0286`
  - `tests/labs.test.mjs`: 5/5 passing (4 intentional TS errors at exact lines 6, 20, 10, 7; 10 valid TS snippets + 1 JSON tsconfig; all 21 React snippets under strict TSX; shimmed `require(...)` in `EvalError`-enforced VM; `autoWrapReact` test runner + `compileTypedSource` abort/options).
  - `tests/core.test.mjs`: 28/28 passing.
  - `tests/curriculum.test.mjs`: 7/7 passing.
- `node build-site.mjs`: `Static site ready in dist/` (`dist/ts-shims.js`, `dist/typescript-worker.js`, `dist/code-recorder.js`, `dist/sw.js` verified present).

## Self-Review Notes
- `roadmap-content.js` remained untouched (all 15 TS and 21 React snippets verified verbatim).
- Kept `ALL_CURRICULUM_FILES` and `LAZY_CURRICULUM_SCRIPTS` lengths unchanged so existing boot-budget invariants remain intact; `ts-shims.js` loads automatically in `loadCurriculumContext` and lazily via `loadTsShims()` in the browser.
- Avoided cross-realm intrinsic mismatches in `tests/labs.test.mjs` worker VM by letting `vm.createContext` construct its own `Object`/`Array`/`RegExp`/`JSON` intrinsics.
- Verified zero `eval`, zero `new Function`, and proper `</script` escaping inside `typedFrameSrcdoc` under CSP.
