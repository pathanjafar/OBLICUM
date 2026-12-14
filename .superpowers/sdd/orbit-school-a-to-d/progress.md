# SDD ledger — plan: Orbit School Phases 1–4 (2026-12-14)

## Spec & Plans
- Spec: `docs/superpowers/specs/2026-12-14-orbit-school-a-to-d-design.md`
- Phase 1 Plan: `docs/superpowers/plans/2026-12-14-phase1-core-infra.md`
- Phase 2 Plan: `docs/superpowers/plans/2026-12-14-phase2-sync-progress.md`
- Phase 3 Plan: `docs/superpowers/plans/2026-12-14-phase3-runtimes-courses.md`
- Phase 4 Plan: `docs/superpowers/plans/2026-12-14-phase4-capstone-mastery.md`

## Environment Note
- Non-git workspace (`C:\Users\Lenovo\OneDrive\Desktop\OBLICUM`), Windows PowerShell 5.1, Node v24.7.0, Python 3.11.0.
- Per-task verification uses `node --test` + `node build-site.mjs` + explicit file list inspection instead of git SHA ranges.

## Pre-Flight Conflict Scan
| Scope / Pair | Produces -> Consumes | Finding & Ruling |
|---|---|---|
| Phase 1 Task 1 <-> All Tasks | `loadCurriculumContext` + `build-site.mjs` manifest <-> New JS/worker/PWA files | Clean; each task appends its new files to `index.html`/lazy manifest + `build-site.mjs` and tests in `node:vm` with minimal DOM/storage stubs. |
| Phase 1 Task 3 (`editor-ui.js`) <-> Phase 1 Task 2 (`code-recorder.js`) & `app.js` | `enhanceCodeEditor` <-> `#code` (`#reset-code`), `#typed-code`, `#lab-code` | `app.js` already renders `#reset-code`. Ruling: `enhanceCodeEditor` supports `{ showReset: true }` (default) and `app.js` passes `{ showReset: false }` or binds existing `#reset-code` to prevent duplicate Reset buttons. |
| Phase 1 Task 4 (`router.js`) <-> `app.js` / `player.js` | `ensureScripts` lazy loader <-> top-level `courses`, `lessons`, `guides` | `renderList` / `updateList` / `outline` need `courses`, `lessons`, `guides` immediately. Ruling: keep catalog/course scripts (`catalog.js`, `lessons.js`, `workshops.js`, `web-topics.js`, `online-courses.js`) light and eagerly loaded (or loaded before `renderList`), and lazy-load heavy roadmap/trace/checkpoint/simulator/capstone modules (`roadmap-content.js`, `course-checkpoints.js`, `lesson-scenarios.js`, `teaching-notes.js`, `python-dsa.js`, `dsa-traces.js`, `dsa-experiments.js`, `python-fundamentals.js`, `simulators.js`, `capstone-lab.js`) via `ensureScripts` when entering roadmap, plan, review, dashboard, portfolio, lesson player, or search modal. |
| Phase 2 Task 1 (`progress.js`) <-> Phase 3 Task 7 (`online-courses.js`) | `getOverallProgress()` <-> `courses` count (`27` -> `32`, `3` -> `8` online) | Ruling: `progress.js` computes totals dynamically from `courses`, `onlineReferences`, `roadmapTracks`, and `leadTrackerPhases` instead of hardcoded constants. |
| Phase 3 Task 7 (`online-courses.js`) <-> `player.js` | `onlineReferences` <-> 8 `c.online` slugs | Ruling: `onlineReferences` maps `html`->`online-html`, `modern-css`->`modern-css`, `web-apis`->`browser-apis`, `accessibility`->`online-accessibility`, `javascript`->`practical-javascript`, `react`->`online-react`, `typescript`->`online-typescript`, `postgresql`->`online-postgresql` cleanly via `courses.find(c => c.online === slug)`. |
| Phase 4 Task 1 (`dashboard.js`) <-> Phase 4 Task 2 (`review-queue.js`) | `getDueReviewCount()` <-> `review-queue.js` | Task 1 runs before Task 2; Ruling: `dashboard.js` guards `typeof getDueReviewCount === 'function'` cleanly until Task 2 lands. |
| Phase 4 Task 3 (`diff-hints.js`) <-> Phase 3 Labs | `deriveThreeTierHints(lab)` <-> `hint` or `hints` | Ruling: `deriveThreeTierHints` supports both explicit `lab.hints` 3-tuples and single `lab.hint` + structural clue extraction from `lab.tests`/`lab.solution` without leaking full solution on Tiers 1–2. |

## Task Progress
- Phase 1 Task 1: complete (tests: 7/7 passing, build clean; review clean)
  - Minor notes deferred: `buildSite()` incremental cleanup (`rm(dist)`), `load-site.mjs` top-level `navigator`/`rAF` stubs.
- Phase 1 Task 2: complete (fix round 1/5 clean; tests: 12/12 passing, build clean)
  - Task 2: Ruling: Cache raw React/ReactDOM script text in parent (`loadReactScriptSources`) and mint `blob:` URLs inside the `srcdoc` iframe instead of parent-origin `blob:` URLs — opaque-origin `sandbox="allow-scripts"` `srcdoc` iframes fail to load parent `blob:` URLs under browser Blob URL Partitioning — negligible cost (142 KB cached once in memory).
  - Task 2: minor (deferred): `panel` (`code-recorder.js:263`) and `lines` (`code-recorder.js:276`) unused locals; `typed-error` handled in two `if` blocks; `compiled.error` / `catch` paths leave `playback.finish()` uncalled; `safeHook` could also guard reserved words; `error?.message ?? error` for primitive throws; `{ codeGeneration: { strings: false } }` in VM test.
- Phase 1 Task 3: complete (fix round 1/5 clean; tests: 15/15 passing, build clean)
  - Task 3: minor (deferred): `editor-ui.js:303-307` `removeItem` runs before `input` event; `editor-ui.js:213-217,309-310` `aria-pressed` + label flip & double `role="status"` announcement; `code-recorder.js` console preservation on `typed-error` & stale error on reset; `editor-ui.js:59-65` `applyIndentEdit` LF-only; `.lesson-player` dark gutter contrast; JS malformed syntax early-return test.
- Phase 1 Task 4: complete (tests: 22/22 passing, build clean; review clean)
  - Task 4: minor (deferred): `router.js:270-291,319-325` scroll/focus guard if superseded while awaiting `ensureScripts`; `app.js:266-271` updateNav/title on `ensureScripts` rejection; `code-recorder.js:163-171,285-303` forward `signal` to terminate `typescript-worker.js`; `tests/core.test.mjs` async `findQuery.oninput` await & extra `bindTopicLab`/`form.course-plan-picker` tests.
- Phase 1 Task 5: complete (tests: 25/25 passing, build clean; review clean)
  - Task 5: minor (deferred): `sw.js:90,112` `cache.put` quota `try/catch`; `sw.js:194-217` unused `message` `CACHE_VENDOR` handler scope check; `sw.js:123-126` dead catch fallback; `tests/core.test.mjs:2011` `skipWaitingCalls === 1` & `:1617` include `offline-cache.js`.
- Phase 2 Task 1: complete (tests: 28/28 passing, build clean; review clean)
  - Task 1: minor (deferred): `progress.js:111,215` explicit `Object.hasOwn(lessons, slug)`. (`sw.js` `SHELL_ASSETS` missing `'progress.js'` will be fixed in Phase 2 Task 2.)
- Phase 2 Task 2: complete (tests: 30/30 passing, build clean; review clean)
  - Task 2: minor (deferred): `sync.js:352` defer `URL.revokeObjectURL` after download click; `sync.js:449` clear stale `pendingPayload` when file picker cancelled; `tests/core.test.mjs:2557` drop unused `stubs.offlineCacheManager`.
- Phase 2 Task 3: complete (tests: 33/33 passing, build clean; review clean)
  - Task 3: minor (deferred): `sync.js:800` rename `findDirectChildWithClass` -> `findDescendantWithClass`; `sync.js:788` omit `lesson`/`step` when `0` outside lesson pages.
- Phase 2 Task 4: complete (tests: 35/35 passing, build clean; review clean)
  - Task 4: minor (deferred): `styles.css:64` `.sync-panel .sync-note/.sync-status/.sync-check` specificity; `sync.js:385` read `res.text()` once then `JSON.parse`.
- Phase 3 Task 1: complete (tests: 40/40 passing, build clean; review clean)
  - Task 1: minor (deferred): `code-recorder.js:262` `typeof Component === 'function'` & unexported/async React auto-mount (addressing in Phase 3 Task 2); `ts-shims.js:410` destructuring check; `ts-shims.js:685` relative stem match.
- Phase 3 Task 2: complete (tests: 44/44 passing, build clean; review clean)
  - Task 2: minor (deferred): `code-recorder.js` `__previewProps.courses` & `CourseRow`/`expensiveFilter`/`rows`/`query` stubs; `lesson-teaching.js:549-550` `&& source`; `lesson-teaching.js:486` `signal?.aborted` in `bindJsPreview` (fold into Phase 3 Task 3).
- Phase 3 Task 3: in_progress
- Pending Phase 3 Tasks 4–7
- Pending Phase 3 Tasks 1–7
- Pending Phase 4 Tasks 1–5
