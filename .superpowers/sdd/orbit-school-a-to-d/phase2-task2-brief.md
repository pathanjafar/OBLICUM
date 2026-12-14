# Phase 2 Task 2 Brief: Validated JSON Backup Export, Preview Diff & Smart Merge Import (`sync.js`)

## Goal
Create `sync.js` with validated JSON export/import backup, diff preview, and smart merge/replace logic, plus `?view=sync` UI (including offline runtime cache controls wired to `offlineCacheManager`), and add a `"Sync"` link in the header `.tools` bar.

## Files
- Create: `sync.js`
- Modify: `index.html`, `app.js`, `styles.css`, `sw.js`, `build-site.mjs`, `tests/helpers/load-site.mjs`, `tests/core.test.mjs`

## Interfaces
- `sync.js` consumes: `getOverallProgress` (`progress.js`), `offlineCacheManager` (`offline-cache.js`), `escapeHtml` (`app.js` or local fallback), `localStorage`.
- `sync.js` produces:
  - `exportProgressBackup(storage = localStorage)` -> `{ schema: 'orbit-school.backup.v1', exportedAt: string, data: Record<string, string> }`
    - Collects only keys starting with `orbit-school.` or `orbit.`, explicitly excluding `orbit.sync.token` (and any non-string values).
  - `validateBackupPayload(raw)` -> `{ ok: true, payload }` | `{ ok: false, error: string }`
    - Supports parsing JSON string or validating an already-parsed object.
    - Rejects missing/wrong `schema` (`!== 'orbit-school.backup.v1'`), non-plain-object `data` (null/array/primitive), prototype pollution keys (`__proto__`, `constructor`, `prototype`), non-string values in `data`, keys not starting with `orbit-school.` or `orbit.`, and `orbit.sync.token`. (Check with `Object.getOwnPropertyNames(data)` / `JSON.parse` safely.)
  - `summarizeBackupDiff(payload, storage = localStorage)` -> `{ addedCompleted: number, addedCheckpoints: number, updatedDrafts: number, newKeys: number }`
  - `applyBackupImport(payload, mode = 'merge', storage = localStorage)` -> `{ appliedKeys: number }`
    - `'merge'`:
      - JSON array sets (`orbit-school.completed.*`, `orbit-school.saved.v1`, `orbit.roadmap.project.v1`): parse existing + incoming arrays and write deduplicated union (`JSON.stringify([...union])`), guarding corrupted JSON cleanly.
      - Checkpoint keys (ending in `.check`): keep `'passed'` if either local or incoming is `'passed'`; otherwise take incoming if valid (`'retry'`/`'passed'`).
      - Draft/evidence keys (`orbit.work.*` or `orbit.roadmap.project.v1.evidence.*`): do NOT overwrite a non-empty local string (`local.trim().length > 0`) with an empty/whitespace-only imported value.
      - Other valid keys (`orbit-theme`, `.step`, `.last`, `orbit.plan.goal`, etc.): write incoming value when non-empty or missing locally.
      - Never write `orbit.sync.token`.
    - `'replace'`:
      - Remove all existing `orbit.` / `orbit-school.` keys from `storage` EXCEPT `orbit.sync.token`, then write all validated imported keys (skipping `orbit.sync.token`).
  - `renderSyncView(options = {})`: renders into `main` (`#main`) for `?view=sync`:
    - Export JSON button downloading `orbit-school-backup-YYYY-MM-DD.json`.
    - Import JSON `<input type="file" accept=".json,application/json">` that reads & validates the file, displays `summarizeBackupDiff` preview counts, and reveals **Merge** and **Replace** action buttons (with `role="status"` feedback).
    - Offline runtime cache controls wired to `offlineCacheManager`: displays cached count / MB estimate, `"Download all runtimes for offline"` button with progress bar/status, and `"Clear runtime cache"` button.

## Routing & Header Wiring
- `index.html`: Add `<script src="sync.js" defer></script>` before `app.js` and add `<a id="sync-link" class="tool-link" href="?view=sync">Sync</a>` inside `.tools` in `<header>`.
- `styles.css`: Style `.tools .tool-link` cleanly alongside `.tools button` (pill border/padding matching `.tools button`, active `[aria-current="page"]` accent border/wash) and style `.sync-panel` / `.sync-grid` cards in `styles.css` using theme tokens (`--bg`, `--surface`, `--ink`, `--muted`, `--line`, `--accent`, `--wash`).
- `app.js`:
  - Update `updateNav()`: if `!course && params.get('view') === 'sync'`, mark `#sync-link` with `aria-current="page"` (and don't highlight `#path-link`).
  - Update `renderRoute()`: add `'sync'` to `needsLazy` and dispatch `else if (view === 'sync' && typeof renderSyncView === 'function') renderSyncView({ signal });`.
- `sw.js`: Add `'progress.js'` and `'sync.js'` to `SHELL_ASSETS`.
- `build-site.mjs` & `tests/helpers/load-site.mjs`: Ensure `'sync.js'` is in `SITE_RUNTIME_ASSETS` and `ALL_CURRICULUM_FILES`.

## Requirements & TDD Steps
1. **RED:** Add tests in `tests/core.test.mjs`:
   - `exportProgressBackup` omits `orbit.sync.token` and non-Orbit keys (`other.key`, `foo`).
   - `validateBackupPayload` rejects invalid `schema`, non-object `data`, `["__proto__"]` JSON payload (`JSON.parse('{"schema":"orbit-school.backup.v1","data":{"__proto__":"bad"}}')`), non-string values, keys not starting with `orbit.`/`orbit-school.`, and `orbit.sync.token`.
   - `summarizeBackupDiff` computes accurate `{ addedCompleted, addedCheckpoints, updatedDrafts, newKeys }`.
   - `applyBackupImport(..., 'merge')` unions `orbit-school.completed.*`, `orbit-school.saved.v1`, and `orbit.roadmap.project.v1`; keeps `'passed'` over `'retry'` on `.check`; keeps non-empty local draft over empty imported draft.
   - `applyBackupImport(..., 'replace')` wipes existing `orbit.`/`orbit-school.` keys EXCEPT `orbit.sync.token` before writing imported keys.
   - `?view=sync` route renders `renderSyncView()` and marks `#sync-link` `aria-current="page"`.
2. Run `node --test tests/core.test.mjs` and confirm it FAILS (`exportProgressBackup is not defined`).
3. **GREEN:** Implement `sync.js` and wire `index.html`, `app.js`, `styles.css`, `sw.js`, `build-site.mjs`, `tests/helpers/load-site.mjs`.
4. Run `node --test tests/core.test.mjs tests/curriculum.test.mjs` and `node build-site.mjs` and verify ALL pass cleanly.

## Global Constraints
- Zero backend server; pure static `dist/`; zero new npm dependencies.
- Never alter existing `localStorage` keys.
- Never include `orbit.sync.token` in exports or allow arbitrary key injection on import.
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write full report to `.superpowers/sdd/orbit-school-a-to-d/phase2-task2-report.md`.
