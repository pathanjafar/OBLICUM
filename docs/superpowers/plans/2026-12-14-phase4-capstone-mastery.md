# Phase 4: Interactive Lead Tracker Capstone, Dashboard, Spaced Repetition, Diffs & Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the 7-phase Lead Tracker into a multi-file interactive capstone workspace with automated milestone checks and downloadable ZIP starters, add a unified learner dashboard + card progress bars, an SM-2-lite spaced-repetition review queue, line-by-line code diffs with 3-tier hints, and a printable/Markdown completion portfolio.

**Architecture:** Build focused pure-logic modules (`dashboard.js`, `review-queue.js`, `diff-hints.js`, `capstone-lab.js`, `portfolio.js`) layered onto `progress.js` (Phase 2) and the browser/worker runtimes (Phase 3), with zero external dependencies—including pure-JS Myers/LCS line diffing, SM-2-lite scheduling (`orbit.srs.v1`), and an uncompressed CRC32 ZIP archive generator.

**Tech Stack:** Vanilla ES/Browser JS, HTML5, CSS3 (`@media print`), Web Workers (Pyodide/TypeScript/SQLite/Node), Node.js `v24.7.0` (`node:test`) + Python 3.11 `zipfile` verification.

**Spec:** [docs/superpowers/specs/2026-12-14-orbit-school-a-to-d-design.md](../specs/2026-12-14-orbit-school-a-to-d-design.md)

## Global Constraints
- Pure static output in `dist/`; zero external npm libraries for diffs, ZIP creation, or SRS scheduling.
- Preserve existing `localStorage` keys (`orbit.roadmap.project.v1`, `orbit.roadmap.project.v1.evidence.<n>`, `orbit.plan.*`, `orbit-school.completed.*`).
- Maintain strict keyboard accessibility and light/dark theme contrast across diff markers, progress bars, and print stylesheets.
- Keep all preview execution in `capstone-lab.js` inside `sandbox="allow-scripts"` + strict CSP iframes or workers.

## Review Focus
1. **ZIP archive binary validity across OS extractors:** Pure-JS uncompressed `.zip` output (CRC32, DOS timestamps, local + central directory headers, EOCD record) must pass Python's `zipfile.ZipFile.testzip()` and handle UTF-8 filenames/contents cleanly. (Pinned in Task 4)
2. **Myers/LCS diff performance and accessibility on large or empty drafts:** Diffing empty drafts, identical code, or multi-hundred-line files must not freeze the UI and must use text `+/-` prefixes alongside colors (`<ins>` / `<del>` semantics). (Pinned in Task 3)
3. **Spaced-repetition enrollment and time drift:** Answering any checkpoint must enroll it in `orbit.srs.v1` deterministically (`retry` -> due immediately; `passed` -> `1 → 3 → 7 → 14 → 30` days) without losing prior intervals if the user visits `?view=review` after days offline. (Pinned in Task 2)
4. **Phase 5 Pyodide `fastapi` / `requests` bridge with Phase 4 persisted leads:** Importing CSV records in Phase 5 must read `leads.csv`, run dry-run without mutating leads, and import valid leads into the shared Phase 4 lead store inside Pyodide + `localStorage` cleanly. (Pinned in Task 4)
5. **Print portfolio XSS safety:** User-entered Lead Tracker evidence/notes rendered into the printable/Markdown portfolio view must be strictly HTML-escaped (`escapeHtml`) and safe in Markdown exports. (Pinned in Task 5)

---

### Task 1: Unified Dashboard & Catalog/Roadmap Card Progress Bars (`dashboard.js`)

**Files:**
- Create: `dashboard.js`
- Modify: `app.js`, `roadmap.js`, `router.js`, `index.html`, `styles.css`, `player.css`, `build-site.mjs`
- Test: `tests/core.test.mjs`, `tests/curriculum.test.mjs`

**Interfaces:**
- Consumes: `getCourseProgress`, `getOverallProgress`, `getLastActivity` (`progress.js`), `getDueReviewCount` (`review-queue.js`, optional graceful default `0` before Task 2).
- Produces:
  - `renderDashboard()` for `?view=dashboard` (plus compact Resume banner on `renderList()` / `renderRoadmapPlan()`)
  - `cardProgressMarkup(slug)` rendering `X / Y lessons` + accessible `<progress>` bar on course and roadmap track cards.

- [ ] **Step 1: Write failing tests for dashboard summary & card progress rendering**

In `tests/core.test.mjs`, verify `cardProgressMarkup(slug)` outputs exact counts (`2 of 12 completed`, `<progress value="2" max="12">`) and `dashboardSummaryData()` calculates accurate percentages across Web Path (13), Online (8), Roadmap (11 tracks / 237 topics), and Lead Tracker (7 milestones).

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/core.test.mjs`
Expected: FAIL (`cardProgressMarkup is not defined`).

- [ ] **Step 3: Implement `dashboard.js` and add card progress indicators**

1. Create `dashboard.js` rendering the **"Continue where you left off"** banner, 4 progress category bars, recent/bookmarked quick links, and `"Export completion portfolio"` link.
2. Add `cardProgressMarkup(c.slug)` inside `section()` (`app.js`) and `renderRoadmapIndex()` (`roadmap.js`), reusing clean CSS styling in `styles.css`.
3. Add `"Dashboard"` link or surface summary cleanly at the top of `?view=plan` + `?view=dashboard` route in `router.js` / `app.js`, and register `dashboard.js` in `index.html` and `build-site.mjs`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/core.test.mjs tests/curriculum.test.mjs`
Expected: PASS.

---

### Task 2: SM-2-Lite Spaced Repetition Review Queue (`review-queue.js`)

**Files:**
- Create: `review-queue.js`
- Modify: `player.js`, `learning-plan.js`, `router.js`, `app.js`, `index.html`, `styles.css`, `player.css`, `build-site.mjs`
- Test: `tests/core.test.mjs`

**Interfaces:**
- Consumes: `checkpointKeys`, `itemsByCourse`, `courses`, `reviewDraft` (`learning-plan.js` / `player.js`).
- Produces:
  - `SRS_INTERVALS = [1, 3, 7, 14, 30]`
  - `recordCheckpointAttempt(checkpointKey, passed: boolean, nowMs?: number, storage?)` updating `orbit.srs.v1`
  - `getDueCheckpoints({ filter?: 'all' | 'weak' | string, nowMs?, storage? })`
  - `renderReviewQueue()` for `?view=review` + header/plan due badge.

- [ ] **Step 1: Write failing unit tests for SM-2-lite scheduling and queue filtering**

In `tests/core.test.mjs`:
1. Assert passing once schedules `nextDueAt = now + 1d` (`stepIndex: 0`), passing again after due schedules `+3d`, then `+7d`, `+14d`, `+30d`.
2. Assert failing (`passed: false`) resets `stepIndex` to `0`, sets `intervalDays: 0`, increments `misses`, and marks item immediately due (`nextDueAt <= now`).
3. Assert `getDueCheckpoints({ filter: 'weak' })` prioritizes items with `misses > 0` or `'retry'` status, and track filtering (`filter: 'roadmap-python'`) filters accurately.
4. Assert pre-existing `orbit.plan.*.check` entries created before `orbit.srs.v1` existed are hydrated into the queue automatically (`'retry'` due immediately, `'passed'` due `+1d`).

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/core.test.mjs`
Expected: FAIL (`recordCheckpointAttempt is not defined`).

- [ ] **Step 3: Implement `review-queue.js` and wire enrollment + `?view=review` UI**

1. Write `review-queue.js` with `orbit.srs.v1` persistence, legacy checkpoint hydration, SM-2-lite updates, filter bar (`All due`, `Weakest`, by Course/Track), interactive card queue displaying `item[3]` question + shuffled choices + explanation + `"Revisit trace/lesson →"` link.
2. Call `recordCheckpointAttempt(key, result === 'passed')` whenever the learner answers a recall checkpoint in `player.js` (`renderLesson` L194–L197).
3. Add `"Review"` link with due counter badge in nav (`index.html`) and register `?view=review` in `router.js` / `app.js` / `build-site.mjs`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/core.test.mjs`
Expected: PASS.

---

### Task 3: Myers/LCS Line Diff Viewer & 3-Tier Progressive Hints (`diff-hints.js`)

**Files:**
- Create: `diff-hints.js`
- Modify: `player.js`, `python-playground.js`, `roadmap-labs.js`, `ts-react-labs.js`, `app.js`, `player.css`, `index.html`, `build-site.mjs`
- Test: `tests/core.test.mjs`

**Interfaces:**
- Consumes: `lab` objects (`pythonFundamentals`, `pythonDsaLessons`, `jsExercises`, `sqlExercises`, `tsExercises`, `reactExercises`, `nodeExercises`) and `codeReview` drafts (`player.js:149`).
- Produces:
  - `computeLineDiff(beforeText: string, afterText: string): Array<{ type: 'same' | 'add' | 'del', text: string, oldLine?: number, newLine?: number }>`
  - `renderDiffMarkup(yours: string, solution: string)` (Unified + Side-by-Side toggle)
  - `deriveThreeTierHints(lab): [string, string, string]` & `progressiveHintMarkup(lab)` (`Show hint (1/3)` -> `(2/3)` -> `(3/3)`).

- [ ] **Step 1: Write failing tests for line diffing and 3-tier hint extraction**

In `tests/core.test.mjs`:
1. Test `computeLineDiff`: identical inputs yield all `'same'`; added/deleted/modified middle lines produce exact minimal `'del'`/`'add'` sequence; empty `beforeText` yields all `'add'`; lines > 400 degrade gracefully without quadratic hang.
2. Test `deriveThreeTierHints`: given a `lab` with explicit `hints` array or single `hint` + `tests` + `solution`, returns 3 distinct progressive strings without leaking the entire solution on Tier 1 or Tier 2.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/core.test.mjs`
Expected: FAIL (`computeLineDiff is not defined`).

- [ ] **Step 3: Implement `diff-hints.js` and integrate into Review & Practice steps**

1. Implement LCS/Myers line diff + Unified/Side-by-Side toggle widget in `diff-hints.js` (accessible `<ins>`/`<del>` markup with `+`/`-` symbols and high-contrast CSS tokens in `player.css`).
2. Replace plain `<pre>` pairs in `player.js` `codeReview` with `renderDiffMarkup` + toggle binding.
3. Add `"Show hint (1/3)"` progressive button in `python-playground.js`, `roadmap-labs.js`, `ts-react-labs.js`, and `node-runner.js` before `"Worked solution"`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/core.test.mjs`
Expected: PASS.

---

### Task 4: Interactive Lead Tracker Multi-File Workspace, Pyodide Phase 5 Bridge & ZIP Export (`capstone-lab.js`)

**Files:**
- Create: `capstone-lab.js`
- Modify: `roadmap-plan.js`, `player.css`, `index.html`, `build-site.mjs`
- Test: `tests/core.test.mjs`, `tests/labs.test.mjs`

**Interfaces:**
- Consumes: `leadTrackerPhases` (`roadmap-plan.js`), `enhanceCodeEditor` (`editor-ui.js`), `typescript-worker.js`, `sql-trace-worker.js`, `node-worker.js`, `python-worker.js`.
- Produces:
  - `CAPSTONE_PHASE_KITS[0..6]` (multi-file starter templates for Phases 1–7, persisted under `orbit.capstone.phase.<n>.files`)
  - `createZipArchive(files: Array<{ name: string, content: string | Uint8Array }>): Uint8Array` (pure-JS uncompressed STORE ZIP with CRC32)
  - `PYODIDE_FASTAPI_SHIM` (pure-Python `fastapi` / `fastapi.testclient` / `requests`-bridge written to Pyodide VFS alongside `leads.csv` and Phase 4 leads JSON)
  - `renderCapstoneWorkspace(phaseIndex)` & `runPhaseAcceptanceChecks(phaseIndex)` integrated into `renderRoadmapPlan()` (`roadmap-plan.js`).

- [ ] **Step 1: Write failing tests for pure-JS ZIP binary archive and Phase 5 Python FastAPI/CSV shim**

1. In `tests/core.test.mjs`: generate a `.zip` with `createZipArchive([{ name: 'index.html', content: '<h1>Leads</h1>' }, { name: 'src/app.js', content: 'console.log("ok");' }])`, write to temp buffer/file, and verify via `python -c "import zipfile ... z.testzip()"` that CRC32, headers, and UTF-8 contents pass with zero errors.
2. In `tests/labs.test.mjs`: execute `PYODIDE_FASTAPI_SHIM` + reference Phase 5 `importer.py` against `leads.csv` (2 valid + 1 blank + header-only edge case) under Python 3.11 + `pytest`, asserting dry-run writes 0 leads, import writes 2 leads, and `@app.post("/preview")` returns `200` with exact counts.

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test tests/core.test.mjs tests/labs.test.mjs`
Expected: FAIL (`createZipArchive` / `capstone-lab.js` not found).

- [ ] **Step 3: Implement `capstone-lab.js` and wire into `roadmap-plan.js`**

1. Implement `createZipArchive` (CRC32 lookup table, local file headers, central directory headers, EOCD record) and `"Download phase starter (.zip)"` button.
2. Build multi-file tabbed workspace (`index.html`, `app.js`, `types.ts`, `App.jsx`, `server.js`, `schema.sql`, `importer.py`, `leads.csv`, `Dockerfile`, `.github/workflows/ci.yml`, `runbook.md`) for Phases 1–7 in `capstone-lab.js`.
3. Implement automated `"Run Acceptance Checks"` per phase:
   - Phases 1–3: runs inside `sandbox="allow-scripts"` iframe (`Ada` submit, blank guard, 375px layout check, `filterLeads` + SQL match, React row-edit stability across sort).
   - Phase 4: runs virtual Node `GET /leads` / `POST /leads` + SQLite `leads` check (`201`, `400` validation with 0 row insert, persistence to `orbit.capstone.leads.v1`).
   - Phase 5: runs Pyodide worker seeded with `leads.csv`, `PYODIDE_FASTAPI_SHIM`, and `orbit.capstone.leads.v1`, executing `pytest` checks and writing imported leads back if non-dry-run passes.
   - Phases 6–7: validates Dockerfile layer order & readiness endpoint config, CI workflow test gate, and SQLite `EXPLAIN` index speed improvement + backup/restore row-count verification.
4. Embed `renderCapstoneWorkspace(i)` inside each phase `<details>` in `roadmap-plan.js`, keeping existing `orbit.roadmap.project.v1` checkboxes and evidence textareas synced.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/core.test.mjs tests/labs.test.mjs`
Expected: PASS.

---

### Task 5: Printable & Markdown Completion Portfolio Export (`portfolio.js`) + Final E2E Smoke Suite

**Files:**
- Create: `portfolio.js`
- Modify: `dashboard.js`, `roadmap-plan.js`, `router.js`, `app.js`, `styles.css`, `index.html`, `build-site.mjs`
- Create: `tests/e2e-smoke.mjs`
- Test: `tests/core.test.mjs`, `tests/curriculum.test.mjs`, `tests/labs.test.mjs`

**Interfaces:**
- Consumes: `getOverallProgress`, `getCourseProgress` (`progress.js`), `leadTrackerPhases` (`roadmap-plan.js`), `courses`, `reviewDraft`.
- Produces:
  - `buildPortfolioMarkdown(storage?)` (Markdown report escaping headings/links cleanly)
  - `renderPortfolioView()` for `?view=portfolio` (clean `@media print` certificate/evidence summary with `"Print / Save PDF"` and `"Download portfolio (.md)"`).

- [ ] **Step 1: Write failing tests for Markdown portfolio export and XSS escaping**

In `tests/core.test.mjs`, pass mock progress + Lead Tracker evidence containing `<script>alert(1)</script>` into `buildPortfolioMarkdown` and `portfolioHtmlMarkup`, asserting:
1. `buildPortfolioMarkdown` includes completed course counts, roadmap tracks, passed checkpoint totals, and milestone evidence text.
2. `portfolioHtmlMarkup` strictly escapes `<script>` tags with zero raw HTML injection.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/core.test.mjs`
Expected: FAIL (`buildPortfolioMarkdown is not defined`).

- [ ] **Step 3: Implement `portfolio.js`, print CSS, and run end-to-end static + localhost `dist/` verification**

1. Create `portfolio.js` with Markdown export, printable certificate/summary view (`?view=portfolio`), and buttons in `dashboard.js` and `roadmap-plan.js`.
2. Add `@media print` rules to `styles.css` (hiding header nav/tools/skip link/footer and formatting crisp page breaks).
3. Add `portfolio.js` to `index.html` and `build-site.mjs`.
4. Add `tests/e2e-smoke.mjs` to serve `dist/` on an ephemeral localhost port and verify all static assets return HTTP 200 (and run headless Playwright smoke checks across views/sandboxes if Playwright is installed locally, reporting skipped browser step cleanly if unavailable).

- [ ] **Step 4: Run complete verification across all 4 phases**

Run: `node build-site.mjs` and `node --test tests/curriculum.test.mjs tests/core.test.mjs tests/labs.test.mjs` and `node tests/e2e-smoke.mjs`
Expected: PASS across all unit, curriculum, lab, ZIP, and build smoke checks.
