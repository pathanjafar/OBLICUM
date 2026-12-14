# Phase 1 Task 1 Brief: Baseline Curriculum Integrity & Build Verification Harness

## Goal
Create the reusable Node `vm` test helper (`tests/helpers/load-site.mjs`), baseline curriculum & build verification test (`tests/curriculum.test.mjs`), and extend `build-site.mjs` with an explicit exported `SITE_RUNTIME_ASSETS` manifest so all existing and future runtime/lazy assets are verified in `dist/`.

## Files
- Create: `tests/helpers/load-site.mjs`
- Create: `tests/curriculum.test.mjs`
- Modify: `build-site.mjs`

## Interfaces
- `tests/helpers/load-site.mjs` exports:
  - `createBrowserStubs()` -> minimal stubs for `window`, `document`, `localStorage` (Map-backed), `sessionStorage`, `location`, `history`, `matchMedia`, `URLSearchParams`, `CSS`.
  - `ALL_CURRICULUM_FILES` (ordered array matching `index.html` script order up to `learning-plan.js`, plus optional `extraFiles`).
  - `loadCurriculumContext(extraFiles = [], stubs = createBrowserStubs())` -> `{ ctx, run(expr), stubs }` executing scripts in `node:vm`.
- `build-site.mjs` exports `getBuildAssets(html)` (or reads `SITE_RUNTIME_ASSETS`) and runs the build only when executed directly (`import.meta.url === pathToFileURL(process.argv[1]).href` or similar).

## Requirements & TDD Steps
1. **RED:** Create `tests/curriculum.test.mjs` importing `loadCurriculumContext` and `getBuildAssets` from `../build-site.mjs` and testing:
   - All 27 courses load cleanly in `vm`, every course has `lessons[c.slug].length > 0`, unique lesson titles within each course, and every lesson has an entry in `itemsByCourse.get(c.slug)`.
   - `getBuildAssets(html)` includes all `<script>`/`<link>` assets from `index.html`, the 4 workers (`python-worker.js`, `python-trace.py`, `sql-trace-worker.js`, `typescript-worker.js`), `code-recorder.js`, `vendor`, and future lazy/manifest hook support without error.
   - Running `node build-site.mjs` creates `dist/` containing all expected files.
2. Run `node --test tests/curriculum.test.mjs` and verify it FAILS before implementation (`load-site.mjs` missing / `getBuildAssets` missing).
3. **GREEN:** Implement `tests/helpers/load-site.mjs` and refactor `build-site.mjs` cleanly so `getBuildAssets` is exported and `buildSite()` copies all assets into `dist/` (checking `existsSync` only for optional future manifest entries or keeping the current asset list explicit and testable).
4. Run `node --test tests/curriculum.test.mjs` and `node build-site.mjs` and verify ALL tests pass cleanly with exit code 0.

## Global Constraints
- Pure static output in `dist/`; zero new npm dependencies.
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write complete report to `.superpowers/sdd/orbit-school-a-to-d/phase1-task1-report.md`.
