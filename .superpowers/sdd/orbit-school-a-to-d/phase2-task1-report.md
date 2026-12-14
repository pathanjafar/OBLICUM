# Phase 2 Task 1 Report: Unified Progress Aggregator (`progress.js`)

## Summary
Implemented `progress.js` to provide unified course, category, milestone, and last-activity progress aggregation without changing any `localStorage` keys, and updated `player.js` so passing the Review transfer recall checkpoint synchronizes lesson completion when no blocking Review quiz remains unsolved.

## Files Changed
- **Created** [`progress.js`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/progress.js)
  - `resolveStorage`, `readStorageItem`, `readValidIndexSet`, `countCourseCheckpoints` ([L1-L97](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/progress.js#L1-L97))
  - `getCourseProgress(slug, storage)` ([L104-L133](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/progress.js#L104-L133))
  - `getOverallProgress(storage)` ([L140-L185](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/progress.js#L140-L185))
  - `getLastActivity(storage)` ([L191-L221](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/progress.js#L191-L221))
- **Modified** [`player.js`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/player.js#L196-L204)
  - Updated the `.plan-recall` button click handler inside `renderLesson` so when `result === 'passed'`, it checks `const finish = document.querySelector('#finish-step');` and calls `complete()` if `!q || !finish?.disabled || completed.has(index)`, keeping `#finish-step` manual completion intact.
- **Modified** [`index.html`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/index.html#L15-L18)
  - Added `<script src="progress.js" defer></script>` eagerly before `router.js` and `app.js`.
- **Modified** [`build-site.mjs`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/build-site.mjs#L16-L20)
  - Added `'progress.js'` to `SITE_RUNTIME_ASSETS`.
- **Modified** [`tests/helpers/load-site.mjs`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/helpers/load-site.mjs#L10-L14)
  - Added `'progress.js'` to `ALL_CURRICULUM_FILES`.
- **Modified** [`tests/curriculum.test.mjs`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/curriculum.test.mjs#L25-L35) and [L140-L154](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/curriculum.test.mjs#L140-L154)
  - Updated `htmlScripts` and `expectedCoreRuntime` assertions to include `'progress.js'`.
- **Modified** [`tests/core.test.mjs`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/core.test.mjs#L2092-L2384)
  - Added 3 tests covering `getCourseProgress`, `getOverallProgress`, `getLastActivity`, dot-containing lesson titles (`Next.js: App Router and server components`, `What Node.js is`), corrupted JSON, out-of-range indices, lazy-boot safety before lazy scripts load, and `player.js` recall checkpoint completion sync.

## TDD RED Phase
Command:
```powershell
node --test tests/core.test.mjs
```
Observed failing output (18 passed, 3 failed):
```text
✖ progress.js computes per-course, overall dynamic category, and last-activity progress accurately
  ReferenceError: getCourseProgress is not defined
✖ progress.js handles dot-containing lesson titles, corrupted JSON, out-of-range indices, and lazy-boot absence safely
  ReferenceError: getCourseProgress is not defined
✖ player.js recall checkpoint passing marks lesson complete only when no blocking quiz prevents completion
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected
  + null
  - [
  -   1
  - ]
```

## TDD GREEN & Build Verification
Command:
```powershell
node --test tests/core.test.mjs tests/curriculum.test.mjs; if ($LASTEXITCODE -eq 0) { node build-site.mjs }
```
Observed passing output:
- `tests/core.test.mjs` + `tests/curriculum.test.mjs`: `28` tests passed, `0` failed, `0` skipped (`489.398ms`).
- `node build-site.mjs`: `Static site ready in dist/` (exit code `0`).

## Self-Review Notes
- **Lazy-boot safety:** `progress.js` performs zero top-level reads of `courses`, `lessons`, `itemsByCourse`, `checkpointKeys`, `roadmapTracks`, `leadTrackerPhases`, `activePlan`, `planProgressKey`, or `localStorage`. All global checks use `typeof ... !== 'undefined'` / `typeof ... === 'function'` inside the exported functions. When `itemsByCourse`/`checkpointKeys` are not yet loaded, `countCourseCheckpoints` falls back safely to scanning `orbit.plan.<goal>.<slug>.<title>.check` keys in storage.
- **Data integrity:** Completed lesson and milestone index sets are deduplicated via `Set` and bounded strictly to integer indices `0 <= idx < limit`; malformed JSON never throws. `getLastActivity` matches `orbit.plan.<goal>.last` directly against `activePlan(goal)?.lessons` without splitting on `.`, preserving titles with dots (`Next.js: App Router and server components`, `What Node.js is`).
- **Existing key compatibility:** No existing `localStorage` key names were altered (`orbit-school.completed.<slug>`, `orbit.plan.*`, `orbit.roadmap.project.v1*`, `orbit-school.saved.v1`, `orbit.work.*`, `orbit-theme`).
- **Curriculum test alignment:** Because `tests/curriculum.test.mjs` asserts the exact list of `<script>` tags in `index.html` and checks `[...eagerCurriculum, ...lazyScripts.slice(0, -1)]` against `ALL_CURRICULUM_FILES`, placing `progress.js` after `editor-ui.js` (before `router.js` and `app.js`) and updating `tests/curriculum.test.mjs` kept all curriculum and build checks consistent.
