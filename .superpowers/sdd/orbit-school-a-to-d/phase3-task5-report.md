# Phase 3 Task 5 Report: Node.js Virtual Sandbox Worker (`node-worker.js` & `node-runner.js`)

## Summary
Implemented an isolated Web Worker (`node-worker.js`) and Node.js sandbox runtime, ESM/CJS source transformer, 18 graded labs (`nodeExercises`), and interactive UI/HTTP Request Tester (`node-runner.js`), wired across roadmap/catalog curriculum playback, lazy script loading, service worker caching, and static build output (`dist/`).

## Files Created & Modified
- `node-runner.js` (created, 3709 lines):
  - `createVirtualNodeRuntime(options)` (L1301–L2412): virtual FS (`node:fs` / `fs`, `node:fs/promises` / `fs/promises` with `createReadStream`/`createWriteStream` async iteration, backpressure `.write()` boolean return + `once(stream, 'drain')`, `.end()` microtask `'finish'`), `node:readline` (`createInterface`), `node:path` (`posix` and `win32` modes), `node:http` (`createServer` without real sockets, `listen` immediate callback, `invokeRequest`), `express` (app, `Router()`, `express.json()`, param/query/header parsing, `.use`/HTTP method routing, `next(err)` to 4-arg error middleware, 400ms default middleware timeout resolving `{ status: 504, error: 'Middleware timed out: missing next() or response.' }`), `@prisma/client` (`PrismaClient` with in-memory `lead`, `call`, `user` CRUD + `where`/`orderBy`/`take`/`skip`/`include`/`count`), `zod`, `bcrypt`, `jsonwebtoken` (pure-JS HS256 JWT + expiry verification), `express-rate-limit`, `helmet`, `cors`, `dotenv`/`dotenv/config`, `node:stream/promises` (`pipeline`), `node:zlib` (`createGzip`), `node:events` (`EventEmitter`, `once`), `supertest`, `vitest`, and relative virtual module resolution (`./` and `../`).
  - `transformNodeSource(source)` (L1115–L1299): AST-based (with `acorn`) and fallback scanner ESM-to-CJS rewriter supporting side-effect, default, named, namespace, and combined imports plus `export default`, `export function`/`class`/`const`, `export { ... }`, and `export *`.
  - `bootNodeRuntimeSession(source, options)` (L2441–L2568) & `executeNodeModule(source, testCaseOrRequests, options)` (L2570–L2700): executes inside `evalInContext` (VM tests) or `AsyncFunction` (Worker), blocks main-thread execution when `document !== 'undefined'` without `evalInContext`, shadows `fetch`/`XMLHttpRequest`/`WebSocket`/`EventSource`, supports `instrumentJavaScript` tracing, enforces timeouts, and returns `{ result, responses, logs, files, prisma, error, line }`.
  - `gradeNodeTestCase(reply, testCase)` (L2716–L2819).
  - `nodeExercises` (L2821–L3350): 18 graded labs covering the 3 `nodejs` catalog lessons and 15 `roadmap-node` topics.
  - `nodeLabMarkup(lab)` (L3352–L3394) & `bindNodeLab(lab, key, options)` (L3430–L3709): renders `"Simulated Node.js sandbox"` label, `#lab-code`, `#lab-run`, `#lab-test`, `#lab-stop` (`worker.terminate()`), `#lab-log`, `executionPlaybackMarkup('Node.js')`, `"Share code link"`, and Request tester (`#node-req-method`, `#node-req-path`, `#node-req-body`, `#node-req-send`) for `httpInteractive` labs.
- `node-worker.js` (created, 90 lines):
  - `importScripts('vendor/acorn/acorn.js', 'code-recorder.js', 'node-runner.js')` (L2).
  - Shadows `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` on worker global scope (L4–L18).
  - Handles standard/traced runs via `executeNodeModule` (L59–L70) and stateful interactive HTTP Request tester sessions via `bootNodeRuntimeSession` + `invokeRequest` (L24–L57).
- `roadmap-labs.js` (L58–L87, L189–L200): routed `topicLab('node', title)`, `courseLab('nodejs', title)`, `labMarkup`, and `bindTopicLab` for `Node.js` labs.
- `lesson-teaching.js` (L554): added `lang === 'node'` branch in `workedSource` rendering `nodeLabMarkup`.
- `player.js` (L286–L288, L394–L408): bound `bindNodeLab` for `lang === 'node'` on Theory steps and aligned snapshot backup/starter resolution for Theory `#lab-code` steps.
- `player.css` (L220–L224): added styles for `.node-runtime-label`, `.node-request-tester`, `.node-req-row`.
- `router.js` (L18, L43): added `'node-runner.js'` to `LAZY_CURRICULUM_SCRIPTS` and `SCRIPT_LOADED_PROBES`.
- `sw.js` (L38, L49): added `'node-runner.js'` and `'node-worker.js'` to `SHELL_ASSETS`.
- `build-site.mjs` (L17, L42): added `'node-worker.js'` and `'node-runner.js'` to `SITE_RUNTIME_ASSETS`.
- `tests/helpers/load-site.mjs` (L30): added `'node-runner.js'` to `ALL_CURRICULUM_FILES`.
- `tests/core.test.mjs` (L1366): updated `LAZY_CURRICULUM_SCRIPTS.length` assertion from `22` to `23`.
- `tests/labs.test.mjs` (L1494–L1895): added tests for all 18 `nodeExercises` solutions/starters, Prisma CRUD, JWT auth flow, POSIX vs Win32 paths, stream sums, negative checks (504 middleware timeout, main-thread execution block, worker network shadowing, `node-worker.js` trace output, `bindNodeLab` Request tester + `#lab-stop` termination + Share code link).
- `tests/curriculum.test.mjs` (L564–L643): added test asserting all 3 `nodejs` catalog lessons and 15 covered `roadmap-node` topics expose interactive `Node.js` Practice labs and Theory playgrounds, plus `sw.js` & `SITE_RUNTIME_ASSETS` coverage.

## TDD RED Evidence
Command:
```powershell
node --test tests/labs.test.mjs tests/curriculum.test.mjs
```
Observed failing output (3 failed, 27 passed):
- `tests/curriculum.test.mjs:564`: `AssertionError [ERR_ASSERTION]: nodejs "Wait for a file before parsing it" missing Practice .lab` (`actual: null`, `expected: true`)
- `tests/labs.test.mjs:1494`: `ReferenceError: nodeExercises is not defined`
- `tests/labs.test.mjs:1673`: `ReferenceError: executeNodeModule is not defined`

## TDD GREEN & Build Evidence
Command:
```powershell
node --test tests/labs.test.mjs tests/curriculum.test.mjs tests/core.test.mjs; if ($LASTEXITCODE -eq 0) { node build-site.mjs }
```
Observed passing output:
- `tests 58`, `suites 0`, `pass 58`, `fail 0`, `cancelled 0`, `skipped 0`, `todo 0` (`duration_ms 13439.6807`)
- `Static site ready in dist/`
- Verified `dist/node-runner.js` and `dist/node-worker.js` exist (`True`, `True`).

## Self-Review Notes
- Verified zero unguarded top-level `document`/`window`/`queueMicrotask` assumptions in `node-runner.js` so it loads cleanly in `WorkerGlobalScope`, browser, and Node `vm`.
- Fixed cross-realm prototype checks in `tests/labs.test.mjs` (`JSON.parse(JSON.stringify(res))`), root-relative virtual path resolution (`resolve('/', baseDir, specifier)` for `../src/app.js`), and `dotenv` precedence (`env` not pre-populating `NODE_ENV` before `.env` loads).
- Verified no learner code executes on the browser main thread (`document !== undefined` without `evalInContext` is explicitly blocked).


## Fix Round 1

### Changes
- `node-runner.js` (L3610–L3613): Guarded error-line capture inside `bindNodeLab` `executeCases` with `!grade.passed`:
  ```js
  if (!grade.passed && reply.error && !firstErrorLine && reply.line) {
    firstErrorLine = Number(reply.line) || 0;
  }
  ```
  This prevents passing expected-error cases (`expect.errorMatches`) from highlighting a line in red or prepending a `[Line ...]` jump button above a passing report.
- `tests/labs.test.mjs` (L1896–L1969): Added test verification on `Wait for a file before parsing it` (Case 3 expecting `ENOENT` on `missing.json`) for both single-case run (`#lab-run`) and `"Check all cases"` (`#lab-test`), asserting `highlightCalls.length === 0`, `errLog.children.length === 0`, and `Passed` output.

### TDD RED Evidence (Fix Round 1)
Command:
```powershell
node --test tests/labs.test.mjs
```
Output:
- `tests 16`, `pass 15`, `fail 1`
- `AssertionError [ERR_ASSERTION]: passing expected-error case must not highlight an error line` (`1 !== 0` at `tests/labs.test.mjs:1947`).

### TDD GREEN & Build Evidence (Fix Round 1)
Command:
```powershell
node --test tests/labs.test.mjs tests/curriculum.test.mjs tests/core.test.mjs; if ($LASTEXITCODE -eq 0) { node build-site.mjs }
```
Full output:
```text
✔ typedFrameSrcdoc emits strict CSP, escapes </script, avoids unsafe-eval, and executes in EvalError-enforced VM (58.4038ms)
✔ typedFrameSrcdoc with jsx: true mints in-frame blob: URLs from reactSources and executes without unsafe-eval (29.4144ms)
✔ typedFrameSrcdoc uses collision-free hook parameter so const __typedPlayback does not collide (30.8918ms)
✔ loadReactScriptSources fetches vendor/react texts into cached Promise and clears cache on rejection (18.178ms)
✔ bindTypedPlayground sets sandbox="allow-scripts", embeds reactSources for JSX, and aborts message listener via AbortSignal (22.6416ms)
✔ editor-ui pure helpers: lineNumbersText, lineOffset, and applyIndentEdit (10.6069ms)
✔ enhanceCodeEditor enforces non-trapping Tab/Esc accessibility, Ctrl/Cmd+Enter run, reset, and focusLine (11.7535ms)
✔ playgrounds integrate enhanceCodeEditor, single Reset button, and clickable [data-jump-line] errors (107.358ms)
✔ router.js isInternalSpaLink classifies internal SPA queries vs external, hash, download, target, and modifier clicks (11.3642ms)
✔ router.js parseRouteParams merges file: #filters= cleanly and preserves search params (14.146ms)
✔ router.js ensureScripts deduplicates script tags in sequential order and resolves immediately for loaded VM globals (13.3561ms)
✔ router.js nextRouteSignal and navigateTo abort previous route signals so keydown/message/visibilitychange listeners never accumulate (84.5744ms)
✔ navigateTo falls back to file:// #filters= or native navigation when pushState throws (16.8387ms)
✔ eager-only boot on ?path=web renders without lazy scripts and lazy-loads on openFinder/view=roadmap (17.3896ms)
✔ openFinder awaits ensureScripts and searches all 27 courses; worked example, trace panel & labs clean up on abort (36.397ms)
✔ registerServiceWorker skips file: and missing serviceWorker, and registers sw.js on https: (8.8672ms)
✔ offlineCacheManager handles missing APIs/file: safely, counts status, precaches missing vendor URLs with progress, and clears cache (9.403ms)
✔ sw.js routes /vendor/ cache-first, app shell stale-while-revalidate with ignoreSearch, ignores POST/cross-origin, and prunes stale caches on activate (1.8178ms)
✔ progress.js computes per-course, overall dynamic category, and last-activity progress accurately (13.1663ms)
✔ progress.js handles dot-containing lesson titles, corrupted JSON, out-of-range indices, and lazy-boot absence safely (11.0967ms)
✔ player.js recall checkpoint passing marks lesson complete only when no blocking quiz prevents completion (19.576ms)
✔ sync.js exportProgressBackup, validateBackupPayload, summarizeBackupDiff, and applyBackupImport enforce validation and smart merge/replace (9.2179ms)
✔ ?view=sync route renders renderSyncView(), marks #sync-link aria-current="page", and wires import diff + offlineCacheManager (136.1044ms)
✔ sync.js encodeCodeSnapshot and decodeCodeSnapshot round-trip Unicode, enforce 16 KB limit, and handle raw fallback + corrupt inputs (28.7257ms)
✔ sync.js attachSnapshotShareButton copies #snapshot= URL, preserves goal, shows fallback input on clipboard rejection, and respects AbortSignal (79.3381ms)
✔ All four playgrounds attach Share code link button and player.js prompts before backing up and loading #snapshot= (138.6146ms)
✔ sync.js gistSyncClient enforces token hygiene, pushes private Gist without token leakage, pulls with merge+repush, and maps HTTP errors (10.4403ms)
✔ renderSyncView() renders GitHub Gist sync controls, pushes/pulls with UI refresh, and #gist-disconnect clears all tokens (97.647ms)
✔ index.html loads only eager boot scripts while LAZY_CURRICULUM_SCRIPTS completes ALL_CURRICULUM_FILES + player.js (40.8163ms)
✔ createBrowserStubs provides minimal Map-backed storage and browser APIs (0.4303ms)
✔ all 27 courses load cleanly in vm with unique lesson titles and itemsByCourse entries (10.256ms)
✔ loadCurriculumContext accepts extraFiles without crashing on browser stubs (11.3659ms)
✔ SITE_RUNTIME_ASSETS and getBuildAssets include HTML assets, workers, code-recorder, vendor, and lazy hooks (12.1862ms)
✔ node build-site.mjs creates dist/ containing index.html and all expected assets (198.5116ms)
✔ importing build-site.mjs does not run buildSideEffects when imported as a module (55.3101ms)
✔ detectSourceLang normalizes file extensions, raw langs, and framework course slugs (12.5778ms)
✔ workedSource returns interactive playgrounds for TS, React, Roadmap TS/React, and PostgreSQL Theory steps (14.5735ms)
✔ Theory workedSource AND Practice step .lab exist for all 7 framework courses, typescript, react, react-advanced, roadmap-typescript, and roadmap-react (16.0374ms)
✔ all 12 roadmap-html topics have live previews and key HTML/ARIA topics include checks (12.2775ms)
✔ all 17 roadmap-css topics have live previews with <style> + markup and key CSS topics include checks (13.3099ms)
✔ all 12 modern-web-development lessons have live previews including lessons 4, 10, 11 and interactive workshops include checks (15.878ms)
✔ all 3 nodejs catalog lessons and 15 covered roadmap-node topics expose interactive Node.js Practice labs and Theory playgrounds (18.6827ms)
✔ roadmap-typescript: 4 intentional error snippets report accurate TypeScript diagnostics (582.6513ms)
✔ roadmap-typescript: all 10 valid .ts snippets compile cleanly and tsconfig parses as JSON (805.9079ms)
✔ roadmap-react: all 21 snippets compile with zero pre-emit diagnostics under strict TSX (2021.0731ms)
✔ typedFrameSrcdoc resolves shimmed modules inside EvalError-enforced VM without throwing legacy React-only error (33.6232ms)
✔ typedFrameSrcdoc autoWrapReact runs React test snippets and compileTypedSource forwards options and aborts cleanly (276.3941ms)
✔ autoWrapReact compiles and mounts unexported, fragment, and async roadmap-react snippets without throwing (1143.2215ms)
✔ tsconfigCheckerMarkup and bindTsconfigChecker toggle compiler flags, validate JSON, and respect AbortSignal (23.5728ms)
✔ tsExercises covers all 18 TypeScript labs, solutions compile and pass 100% of cases, and starters fail a case or diagnostic (5176.7497ms)
✔ reactExercises covers all 27 React labs, compiles under strict TSX, and assertion runner runs in EvalError-enforced VM (2600.1336ms)
✔ frameworkExercises covers all 21 framework lessons and micro-runtimes evaluate all 21 solutions cleanly (118.2208ms)
✔ evaluateFrameworkInFrameHtml posts fw-error cleanly on syntax and runtime errors inside EvalError-enforced VM (35.6364ms)
✔ runPreviewCheckSuite executes CSS cascade, ARIA status, form submit, and fn checks inside EvalError-enforced VM (22.0621ms)
✔ bindEditor supports both checkConfig === true (testCourseFinder) and declarative checkConfig objects with #project-report (60.6434ms)
✔ all 41 HTML, CSS, and modern-web-development previews trace cleanly via parse5/acorn and offline/storage/VTT/ARIA previews execute in EvalError-enforced VM (178.811ms)
✔ nodeExercises covers all 18 Node.js labs (3 nodejs + 15 roadmap-node), solutions pass in VM, and starters fail (554.3001ms)
✔ node-runner negative checks: hanging middleware 504 timeout, no open server handles, main-thread block, and node-worker isolation (205.3596ms)
ℹ tests 58
ℹ suites 0
ℹ pass 58
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 14039.0107
Static site ready in dist/
```
