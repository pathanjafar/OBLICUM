# Phase 1 Task 4 Report: History-API SPA Router, Cleanup Lifecycle & Lazy Script Loader (`router.js`)

## Summary
Implemented an accessible History-API SPA router (`router.js`), per-route `AbortController` listener/timer cleanup across `app.js`, `player.js`, `roadmap-labs.js`, `python-playground.js`, `lesson-teaching.js`, `dsa-traces.js`, `python-playback.js`, and `code-recorder.js`, and on-demand lazy loading of `LAZY_CURRICULUM_SCRIPTS` so `?path=web` boots using only 7 eager scripts while keeping full `file://` `#filters=` and native fallbacks.

## Files Changed
- Created [router.js](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/router.js#L1-L326): `LAZY_CURRICULUM_SCRIPTS`, `SCRIPT_LOADED_PROBES`, `ensureScripts` (sequential deduplicated `<script>` loader with VM global probes and retry-on-error), `parseRouteParams` (merges `file:` `#filters=` encoded or unencoded parameters cleanly), `isInternalSpaLink`, `currentRouteSignal`, `nextRouteSignal`, `replaceQueryState`, `navigateTo` (`history.pushState`/`replaceState` + `file:` `#filters=` / native fallback + `#main` focus & scroll management), plus delegated `click`, `submit` (`form.course-plan-picker`), and `popstate` handlers.
- Modified [index.html](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/index.html#L10-L25): Kept eager boot scripts (`catalog.js`, `lessons.js`, `workshops.js`, `web-topics.js`, `editor-ui.js`, `router.js`, `app.js?v=code-playback`) and added `tabindex="-1"` on `<main id="main" class="wrap" tabindex="-1">`.
- Modified [styles.css](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/styles.css#L16-L18): Added `#main:focus{outline:none}` so programmatic route focus on `<main>` does not show a focus ring around the page.
- Modified [build-site.mjs](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/build-site.mjs#L11-L39): Updated `SITE_RUNTIME_ASSETS` to explicitly copy `editor-ui.js`, `router.js`, and all 20 `LAZY_CURRICULUM_SCRIPTS` into `dist/`.
- Modified [app.js](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/app.js#L1-L296): Converted route state (`params`, `savedView`, `allView`, `course`, `progressKey`, `completed`, `saved`) to mutable `let` updated inside `async function renderRoute()`; updated `updateNav()` to clear `[aria-current]` across `header nav a` and guard `typeof activePlan === 'function'`; added `await ensureScripts(LAZY_CURRICULUM_SCRIPTS)` in `renderRoute()` (for `course` / `all` / `saved` / `online` / `plan` / `roadmap`) and `openFinder()`/`query.oninput`; bound global handlers once; threaded route `signal` through `bindEditor`/`bindDraft`.
- Modified [player.js](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/player.js#L125-L244): Updated `renderLesson(c, index, options = {})` to accept/read `signal`, forward `{ signal }` to `bindTracePanel`, `bindWorkedExample`, `bindTopicLab`, `bindEditor`, `bindTypedPlayground`, `bindDraft`, and bind ArrowLeft/ArrowRight `keydown` with `{ signal }` and `navigateTo(stepHref(next))`.
- Modified [roadmap.js](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/roadmap.js#L182-L191): Updated `change()` in `renderRoadmapIndex()` to use `replaceQueryState(params)` (syncing `routeKey` and encoding `#filters=` fallback).
- Modified [roadmap-labs.js](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/roadmap-labs.js#L93-L233): Threaded `signal` into `runJsCase`, `runSqlCase`, and `bindTopicLab` to abort `message` listeners, clear timers, remove pending runner iframes, and terminate SQL workers on route change.
- Modified [python-playground.js](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/python-playground.js#L44-L97): Threaded `signal` into `bindPythonLab`, attaching `pagehide` with `{ once: true, signal }` and clearing timers / terminating active Python workers on `abort`.
- Modified [lesson-teaching.js](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/lesson-teaching.js#L193-L238): Threaded `signal` into `bindWorkedExample`, attaching `visibilitychange`/`pagehide` with `{ signal }` and clearing playback timers on `abort`.
- Modified [dsa-traces.js](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/dsa-traces.js#L40-L202): Threaded `signal` into `bindTracePanel`, safely resolving `panel.parentElement || panel.parentNode`, binding `visibilitychange`/`change`/`pagehide`/`click` with `{ signal }`, and clearing timers + disconnecting `IntersectionObserver` on `abort`.
- Modified [python-playback.js](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/python-playback.js#L17-L116) & [code-recorder.js](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/code-recorder.js#L271-L279): Forwarded `signal` to `bindExecutionPlayback` so `visibilitychange`, `pagehide`, `motion` `change`, `input` listeners, and `setInterval` timers clean up on route abort.
- Modified [tests/helpers/load-site.mjs](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/helpers/load-site.mjs#L6-L265): Reordered `ALL_CURRICULUM_FILES` (`editor-ui.js` after `web-topics.js`), updated `history.replaceState` hash handling, exposed `navigator`, `requestAnimationFrame`, and `cancelAnimationFrame` on `stubs`/`ctx`, and deduplicated `extraFiles` with automatic `'router.js'` ordering before `'app.js'`.
- Modified [tests/core.test.mjs](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/core.test.mjs#L490-L1766) & [tests/curriculum.test.mjs](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/curriculum.test.mjs#L20-L195): Added TDD tests for `isInternalSpaLink`, `parseRouteParams`, `ensureScripts`, `nextRouteSignal`/`navigateTo`/click/`popstate`, `file:` fallback, eager-only `?path=web` boot + `openFinder`, and abort cleanup across `bindWorkedExample`, `bindTracePanel`, and `bindPythonLab`; updated `index.html`/`dist/` asset checks.

## TDD RED Output
Ran `node --test tests/core.test.mjs` before creating `router.js`:
```text
ℹ tests 13
ℹ pass 8
ℹ fail 5
✖ router.js isInternalSpaLink classifies internal SPA queries vs external, hash, download, target, and modifier clicks
✖ router.js parseRouteParams merges file: #filters= cleanly and preserves search params
✖ router.js ensureScripts deduplicates script tags in sequential order and resolves immediately for loaded VM globals
✖ router.js nextRouteSignal and navigateTo abort previous route signals so keydown/message/visibilitychange listeners never accumulate
✖ openFinder awaits ensureScripts and searches all 27 courses; worked example & trace panel clean up on abort
  Error: ENOENT: no such file or directory, open 'C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\router.js'
```

## TDD GREEN Output & Build Output
Ran `node --test tests/core.test.mjs tests/curriculum.test.mjs; if ($LASTEXITCODE -eq 0) { node build-site.mjs }`:
```text
ℹ tests 22
ℹ suites 0
ℹ pass 22
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 465.3019
Static site ready in dist/
```
Verified `dist/` contains `index.html`, `styles.css`, `player.css`, `router.js`, `editor-ui.js`, `app.js`, eager boot scripts, workers, `vendor/`, and all 20 `LAZY_CURRICULUM_SCRIPTS`.

## Self-Review Notes
- In `router.js`, `parseRouteParams` decodes percent-encoded `#filters=` query strings when literal `=` is absent (handling both `#filters=q%3Dcss%26level%3Dintermediate` and `#filters=q=css&level=intermediate`), and `popstate` compares `computeRouteKey()` against `lastRouteKey` so in-page `#outline` anchor jumps do not trigger full route re-renders.
- In `app.js`, `renderRoute()` removes `.player-wrap` from `<main>` before rendering non-lesson views, clears `[aria-current]` across all nav links before updating the active one, and aborts any stale in-flight lazy render if a newer navigation starts before `ensureScripts` completes.
- Also wired `{ signal }` into `python-playback.js` (`bindExecutionPlayback`) and `code-recorder.js` (`bindTypedPlayground`) so playback `setInterval` timers and `visibilitychange`/`pagehide`/`matchMedia` listeners never leak across route transitions.
