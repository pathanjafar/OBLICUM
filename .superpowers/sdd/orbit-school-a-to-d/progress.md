# SDD ledger — plan: Orbit School Phases 1–4 (2026-12-14)

## Spec & Plans

- Spec: `docs/superpowers/specs/2026-12-14-orbit-school-a-to-d-design.md`
- Phase 1 Plan: `docs/superpowers/plans/2026-12-14-phase1-core-infra.md`
- Phase 2 Plan: `docs/superpowers/plans/2026-12-14-phase2-sync-progress.md`
- Phase 3 Plan: `docs/superpowers/plans/2026-12-14-phase3-runtimes-courses.md`
- Phase 4 Plan: `docs/superpowers/plans/2026-12-14-phase4-capstone-mastery.md`

## Environment Note

- Non-git workspace (`C:\Users\Lenovo\OneDrive\Desktop\OBLICUM`), Windows
  PowerShell 5.1, Node v24.7.0, Python 3.11.0.
- Per-task verification uses `node --test` + `node build-site.mjs` + explicit
  file list inspection instead of git SHA ranges.

## Pre-Flight Conflict Scan

| Scope / Pair                                                                       | Produces -> Consumes                                                            | Finding & Ruling                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Phase 1 Task 1 <-> All Tasks                                                       | `loadCurriculumContext` + `build-site.mjs` manifest <-> New JS/worker/PWA files | Clean; each task appends its new files to `index.html`/lazy manifest + `build-site.mjs` and tests in `node:vm` with minimal DOM/storage stubs.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Phase 1 Task 3 (`editor-ui.js`) <-> Phase 1 Task 2 (`code-recorder.js`) & `app.js` | `enhanceCodeEditor` <-> `#code` (`#reset-code`), `#typed-code`, `#lab-code`     | `app.js` already renders `#reset-code`. Ruling: `enhanceCodeEditor` supports `{ showReset: true }` (default) and `app.js` passes `{ showReset: false }` or binds existing `#reset-code` to prevent duplicate Reset buttons.                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Phase 1 Task 4 (`router.js`) <-> `app.js` / `player.js`                            | `ensureScripts` lazy loader <-> top-level `courses`, `lessons`, `guides`        | `renderList` / `updateList` / `outline` need `courses`, `lessons`, `guides` immediately. Ruling: keep catalog/course scripts (`catalog.js`, `lessons.js`, `workshops.js`, `web-topics.js`, `online-courses.js`) light and eagerly loaded (or loaded before `renderList`), and lazy-load heavy roadmap/trace/checkpoint/simulator/capstone modules (`roadmap-content.js`, `course-checkpoints.js`, `lesson-scenarios.js`, `teaching-notes.js`, `python-dsa.js`, `dsa-traces.js`, `dsa-experiments.js`, `python-fundamentals.js`, `simulators.js`, `capstone-lab.js`) via `ensureScripts` when entering roadmap, plan, review, dashboard, portfolio, lesson player, or search modal. |
| Phase 2 Task 1 (`progress.js`) <-> Phase 3 Task 7 (`online-courses.js`)            | `getOverallProgress()` <-> `courses` count (`27` -> `32`, `3` -> `8` online)    | Ruling: `progress.js` computes totals dynamically from `courses`, `onlineReferences`, `roadmapTracks`, and `leadTrackerPhases` instead of hardcoded constants.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Phase 3 Task 7 (`online-courses.js`) <-> `player.js`                               | `onlineReferences` <-> 8 `c.online` slugs                                       | Ruling: `onlineReferences` maps `html`->`online-html`, `modern-css`->`modern-css`, `web-apis`->`browser-apis`, `accessibility`->`online-accessibility`, `javascript`->`practical-javascript`, `react`->`online-react`, `typescript`->`online-typescript`, `postgresql`->`online-postgresql` cleanly via `courses.find(c => c.online === slug)`.                                                                                                                                                                                                                                                                                                                                    |
| Phase 4 Task 1 (`dashboard.js`) <-> Phase 4 Task 2 (`review-queue.js`)             | `getDueReviewCount()` <-> `review-queue.js`                                     | Task 1 runs before Task 2; Ruling: `dashboard.js` guards `typeof getDueReviewCount === 'function'` cleanly until Task 2 lands.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Phase 4 Task 3 (`diff-hints.js`) <-> Phase 3 Labs                                  | `deriveThreeTierHints(lab)` <-> `hint` or `hints`                               | Ruling: `deriveThreeTierHints` supports both explicit `lab.hints` 3-tuples and single `lab.hint` + structural clue extraction from `lab.tests`/`lab.solution` without leaking full solution on Tiers 1–2.                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

## Task Progress

- Phase 1 Task 1: complete (tests: 7/7 passing, build clean; review clean)
  - Minor notes deferred: `buildSite()` incremental cleanup (`rm(dist)`),
    `load-site.mjs` top-level `navigator`/`rAF` stubs.
- Phase 1 Task 2: complete (fix round 1/5 clean; tests: 12/12 passing, build
  clean)
  - Task 2: Ruling: Cache raw React/ReactDOM script text in parent
    (`loadReactScriptSources`) and mint `blob:` URLs inside the `srcdoc` iframe
    instead of parent-origin `blob:` URLs — opaque-origin
    `sandbox="allow-scripts"` `srcdoc` iframes fail to load parent `blob:` URLs
    under browser Blob URL Partitioning — negligible cost (142 KB cached once in
    memory).
  - Task 2: minor (deferred): `panel` (`code-recorder.js:263`) and `lines`
    (`code-recorder.js:276`) unused locals; `typed-error` handled in two `if`
    blocks; `compiled.error` / `catch` paths leave `playback.finish()` uncalled;
    `safeHook` could also guard reserved words; `error?.message ?? error` for
    primitive throws; `{ codeGeneration: { strings: false } }` in VM test.
- Phase 1 Task 3: complete (fix round 1/5 clean; tests: 15/15 passing, build
  clean)
  - Task 3: minor (deferred): `editor-ui.js:303-307` `removeItem` runs before
    `input` event; `editor-ui.js:213-217,309-310` `aria-pressed` + label flip &
    double `role="status"` announcement; `code-recorder.js` console preservation
    on `typed-error` & stale error on reset; `editor-ui.js:59-65`
    `applyIndentEdit` LF-only; `.lesson-player` dark gutter contrast; JS
    malformed syntax early-return test.
- Phase 1 Task 4: complete (tests: 22/22 passing, build clean; review clean)
  - Task 4: minor (deferred): `router.js:270-291,319-325` scroll/focus guard if
    superseded while awaiting `ensureScripts`; `app.js:266-271` updateNav/title
    on `ensureScripts` rejection; `code-recorder.js:163-171,285-303` forward
    `signal` to terminate `typescript-worker.js`; `tests/core.test.mjs` async
    `findQuery.oninput` await & extra `bindTopicLab`/`form.course-plan-picker`
    tests.
- Phase 1 Task 5: complete (tests: 25/25 passing, build clean; review clean)
  - Task 5: minor (deferred): `sw.js:90,112` `cache.put` quota `try/catch`;
    `sw.js:194-217` unused `message` `CACHE_VENDOR` handler scope check;
    `sw.js:123-126` dead catch fallback; `tests/core.test.mjs:2011`
    `skipWaitingCalls === 1` & `:1617` include `offline-cache.js`.
- Phase 2 Task 1: complete (tests: 28/28 passing, build clean; review clean)
  - Task 1: minor (deferred): `progress.js:111,215` explicit
    `Object.hasOwn(lessons, slug)`. (`sw.js` `SHELL_ASSETS` missing
    `'progress.js'` will be fixed in Phase 2 Task 2.)
- Phase 2 Task 2: complete (tests: 30/30 passing, build clean; review clean)
  - Task 2: minor (deferred): `sync.js:352` defer `URL.revokeObjectURL` after
    download click; `sync.js:449` clear stale `pendingPayload` when file picker
    cancelled; `tests/core.test.mjs:2557` drop unused
    `stubs.offlineCacheManager`.
- Phase 2 Task 3: complete (tests: 33/33 passing, build clean; review clean)
  - Task 3: minor (deferred): `sync.js:800` rename `findDirectChildWithClass` ->
    `findDescendantWithClass`; `sync.js:788` omit `lesson`/`step` when `0`
    outside lesson pages.
- Phase 2 Task 4: complete (tests: 35/35 passing, build clean; review clean)
  - Task 4: minor (deferred): `styles.css:64`
    `.sync-panel .sync-note/.sync-status/.sync-check` specificity; `sync.js:385`
    read `res.text()` once then `JSON.parse`.
- Phase 3 Task 1: complete (tests: 40/40 passing, build clean; review clean)
  - Task 1: minor (deferred): `code-recorder.js:262`
    `typeof Component === 'function'` & unexported/async React auto-mount
    (addressing in Phase 3 Task 2); `ts-shims.js:410` destructuring check;
    `ts-shims.js:685` relative stem match.
- Phase 3 Task 2: complete (tests: 44/44 passing, build clean; review clean)
  - Task 2: minor (deferred): `code-recorder.js` `__previewProps.courses` &
    `CourseRow`/`expensiveFilter`/`rows`/`query` stubs;
    `lesson-teaching.js:549-550` `&& source`; `lesson-teaching.js:486`
    `signal?.aborted` in `bindJsPreview` (fold into Phase 3 Task 3).
- Phase 3 Task 3: complete (fix round 1/5 clean; tests: 49/49 passing, build
  clean)
  - Task 3: minor (deferred): `framework-runners.js:1449-1459` dead
    `prelude`/`combined`; `framework-runners.js:1610` `__logs` appended on
    non-root selectors; `ts-react-labs.js:823-826` `options.runId` &
    `export { Name }` fallback; `framework-runners.js:207` hint mentions `null`
    instead of `undefined`.
- Phase 3 Task 4: complete (tests: 55/55 passing, build clean; review clean)
  - Task 4: minor (deferred): `roadmap.js:163` derive initial `#script-mode`
    from `<script>` attributes; `app.js:340` include `notEquals` in
    `needsElChecks`.
- Phase 3 Task 5: complete (fix round 1/5 clean; `!grade.passed` guard at `node-runner.js:3611`; tests: 58/58 passing, build clean)
  - Task 5: minor (deferred to Final Review Fix Wave / follow-up): `node-runner.js:3486` settle pending `runInWorker` promise on `#lab-stop` (resolved in Final Review Fix Wave); `node-runner.js:3603` forward `lab.env/argv/pathMode` defaults in `executeCases`; `node-runner.js:1285` fallback regex multi-declarator exports.
- Phase 3 Task 6: complete (built inline by main session after builder handoff; tests: 65/65 passing, build clean)
  - `simulators.js`: 17 deterministic engines + panels wired to 27 Observe steps across foundations/databases/system-design/engineering; `sql-trace-worker.js` returns `plan` + `rowsExamined` on `explain: true` (`quiet` skips trace frames); fixed pre-existing `statements?.free()` TypeError in worker `finally`.
- Phase 3 Task 7: complete (tests: 68/68 passing, build clean, browser-verified `?view=online` + a11y audit preview)
  - `online-courses.js` (eager): `online-html`, `online-accessibility` (`addWebTopic` + `a11yAuditPrelude` injected by `previewDocument` only when code calls `auditAccessibility(`), `online-react`/`online-typescript`/`online-postgresql` (`lesson()` units + `onlineCourseLab` -> graded roadmap labs via `courseLab`). 32 courses, 8 online. `renderOnline` lists local courses + Oblicum further study.
- Phase 4 Task 1: complete (`dashboard.js` eager: card progress bars, `dashboardSummaryData`, resume banner/card, `?view=dashboard`; nav "Progress").
- Phase 4 Task 2: complete (`review-queue.js` eager: SRS `orbit.srs.v1`, intervals 1/3/7/14/30 d, legacy hydration, `?view=review`, nav badge; keys no longer in `checkpointKeys` are ignored so renamed lessons cannot inflate the count).
- Phase 4 Task 3: complete (`diff-hints.js` lazy: LCS line diff with unified/split toggle, three-tier progressive hints).
- Phase 4 Task 4: complete (`capstone-lab.js` lazy: 7 phase kits embedded in `?view=plan`; STORE ZIP writer validated by Python `zipfile.testzip()`; acceptance checks run in the real runtimes: sandboxed iframe harness (P1/P2), SQLite worker (P2/P7), node-worker Express sandbox (P4), Pyodide with FastAPI/requests shim (P5), static checks (P3/P6). Passing all checks ticks the milestone and records evidence. Browser-verified: starters fail, references pass 7/7.)
- Phase 4 Task 5: complete (`portfolio.js` lazy: `?view=portfolio`, escaped HTML + Markdown export, print stylesheet; `tests/e2e-smoke.mjs` builds, serves `dist/` and checks 75 URLs return 200, optional Playwright step skipped when not installed).
- UI/animation pass: complete. Fixes: nav labels no longer wrap (8 items scroll sideways with edge fade under 1100 px); route enter animation + delayed loading state for lazy scripts (reduced-motion gated); previews get `allow-forms` (Chromium never fired `submit` in the sandbox) while CSP `form-action 'none'` still blocks navigation; diff context rows kept in one grid cell; review filter chips no longer inherit the header underline; SW precache uses `cache: 'reload'` and the shell cache is `orbit-shell-v2`; asset query strings bumped; regex lesson `$` anchor restored (13 KB HTML document removed from `roadmap-content.js:1855`). All CSS animations verified gated by `prefers-reduced-motion`. No page overflow at 375 px. (Prior checkpoint: tests 83/83, build clean, smoke 75/75; explainer: `docs/ui-and-motion.md`.)
- Final Review Fix Wave: complete (tests: 95/95 passing, build clean, smoke: 75/75 HTTP 200). Fixes landed:
  - Restored `allow-forms` (with strict `form-action 'none'` CSP and no `allow-same-origin`) on interactive previews in `code-recorder.js:441`, `ts-react-labs.js:986`, and `framework-runners.js:1725`.
  - `capstone-lab.js`: captured `editorApi` in `bindCapstoneWorkspace`, initialized `show(current)` before/with gutter sync, cleared `.capstone-compare` + gutter errors on tab switch and reset, stripped leading `./` in `inlineCapstoneDocument`, wired `AbortSignal` cleanup + timer clearing in `runCapstoneFrame` and `bindCapstoneWorkspace`, and accepted TypeScript props / `(props)` in `reactStructureChecks` while preserving `leads` + no-`useState` rules.
  - `app.js` & `roadmap-plan.js`: threaded route `signal` from `renderRoute` -> `renderRoadmapPlan({ signal })` -> `bindCapstoneWorkspace`, and guarded `onResult` when `signal?.aborted`.
  - `player.js`: rendered `codeReview` Myers line diff on non-roadmap `Review` steps lacking `workedAnswer`, and rendered 3-tier `progressiveHintMarkup` on HTML/CSS/modern-web `edit` workshops with `unit.solution`.
  - `review-queue.js` & `dashboard.js`: filtered `renderReviewQueue` rows against `checkpointItemForKey(row.key)` so `<p class="counts">` and `All due` match rendered cards while `getDueCheckpoints` retains raw behavior; validated `Array.isArray(parsed)` in `dashboard.js` for `orbit-school.saved.v1`.
  - `node-runner.js`: tracked `activeFinish` and `stopSeq` so `#lab-stop` settles pending `runInWorker` promises, stops multi-case loops, and lets `finally` restore UI state cleanly.
  - `sync.js`: updated `buildGistHttpError()` to read `res.text()` once before `JSON.parse` so non-JSON 5xx bodies never fail with `Body already used`.
  - `sw.js`: wrapped `cache.put()` in `try/catch` in `cacheFirst` and `staleWhileRevalidate` to survive `QuotaExceededError`.
  - `router.js`: added `activeNavigationToken` supersession guard in `navigateTo` (and `popstate`) so obsolete navigations skip scroll/focus after `ensureScripts`.
  - `styles.css`: scoped `.sync-status`, `.sync-check`, `.sync-note`, and `.sync-meta` under `.sync-panel` so `.sync-panel p` and `.sync-panel label` do not override them.
  - `roadmap.js`: initialized `#script-mode` in `Loading performance` from `document.querySelector('script[src]')` (`async` / `defer` / `blocking`).
  - `code-recorder.js`: guarded primitive `throw null` / `throw undefined` in `typedFrameSrcdoc`.
- Oblicum Redirect Removal & Screenshot Module-Card UI Pass: complete (`98/98` unit tests passing, `node build-site.mjs` clean, `node tests/e2e-smoke.mjs` HTTP `75/75` 200; live `browser` subagent blocked on `DevToolsActivePort` ENOENT).
  - Removed all external `https://oblicum.com/...` links from `player.js` (`renderOnline`) and `app.js` (`outline`), replacing them with internal companion track/course/plan/portfolio/sync links.
  - Added shared screenshot-layout builders in `dashboard.js` (`buildCourseModules`, `courseOverviewSectionsMarkup`, `renderOnlineOverviewCards`, `renderRoadmapInlineModuleRows`, `lessonRingSvg`) used by `app.js` (`outline(c)`), `player.js` (`renderOnline()`), and `roadmap.js` (`renderTrackOverview(c)`, `roadmapTopics()`, `renderRoadmapIndex()`): sync nudge (`?view=sync`), stats bar (`Modules`, `Lessons`, `Steps`, `Hours`/`Minutes`), 4 numbered "How it works" cards (`?view=portfolio` / `?view=sync`), and 2-column `.mod-grid` of `.mod-card` cards with colored top accent stripes, SVG progress rings, `.is-active` highlights, and `In progress` / `Completed ✓` pills across all online courses, catalog courses, and all 11 roadmap tracks (all topics).
  - Styled `.sync-nudge`, `.course-stats`, `.how-cards`, `.mod-grid`, `.mod-card`, `.mod-lesson`, `.mod-ring`, `.mod-pill`, dark theme `:root[data-theme=dark]` colors, and responsive `<=960px` / `<=640px` mobile stacking in `player.css`.
- Oblicum Online Hub Design & Narrative/Mental-Model Explanation Pass: complete (`99/99` unit tests passing, `node build-site.mjs` clean, `node tests/e2e-smoke.mjs` HTTP `75/75` 200, live `agent-browser` verified).
  - Rebuilt `?view=online` (`player.js` `renderOnline()` + `dashboard.js` `renderOnlineOverviewCards()`) with Oblicum's `/training/online` hub architecture: `ONLINE TRAINING · FREE · RUNS LOCALLY` hero, `RUNS IN BROWSER` callout pill, aggregate stats + 4 "How it works" cards, 2-column `.online-toc` quick directory (`WEB PLATFORM`, `PROGRAMMING & FRAMEWORKS`, `SYSTEMS, DATABASES & BACKEND`, `FULL-STACK & CAPSTONE` covering the 8 core online courses + interactive roadmap tracks with live progress rings), and stacked `.showcase-card` cards featuring icon tiles, rich `COURSE_NARRATIVES` step-by-step explanations, and 8-color pastel numbered `.pill-tag` module/lesson pills in both light and dark modes.
  - Added `RUNS IN BROWSER` badges + `course-narrative` explanations to course overviews (`app.js` `outline`) and roadmap track overviews (`roadmap.js` `renderTrackOverview`), plus a 3-block structured mental-model breakdown (`.explain-grid` / `.explain-block`: `Core idea`, `Why it works` / `How it works`, and `Step flow`) on `Theory` steps in `player.js` (`renderLesson`).
  - Added `#finder::backdrop` polish, dark-mode pill colors, `.online-toc a { white-space: normal }` mobile wrap fix, and verified `scrollWidth === 375` on `375x812` mobile in headless Chromium via `agent-browser` with zero console errors and zero `oblicum.com` links.
- Oblicum 4-Screenshot Catalog, Overview & Interactive Lesson Player UI Overhaul: complete (`100/100` unit tests passing, `node build-site.mjs` clean, `node tests/e2e-smoke.mjs` HTTP `75/75` 200, `DIST_OBLICUM_MATCHES=0`, live Chromium verified via `agent-browser`).
  - Upgraded `?view=all`, `?path=web`, and `?view=saved` course lists (`app.js` `section()` + reusable `dashboard.js` `renderCourseShowcaseCard()`) from bare tiles to full-width `.showcase-card` cards with rounded icon badge, `FREE · ... · RUNS IN BROWSER`, `.sequence-tag`, `COURSE_NARRATIVES`, 8-color pastel `.pill-tag` pills, bookmark toggle, `.card-progress` bar, and `Start learning →`.
  - Added `Share this course` (`courseShareButtonMarkup` + `bindCourseShare`) and `Start the first lesson` CTA in `app.js` (`outline(c)`) and `roadmap.js` (`renderTrackOverview(c)`), updated `howItWorksMarkup()` Card 2 to `2 · See how it fits`, and aligned `.mod-card` / `.showcase-card` accents (`01` `#0284c7`, `02` `#b41775`, `03` `#15803d`, `04` `#6d28d9`).
  - Rebuilt lesson player (`player.js` `renderLesson()` + `dashboard.js` `lessonLearnCardMarkup()` / `lessonFlowDiagramMarkup()` / `bindLessonFlowDiagram()` + `player.css`): 1-line intro, `MIN · LEVEL · STEPS`, `#share-step`, multi-color capsule `.step-track` (`data-step-color="0..7"`), `.player-left` (`Step X of Y` + `<kbd>←</kbd><kbd>→</kbd>` + `YOU'LL LEARN` green-check outcomes card), interactive execution flow `.diagram-card` with `↻ Replay` stepping animation, and side-by-side `.code-io-grid` pairing `.source-panel` with dark `.output-terminal` (`#161822` / `.terminal-out`); fixed `sourceFile()` in `player.js` so Python/SQL/TS/React/Node/JS lessons show accurate filenames (`example.py`, `workshop.sql`, `example.ts`, `CourseView.jsx`, `server.mjs`) instead of `HTML preview`, fixed `.step-caption .step-pill-badge` contrast specificity, and tightened mobile `.step-track` so all steps render on one row with zero horizontal overflow at `375x812`.
- UX Flow Audit Remediation (Passes 1–3): complete (`101/101` unit tests passing, `node tests/e2e-smoke.mjs` HTTP `75/75` 200, `DIST_OBLICUM_MATCHES=0`, live Chromium desktop + dark + `375x812` mobile verified).
  - Pass 1 (Review gate & Practice above-the-fold flow): deduplicated redundant `Review` quizzes (`player.js` `formSteps`/`offlineSteps`/`lessonSteps` and `current.review && !c.roadmap && item` gate), clamped out-of-range `?step=` to `Review`, clarified locked `#finish-step` guidance on roadmap Review steps, suppressed dead `#notes` and static `.diagram-card` on coding `Practice` steps, compacted `#lab-code` (`rows="7"` in `python-playground.js`) and placed `.scenario-check` below the HTML Practice editor (`edTop: 420px`, `#output` `731px`, Python `#lab-test` bottom `825px`), and moved overview `.actions` above secondary stats/facts in `app.js` (`outline`), `roadmap.js` (`renderTrackOverview`), and `player.js` (`renderOnline`) (dropping overview `.actions` from `931px` to `492px`).
  - Pass 2 (Nav consolidation & mobile drawer): grouped `Online hub`, `Web path`, and `Saved` under `<details id="nav-more">` in `index.html`, added `#nav-toggle` drawer (`app.js`, `styles.css` `@media(max-width:960px)` with `.tools .nav-toggle` hidden at desktop and `44px` full-row touch targets on `375x812` mobile, `scrollWidth === 375`).
  - Pass 3 (Typography, `#finder` keyboard & cold-start onboarding): capped copy measures at `65ch`, toned down card corner radial blobs & uppercase eyebrows, compacted `.editor-toolbar` in `editor-ui.js`, added `ArrowDown`/`ArrowUp`/`Enter` selection in `#finder`, tactile `:active { transform: scale(0.97) }`, and quick-start/warm-up cards in empty `dashboard.js` and `review-queue.js` views.
- Still deferred (minor): none — resolved in Enhancements Tracks 1–3 below.
- Enhancements Tracks 1–3 (309/309 Interactivity, Certificates/QR Sync/Generalized Framework Compiler, Editor Highlight/Split Pane/Fonts/Playwright QA): complete (`110/110` tests passing, `node build-site.mjs` clean, `78/78` HTTP 200 smoke, Playwright Chromium `13` routes + Track 1–3 interactive + `375x812` mobile checks passing, `DIST_OBLICUM_MATCHES=0`).
  - Track 1 (`interactive-curriculum.js`, `roadmap-labs.js`, `player.js`, `player.css`, `dashboard.js`, `router.js`, `sw.js`, `build-site.mjs`): raised interactive Practice coverage from `225/309` to `309/309` across all `32` courses (`3` `postgresql-for-developers` SQLite labs, `5` SQLite + `4` JS `roadmap-databases` labs, `7` `roadmap-node` Node Worker labs via `EXTRA_NODE_EXERCISES`, `15` `roadmap-foundations` JS labs, `33` `roadmap-system-design` JS labs, `17` `roadmap-engineering` JS labs), eliminated generic `'Read the source alongside...'` fallback outputs across all steps (`resolveStepExpectedOutput`), wired live `▶ Run` snippet execution (`[data-step-run]`) in `.code-io-grid` `.output-terminal`, and replaced coarse 8-template diagrams with per-topic domain diagrams (`resolveTopicDiagram` -> `lessonDiagramSpec`).
  - Track 2 (`portfolio.js`, `sync.js`, `framework-runners.js`, `dashboard.js`, `app.js`, `styles.css`): added Completion Certificate Studio (`buildCertificateSvg`, XML-escaped learner name persisted under `orbit.learner.name`, `?view=portfolio&cert=<slug>`, `Certificate ↗` links on completed course overviews/cards, printable + `.svg` download), implemented zero-token compressed `#sync-backup=` URL transfer (`encodeBackupShareHash` / `buildBackupShareUrl` / `decodeBackupShareHash`, `hashchange` + `app.js` `#sync-backup=` auto-routing, stripping `orbit.sync.token` and rejecting `__proto__`) paired with a pure-JS ISO/IEC 18004 Level-L Byte-mode QR encoder (`encodeQrMatrix` V1–V20, `renderQrSvg`), and upgraded `framework-runners.js` with a CSP-safe recursive-descent expression/statement evaluator (`evalExpr`) + balanced block scanners (`expandAngularBlocks`, `expandVue`, `expandSvelte`, balanced Svelte `$state`/`$derived`, `#ref` Angular element inputs, multi-button Lit handlers).
  - Track 3 (`editor-ui.js`, `player.js`, `player.css`, `node-runner.js`, `build-site.mjs`, `index.html`, `manifest.webmanifest`, `sw.js`, `styles.css`, `vendor/fonts/`, `icon-192.png`, `icon-512.png`, `package.json`, `tests/e2e-smoke.mjs`): added live syntax-highlighted `.editor-highlight` sibling overlay inside `.editor-body`, draggable & keyboard-accessible `.player-resizer` (`orbit.ui.split` clamped 30–65%), bundled `.woff2` fonts (`Plus Jakarta Sans` + `IBM Plex Mono`), PNG PWA icons (`192x192` / `512x512`), Open Graph `<meta>` tags, clean `rm`/`dist` rebuild + `// build-digest:` in `dist/sw.js` while keeping `SHELL_CACHE = 'orbit-shell-v2'`, fixed `node-runner.js` multi-declarator exports + `lab.env`/`argv`/`pathMode` forwarding, and upgraded Playwright headless Chromium smoke verification in `tests/e2e-smoke.mjs`.
