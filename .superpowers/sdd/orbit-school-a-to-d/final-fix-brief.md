# Final Review Fix Wave Brief

## Goal
Resolve the verified Important findings and high-impact regressions identified by the Final Whole-Project Review across Phases 1–4, add focused tests covering every fix, and verify `node --test`, `node build-site.mjs`, and `node tests/e2e-smoke.mjs` pass cleanly.

## Note on Critical #1
`allow-forms` is ALREADY restored in `app.js:127`, `player.js:246`, and `capstone-lab.js:552` (and tested by `tests/core.test.mjs:3568,3611-3612`). Also check `code-recorder.js:441`, `ts-react-labs.js:986`, and `framework-runners.js:1725`: add `allow-forms` to their `sandbox="allow-scripts allow-forms"` iframe attributes too (keeping `form-action 'none'` in CSP and never adding `allow-same-origin`) so `<form>` labs in React and Svelte/Vue work interactively in Chromium.

## Findings to Fix
1. **`capstone-lab.js:576-604` — Stale `enhanceCodeEditor` gutter/errors on initial render, tab switch, and reset:**
   - Capture `const editorApi = enhanceCodeEditor(editor, { ... showReset: false, signal });` (initialize after `show(current)` or update immediately after), and inside `show(name)` and the `[data-cap-reset]` handler call `editorApi?.clearError?.(); editorApi?.updateGutter?.();`. Also clear `.capstone-compare` content when switching tabs (`show(name)`).
   - Strip leading `./` in `inlineCapstoneDocument` (`capstone-lab.js:395`) when resolving `<script src="./app.js">`.
2. **`capstone-lab.js:456-469,567`, `roadmap-plan.js:47,71,79`, `app.js:572` — Missing `AbortSignal` cleanup on `?view=plan` capstone runs:**
   - Pass `{ signal }` from `app.js:572` -> `renderRoadmapPlan({ signal })` -> `bindCapstoneWorkspace(workspace, n, { signal, onResult: ... })`.
   - Default `signal` in `bindCapstoneWorkspace` to `currentRouteSignal?.()`.
   - Guard `onResult` in `roadmap-plan.js` with `if (signal?.aborted) return;`.
   - In `runCapstoneFrame` (`capstone-lab.js:456-469`), listen to `signal` abort to clear the 5s timer, remove the `message` listener, and resolve cleanly.
3. **`player.js:238,244` — Hidden Myers line diff on non-roadmap courses & 3-tier hints on HTML/CSS `edit` labs:**
   - Render `${codeReview}` on the `Review` step even when `current.workedAnswer` is absent (e.g., if `current.workedAnswer` rendersprediction/notes/`codeReview`/workedAnswer, else if `codeReview` render `<section class="review-record">${codeReview}</section>`), so all 14 non-roadmap courses with `practice?.lab` show `"Compare your code with the solution"` + Myers line diff.
   - When `current.edit && !current.lab && unit.solution` (HTML/CSS/modern-web workshops), pass `{ task: current.body, solution: unit.solution, hint: unit.expected }` to `progressiveHintMarkup(...)` so learners also get `"Show hint (1/3)"` before expanding worked answers/solutions!
4. **`review-queue.js:149,155-171` & `dashboard.js:60` — Review count/card mismatch on unknown keys & unsafe `JSON.parse` on `saved.v1`:**
   - In `renderReviewQueue`, filter `rows` against `checkpointItemForKey(row.key)` before computing the rendered list/count (`renderable`) so `<p class="counts">` matches the rendered cards (while keeping `getDueCheckpoints` returning raw entries for tests).
   - In `dashboard.js:60`, validate `Array.isArray(parsed)` when parsing `orbit-school.saved.v1`.
5. **`node-runner.js:3486-3538` — `#lab-stop` leaves `runInWorker()` promise pending:**
   - Track `let activeFinish = null` inside `bindNodeLab`, set it in `runInWorker`, clear it inside `finish`, and invoke `activeFinish?.({ error: reason || 'Execution stopped.' })` inside `stopWorkers(reason)` so callers' `try/finally` blocks always execute cleanly.
6. **`sync.js:383-394` — `buildGistHttpError()` double-reads Response body:**
   - Read `const raw = await res?.text?.()` once, then `try { const data = JSON.parse(raw); ... } catch { detail = sanitizeGistMessage(raw, token); }` so non-JSON 5xx bodies never hit `TypeError: Body already used`.
7. **`sw.js:104,126` — Uncaught `cache.put()` quota errors:**
   - Wrap `await cache.put(request, copy)` in `try {} catch {}` in both `cacheFirst` and `staleWhileRevalidate` so quota exhaustion returns the fetched `response` without failing the request.
8. **`router.js:284-305` — `navigateTo()` supersession guard after async `ensureScripts`:**
   - Capture `const routeSignalBefore = currentRouteSignal?.();` (or `const expectedKey = computeRouteKey();` — note `renderRoute()` calls `nextRouteSignal()`, so check `const navToken = ++activeNavigationToken;` before `await renderRoute()` and `if (navToken !== activeNavigationToken) return;` after `await renderRoute()`!) so rapid clicks don't scroll/focus an obsolete route.
9. **`styles.css:64` — `.sync-panel p` / `.sync-panel label` CSS specificity:**
   - Scope `.sync-status`, `.sync-note`, `.sync-meta`, and `.sync-check` under `.sync-panel` (`.sync-panel .sync-status`, `.sync-panel .sync-note,.sync-panel .sync-meta`, `.sync-panel .sync-check`) so `.sync-panel p` and `.sync-panel label` do not override them.
10. **`roadmap.js:163` — `Loading performance` preview ignores blocking & async `<script>` attributes:**
    - Initialize `#script-mode` from `document.querySelector('script[src]')` (`hasAttribute('async') ? 'async' : hasAttribute('defer') ? 'defer' : 'blocking'`).
11. **`code-recorder.js:393` & `capstone-lab.js:203`:**
    - Guard primitive `throw null` / `throw undefined` in `typedFrameSrcdoc` (`String(error && error.message != null ? error.message : error)`).
    - Allow optional TypeScript parameter props or `(props)` in `reactStructureChecks` (`capstone-lab.js:203`) only if clean and preserving all `core.test.mjs` assertions (`LeadList` must still check `leads` prop + no `useState`).
12. **Update `.superpowers/sdd/orbit-school-a-to-d/progress.md`:**
    - Reconcile the stale lines 111–118 cleanly to reflect Phase 3 Tasks 1–7, Phase 4 Tasks 1–5, and this Final Review Fix Wave.

## Tests & Verification
1. Add focused tests in `tests/core.test.mjs` / `tests/labs.test.mjs` covering:
   - `capstone-lab.js` tab switching updates editor gutter / clears compare diff and aborts cleanly on `AbortSignal` (`runCapstoneFrame` + `bindCapstoneWorkspace`).
   - `player.js` renders Myers line diff (`codeReview`) on a non-roadmap course `Review` step (e.g. `typescript` or `online-react`) and progressive hints on HTML/CSS `edit` workshop (`modern-web-development`).
   - `review-queue.js` count matches rendered cards when an unknown key is present (`dashboard.js` survives non-array `saved.v1`).
   - `node-runner.js` `#lab-stop` settles pending worker promises and restores button state.
   - `sync.js` `buildGistHttpError` handles single-read `Response` text fallback (throwing if `.text()` is called after `.json()`).
   - `sw.js` `cacheFirst`/`staleWhileRevalidate` survive `cache.put` throwing `QuotaExceededError`.
   - `router.js` `navigateTo` skips scroll/focus when superseded by a second `navigateTo`.
   - `roadmap.js` `Loading performance` preview selects `blocking` and `async` accurately.
2. Run:
   - `node --test tests/curriculum.test.mjs tests/core.test.mjs tests/labs.test.mjs`
   - `node build-site.mjs`
   - `node tests/e2e-smoke.mjs`

## Global Constraints
- Pure static `dist/`; zero new npm dependencies.
- Keep `sandbox="allow-scripts allow-forms"` + strict `form-action 'none'` CSP (NEVER `allow-same-origin`, NEVER `unsafe-eval`, NEVER `eval`/`new Function` in parent or preview iframes).
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write full report to `.superpowers/sdd/orbit-school-a-to-d/final-fix-report.md`.
