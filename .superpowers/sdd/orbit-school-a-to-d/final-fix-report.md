# Final Review Fix Wave Report

## Summary

Resolved all 12 items and the Critical #1 `allow-forms` preview follow-up across Orbit School Phases 1–4 using strict TDD (RED -> GREEN). All 95 unit tests across `tests/curriculum.test.mjs`, `tests/core.test.mjs`, and `tests/labs.test.mjs` pass, `node build-site.mjs` produces a clean `dist/`, and `node tests/e2e-smoke.mjs` returns `HTTP: 75/75 requests returned 200` (Playwright browser check skipped as Playwright is not installed locally).

## Files Changed (with Line Numbers)

1. **`code-recorder.js`**
   - Line 393: Guarded primitive `throw null` / `throw undefined` in `typedFrameSrcdoc` catch handler using `String(error&&error.message!=null?error.message:error)`.
   - Line 441: Updated typed playground preview iframe `sandbox` attribute to `'allow-scripts allow-forms'` (retaining `form-action 'none'` CSP at line 258 and zero `allow-same-origin`).
2. **`ts-react-labs.js`**
   - Line 986: Updated React lab preview iframe `sandbox` attribute to `'allow-scripts allow-forms'` (uses `typedFrameSrcdoc` CSP with `form-action 'none'` and zero `allow-same-origin`).
3. **`framework-runners.js`**
   - Line 1725: Updated framework micro-runtime preview iframe `sandbox` attribute to `'allow-scripts allow-forms'` (retaining `form-action 'none'` CSP at line 1532 and zero `allow-same-origin`).
4. **`capstone-lab.js`**
   - Lines 185–230 (`componentBody`, `extractParamHead`, `receivesLeadsProp`, `reactStructureChecks`): Allowed TypeScript typed destructured props and `(props)` / `props =>` using `props.leads` in `LeadList` while preserving `leads` prop + no-`useState` validation.
   - Lines 409–412 (`inlineCapstoneDocument`): Stripped leading `./` segments via `src.trim().replace(/^(?:\.\/)+/, '')` when resolving `<script src="./app.js">`.
   - Lines 483–513 (`runCapstoneFrame`): Added `AbortSignal` early-return, abort listener, `window.addEventListener`/`window.removeEventListener` handling, 5s timeout cleanup, and clean settlement on abort.
   - Lines 612–689 (`bindCapstoneWorkspace`): Defaulted `signal` to `currentRouteSignal()`, returned early if aborted, called `show(current)` + captured `editorApi = enhanceCodeEditor(...)`, cleared `.capstone-compare` and refreshed `editorApi.clearError()` / `editorApi.updateGutter()` inside `show(name)` and `[data-cap-reset]`, and guarded `catch`/`finally` with `!signal?.aborted`.
5. **`roadmap-plan.js`**
   - Lines 47–49 (`renderRoadmapPlan`): Accepted `{ signal }` defaulting to `currentRouteSignal()` and returned early if aborted.
   - Lines 71–87: Guarded `#phase-count`, forwarded `{ signal }` to `bindDraft` and `bindCapstoneWorkspace`, and guarded `box.onchange` and `onResult` with `if (signal?.aborted) return;`.
6. **`app.js`**
   - Line 572: Passed `{signal}` to `renderRoadmapPlan({signal})`.
7. **`player.js`**
   - Line 238: Rendered `<section class="review-record">${codeReview}</section>` on `Review` steps when `current.workedAnswer` is absent and `codeReview` is non-empty.
   - Line 245: Rendered `progressiveHintMarkup({task:current.body,solution:unit.solution,hint:unit.expected})` when `current.edit && !current.lab && unit.solution` (HTML/CSS/modern-web workshops).
8. **`review-queue.js`**
   - Lines 151–178 (`renderReviewQueue`): Filtered `all` and `rows` against `checkpointItemForKey(row.key)` (`renderable`) before computing `All due (...)`, `slugs`, `<p class="counts">`, and `cards`, keeping `getDueCheckpoints` returning raw entries.
9. **`dashboard.js`**
   - Line 60 (`renderDashboard`): Validated `Array.isArray(parsed)` when reading `orbit-school.saved.v1` from `localStorage`.
10. **`node-runner.js`**
    - Lines 3478–3547, 3588–3614, 3655–3684 (`bindNodeLab`, `stopWorkers`, `runInWorker`, `executeCases`, `sendInteractiveRequest`): Tracked `activeFinish` and `stopSeq` so `stopWorkers(reason)` settles pending `runInWorker` promises, stops multi-case loops immediately, and lets `finally` restore button state and playback cleanly.
11. **`sync.js`**
    - Lines 383–403 (`buildGistHttpError`): Read `await res.text()` once (when `typeof res?.text === 'function'`), then attempted `JSON.parse(raw)` with fallback to `sanitizeGistMessage(raw, token)` so non-JSON 5xx bodies never trigger `TypeError: Body already used`.
12. **`sw.js`**
    - Lines 104–106 (`cacheFirst`) and 128–130 (`staleWhileRevalidate`): Wrapped `await cache.put(request, copy)` in `try {} catch {}` so `QuotaExceededError` returns the fetched `response` cleanly.
13. **`router.js`**
    - Lines 65, 251, 289, 336–340: Added `activeNavigationToken` supersession guard in `navigateTo` and `popstate` after `await renderRoute()` so superseded navigations skip `syncRouteKey()`, scrolling, and focus stealing.
14. **`styles.css`**
    - Line 64: Scoped `.sync-panel .sync-status`, `.sync-panel .sync-check`, `.sync-panel .sync-check input`, and `.sync-panel .sync-note,.sync-panel .sync-meta` under `.sync-panel` so `.sync-panel p` and `.sync-panel label` do not override them.
15. **`roadmap.js`**
    - Lines 163–166 (`Loading performance` fixture): Initialized `#script-mode` from `document.querySelector('script[src]')` (`async` -> `'async'`, `defer` -> `'defer'`, else `'blocking'`).
16. **`.superpowers/sdd/orbit-school-a-to-d/progress.md`**
    - Lines 106–137: Reconciled Phase 3 Tasks 1–7, Phase 4 Tasks 1–5, UI/animation pass, and Final Review Fix Wave status/counts.
17. **`tests/core.test.mjs`** & **`tests/labs.test.mjs`**
    - Updated `tests/core.test.mjs:305,350,408,3606` for `sandbox="allow-scripts allow-forms"` + `form-action 'none'` CSP + no `allow-same-origin`.
    - Added 9 tests in `tests/core.test.mjs:3636-3960` and 3 tests in `tests/labs.test.mjs:2234-2398` covering all fixes.

## TDD Evidence

### RED Run (before implementation fixes)
Command:
```powershell
node --test tests/core.test.mjs tests/labs.test.mjs
```
Observed output (12 failing new tests across `tests/core.test.mjs` and `tests/labs.test.mjs`, 66 passing existing tests; exit code 1):
- `✖ capstone-lab.js updates editor gutter on init/tab switch/reset, clears compare box, resolves ./ scripts, and supports TS/props LeadList`
- `✖ capstone-lab.js and roadmap-plan.js abort runCapstoneFrame and guard onResult via AbortSignal` (also surfaced post-test `ReferenceError: removeEventListener is not defined` on uncancelled 5s timer)
- `✖ player.js renders Myers line diff on non-roadmap Review steps and progressive hints on HTML/CSS edit workshops`
- `✖ review-queue.js matches counts to renderable cards on unknown keys and dashboard.js survives non-array saved.v1`
- `✖ sync.js buildGistHttpError reads Response text body once on non-JSON 5xx errors`
- `✖ sw.js cacheFirst and staleWhileRevalidate survive QuotaExceededError during cache.put`
- `✖ router.js navigateTo skips scroll and focus when superseded by a newer navigateTo during async ensureScripts`
- `✖ code-recorder.js typedFrameSrcdoc handles primitive throw null and throw undefined cleanly`
- `✖ styles.css scopes sync utility classes under .sync-panel to outrank .sync-panel p and label`
- `✖ node-runner.js #lab-stop settles pending runInWorker promises, aborts multi-case loop, and restores button state`
- `✖ roadmap.js Loading performance preview selects blocking, defer, and async from <script src> attributes`
- `✖ ts-react-labs.js and framework-runners.js interactive preview iframes use sandbox="allow-scripts allow-forms" with form-action none CSP`

### GREEN Run & Final Verification (after all edits)
Commands:
```powershell
node --test tests/curriculum.test.mjs tests/core.test.mjs tests/labs.test.mjs
node build-site.mjs
node tests/e2e-smoke.mjs
```
Observed outputs:
- Unit tests (`tests/curriculum.test.mjs`, `tests/core.test.mjs`, `tests/labs.test.mjs`):
  - `tests 95`, `pass 95`, `fail 0`, `cancelled 0`, `skipped 0`, `todo 0` (exit code 0).
- Build (`node build-site.mjs`):
  - `Static site ready in dist/` (exit code 0).
- E2E Smoke (`node tests/e2e-smoke.mjs`):
  - `Static site ready in dist/`
  - `HTTP: 75/75 requests returned 200`
  - `Browser: skipped (Playwright is not installed locally)`
  - `Smoke check passed.` (exit code 0).

## Self-Review Notes

- Security scan across all root `.js` files confirmed zero occurrences of `allow-same-origin` or `unsafe-eval`. All interactive preview iframes retain `sandbox="allow-scripts allow-forms"` paired with CSP `form-action 'none'`.
- Verified nested brace TypeScript annotations (`{ leads: { id: number; name: string }[] }`) in `capstone-lab.js` `reactStructureChecks` via depth-counting parameter extraction (`extractParamHead`), avoiding fragile regex backtracking.
- Verified `node-runner.js` `#lab-stop` settles both single-run and multi-case test loops without spawning subsequent cases or overwriting `'Execution stopped.'`.
- Checked `sync.js` `buildGistHttpError` against both single-read `Response` streams (`res.text()`) and minimal `.json()`-only test mocks.
