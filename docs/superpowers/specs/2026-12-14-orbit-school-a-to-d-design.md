# Orbit School: Full Platform Expansion (Gaps 1–5 & Workstreams A–D) Design Specification

**Date:** 2026-12-14  
**Status:** Ready for user approval (builder review completed)  
**Target Repository:** `C:\Users\Lenovo\OneDrive\Desktop\OBLICUM`  
**Build & Deployment:** Pure static output in `dist/` via `node build-site.mjs` (`vercel.json` `framework: null`)

---

## 1. Intent & Why

Orbit School reproduces Oblicum’s catalog and web learning path (`course-catalog-analysis.md`, `rea-catalog-evidence.json`) and extends it with a 6-step guided pedagogy (`Theory → Predict → Observe/Trace → Compare → Practice → Review`), 11 roadmap tracks (237 topics), and local browser runtimes in `vendor/` (Pyodide 0.27.7, TypeScript, React, `sql.js`, `acorn`, `parse5`).

However, deep inspection shows that Orbit School’s interactive capabilities are unevenly wired:
1. **Disconnected runtimes:** All 12 non-`modern-web-development` catalog courses (36 lessons), 4 of 15 `roadmap-typescript` topics, 16 of 21 `roadmap-react` topics (which fail on missing `export` or unshimmed imports), and 100% of `roadmap-node`, `roadmap-system-design`, `roadmap-engineering`, and 14/15 `roadmap-foundations` lack working interactive execution or simulation.
2. **Incomplete Oblicum online parity:** `onlineReferences` in `player.js` lists 8 online courses, of which only 3 (`modern-css`, `practical-javascript`, `browser-apis`) exist locally; the other 5 (`HTML`, `Accessibility`, `React`, `TypeScript`, `PostgreSQL`) link off-site.
3. **Preview sandbox gap:** `bindTypedPlayground` in `code-recorder.js` runs user TSX/TS in an unsandboxed `iframe` without a CSP, unlike `previewDocument` (`app.js`) and `runJsCase` (`roadmap-labs.js`).
4. **Editor & navigation friction:** Raw `<textarea>` editors lack line numbers, indentation, run shortcuts, error-line jumping, and universal Reset buttons; every step link triggers a full page reload of all 25 `<script>` files (~400+ KB + 39.6 MB `vendor/`); and there is no offline Service Worker or automated test suite.
5. **Browser-locked state:** Saved courses, completed lessons, checkpoint results, code drafts, and Lead Tracker milestone evidence live solely in `localStorage` with no backup, sharing, or cross-device sync, and lesson completion vs. checkpoint pass states are disconnected and invisible on catalog cards.

This specification designs a cohesive, phased expansion covering **all identified gaps (1–5) and all four workstreams (A–D)** while keeping Orbit School’s zero-backend, static-deployable architecture intact.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **Complete runtime wiring & sandbox safety:** Make every catalog course, TypeScript topic, React topic, HTML/CSS topic, and SQL topic run safely inside `sandbox="allow-scripts"` + strict CSP iframes or Web Workers.
- **Interactive coverage for every track:** Provide live code runners or interactive visual simulators for `Foundations`, `Node.js`, `Databases`, `System Design`, and `Engineering Practices`, plus local interactive versions of all 8 Oblicum online courses.
- **Portability & zero-server sync (Workstream A):** Enable full JSON export/import backup, compressed URL-hash draft sharing, and optional client-side GitHub Gist sync.
- **Capstone & mastery loop (Workstream C):** Upgrade the 7-phase Lead Tracker into a multi-file interactive capstone workspace with automated acceptance checks and downloadable starter ZIPs; add a unified progress dashboard, card progress indicators, SM-2-lite spaced-repetition review, code diffs + 3-tier hints, and printable/Markdown portfolio export.
- **Modern UX, performance & QA (Workstream D):** Upgrade all editors cleanly without breaking keyboard accessibility, introduce History-API SPA routing with lazy data loading, add offline PWA support (`manifest.webmanifest` + `sw.js`), and ship an automated Node + browser test suite.

### Non-Goals
- Running a custom backend server, user database, or OAuth proxy on Vercel (deployments remain 100% static `dist/`).
- Executing native Docker containers, OS-level processes, or real PostgreSQL binaries in the browser (Node HTTP/FS, Git, Docker/CI, and Postgres-specific features like `EXPLAIN` / JSONB / locks use deterministic in-browser simulators/SQLite equivalents labeled clearly as simulated runtimes).
- Breaking existing saved `localStorage` keys (`orbit-school.saved.v1`, `orbit-school.completed.<slug>`, `orbit.plan.*`, `orbit.roadmap.project.v1*`, `orbit.work.*`, `orbit-theme`) or deep-link query URLs (`?view=`, `?course=`, `?lesson=`, `?step=`, `?goal=`).

### Anti-Goals
- **Keyboard traps in enhanced editors:** Adding `Tab` indentation MUST include an explicit keyboard escape mode (e.g., `Esc` toggles `Tab` navigation vs. indent, with a visible ARIA status hint) so keyboard-only learners are never trapped in an editor.
- **Unsandboxed code execution:** Never inject learner HTML/JS/TS/JSX into an unsandboxed iframe or run `new Function` in the parent window.
- **Bloating initial page load:** Do not eagerly load 39.6 MB of `vendor/` or large simulator datasets until needed.

---

## 3. Architectural Approaches & Design Calls Made

### Approaches Considered
1. **Option 1 — Pure-Static Zero-Backend Extension (Selected):** Preserve `build-site.mjs` + `vercel.json` (`framework: null`), implement new editors, simulators, ZIP generator, diff engine, SRS scheduler, SPA router, and framework/module shims in zero-install vanilla JS/CSS/Web Standards, and use JSON/URL-hash/GitHub-Gist-PAT for sync.
2. **Option 2 — Full-Stack Vercel + Bundler Pipeline:** Add `package.json` + Vite/esbuild + Vercel serverless API routes + Postgres/KV + OAuth, bundling CodeMirror 6 and official Vue/Svelte compilers. Rejected because it breaks Orbit School’s zero-server static deployment model and requires external DB/OAuth credentials.

### Calls Made (Explicit Builder Defaults)
1. **No external npm runtime dependencies in `dist/`:** Editor enhancements, line-diffing, LZ/deflate compression (via built-in `CompressionStream` / `DecompressionStream` with base64url fallback), uncompressed ZIP generation, and framework/library shims are implemented in pure vanilla JS modules.
2. **Framework previews for Vue, Svelte, Angular, SolidJS, Lit:** Rather than fetching multi-MB compiler binaries, `framework-runners.js` provides deterministic, sandboxed browser micro-runtimes implementing the subset of APIs taught in `lessons.js` and `workshops.js` (Lit via standard Custom Elements + `html`/`css` template micro-runtime; React via existing `vendor/react`; Vue `ref`/`computed`/`v-model`/`v-for`; Svelte 5 `$state`/`$derived`/`onclick`/props transform; Angular `signal`/`computed`/`@for`/`@empty`; SolidJS `createSignal`/`createMemo`/`Show`/`For`), paired with clear labeling when running in a framework micro-sandbox.
3. **Node & System Design runtimes:** `node-runner.js` simulates `node:fs/promises`, `node:readline`, `node:http` (`createServer` + test request harness), `express`-style routing/middleware, and stream backpressure inside an isolated sandboxed worker; System Design and Git use deterministic frame-based interactive simulators integrated with `tracePanel`.
4. **Cloud sync mechanism:** Client-side GitHub Gist API (`https://api.github.com/gists`) using a learner-supplied fine-grained Personal Access Token (`gist` scope only) stored optionally in `localStorage` (with a clear security warning and "Forget token" action), plus 100% offline JSON file backup/restore and URL-hash sharing.
5. **Testing stack:** Built-in Node v24.7.0 `node:test` + `node:assert/strict` (in `tests/`) for curriculum integrity, build verification, worker/transpiler tests, and `jsdom`/headless DOM checks if unavailable—requiring zero external test installs, with an optional Playwright hook if Playwright is installed locally.
6. **Backend/ops track coverage (User-confirmed Option 1):** Build the ~18 high-impact interactive simulators/runners across `Foundations`, `Node.js`, `Databases`, `System Design`, and `Engineering Practices` (see Section 5.3.B), while purely conceptual/ops topics in those 5 tracks (such as *Linux servers and SSH*, *Processes, threads and memory*, *NestJS architecture*, *Socket.IO*, *NoSQL and MongoDB*, *Domain-driven design*, *Infrastructure as code*, *Incident handling and postmortems*) retain `ScenarioCheck` + reflection `Practice` steps.
7. **TypeScript/React `Theory` checking & verbatim snippets:** Keep `roadmap-content.js` snippets verbatim; inject hidden ambient `.d.ts` and runtime shims (`Lead`, `LeadStatus`, `fetch`, NestJS/TypeORM decorators, `req`/`res`, `zod`) inside `typescript-worker.js` so the 4 intentional `// ✗` snippets in `roadmap-typescript` surface their real compiler error until fixed by the learner (while the remaining 10 compile cleanly), and enable `ts.createProgram` strict checking on `.tsx`/`.jsx` (`roadmap-react`) using bundled React + minimal DOM `.d.ts` shims.
8. **Online courses 1-to-1 parity & disambiguation:** Keep `practical-javascript` (`online: 'javascript'`) as the JavaScript online course (expanding it with closures/`this`/immutability lessons if helpful) and author **5** new local online courses (`online-html`, `online-accessibility`, `online-react`, `online-typescript`, `online-postgresql`) with distinct titles (`HTML Foundations`, `Accessibility`, `React Essentials`, `TypeScript Essentials`, `PostgreSQL Essentials`) — producing **8 total online courses** mapped 1-to-1 to `onlineReferences` in `player.js`. `?view=online` (`renderOnline()`) renders those 8 online courses directly alongside a link to `?view=all` for the full catalog.
9. **Phase 5 Lead Tracker Pyodide bridge:** Provide a pure-Python `fastapi` / `fastapi.testclient` / `requests`-transport shim in Pyodide's virtual filesystem alongside `leads.csv` + `importer.py` + `pytest` acceptance checks, bridged with Phase 4's persisted `leads` state in `localStorage` so learners can run `@app.post` and `requests.post(..., timeout=...)` locally without external network calls.

---

## 4. Phased Delivery Order & Module Architecture

Work is structured in 4 sequential phases so each phase leaves the site buildable and testable:

| Phase | Scope | Key New / Modified Files |
|---|---|---|
| **Phase 1 (Workstream D + Gap 3 & 4)** | Secure `bindTypedPlayground` sandbox; enhanced code editor component; History-API SPA router + lazy module loader; PWA `manifest.webmanifest` & `sw.js`; Node test harness | `editor-ui.js`, `router.js`, `sw.js`, `manifest.webmanifest`, `code-recorder.js`, `app.js`, `player.js`, `player.css`, `styles.css`, `index.html`, `build-site.mjs`, `tests/` |
| **Phase 2 (Workstream A + Gap 5 partial)** | Unified progress model; JSON backup export/import; URL-hash draft sharing; optional GitHub Gist sync modal/settings; storage migration | `sync.js`, `progress.js`, `app.js`, `player.js`, `learning-plan.js`, `styles.css` |
| **Phase 3 (Workstream B + Gap 1 & 2)** | Wire TypeScript/React/SQL/JS/Framework runners to all 13 catalog courses + 15 TS + 21 React topics; virtual module shims; Node/HTTP runner; interactive simulators (Git, SQL EXPLAIN, 6 System Design, Engineering); 5 remaining Oblicum online courses + missing HTML/CSS/PWA previews | `framework-runners.js`, `node-runner.js`, `simulators.js`, `ts-react-labs.js`, `web-topics.js`, `lesson-teaching.js`, `roadmap.js`, `roadmap-labs.js`, `player.js`, `app.js`, `lessons.js`, `workshops.js` |
| **Phase 4 (Workstream C + Gap 5 complete)** | Unified Dashboard & card progress bars; SM-2-lite Spaced Repetition (`?view=review`); line diff + 3-tier hints; interactive Lead Tracker multi-file workspace + acceptance checks + starter ZIP; printable/Markdown portfolio export | `dashboard.js`, `review-queue.js`, `diff-hints.js`, `capstone-lab.js`, `portfolio.js`, `roadmap-plan.js`, `learning-plan.js`, `player.js`, `app.js`, `styles.css`, `player.css` |

---

## 5. Detailed Design by Workstream

### 5.1 Phase 1: Core Infrastructure, Security, Editor UX, SPA & PWA (Workstream D)

#### A. Sandboxing `bindTypedPlayground` (`code-recorder.js`)
- **Problem:** `bindTypedPlayground` (`code-recorder.js` L228–L239) creates an unsandboxed `<iframe>` without CSP so `srcdoc` can load `vendor/react/*.js` via relative `<script src>`.
- **Fix:**
  1. Cache `vendor/react/react.production.min.js` and `vendor/react/react-dom.production.min.js` text once in memory in `code-recorder.js` via `fetch()` on first React run (re-exported via `URL.createObjectURL(new Blob(...))` or inlined safely before user code).
  2. Set `frame.setAttribute('sandbox', 'allow-scripts')` on `typed-frame`.
  3. Inject CSP `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">` inside `frame.srcdoc`.
  4. Communicate solely via `parent.postMessage(..., '*')` filtered by `event.source === frame.contentWindow` and `runId` (matching `app.js` `bindEditor`).

#### B. Enhanced Accessible Code Editor (`editor-ui.js`)
- Wraps every code `<textarea>` (`#code`, `#typed-code`, `#lab-code`, `#lab-input`, capstone file editors) without replacing native `<textarea>` value semantics so `bindDraft(field, key)` and `value` listeners keep working unchanged.
- **Features:**
  - Synchronized gutter showing 1-based line numbers + highlighted error/active line badge.
  - Optional `Tab` / `Shift+Tab` 2-space indent/outdent mode with explicit **`Esc` toggle** (or toolbar toggle button `"Tab indents" / "Tab moves focus"`) + polite status announcement so accessibility and keyboard navigation are preserved.
  - `Ctrl+Enter` / `Cmd+Enter` triggers the primary Run/Compile button in the enclosing playground.
  - Clicking an error diagnostic (e.g., `TypeScript line 4: ...` or Python/JS error line) places focus and cursor selection on that line and scrolls it into view.
  - **Universal Reset button** (`data-reset-editor`) added to Python, JS, SQL, TypeScript, React, and framework playgrounds, storing the original starter snippet in memory (`dataset.starter` or closure), clearing the `localStorage` draft on confirmation/click, and updating `role="status"`.

#### C. History-API SPA Router & Lazy Loading (`router.js`, `app.js`, `index.html`, `build-site.mjs`)
- **URL compatibility:** Keep exact URL query schema (`?path=web`, `?view=all|saved|roadmap|plan|online|review|dashboard|sync`, `?course=<slug>&lesson=<n>&step=<n>&goal=<g>`), plus `file://` hash fallback.
- **Navigation interception:**
  - Intercept same-origin internal `<a href="?...">` clicks (ignoring modifier keys / `target="_blank"`) and `<form method="get">` submissions; call `history.pushState(null, '', url)` and re-render `<main>` + update `<nav aria-current>` + focus management (`main.focus()` or `h1` focus) without full-page reloads.
  - Handle `window.addEventListener('popstate', route)` cleanly; ensure per-view `keydown` and `message` listeners are registered once or cleaned up via an `AbortController` per render (`renderAbort.abort()`) so listeners never leak across SPA navigations!
- **Lazy curriculum/script loader:**
  - Keep core shell scripts (`catalog.js`, `progress.js`, `router.js`, `app.js`) small (~30–50 KB total) for fast first paint.
  - Load heavy data scripts (`roadmap-content.js` 343 KB, `course-checkpoints.js` 78 KB, `lesson-scenarios.js` 56 KB, `workshops.js`, `python-dsa.js`, `simulators.js`) dynamically via a deduplicated `<script>` loader (`ensureScripts([...])`) when entering Roadmap, Plan, Search modal, Review, or Lesson Player views, exposing the exact same top-level globals so existing references work seamlessly.
  - In `build-site.mjs`: scan both `index.html` and a manifest list (including all dynamically loaded `.js` modules, `sw.js`, `manifest.webmanifest`, workers, and `vendor/`) so every runtime file is copied into `dist/`.

#### D. PWA & Offline Asset Caching (`manifest.webmanifest`, `sw.js`)
- Add `manifest.webmanifest` (name `"Orbit School"`, standalone display, SVG/PNG icon data or inline icon, theme colors `#faf9f6` / `#19191e`).
- Register `sw.js` cleanly on `http:`/`https:` origins (skip gracefully on `file:`).
- **Cache strategy:**
  - Pre-cache the app shell (`index.html`, CSS, core JS, workers) under a versioned cache (`orbit-shell-v1`) on `install`.
  - Use stale-while-revalidate or network-first with cache fallback for HTML/JS/CSS updates.
  - Use cache-first for `vendor/` assets (`vendor/pyodide/*`, `vendor/typescript/*`, `vendor/sql-js/*`, `vendor/acorn/*`, `vendor/parse5/*`, `vendor/react/*`) so heavy WASM/compiler files are cached locally once requested without forcing a 39.6 MB download on initial page visit.
  - Add an `"Offline storage"` status control in the Sync/Settings panel showing cached runtimes and offering a `"Download all runtimes for offline"` button + `"Clear runtime cache"` action.

---

### 5.2 Phase 2: Progress Unification, Backup & Cross-Device Sync (Workstream A)

#### A. Unified Progress Store (`progress.js`)
- **Backward-compatible normalization:** Read existing `localStorage` keys (`orbit-school.saved.v1`, `orbit-school.completed.<slug>`, `orbit.plan.*`, `orbit.roadmap.project.v1*`, `orbit.work.*`, `orbit-theme`) without changing key names.
- Add computed selectors:
  - `courseProgress(slug)`: `{ completedCount, totalLessons, checkpointsPassed, checkpointsTotal, percent }` combining `completed` lessons and passed checkpoints.
  - `overallProgress()`: totals across Catalog courses, Online courses, 11 Roadmap tracks, and 7 Lead Tracker milestones.
  - `lastActive()`: reads `orbit.plan.<goal>.last` + `step` to power a "Resume where you left off" card.
- **Sync completion & recall:** Passing a checkpoint on Review sets checkpoint state (`passed`) AND marks the lesson complete if the learner clicks complete (or optionally auto-completes when both quiz and recall pass, keeping manual toggle available).

#### B. JSON Export / Import & URL-Hash Code Sharing (`sync.js`)
- Accessible from header utility button (`Sync / Backup`) or `?view=sync`:
  - **Export JSON:** Serializes all `orbit-school.*` and `orbit.*` keys (excluding any GitHub PAT!) into `{ schema: "orbit-school.backup.v1", exportedAt, data: { ... } }` and downloads `orbit-school-backup-YYYY-MM-DD.json`.
  - **Import JSON:** Validates schema and key prefixes (`orbit-school.` / `orbit.` only—rejects arbitrary keys), shows a preview diff (`X completed lessons, Y drafts, Z checkpoints`), and lets the user choose **Merge (keep newer/union of completed sets)** or **Replace**.
  - **Shareable Code Snapshot Links:** Adds a `"Share code link"` button inside code playgrounds that compresses `{ course, lesson, step, code, input }` using browser `CompressionStream('deflate-raw')` (with uncompressed base64url fallback) into `#snapshot=...` (size-capped at 16 KB). Opening a `#snapshot=` URL prompts *"Load shared code into editor? (Your saved draft will be backed up)"* before overwriting the local draft.

#### C. Optional Client-Side GitHub Gist Sync (`sync.js`)
- Zero-backend cloud sync via GitHub REST API (`POST /gists`, `PATCH /gists/:id`, `GET /gists/:id`):
  - User enters a GitHub fine-grained token (`gists` permission only) + optional Gist ID (auto-created on first push as a secret Gist `orbit-school-progress.json`).
  - Token is stored only if user checks `"Remember token in this browser"` (otherwise held in `sessionStorage` or memory), never included in JSON backups or Gist payloads, and removable via `"Disconnect & forget token"`.
  - **Push / Pull / Smart Merge:** Unions `completed` sets and `passed` checkpoints, prefers longer/non-empty drafts on conflict or prompts user, and records `lastSyncedAt`.

---

### 5.3 Phase 3: Full Runtime Wiring, Simulators & All 8 Local Courses (Workstream B + Gaps 1 & 2)

#### A. Wire All 12 Static Catalog Courses + 15 TS + 21 React Topics (`lesson-teaching.js`, `ts-react-labs.js`, `framework-runners.js`)
1. **Fix `workedSource()` dispatch (`lesson-teaching.js`):**
   - Detect language cleanly from `topic.parts` OR `sourceFile(course, unit)` extension (`.ts`, `.tsx`, `.jsx`, `.sql`, `.js`, `.vue`, `.svelte`), removing the brittle regex filter on TypeScript snippets so **all 14 TypeScript code snippets** (`Enums`, `Utility types`, `Template literal types`, `Runtime validation with zod` included) open in the TypeScript playground (`tsconfig` JSON topic gets an interactive JSON strictness checker toggle!).
2. **Virtual Module Shims for TypeScript & React (`typescript-worker.js`, `code-recorder.js`):**
   - Extend `typescript-worker.js` to accept an optional `files` map (`{ [moduleName]: source }`) plus built-in hidden ambient `.d.ts` definitions (`Lead`, `LeadStatus`, `fetch`, `Window`, `ImportMetaEnv`, NestJS/TypeORM decorator types, `req`/`res`) and runtime shims for `roadmap-react` and `roadmap-typescript`:
     - Enable `ts.createProgram` strict checking for `.tsx`/`.jsx` as well as `.ts` (using bundled React + minimal DOM `.d.ts`), leaving `roadmap-content.js` snippets verbatim so the 4 `// ✗` snippets intentionally show their TypeScript compiler diagnostic until the learner fixes them while the other 10 compile cleanly.
     - `./LeadCard`, `./NewLeadForm`, `@/lib/db`, `@/components/ui/button`, `@/components/ui/dialog` (self-contained interactive components/in-memory lead store so imports resolve cleanly).
     - `react-router-dom` (in-memory `<MemoryRouter>`, `<Routes>`, `<Route>`, `<Link>`, `useParams`, `useNavigate`).
     - `@tanstack/react-query` (`QueryClient`, `QueryClientProvider`, `useQuery` over an in-memory mock lead API with configurable delay/error).
     - `zustand` & `zustand/middleware` (`create`, `persist` using in-memory/mock storage).
     - `zod`, `react-hook-form`, `@hookform/resolvers/zod` (lightweight subset implementing `z.object`, `z.string`, `z.number`, `safeParse`, `useForm`, `register`, `handleSubmit`).
     - `@testing-library/react` & `@testing-library/user-event` (lightweight `render`, `screen`, `userEvent.click`/`type`, `expect` running inside the React preview iframe and printing test PASS/FAIL output!).
   - For the 16 `roadmap-react` snippets that are JSX fragments or helper snippets without `export default`, wrap or auto-detect the component/fragment in a runnable `PreviewApp` wrapper or provide complete runnable equivalents so **all 21 React topics** render live without throwing `"Export a React component"`.
3. **Graded `Practice` Labs for TypeScript, React, HTML/CSS & Frameworks (`ts-react-labs.js`, `workshops.js`, `app.js`):**
   - Add `tsExercises` (15 graded exercises matching every `roadmap-typescript` topic + 3 catalog TS exercises): `typescript-worker.js` checks **both** compile-time strict diagnostics (including verifying expected compile errors when `// @ts-expect-error` or negative test harnesses are evaluated!) and runtime test assertions in the sandboxed JS runner.
   - Add `reactExercises` (21 graded exercises matching `roadmap-react` + 6 React/React Advanced catalog exercises): sandboxed runner mounts the component in `#typed-root`, executes simulated DOM queries & clicks/input events (`runDomAssertions`), and reports pass/fail per case (generalizing `testCourseFinder` in `app.js`).
   - Add DOM/CSS/Accessibility assertion checks (`testHtmlChecks`) to `roadmap-html` (remaining 8 topics), `roadmap-css` (remaining 10 topics), and `modern-web-development` lessons 4, 10, 11 (using simulated Cache API / `localStorage` / WebVTT cue fixtures inside the preview iframe so they work offline without leaving the lesson!).
   - Add `framework-runners.js` so `angular`, `angular-advanced`, `vue`, `svelte`, `solidjs`, `lit`, and `web-frameworks-seminar` all execute live in sandboxed preview iframes with interactive click/input updates and automated behavior checks.

#### B. Interactive Runners & Simulators for Node.js, Foundations, Databases, System Design & Engineering (`node-runner.js`, `simulators.js`)
- **Node.js Interactive Sandbox (`node-runner.js` — covers `nodejs` catalog + `roadmap-node`):**
  - Runs inside a sandboxed Web Worker with virtual modules: `node:fs/promises`, `node:fs` (virtual in-memory files + `createReadStream`), `node:readline`, `node:path` (POSIX/Win32 mode toggle), `node:http` (`createServer` + simulated `request(method, url, body, headers)` test client), `express`-compatible mini router (`app.get`, `app.post`, `app.use`, `req.params`, `req.query`, `req.body`, `res.status().json()`), and simulated `prisma` in-memory table store.
  - Covers routes, middleware (`next()` bugs), input validation, auth/JWT verification, error handling, streams/backpressure, and API tests with graded cases.
- **SQLite Extended Labs & Simulators (`sql-trace-worker.js` + `simulators.js` — covers `postgresql-for-developers` + all 17 `roadmap-databases` topics):**
  - Upgrade `sql-trace-worker.js` to run `EXPLAIN QUERY PLAN` alongside interactive `CREATE INDEX` toggles so learners compare `SCAN TABLE` vs. `SEARCH USING INDEX` step counts on seeded datasets (1,000+ rows).
  - Add interactive transaction isolation / race-condition simulator (two concurrent connections T1/T2 interleaving reads/writes with `READ COMMITTED` vs `SERIALIZABLE` / row locks) and Redis TTL/eviction + JSONB vs. normalized schema labs.
- **Interactive Visual Simulators (`simulators.js` — integrated with `tracePanel` / `Observation` / `Practice` steps):**
  - **Foundations (15 topics):** Interactive **Git DAG & Staging Explorer** (`edit`, `git add`, `git commit`, `git branch`, `git switch`, `git merge`), **Terminal CWD/Path Navigator**, **Call-Stack Breakpoint Stepper**, and **TCP/TLS/HTTP/WebSocket Sequence Simulator**.
  - **System Design (33 topics):** Interactive parameterized simulators with live sliders/inputs and assertion challenges:
    1. *Back-of-the-envelope Calculator & Validator* (QPS, peak factor, storage/bandwidth).
    2. *Token Bucket & Sliding Window Rate Limiter* (burst capacity, refill rate, request arrival timeline).
    3. *Consistent Hashing Ring* (add/remove nodes, virtual nodes, key movement counter vs. modulo hashing).
    4. *Cache-Aside / Write-Through / TTL Invalidation Simulator* (stale-read window visualizer).
    5. *Replication Lag, Quorum (W+R>N) & CAP Partition Simulator*.
    6. *Message Queue, Outbox Pattern, Saga Compensation & Circuit Breaker State Machine*.
  - **Engineering Practices (17 topics):** Interactive **Dockerfile Layer Cache Analyzer** (reorder `COPY package.json` vs `COPY .` and inspect cache invalidation), **CI/CD Pipeline Gate Simulator**, **OWASP Broken Access Control Fixer** (Node/JS code check), and **Testing Pyramid / Refactoring Safe-Diff Exercises**.

#### C. Complete All 8 Oblicum Online Courses Locally (`web-topics.js`, `player.js`)
- Keep `modern-css` (`online: 'modern-css'`), `practical-javascript` (`online: 'javascript'`, optionally enriched with closures/`this`/immutability lessons), and `browser-apis` (`online: 'web-apis'`), and author **5 new local online courses** (3–4 interactive comparison lessons each, giving **8 total online courses** mapped 1-to-1 to `onlineReferences` in `player.js`, with disambiguated titles from `catalog.js`):
  1. `online-html` (**HTML Foundations**): document semantics, form controls & `FormData`, native `<dialog>` & `<details>`, media/responsive images.
  2. `online-accessibility` (**Accessibility**): accessible names/labels, focus management & roving tabindex, live regions (`aria-live`), color contrast & keyboard-only checkout audit (with an embedded DOM accessibility auditor inside the preview iframe!).
  3. `online-react` (**React Essentials**): state batching, derived state vs effects, stable keys, custom hooks.
  4. `online-typescript` (**TypeScript Essentials**): narrowing discriminated unions, `unknown` validation guards, generics, utility types.
  5. `online-postgresql` (**PostgreSQL Essentials**): `LEFT JOIN` + `COUNT(col)`, constraints/`ON CONFLICT`, transactions/rollback, window functions + `EXPLAIN`.
- Update `renderOnline()` (`?view=online` in `player.js`) to display the 8 dedicated online courses (instead of all 27+ courses) with a link to `?view=all`, and keep `"Continue on Oblicum ↗"` inside each course’s `Further study` links. Keep the new online courses listed under `?path=web` (`Explore the web platform`), `#finder`, and `#course-goal` (`learning-plan.js`).

---

### 5.4 Phase 4: Capstone Workspace, Dashboard, Spaced Repetition, Diffs & Portfolio (Workstream C)

#### A. Interactive Lead Tracker Capstone Workspace (`capstone-lab.js`, `roadmap-plan.js`)
- Upgrade all 7 phases of `leadTrackerPhases` in `roadmap-plan.js`:
  - **Phases 1–3 (HTML/JS/TS/React):** Multi-file tabbed browser editor (`index.html`, `app.js`, `types.ts`, `App.jsx`) persisted under `orbit.capstone.phase.<n>.files`, live sandboxed preview iframe, and an **"Run Acceptance Checks"** button that automatically executes each milestone’s exact acceptance checks (e.g., Phase 1: submit `"Ada"` via keyboard, check 1 `<li>`, submit `"   "`, verify count stays 1, check 375px overflow; Phase 2: check `filterLeads` pure function + SQL query match; Phase 3: verify edit-in-row draft survives sorting in React).
  - **Phase 4 (API + DB):** Virtual Node `GET /leads` / `POST /leads` + SQLite `leads` table workspace verifying `201`, `400` validation with 0 rows inserted, and persistence across simulated reload.
  - **Phase 5 (Python CSV Importer + FastAPI):** Embedded Pyodide workspace pre-seeded with `leads.csv`, `importer.py`, and a pure-Python `fastapi` / `fastapi.testclient` / `requests`-transport shim in the virtual FS bridged to Phase 4's persisted `leads` state in `localStorage`, plus `pytest` acceptance checks (dry-run vs import counts + header-only edge case).
  - **Phases 6–7 (Packaging/CI/Recovery):** Interactive `Dockerfile` / GitHub Actions YAML / backup-restore runbook verifier checking readiness endpoints, CI test gates, index latency comparison, and restored row-count checks.
  - **Starter Kit ZIP Download:** `"Download phase starter (.zip)"` generates a real uncompressed `.zip` archive in-browser (pure JS CRC32 + local/central file headers) containing `index.html`, `package.json`, `README.md`, and test fixtures for local work.

#### B. Unified Dashboard & Card Progress Indicators (`dashboard.js`, `app.js`, `roadmap.js`)
- Add `"Dashboard"` (`?view=dashboard`) or enrich `"Learn"` (`?view=plan`) with a compact progress summary:
  - **"Continue where you left off"** banner with course/track, lesson title, step, and one-click Resume.
  - Overall progress bars for Web Path (13), Online Courses (8), Full-Stack Roadmap (11 tracks / 237 topics), and Lead Tracker (7 milestones).
  - Card badges on Courses, Web Path, and Roadmap Track cards showing `X / Y completed` + subtle progress bar (`<progress>` / CSS bar).

#### C. Spaced Repetition Review Queue (`review-queue.js`)
- Add `"Review"` (`?view=review`) + due-count badge when checkpoints are due:
  - Uses an SM-2-lite interval schedule (`intervalDays`: `1 → 3 → 7 → 14 → 30`, reset to `1` on `"Try again"`) stored in `orbit.srs.v1`.
  - Any checkpoint answered in a lesson (`orbit.plan.<goal>.<slug>.<title>.check`) is automatically enrolled in the queue (`retry` items are immediately due; `passed` items are scheduled forward).
  - Learners can filter review sessions by All Due / Weakest Topics / Specific Track, answer fresh transfer questions, and jump straight back to the lesson’s Trace/Animation if missed.

#### D. Code Diff Viewer & 3-Tier Progressive Hints (`diff-hints.js`, `player.js`)
- **Line Diff on `Review` step:** Replaces plain stacked `<pre>` in `codeReview` (`player.js` L149) with a pure-JS Myers/LCS line-by-line diff (additions/removals highlighted with accessible `+/-` markers, color-blind safe icons, and toggle between Unified Diff and Side-by-Side).
- **3-Tier Hints in `Practice` labs:** Adds a `"Show hint (1/3)"` progressive disclosure button in Python, JS, SQL, TS, React, and HTML/CSS labs (Tier 1: diagnostic concept cue; Tier 2: structural/API clue; Tier 3: skeleton/edge-case check) before the learner expands `"Worked solution"`.

#### E. Portfolio & Completion Export (`portfolio.js`)
- Accessible from Dashboard and Lead Tracker (`"Export completion portfolio"`):
  - Generates a clean printable certificate/summary view (`@media print` stylesheet) and downloadable `orbit-school-portfolio.md` listing completed courses, roadmap track coverage, passed checkpoints, and Lead Tracker milestone evidence/links.

---

## 6. Verification & Automated Testing Plan

All verification runs locally in `C:\Users\Lenovo\OneDrive\Desktop\OBLICUM` without network access:
1. **Static & Data Integrity Suite (`tests/curriculum.test.mjs` via `node --test`):**
   - Loads all curriculum scripts in a Node `vm` context; verifies zero duplicate titles within a course, valid level/ecosystem enums, 100% checkpoint & teaching-note/activity coverage across all 27+ courses, valid `leadTrackerPhases` links, and valid `build-site.mjs` asset list completeness (`dist/` contains every script/worker/CSS/manifest/SW referenced dynamically or statically).
2. **Runtime & Lab Execution Suite (`tests/labs.test.mjs` via `node --test`):**
   - Compiles every `roadmap-typescript` and `roadmap-react` snippet and exercise solution through `vendor/typescript/typescript.js` + module shims; verifies expected passes and expected type failures.
   - Executes all `jsExercises` solutions against their test cases in Node `vm`.
   - Executes all `sqlExercises` solutions against `vendor/sql-js/worker.sql-asm.js` (or `sql.js` asm module) and asserts exact output rows.
   - Verifies Python `pythonFundamentals` & `pythonDsaLessons` solutions against their assertions using local Python 3.11 + `pytest` (where available) and validates `python-trace.py` syntax/snapshots.
   - Runs `node-runner.js` virtual `http`/`fs`/`express` test cases and all deterministic simulator step engines (`simulators.js`).
3. **Utility & Algorithm Unit Tests (`tests/core.test.mjs` via `node --test`):**
   - Backup JSON schema validation & merge conflicts, URL-hash compression round-trip, SM-2-lite interval scheduling, Myers line diff edge cases, and pure-JS ZIP CRC32/header validity (verified with Python `zipfile.ZipFile.testzip()`).
4. **Live Browser E2E Verification (`node build-site.mjs` + local HTTP server):**
   - Serve `dist/` over localhost and run Playwright (if installed) or headless browser checks across navigation, SPA history, theme toggle, keyboard editor escape (`Esc`), sandboxed React/TS/HTML/JS/SQL/Python execution, offline SW caching, and zero console/page errors.

---

## 7. What Is Left to the Builder

During planning (`superpowers:writing-plans`) and execution, the builder retains discretion over:
- Exact CSS token styling and responsive layout polish matching `styles.css` and `player.css` (preserving light/dark theme contrast).
- Exact wording of newly authored hints, simulator scenario steps, and the 5 new local Oblicum online courses (adhering to the Predict/Observe/Compare/Practice/Review pedagogy).
- Exact splitting of large curriculum data additions across files so `index.html` and lazy-loaded bundles stay modular and readable.
