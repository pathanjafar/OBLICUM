# Phase 2 Task 2 Report: Validated JSON Backup Export, Preview Diff & Smart Merge Import (`sync.js`)

## Summary
Created `sync.js` with validated JSON backup export/import (`exportProgressBackup`, `validateBackupPayload`, `summarizeBackupDiff`, `applyBackupImport`) and the `?view=sync` UI (`renderSyncView`), wired the header `"Sync"` link and routing in `index.html`, `app.js`, `styles.css`, `sw.js`, `build-site.mjs`, `tests/helpers/load-site.mjs`, and `tests/curriculum.test.mjs`.

## Files Changed
- **Created** [`sync.js`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/sync.js)
  - Validation & key helpers (`isAllowedOrbitKey`, `isPlainObjectSafe`, `isArraySetKey`, `isCheckpointKey`, `isDraftKey`, `parseJsonArraySafe`) ([L1-L67](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/sync.js#L1-L67))
  - `exportProgressBackup(storage)` ([L73-L100](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/sync.js#L73-L100))
  - `validateBackupPayload(raw)` ([L106-L157](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/sync.js#L106-L157))
  - `summarizeBackupDiff(payload, storage)` ([L164-L202](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/sync.js#L164-L202))
  - `applyBackupImport(payload, mode, storage)` ([L210-L297](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/sync.js#L210-L297))
  - `renderSyncView(options)` ([L342-L539](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/sync.js#L342-L539))
- **Modified** [`index.html`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/index.html#L16-L27)
  - Added `<script src="sync.js" defer></script>` before `router.js`/`app.js` and `<a id="sync-link" class="tool-link" href="?view=sync">Sync</a>` inside `.tools`.
- **Modified** [`app.js`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/app.js#L41-L50) and [`app.js`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/app.js#L265-L296)
  - Updated `updateNav()` to refresh `saved` from `storageKey`, clear `aria-current` on `#sync-link`, and mark `#sync-link` `aria-current="page"` when `!course && params.get('view') === 'sync'`.
  - Added `'sync'` to `needsLazy` and dispatched `renderSyncView({signal})` in `renderRoute()`.
- **Modified** [`styles.css`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/styles.css#L26) and [`styles.css`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/styles.css#L64-L66)
  - Styled `.tools .tool-link` alongside `.tools button` with `[aria-current="page"]` accent border/wash, and added `.sync-view`, `.sync-summary`, `.sync-stat`, `.sync-grid`, `.sync-panel`, `.sync-diff`, and `.sync-status` using theme tokens.
- **Modified** [`sw.js`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/sw.js#L17-L20)
  - Added `'progress.js'` and `'sync.js'` to `SHELL_ASSETS`.
- **Modified** [`build-site.mjs`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/build-site.mjs#L17-L20)
  - Added `'sync.js'` to `SITE_RUNTIME_ASSETS`.
- **Modified** [`tests/helpers/load-site.mjs`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/helpers/load-site.mjs#L11-L15)
  - Added `'sync.js'` to `ALL_CURRICULUM_FILES`.
- **Modified** [`tests/curriculum.test.mjs`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/curriculum.test.mjs#L25-L36) and [`tests/curriculum.test.mjs`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/curriculum.test.mjs#L140-L155)
  - Included `'sync.js'` in `htmlScripts` and `expectedCoreRuntime` assertions.
- **Modified** [`tests/core.test.mjs`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/core.test.mjs#L1263-L1268) and [`tests/core.test.mjs`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/core.test.mjs#L2396-L2668)
  - Added `.tools` / `#sync-link` to `createRouterTestEnv` and added 2 tests covering `exportProgressBackup`, `validateBackupPayload`, `summarizeBackupDiff`, `applyBackupImport` (`merge` & `replace`), `?view=sync` routing, `#sync-link` `aria-current`, diff preview + merge, and `offlineCacheManager` download/clear UI.

## TDD RED Phase
Command:
```powershell
node --test tests/core.test.mjs
```
Observed failing output (23 tests: 21 pass, 2 fail):
```text
✖ sync.js exportProgressBackup, validateBackupPayload, summarizeBackupDiff, and applyBackupImport enforce validation and smart merge/replace (5.9704ms)
  ReferenceError: exportProgressBackup is not defined

✖ ?view=sync route renders renderSyncView(), marks #sync-link aria-current="page", and wires import diff + offlineCacheManager (37.1198ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  null !== 'page'
```

## TDD GREEN & Build Verification
Command:
```powershell
node --test tests/core.test.mjs tests/curriculum.test.mjs; if ($LASTEXITCODE -eq 0) { node build-site.mjs }
```
Observed passing output:
- `tests/core.test.mjs` + `tests/curriculum.test.mjs`: `30` tests passed, `0` failed, `0` skipped (`671.3111ms`).
- `node build-site.mjs`: `Static site ready in dist/` (exit code `0`).

## Self-Review Notes
- **Cross-realm & prototype-pollution safety:** `isPlainObjectSafe` avoids realm-specific `Object.prototype` identity checks so objects parsed in a host realm or browser iframe validate consistently, while `Object.getOwnPropertyNames` + `Object.getOwnPropertyDescriptor` catch own `__proto__`, `constructor`, and `prototype` keys (including from `JSON.parse`).
- **Key allowlist & token isolation:** Only string values for keys starting with `orbit-school.` or `orbit.` (excluding `orbit.sync.token`) are exported, accepted by `validateBackupPayload`, or modified/wiped by `applyBackupImport`.
- **Merge integrity:** Array sets (`orbit-school.completed.*`, `orbit-school.saved.v1`, `orbit.roadmap.project.v1`) guard corrupted JSON before deduplicating; `.check` keys never regress `'passed'` to `'retry'`; draft/evidence keys (`orbit.work.*`, `orbit.roadmap.project.v1.evidence.*`) preserve non-empty local drafts against empty/whitespace imports.
- **Lazy-boot & curriculum test alignment:** `sync.js` executes no top-level DOM or storage reads and guards `offlineCacheManager`, `getOverallProgress`, `escapeHtml`, `backLink`, and `updateNav` dynamically. Placing `<script src="sync.js" defer></script>` right after `progress.js` (before `router.js` and `app.js`) and updating `tests/curriculum.test.mjs` keeps `[...eagerCurriculum, ...lazyScripts.slice(0, -1)] === ALL_CURRICULUM_FILES` intact.
