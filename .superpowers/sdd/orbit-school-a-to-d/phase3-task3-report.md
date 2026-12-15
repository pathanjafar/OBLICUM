# Phase 3 Task 3 Report: Graded Practice Labs for TypeScript, React & Frontend Frameworks

## Status
`DONE`

## Summary of Changes

### New Files
- `ts-react-labs.js` (1020 lines)
  - Lines 3–305: `tsExercises` — 18 graded TypeScript labs covering all 15 `roadmap-typescript` topics plus the 3 `typescript` catalog lessons (`Narrow a result before using it`, `Preserve types through a lookup`, `Validate data at a boundary`), including `mode: 'tsconfig'` for `tsconfig and strict mode` (validating JSON strict flags and compiling TS probes with `strict` and `noUncheckedIndexedAccess`).
  - Lines 307–617: `reactExercises` — 27 graded React labs covering all 21 `roadmap-react` topics plus all 6 `react` / `react-advanced` catalog lessons with DOM interaction/text/count `assertions`.
  - Lines 626–747: `runTsSolutionCheck` & `buildReactAssertionRunnerScript` — Node-testable TS/tsconfig checker and CSP-safe DOM assertion runner script (zero `eval`/`new Function`).
  - Lines 749–829: `runTsLabCase` & `runReactLabCase` — CSP-safe `sandbox="allow-scripts"` iframe runners using `compileTypedSource`, `loadReactScriptSources`, and `typedFrameSrcdoc`.
  - Lines 831–1020: `tsLabMarkup`, `reactLabMarkup`, `bindTsLab`, `bindReactLab` — playground UI, draft persistence, playback tracing, snapshot sharing, and AbortSignal cleanup.
- `framework-runners.js` (1736 lines)
  - Lines 16–395: `frameworkExercises` & `frameworkLab(courseSlug, title)` — 21 graded labs across `angular` (3), `angular-advanced` (3), `vue` (3), `svelte` (3), `solidjs` (3), `lit` (3), and `web-frameworks-seminar` (3).
  - Lines 407–689: `stripTsSyntax`, `transpileSimpleJsx`, `transformFrameworkSource` — pure-JS source transforms for Angular signals/`@for`/`@empty`, Vue `ref`/`computed`/`defineStore`/`v-model`/`v-for`/`useRoute`, Svelte 5 `$state`/`$derived`/`bind:value`/`onclick`/route `load`, SolidJS `createSignal`/`createMemo`/`Show`/`For` JSX, Lit `LitElement`/`html`/`css`/`CustomEvent`, and Frameworks Seminar side-by-side comparisons.
  - Lines 691–1328: `createFrameworkMicroRuntime` & `createFrameworkMicroRuntimeSource` — deterministic simulated micro-runtimes clearly labeled `"Simulated <Framework> micro-runtime"`.
  - Lines 1330–1668: `createSimDomContainer`, `evaluateFrameworkSnippet` (Node-testable synchronous VM evaluator), and `evaluateFrameworkInFrameHtml` (CSP-safe `sandbox="allow-scripts"` iframe loader using `Blob` + `<script src="blob:...">` with zero `new Function` or `eval`).
  - Lines 1670–1736: `frameworkLabMarkup` & `bindFrameworkLab`.

### Modified Files
- `roadmap-labs.js` (254 lines): lines 58–77 & 187–194 — extended `topicLab`, added `courseLab(courseSlug, title)`, and wired `tsLabMarkup`/`reactLabMarkup`/`frameworkLabMarkup` and `bindTsLab`/`bindReactLab`/`bindFrameworkLab` into `labMarkup` and `bindTopicLab`.
- `roadmap.js` (196 lines): line 103 — display `lab.task` on Practice step for Python, React, and `tsconfig` labs.
- `lesson-teaching.js` (613 lines): lines 486–488 (`if (!signal?.aborted)` guard in `bindJsPreview` `finally`) and lines 549–552 (`&& source` guards on `tsx`/`ts` plus framework `workedSource` fallback branches).
- `player.js` (400 lines): lines 101–115 (`lessonSteps` attaches `lab = courseLab(c.slug, unit.title)` on `Practice` while preserving `quiz`, `expected`, `task`, `challenge`, `notes`, `workspace`) and line 229 (binds framework playgrounds on Theory steps when no `exampleLab` is present).
- `code-recorder.js` (464 lines): lines 201, 270–273, 353–354, 372–376 — forwarded `compilerOptions` in `compileTypedSource`; added `courses` to `__previewProps` and `__def` stubs for `CourseRow`, `Rows`, `expensiveFilter`, `rows`, `query`, `theme`.
- `typescript-worker.js` (92 lines): lines 16–36 — accepted optional `compilerOptions` overrides (mapping string `target` values to `ts.ScriptTarget`) for `tsconfig and strict mode` probe compilation.
- `router.js` (330 lines): lines 16–17 & 41–42 — registered `ts-react-labs.js` and `framework-runners.js` in `LAZY_CURRICULUM_SCRIPTS` and `SCRIPT_LOADED_PROBES` before `roadmap-labs.js` and `player.js`.
- `sw.js` (223 lines): lines 36–37 — added `ts-react-labs.js` and `framework-runners.js` to `SHELL_ASSETS`.
- `build-site.mjs` (145 lines): lines 39–40 — added `ts-react-labs.js` and `framework-runners.js` to `SITE_RUNTIME_ASSETS`.
- `tests/helpers/load-site.mjs` (299 lines): lines 28–29 — added `ts-react-labs.js` and `framework-runners.js` to `ALL_CURRICULUM_FILES`.
- `tests/labs.test.mjs` (792 lines): lines 13 & 42 (`compilerOptions` forwarding in `compileInTsWorkerHarness`) and lines 506–792 (added RED->GREEN tests for `tsExercises`, `reactExercises`, and `frameworkExercises`).
- `tests/curriculum.test.mjs` (389 lines): lines 338–389 (added RED->GREEN test asserting Theory `workedSource` AND Practice `.lab` for all 7 framework courses, `typescript`, `react`, `react-advanced`, `roadmap-typescript`, and `roadmap-react`).
- `tests/core.test.mjs` (3334 lines): line 1366 (updated `LAZY_CURRICULUM_SCRIPTS.length` expectation from `20` to `22`).

## TDD RED Evidence
Command:
```powershell
node --test tests/labs.test.mjs tests/curriculum.test.mjs
```
Output (exited with code 1; 16 pass, 4 fail):
- `Theory workedSource AND Practice step .lab exist for all 7 framework courses...`: `AssertionError [ERR_ASSERTION]: angular "Calculate a value from a signal" must have Practice step .lab`
- `tsExercises covers all 18 TypeScript labs...`: `ReferenceError: tsExercises is not defined`
- `reactExercises covers all 27 React labs...`: `ReferenceError: reactExercises is not defined`
- `frameworkExercises covers all 21 framework lessons...`: `ReferenceError: frameworkExercises is not defined`

## TDD GREEN & Build Evidence
Command:
```powershell
node --test tests/labs.test.mjs tests/curriculum.test.mjs tests/core.test.mjs; if ($LASTEXITCODE -eq 0) { node build-site.mjs }
```
Output (exited with code 0):
- `tests 48`, `pass 48`, `fail 0`, `duration_ms 8986.2202`
- `Static site ready in dist/`
- Verified `dist/ts-react-labs.js` and `dist/framework-runners.js` exist (`True`).
- Verified zero `\beval\s*\(` or `\bnew\s+Function\b` matches in `ts-react-labs.js` and `framework-runners.js`.

## Self-Review Notes
- All 18 TS labs, 27 React labs, and 21 Framework labs are wired cleanly into `courseLab`, `topicLab`, `player.js`, and `lesson-teaching.js`, with existing `quiz`, `expected`, and `task` properties preserved.
- `framework-runners.js` uses `Blob` + `<script src="blob:...">` inside `sandbox="allow-scripts"` CSP iframes (`default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'`) and explicitly labels every simulated runtime (`Simulated <Framework> micro-runtime`).
- All browser event listeners respect `AbortSignal` cleanup on SPA route navigation, and `#lab-code` preserves snapshot sharing and draft persistence compatibility.

---

## Fix Round 1 (2026-12-14)

### Fixes Applied
1. **`framework-runners.js:1088` (`renderSvelte`)**: Changed cleared numeric input value from `null` to `undefined` (`ctx.stateVars[varName].value = str === "" ? undefined : Number(str);`) so `svelte::Bind a numeric input`'s starter (`seats * price`) evaluates to `NaN` when cleared and fails assertions, while the solution (`(seats ?? 0) * price`) coalesces `undefined` to `0` and passes all assertions.
2. **`framework-runners.js:1535-1668` (`evaluateFrameworkInFrameHtml`)**:
   - Wrapped `payloadJs` execution and assertion loop in `try { ... } catch (err)` posting `{ kind: "fw-error", id, error }`.
   - Attached a temporary `error` listener (`globalThis.addEventListener("error", onSyntax)`) in `bootstrap` before appending the `Blob` `<script>`, cleaning up on `onload`/`onerror` and posting `fw-error` if a syntax/parse error occurs while loading the blob script.
3. **`tests/labs.test.mjs:793-937`**:
   - Added assertion verifying `svelte::Bind a numeric input` starter fails on cleared input while its solution passes.
   - Added `evaluateFrameworkInFrameHtml posts fw-error cleanly on syntax and runtime errors inside EvalError-enforced VM` verifying both runtime errors and blob syntax errors post `fw-error`.

### Verification (Fix Round 1)
- TDD RED (`node --test tests/labs.test.mjs`): 2 expected failures (`svelte::Bind a numeric input starter must fail on cleared input`, `expected fw-error for runtime failure, got []`).
- TDD GREEN + Build (`node --test tests/labs.test.mjs tests/curriculum.test.mjs tests/core.test.mjs; if ($LASTEXITCODE -eq 0) { node build-site.mjs }`):
  - `tests 49`, `pass 49`, `fail 0`, `duration_ms 9171.0495`
  - `Static site ready in dist/`
