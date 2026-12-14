# Phase 2 Task 4 Brief: Optional Client-Side GitHub Gist Sync (`sync.js`)

## Goal
Implement optional zero-backend GitHub Gist sync (`gistSyncClient`) in `sync.js` and wire the GitHub Gist Sync section into `renderSyncView()` (`?view=sync`) with strict token hygiene and smart merge semantics.

## Files
- Modify: `sync.js`, `styles.css`, `tests/core.test.mjs`

## Interfaces
- `sync.js` consumes: `exportProgressBackup`, `validateBackupPayload`, `applyBackupImport`, `summarizeBackupDiff`, `getOverallProgress`, `localStorage`, `sessionStorage`, `fetch`.
- `sync.js` produces:
  - `gistSyncClient(fetchImpl = fetch)`: returns `{ push, pull, storeToken, loadToken, clearToken }`:
    - `storeToken(token, remember = false, storage = localStorage, session = sessionStorage)`:
      - Trims token; if empty, clears from both storages.
      - If `remember === true`, writes `orbit.sync.token` to `storage` (`localStorage`) and removes it from `session`.
      - If `remember === false`, writes `orbit.sync.token` to `session` (`sessionStorage`) and removes it from `storage`.
    - `loadToken(storage = localStorage, session = sessionStorage)`: returns `{ token, remembered }` checking `session` first, then `storage` (returning `{ token: '', remembered: false }` if absent).
    - `clearToken(storage = localStorage, session = sessionStorage)`: removes `'orbit.sync.token'` from BOTH `storage` and `session`.
    - `push({ token, gistId = '', storage = localStorage })`:
      - Validates non-empty `token` (throwing descriptive error if missing).
      - Calls `exportProgressBackup(storage)` (which strictly omits `orbit.sync.token`!).
      - Sends `POST https://api.github.com/gists` when `!gistId` or `PATCH https://api.github.com/gists/${encodeURIComponent(gistId)}` when `gistId` is present, with headers `{ Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' }` and body `{ description: 'Orbit School Progress Backup', public: false, files: { 'orbit-school-progress.json': { content: JSON.stringify(backup, null, 2) } } }`.
      - Maps HTTP 401/403/404 and non-ok responses to clear, human-readable errors without ever echoing `token`.
      - Saves `orbit.sync.gistId` and `orbit.sync.lastSyncedAt` (ISO timestamp) to `storage`, and returns `{ gistId, syncedAt, dataKeys: Object.keys(backup.data).length }`.
    - `pull({ token, gistId, storage = localStorage })`:
      - Validates non-empty `token` and `gistId`.
      - Sends `GET https://api.github.com/gists/${encodeURIComponent(gistId)}` with `Authorization: Bearer ${token}` and `Accept: application/vnd.github+json`.
      - Reads `files['orbit-school-progress.json']?.content` (if `truncated` and `raw_url` exists, fetches `raw_url`; throws clear error if `'orbit-school-progress.json'` is missing).
      - Validates payload via `validateBackupPayload(rawContent)` (throwing descriptive error if invalid).
      - Summarizes diff and applies `applyBackupImport(validation.payload, 'merge', storage)` so local completed lessons/checkpoints/drafts are merged cleanly without losing local-only progress.
      - Pushes the merged state back via `PATCH https://api.github.com/gists/${encodeURIComponent(gistId)}` using `exportProgressBackup(storage)` so remote Gist also receives local-only lessons.
      - Saves `orbit.sync.gistId` and `orbit.sync.lastSyncedAt` in `storage` and returns `{ gistId, syncedAt, diff, appliedKeys }`.
- UI in `renderSyncView()` (`sync.js`) + `styles.css`:
  - Add `<section class="sync-panel sync-panel-wide" id="gist-sync-panel">` inside `?view=sync` containing:
    - Brief security note explaining fine-grained PAT (`gists` scope only) stays in browser storage and is never included in exported JSON or Gist payloads.
    - `<input id="gist-token" type="password" autocomplete="off">`
    - `<input id="gist-remember" type="checkbox">` ("Remember token in this browser")
    - `<input id="gist-id" type="text" placeholder="Auto-created on first push">`
    - Buttons: **Push & Create/Update Gist** (`#gist-push`), **Pull & Merge** (`#gist-pull`), **Disconnect & forget token** (`#gist-disconnect`)
    - Timestamp `<p id="gist-last-sync">` displaying `orbit.sync.lastSyncedAt` (or `"Not synced yet"`) and `<p id="gist-status" role="status">`.
    - After a successful Pull & Merge, refresh the overall progress summary and `updateNav()` cleanly.

## Requirements & TDD Steps
1. **RED:** Add tests in `tests/core.test.mjs`:
   - Mock `fetch` for `POST https://api.github.com/gists` on first `push` (no `gistId`): verify `Authorization: Bearer ...`, filename `orbit-school-progress.json`, `public: false`, returned `gistId` saved to `orbit.sync.gistId`, `orbit.sync.lastSyncedAt` saved, and `token` NEVER appears inside the uploaded JSON payload.
   - Mock `fetch` for `GET https://api.github.com/gists/:id` followed by `PATCH`: verify `pull` merges remote completed lessons with local ones without losing local-only lessons, and pushes the merged union back.
   - Verify HTTP 401/403/404 and missing `orbit-school-progress.json` produce clear readable errors without leaking the token.
   - Verify `storeToken` (remember vs session-only) and `clearToken()` wipes `orbit.sync.token` from BOTH `localStorage` and `sessionStorage`.
   - Verify `renderSyncView()` renders the Gist controls and `#gist-disconnect` clears stored tokens.
2. Run `node --test tests/core.test.mjs` and confirm it FAILS (`gistSyncClient is not defined`).
3. **GREEN:** Implement `gistSyncClient` and the Gist Sync UI in `sync.js` and styles in `styles.css`.
4. Run `node build-site.mjs` and `node --test tests/curriculum.test.mjs tests/core.test.mjs` and verify ALL pass cleanly (`dist/` includes `progress.js` and `sync.js`).

## Global Constraints
- Zero backend server; pure static `dist/`; zero new npm dependencies.
- Never include `orbit.sync.token` inside exported JSON backups, URL snapshots, or Gist payloads.
- `"Disconnect & forget token"` (`clearToken()`) must wipe both `localStorage` and `sessionStorage`.
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write full report to `.superpowers/sdd/orbit-school-a-to-d/phase2-task4-report.md`.
