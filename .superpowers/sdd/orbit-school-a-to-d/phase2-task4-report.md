# Phase 2 Task 4 Report: Optional Client-Side GitHub Gist Sync

## Status
DONE

## Files Changed
- `sync.js`
  - Lines 3-6: Added `SYNC_GIST_ID_KEY`, `SYNC_LAST_SYNCED_KEY`, `GIST_BACKUP_FILENAME`, and `GIST_API_URL` constants.
  - Lines 28-54: Added `syncResolveSessionStorage`, `syncWriteStorageItem`, and `syncRemoveStorageItem` storage helpers.
  - Lines 366-436: Added `sanitizeGistMessage`, `buildGistHttpError` (mapping 401/403/404 and redacting tokens), `buildGistHeaders`, `buildGistRequestPayload`, and `gistFetchOrThrow`.
  - Lines 442-585: Implemented `gistSyncClient(fetchImpl)` returning `{ push, pull, storeToken, loadToken, clearToken }` with session-first token storage, token trimming/clearing, private Gist `POST`/`PATCH` (`orbit-school-progress.json`), `GET` + `raw_url` truncated fallback + `validateBackupPayload` + `summarizeBackupDiff` + `applyBackupImport(..., 'merge')` + `PATCH` union push-back, and `orbit.sync.gistId` / `orbit.sync.lastSyncedAt` persistence.
  - Lines 653-678: Added `<section class="sync-panel sync-panel-wide" id="gist-sync-panel">` in `renderSyncView()` with PAT security note (`gists` scope), `#gist-token`, `#gist-id`, `#gist-remember`, `#gist-last-sync`, `#gist-push`, `#gist-pull`, `#gist-disconnect`, and `#gist-status`.
  - Lines 874-963: Wired token persistence, busy/abort-safe `runGistAction` for `#gist-push` and `#gist-pull`, `refreshProgressUi()` after Pull & Merge, and `#gist-disconnect` clearing both storages.
- `styles.css`
  - Line 64: Added `.sync-panel-wide`, `.sync-fields`, `.sync-field`, `.sync-panel label`, `.sync-panel input[type=text]`, `.sync-panel input[type=password]`, `.sync-check`, `.sync-note`, and `.sync-meta`.
  - Line 66: Added responsive `.sync-fields{grid-template-columns:minmax(0,1fr)}` rule inside `@media(max-width:850px)`.
- `tests/core.test.mjs`
  - Lines 2978-3203: Added `gistSyncClient` tests covering token storage hygiene, private Gist `POST`/`PATCH` without token leakage, `pull` merge + union `PATCH` push-back, `truncated` + `raw_url` fallback, HTTP 401/403/404 error mapping without token leakage, and missing `orbit-school-progress.json` error handling.
  - Lines 3205-3334: Added `renderSyncView()` Gist UI tests covering controls/attributes, `#gist-push`, `#gist-pull` refreshing `#sync-progress-summary` and `#saved-count`, and `#gist-disconnect` wiping both `localStorage` and `sessionStorage`.

## TDD RED Phase
Command:
```powershell
node --test tests/core.test.mjs
```
Observed output (26 pass, 2 fail):
```text
✖ sync.js gistSyncClient enforces token hygiene, pushes private Gist without token leakage, pulls with merge+repush, and maps HTTP errors (15.2226ms)
  ReferenceError: gistSyncClient is not defined
✖ renderSyncView() renders GitHub Gist sync controls, pushes/pulls with UI refresh, and #gist-disconnect clears all tokens (48.334ms)
  AssertionError [ERR_ASSERTION]: The input did not match the regular expression /id="gist-sync-panel"/
ℹ tests 28
ℹ pass 26
ℹ fail 2
```

## TDD GREEN Phase & Build Verification
Command:
```powershell
node build-site.mjs; if ($LASTEXITCODE -eq 0) { node --test tests/curriculum.test.mjs tests/core.test.mjs }
```
Observed output:
```text
Static site ready in dist/
ℹ tests 35
ℹ suites 0
ℹ pass 35
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1024.9891
```
Verified `dist/progress.js` and `dist/sync.js` exist (`Test-Path dist\progress.js` -> `True`, `Test-Path dist\sync.js` -> `True`, `dist\sync.js` length `44343` matching `sync.js`).

## Self-Review Notes
- **Token hygiene:** `orbit.sync.token` is excluded by `isAllowedOrbitKey()` in `exportProgressBackup()` and rejected in `validateBackupPayload()`. `sanitizeGistMessage()` redacts the token from any unexpected HTTP/network error text. `clearToken()` removes `orbit.sync.token` from both `localStorage` and `sessionStorage`.
- **Error & edge-case handling:** `gistSyncClient` safely defaults `fetchImpl`, `storage`, and `session` without throwing `ReferenceError` when globals are absent in VM unit tests; validates non-empty token (and `gistId` for `pull`); supports `truncated && raw_url` fallback; preserves `AbortSignal` cleanup across `renderSyncView()` event listeners and async handlers via `runGistAction`.
- **Code structure:** Extracted shared `buildGistHeaders`, `buildGistRequestPayload`, `gistFetchOrThrow`, and `runGistAction` helpers to avoid duplicating request setup, error handling, and busy/abort UI state updates.
