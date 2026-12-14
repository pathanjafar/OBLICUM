# Phase 1 Task 4 Brief: History-API SPA Router, Cleanup Lifecycle & Lazy Script Loader (`router.js`)

## Goal
Replace full-page reloads on internal navigation with an accessible History-API SPA router (`router.js`), add an `AbortController` per-route listener lifecycle across `app.js`/`player.js`/playgrounds so zero listeners leak across transitions, and lazy-load heavy roadmap/trace/checkpoint scripts via `ensureScripts` so `?path=web` boots fast.

## Files
- Create: `router.js`
- Modify: `index.html`, `build-site.mjs`, `app.js`, `player.js`, `roadmap.js`, `roadmap-labs.js`, `python-playground.js`, `lesson-teaching.js`, `dsa-traces.js`, `tests/helpers/load-site.mjs`, `tests/core.test.mjs`, `tests/curriculum.test.mjs`

## Interfaces
- `router.js` produces:
  - `LAZY_CURRICULUM_SCRIPTS`: ordered array `['roadmap-content.js','python-dsa.js','dsa-traces.js','dsa-experiments.js','python-playback.js','code-recorder.js','preview-recorder.js','python-playground.js','python-fundamentals.js','lesson-scenarios.js','lesson-activities.js','teaching-notes.js','lesson-teaching.js','roadmap-checks.js','roadmap-labs.js','roadmap-plan.js','roadmap.js','course-checkpoints.js','learning-plan.js','player.js']`.
  - `ensureScripts(paths: string[]): Promise<void>` -> sequentially appends deduplicated `<script src="...">` elements for missing scripts (resolves immediately if already loaded or if globals already exist in test VM).
  - `parseRouteParams(search: string, hash: string, protocol: string): URLSearchParams` -> merges `file:` `#filters=` parameters cleanly and returns `URLSearchParams`.
  - `isInternalSpaLink(anchor: { getAttribute, href, target, hasAttribute }, event?: { metaKey, ctrlKey, shiftKey, altKey, button, defaultPrevented }, baseHref?: string): boolean` -> true only for same-origin internal `?query` navigation (false for external URLs, pure `#hash` anchor links, `target="_blank"`, `download`, non-left clicks, or modifier clicks).
  - `currentRouteSignal(): AbortSignal` -> returns active route's `AbortSignal`, aborted automatically before every route render.
  - `navigateTo(urlOrQuery: string, { replace?: boolean } = {}): Promise<void>` -> updates URL (`history.pushState`/`replaceState`, with `file:` `#filters=` / native fallback), runs `renderRoute()`, and manages focus (`main.focus({ preventScroll: true })` when transitioning).
- `app.js` updates:
  - Mutable route state (`let params`, `savedView`, `allView`, `course`, `progressKey`, `completed`) updated inside `async function renderRoute()`.
  - `updateNav()` clears `[aria-current]` on all `header nav a` elements before marking the active link, and safely checks `typeof activePlan === 'function'`.
  - One-time global handlers (`#search-open`, `#close-search`, `#find-query`, `Ctrl+K`, `#theme`, `main` bookmark click) bind once on boot; `#search-open` / `openFinder()` awaits `ensureScripts(LAZY_CURRICULUM_SCRIPTS)` before running `searchSite()` so all 27 courses & 237+ topics are searchable.
  - Pass `signal = currentRouteSignal()` into `renderLesson`, `bindEditor`, `bindTopicLab`, `bindPythonLab`, `bindTypedPlayground`, `bindWorkedExample`, `bindTracePanel` so `keydown`, `message`, `visibilitychange`, and `pagehide` listeners clean up on route change (and clear any active timers on `signal.addEventListener('abort', ...)`).

## Requirements & TDD Steps
1. **RED:** Add tests in `tests/core.test.mjs`:
   - `isInternalSpaLink`: `"?view=roadmap"`, `"?course=react&lesson=1&step=2"` -> `true`; `"https://oblicum.com/..."`, `"#outline"`, `target="_blank"`, `download`, `ctrlKey: true` -> `false`.
   - `parseRouteParams`: `"?path=web"`, `"#filters=q%3Dcss%26level%3Dintermediate"`, `"file:"` preserves `q=css` and `level=intermediate`.
   - Route abort lifecycle test: call `nextRouteSignal()` twice (or simulate two `navigateTo` renders) and verify the first `AbortSignal.aborted === true` while the second is `false`, so simulated `keydown` / `message` listeners bound with `{ signal }` fire ONLY once for the active route and never accumulate across transitions.
   - `ensureScripts` deduplication test: calling `ensureScripts(['a.js', 'b.js'])` twice only creates each `<script>` tag once in order.
2. Run `node --test tests/core.test.mjs` and confirm it FAILS (`router.js` / functions missing).
3. **GREEN:**
   - Implement `router.js` cleanly; keep `<main id="main" class="wrap" tabindex="-1">` in `index.html` (ensuring `:focus` on `#main` doesn't show ugly persistent focus box via `#main:focus{outline:none}` or `:focus-visible`).
   - Update `index.html` to keep lightweight boot scripts eager (`catalog.js`, `lessons.js`, `workshops.js`, `web-topics.js`, `editor-ui.js`, `router.js`, `app.js`) and lazy-load `LAZY_CURRICULUM_SCRIPTS` on demand (and update `build-site.mjs` `SITE_RUNTIME_ASSETS` to explicitly copy ALL `LAZY_CURRICULUM_SCRIPTS` + `router.js` + `editor-ui.js` into `dist/`!).
   - Also expose `navigator` and `requestAnimationFrame`/`cancelAnimationFrame` on `ctx` in `tests/helpers/load-site.mjs`, and update `tests/curriculum.test.mjs` so `dist/` build checks verify every lazy script exists in `dist/`!
4. Run `node --test tests/core.test.mjs tests/curriculum.test.mjs` and `node build-site.mjs` and verify ALL tests pass cleanly.

## Global Constraints
- Preserve existing URL query params (`?path=`, `?view=`, `?course=`, `?lesson=`, `?step=`, `?goal=`) and `file://` `#filters=` compatibility.
- Pure static `dist/`; zero new npm dependencies.
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write full report to `.superpowers/sdd/orbit-school-a-to-d/phase1-task4-report.md`.
