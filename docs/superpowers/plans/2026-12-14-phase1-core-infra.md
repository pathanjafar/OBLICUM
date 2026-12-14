# Phase 1: Core Infrastructure, Sandbox Security, Editor UX, SPA & PWA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Secure the TypeScript/React preview iframe inside a CSP-enforced sandbox, upgrade all code editors with accessible line numbers/shortcuts/reset controls, convert navigation to an AbortController-safe History-API SPA with lazy data loading, add offline PWA caching, and establish a Node 24 test suite.

**Architecture:** Extract routing and lazy script loading into `router.js` (keeping existing `?query` and `file://` `#filters=` URLs intact), wrap all playground `<textarea>` elements non-destructively via `editor-ui.js`, isolate React/TS previews inside `sandbox="allow-scripts"` using Blob-exported `vendor/react` scripts in `code-recorder.js`, and pre-cache the shell + lazily cache `vendor/` runtimes via `sw.js`. Everything builds statically into `dist/` via `build-site.mjs`.

**Tech Stack:** Vanilla ES/Browser JS, HTML5, CSS3, Web Workers, Service Worker API, Node.js `v24.7.0` (`node:test`, `node:assert/strict`), `node:vm`.

**Spec:** [docs/superpowers/specs/2026-12-14-orbit-school-a-to-d-design.md](../specs/2026-12-14-orbit-school-a-to-d-design.md)

## Global Constraints
- Pure static output in `dist/` via `node build-site.mjs` (`vercel.json` `framework: null`); zero new npm runtime dependencies.
- Never execute learner code in an unsandboxed iframe or parent window; all preview iframes use `sandbox="allow-scripts"` and strict CSP.
- Preserve existing `localStorage` keys (`orbit-school.saved.v1`, `orbit-school.completed.<slug>`, `orbit.plan.*`, `orbit.roadmap.project.v1*`, `orbit.work.*`, `orbit-theme`) and URL query contracts (`?path=`, `?view=`, `?course=`, `?lesson=`, `?step=`, `?goal=`), including `file://` compatibility.
- Preserve keyboard accessibility: adding `Tab` indentation in editors MUST provide an `Esc` toggle between indent mode and focus-navigation mode with a polite ARIA status announcement.
- Avoid loading the 39.6 MB `vendor/` directory eagerly on first paint.

## Review Focus
1. **Keyboard trap on `Tab` inside enhanced editors:** Pressing `Tab` after pressing `Esc` must let focus leave the editor to the next button/control instead of inserting spaces. (Pinned in Task 3)
2. **Stale `document` `keydown` / `window` `message` listeners across SPA route transitions:** Navigating from Lesson A to Lesson B and pressing `ArrowRight` must advance once, never trigger Lesson A's listener or append traces from a prior `runId`. (Pinned in Task 4)
3. **React preview loading under `sandbox="allow-scripts"` with `null` origin:** `srcdoc` inside a sandboxed iframe cannot fetch relative `vendor/react/*.js` paths; React + ReactDOM must be fetched once in the parent and injected as Blob URLs/inline scripts allowed by the iframe CSP. (Pinned in Task 2)
4. **`file://` protocol and missing Service Worker API degradation:** Opening `index.html` over `file://` or in a browser without `navigator.serviceWorker` must still load the SPA router, filters (`#filters=`), and UI without uncaught exceptions. (Pinned in Task 4 & Task 5)
5. **`dist/` asset completeness:** `build-site.mjs` must copy dynamically lazy-loaded scripts, `sw.js`, `manifest.webmanifest`, workers, and `vendor/` so zero 404s occur in `dist/`. (Pinned in Task 1 & Task 5)

---

### Task 1: Baseline Curriculum Integrity & Build Verification Harness

**Files:**
- Modify: `build-site.mjs`
- Create: `tests/helpers/load-site.mjs`
- Create: `tests/curriculum.test.mjs`

**Interfaces:**
- Consumes: `index.html`, `build-site.mjs`, all static curriculum scripts (`catalog.js` through `course-checkpoints.js`).
- Produces: `loadCurriculumContext(extraFiles?: string[])` in `tests/helpers/load-site.mjs` returning the populated `vm` context; `SITE_MANIFEST_ASSETS` exported or read consistently by `build-site.mjs`.

- [ ] **Step 1: Write the failing curriculum and build-completeness test**

In `tests/curriculum.test.mjs`, assert:
1. `loadCurriculumContext()` loads all scripts without throwing, `courses.length === 27`, and every course in `courses` has non-empty `lessons[c.slug]`, unique lesson titles within each course, and 100% matching entries in `itemsByCourse` (`course-checkpoints.js` + `learningPaths`).
2. `node build-site.mjs` completes with exit code 0 and `dist/` contains every asset declared in `index.html`, every worker (`python-worker.js`, `python-trace.py`, `sql-trace-worker.js`, `typescript-worker.js`), `sw.js`, and `manifest.webmanifest`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/curriculum.test.mjs`
Expected: FAIL because `tests/helpers/load-site.mjs`, `sw.js`, and `manifest.webmanifest` do not exist yet.

- [ ] **Step 3: Create `tests/helpers/load-site.mjs` and update `build-site.mjs` asset manifest**

1. Create `tests/helpers/load-site.mjs` exposing `loadCurriculumContext(files)` using `node:vm`, mocking minimal browser globals (`localStorage` in-memory `Map`, `document` stub, `location` stub, `URLSearchParams`) and loading `catalog.js`, `lessons.js`, `workshops.js`, `web-topics.js`, `roadmap-content.js`, `python-dsa.js`, `dsa-traces.js`, `dsa-experiments.js`, `python-playback.js`, `code-recorder.js`, `preview-recorder.js`, `python-playground.js`, `python-fundamentals.js`, `lesson-scenarios.js`, `lesson-activities.js`, `teaching-notes.js`, `lesson-teaching.js`, `roadmap-checks.js`, `roadmap-labs.js`, `roadmap-plan.js`, `roadmap.js`, `course-checkpoints.js`, `learning-plan.js`, plus any `extraFiles`.
2. Update `build-site.mjs` to define a clean array `runtimeAssets` containing workers, `vendor`, `sw.js`, `manifest.webmanifest`, and lazy module filenames (read from `router.js` manifest or explicit list) and copy only files that exist (throwing if a required entry in `runtimeAssets` is missing once created in Task 5).

- [ ] **Step 4: Re-run non-PWA part of test**

Run: `node --test tests/curriculum.test.mjs`
Expected: Curriculum integrity assertions PASS; PWA asset assertions stay gated/checked once Task 5 creates `sw.js` and `manifest.webmanifest`.

---

### Task 2: Sandbox `bindTypedPlayground` with CSP and Cached Blob React Runtime

**Files:**
- Modify: `code-recorder.js:198-258`
- Test: `tests/core.test.mjs`

**Interfaces:**
- Consumes: `vendor/react/react.production.min.js`, `vendor/react/react-dom.production.min.js`, `compileTypedSource` (`code-recorder.js:163`).
- Produces: `typedFrameSrcdoc({ js, jsx, hook, runId, componentName, reactBlobUrls })` (pure helper exported or testable in `vm`) and updated `bindTypedPlayground(source, jsx, key)` creating `<iframe sandbox="allow-scripts">`.

- [ ] **Step 1: Write the failing test for sandboxed React/TS iframe srcdoc generation**

In `tests/core.test.mjs`, test `typedFrameSrcdoc`:
1. Output contains `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">`.
2. When `jsx === true`, script tags use passed `blob:` URLs (never relative `vendor/react/...` URLs inside `srcdoc`) and do not embed raw `</script` unescaped.
3. Verify `bindTypedPlayground` sets `frame.setAttribute('sandbox', 'allow-scripts')` in `code-recorder.js`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/core.test.mjs`
Expected: FAIL (`typedFrameSrcdoc is not defined`).

- [ ] **Step 3: Implement `loadReactBlobUrls()` + `typedFrameSrcdoc(...)` in `code-recorder.js`**

1. Add `loadReactBlobUrls()` (cached promise fetching `vendor/react/react.production.min.js` and `vendor/react/react-dom.production.min.js` once into `URL.createObjectURL(new Blob([text], { type: 'text/javascript' }))`).
2. Extract pure `typedFrameSrcdoc(config)` that builds the CSP `<meta>` tag, `#typed-root`, `#typed-console`, and inline bootstrap loading the cached `blob:` URLs via `<script src="blob:...">` (or `createElement('script')`) before running compiled JS.
3. Update `bindTypedPlayground` (`code-recorder.js:228-239`) to set `frame.setAttribute('sandbox', 'allow-scripts')`, resolve `reactBlobUrls` when `jsx` is true, and bind its `window` `message` listener to an optional `AbortSignal` (`signal`) parameter so SPA navigation cleans it up.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/core.test.mjs`
Expected: PASS.

---

### Task 3: Accessible Enhanced Code Editor (`editor-ui.js`) & Universal Reset

**Files:**
- Create: `editor-ui.js`
- Modify: `index.html`, `player.css`, `app.js:125-176`, `code-recorder.js:198-215`, `roadmap-labs.js:60-68,145-185`, `python-playground.js:33-80`
- Test: `tests/core.test.mjs`

**Interfaces:**
- Consumes: Existing `#code`, `#typed-code`, `#lab-code` `<textarea>` nodes and `bindDraft(field, key)`.
- Produces: `enhanceCodeEditor(textarea, { starter, draftKey, onRun, statusEl })` returning `{ updateGutter(), highlightLine(lineNumber), focusLine(lineNumber), reset(), destroy() }`, plus `lineNumbersText(source)` and `applyIndentEdit(value, start, end, outdent)` pure helpers.

- [ ] **Step 1: Write failing unit tests for indentation, line numbering, and Reset state logic**

In `tests/core.test.mjs`, test `applyIndentEdit` and `lineNumbersText`:
1. `applyIndentEdit("a\nb", 0, 0, false)` inserts two spaces at start and updates selection range.
2. Multi-line `Shift+Tab` (`outdent=true`) removes up to 2 leading spaces per selected line without corrupting lines lacking indentation.
3. `lineNumbersText("a\nb\nc")` returns `"1\n2\n3"`.
4. Verify in `editor-ui.js` source/DOM mock that pressing `Escape` toggles `tabMode` (`indent` ↔ `navigate`) and updates `aria-live` status text, ensuring `Tab` only indents when `tabMode === 'indent'`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/core.test.mjs`
Expected: FAIL (`applyIndentEdit is not defined`).

- [ ] **Step 3: Implement `editor-ui.js` and wire across all 4 playground types**

1. Build `editor-ui.js`:
   - Pure helpers `lineNumbersText`, `applyIndentEdit`, `lineOffset(text, lineNumber)`.
   - `enhanceCodeEditor(textarea, opts)` wraps `textarea` in `.code-editor-shell` with a synchronized line-number `<pre aria-hidden="true" class="editor-gutter">`, a compact `.editor-toolbar` (`Tab` mode toggle button + `Ctrl/Cmd+Enter` hint + **Reset starter** button when `starter !== undefined`), and polite status note (`Esc toggles Tab between indent and focus navigation`).
   - Clicking an error line button/badge (`[data-jump-line]`) invokes `focusLine(lineNumber)` and scrolls the textarea + highlights the gutter line.
   - Pressing `Ctrl+Enter` / `Cmd+Enter` invokes `opts.onRun?.()`.
   - Clicking Reset restores `opts.starter`, writes `opts.starter` (or removes key) via `input` event so `bindDraft` persists cleanly, updates gutter, and announces `"Starter code restored."`.
2. Style `.code-editor-shell`, `.editor-gutter`, `.editor-toolbar`, and `.error-line-jump` in `player.css` using existing CSS variables (`--example-bg`, `--example-ink`, `--example-line`, `--lesson-accent`, `--highlight`).
3. Wire `enhanceCodeEditor` into `bindEditor` (`app.js`, passing `{ showReset: false }` or unifying `#reset-code` so only one Reset button renders), `bindTypedPlayground` (`code-recorder.js`), `bindTopicLab` (`roadmap-labs.js`), and `bindPythonLab` (`python-playground.js`), adding a Reset button to the Python, JS, SQL, and TypeScript/React playgrounds.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/core.test.mjs`
Expected: PASS.

---

### Task 4: History-API SPA Router, Cleanup Lifecycle & Lazy Script Loader (`router.js`)

**Files:**
- Create: `router.js`
- Modify: `index.html`, `app.js`, `player.js`, `roadmap.js`, `roadmap-plan.js`
- Test: `tests/core.test.mjs`

**Interfaces:**
- Consumes: `app.js` render functions, `player.js` (`renderLesson`, `renderOnline`), `roadmap.js` (`renderRoadmapIndex`, `renderTrackOverview`), `roadmap-plan.js` (`renderRoadmapPlan`).
- Produces:
  - `ensureScripts(paths: string[]): Promise<void>` (deduplicated lazy loader)
  - `navigateTo(urlOrQuery: string, options?: { replace?: boolean }): Promise<void>`
  - `currentRouteSignal(): AbortSignal` (aborted automatically before every re-render so `keydown` / `message` / `visibilitychange` listeners clean up without leaking)
  - `isInternalSpaLink(anchor, baseHref): boolean` (ignores `http:` external links, `#anchor`-only hashes, modifier keys, `target="_blank"`, and `download` links).

- [ ] **Step 1: Write failing unit tests for internal link matching and query parsing**

In `tests/core.test.mjs`:
1. Test `isInternalSpaLink`: returns `true` for `?view=roadmap`, `?course=react&lesson=1&step=2`; returns `false` for `https://oblicum.com/...`, `#outline`, `target="_blank"`, or Ctrl/Meta click.
2. Test `parseRouteParams(search, hash, protocol)`: verifies `file:` `#filters=` fallback merges `q`, `level`, `eco` cleanly and preserves `course`, `lesson`, `step`, `goal`, `view`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/core.test.mjs`
Expected: FAIL (`isInternalSpaLink is not defined`).

- [ ] **Step 3: Implement `router.js` and refactor `app.js`, `player.js`, `roadmap.js`, `index.html`**

1. Create `router.js` with `ensureScripts(paths)`, `parseRouteParams`, `isInternalSpaLink`, `navigateTo`, `renderAbort` lifecycle (`currentRouteSignal()`), global delegated click/submit interception (`location.protocol !== 'file:'` uses `history.pushState`; `file:` degrades cleanly to normal link navigation or hash updates), and `popstate` handler.
2. Group heavy scripts in `index.html` vs. lazy loading in `router.js`:
   - Keep lightweight shell (`catalog.js`, `router.js`, `editor-ui.js`, `app.js`) loaded eagerly; define route script groups in `router.js` (e.g. `roadmap-content.js`, `course-checkpoints.js`, `lesson-scenarios.js`, `teaching-notes.js`, `python-dsa.js`, `dsa-traces.js`, `dsa-experiments.js`) and ensure `openFinder()` (`#search-open`) awaits `ensureScripts` before searching all courses/lessons.
   - Maintain an eagerly-loaded fallback or single `ensureScripts(ALL_CURRICULUM_SCRIPTS)` call on routes that read curriculum globals (`?view=all`, `?view=saved`, `?view=roadmap`, `?view=plan`, `?view=online`, `?course=...`) so initial `?path=web` catalog loads rapidly and all routes work reliably.
3. Refactor `app.js` top-level `const params` / `course` / `completed` into `renderRoute()` triggered by `router.js`, reset `main.className = 'wrap'` at the start of every render, clear previous `aria-current` attributes in `<nav>`, pass `currentRouteSignal()` to `player.js` (`keydown` and `message` listeners) and `code-recorder.js` (`message` listener), and move focus to `main` (`tabindex="-1"`) on SPA transitions (or restore focus cleanly).

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/core.test.mjs tests/curriculum.test.mjs`
Expected: PASS.

---

### Task 5: PWA Manifest, Service Worker & `build-site.mjs` Packaging (`manifest.webmanifest`, `sw.js`)

**Files:**
- Create: `manifest.webmanifest`
- Create: `sw.js`
- Create: `offline-cache.js`
- Modify: `index.html`, `build-site.mjs`, `app.js`
- Test: `tests/curriculum.test.mjs`

**Interfaces:**
- Consumes: `build-site.mjs` asset discovery.
- Produces: `manifest.webmanifest`, `sw.js` (caches `SHELL_ASSETS` on install; cache-first for `vendor/`, stale-while-revalidate for app assets), and `offlineCacheManager()` in `offline-cache.js` exposing `getOfflineStatus()`, `precacheAllVendorAssets(onProgress)`, and `clearRuntimeCache()`.

- [ ] **Step 1: Write failing test checking `dist/` includes `sw.js`, `manifest.webmanifest`, and all lazy scripts**

Ensure `tests/curriculum.test.mjs` runs `node build-site.mjs` and checks `fs.existsSync('dist/sw.js')`, `fs.existsSync('dist/manifest.webmanifest')`, `fs.existsSync('dist/router.js')`, `fs.existsSync('dist/editor-ui.js')`, and valid JSON in `dist/manifest.webmanifest`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/curriculum.test.mjs`
Expected: FAIL (`dist/sw.js` missing).

- [ ] **Step 3: Create `manifest.webmanifest`, `sw.js`, `offline-cache.js`, and wire into `index.html` & `build-site.mjs`**

1. Create `manifest.webmanifest` with `name: "Orbit School"`, `short_name: "Orbit"`, `start_url: "./"`, `display: "standalone"`, `background_color: "#faf9f6"`, `theme_color: "#a31187"`, and an embedded data-URI SVG icon (`sizes: "any"`, `type: "image/svg+xml"`).
2. Create `sw.js` listing `SHELL_ASSETS`, handling `install` (`caches.open('orbit-shell-v1').addAll`), `activate` (pruning old shell caches), and `fetch` (ignoring cross-origin requests; cache-first in `orbit-vendor-v1` for `/vendor/`; stale-while-revalidate for same-origin app shell; supporting `{ type: 'CACHE_VENDOR', urls }` message to prefetch all `vendor/` URLs for offline study).
3. Create `offline-cache.js` registering `sw.js` when `'serviceWorker' in navigator && location.protocol !== 'file:'` and exposing `getOfflineStatus()`, `precacheAllVendorAssets()`, and `clearRuntimeCache()` (wired into the Sync/Settings view in Phase 2).
4. Update `index.html` (`<link rel="manifest" href="manifest.webmanifest">`) and `build-site.mjs` so all lazy JS files, workers, `sw.js`, `manifest.webmanifest`, and `vendor/` copy cleanly into `dist/`.

- [ ] **Step 4: Run full Phase 1 test & build suite**

Run: `node build-site.mjs` and `node --test tests/curriculum.test.mjs tests/core.test.mjs`
Expected: PASS; `dist/` builds cleanly with zero missing assets.
