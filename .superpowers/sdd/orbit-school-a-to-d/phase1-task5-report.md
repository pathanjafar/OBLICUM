# Phase 1 Task 5 Report: PWA Manifest, Service Worker, Offline Cache Manager & Build Packaging

## Status
DONE

## Files Created & Modified

### Created
1. `manifest.webmanifest` (lines 1–15)
   - Valid JSON manifest with `name: "Orbit School"`, `short_name: "Orbit"`, `start_url: "./"`, `display: "standalone"`, `background_color: "#faf9f6"`, `theme_color: "#a31187"`, and embedded `data:image/svg+xml` icon (`sizes: "any"`, `type: "image/svg+xml"`).
2. `sw.js` (lines 1–218)
   - Lines 1–44: Defines `SHELL_CACHE = 'orbit-shell-v1'`, `VENDOR_CACHE = 'orbit-vendor-v1'`, `ACTIVE_CACHES`, and `SHELL_ASSETS` (37 lightweight app shell entries; zero `vendor/` files so initial install never forces a 39.6 MB download).
   - Lines 46–80: Pure `classifyRequest(request, scopeHref)` helper routing same-origin `GET` under `/vendor/` to `'vendor'`, same-origin non-vendor `GET` to `'shell'`, and cross-origin / non-`GET` / non-`http(s)` requests to `'ignore'`.
   - Lines 82–135: `cacheFirst` (vendor assets in `orbit-vendor-v1`) and `staleWhileRevalidate` (shell assets in `orbit-shell-v1` with `ignoreSearch: true` fallback for `?v=` query strings and offline navigation fallback to `./` / `index.html`).
   - Lines 144–218: `install` (precaches `SHELL_ASSETS`, softly caches `vendor-manifest.json` when available, calls `skipWaiting()`), `activate` (prunes stale cache names not in `[SHELL_CACHE, VENDOR_CACHE]` and calls `clients.claim()`), `fetch` (routes via `classifyRequest`), and `message` (`SKIP_WAITING`, `CACHE_VENDOR`).
3. `offline-cache.js` (lines 1–204)
   - Lines 10–25: `registerServiceWorker(nav?, loc?)` — safely registers `'sw.js'` only when `loc.protocol !== 'file:'` (and `http:` / `https:`) and `'serviceWorker' in nav`, catching errors and returning `Promise<ServiceWorkerRegistration | null>`.
   - Lines 43–204: `offlineCacheManager({ cachesApi, fetchImpl, navigatorObj, locationObj })` — exposes `isSupported()`, `getOfflineStatus()`, `precacheAllVendorAssets(onProgress?)`, and `clearRuntimeCache()` backed by `vendor-manifest.json` and `orbit-vendor-v1`, degrading cleanly when `caches`, `serviceWorker`, or `fetch` are absent or on `file:`.

### Modified
4. `index.html` (lines 7, 17)
   - Added `<link rel="manifest" href="manifest.webmanifest">` (line 7) and `<script src="offline-cache.js" defer></script>` before `app.js` (line 17).
5. `app.js` (line 297)
   - Added startup invocation `if (typeof registerServiceWorker === 'function') registerServiceWorker();`.
6. `build-site.mjs` (lines 2, 19–21, 98–132)
   - Added `'offline-cache.js'`, `'sw.js'`, and `'manifest.webmanifest'` to `SITE_RUNTIME_ASSETS` (lines 19–21).
   - Added `collectRelativeFiles` (lines 98–113) and wrote `dist/vendor-manifest.json` inside `buildSite()` (lines 127–131), listing all 42 relative forward-slash file paths under `vendor/`.
7. `tests/helpers/load-site.mjs` (lines 268–270)
   - Updated `loadCurriculumContext` to load `'offline-cache.js'` before `'app.js'` alongside `'router.js'`.
8. `tests/curriculum.test.mjs` (lines 24–34, 145–147, 202–237)
   - Updated `index.html` script list and `<link rel="manifest">` checks, `SITE_RUNTIME_ASSETS` assertions, and `dist/` build assertions covering `dist/sw.js`, `dist/offline-cache.js`, `dist/manifest.webmanifest`, and `dist/vendor-manifest.json` (42 files verified on disk).
9. `tests/core.test.mjs` (lines 1749–2086)
   - Added `createMockCacheStorage` helper and 3 new tests covering `registerServiceWorker`, `offlineCacheManager` (missing API/`file:` safety, status counting, skipping cached entries, progress callbacks, clearing `orbit-vendor-v1`), and `sw.js` in a `ServiceWorkerGlobalScope` VM stub.

## TDD RED Output
Command:
```powershell
node --test tests/curriculum.test.mjs tests/core.test.mjs
```
Observed summary before implementation:
```text
ℹ tests 25
ℹ suites 0
ℹ pass 19
ℹ fail 6
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 494.7411
```
Failing tests (expected missing files/entries):
1. `registerServiceWorker skips file: and missing serviceWorker, and registers sw.js on https:` -> `Error: ENOENT: no such file or directory, open 'C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\offline-cache.js'`
2. `offlineCacheManager handles missing APIs/file: safely, counts status, precaches missing vendor URLs with progress, and clears cache` -> `Error: ENOENT: no such file or directory, open 'C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\offline-cache.js'`
3. `sw.js routes /vendor/ cache-first, app shell stale-while-revalidate with ignoreSearch, ignores POST/cross-origin, and prunes stale caches on activate` -> `Error: ENOENT: no such file or directory, open 'C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\sw.js'`
4. `index.html loads only eager boot scripts while LAZY_CURRICULUM_SCRIPTS completes ALL_CURRICULUM_FILES + player.js` -> `AssertionError [ERR_ASSERTION]: The input did not match the regular expression /<link\b[^>]*\brel="manifest"[^>]*\bhref="manifest\.webmanifest"/i`
5. `SITE_RUNTIME_ASSETS and getBuildAssets include HTML assets, workers, code-recorder, vendor, and lazy hooks` -> `AssertionError [ERR_ASSERTION]: SITE_RUNTIME_ASSETS missing offline-cache.js`
6. `node build-site.mjs creates dist/ containing index.html and all expected assets` -> `AssertionError [ERR_ASSERTION]: dist/sw.js should exist after build`

## Build & TDD GREEN Output
Command:
```powershell
node build-site.mjs; if ($LASTEXITCODE -eq 0) { node --test tests/curriculum.test.mjs tests/core.test.mjs }
```
Observed output after final edit:
```text
Static site ready in dist/
✔ typedFrameSrcdoc emits strict CSP, escapes </script, avoids unsafe-eval, and executes in EvalError-enforced VM (39.2723ms)
✔ typedFrameSrcdoc with jsx: true mints in-frame blob: URLs from reactSources and executes without unsafe-eval (14.6824ms)
✔ typedFrameSrcdoc uses collision-free hook parameter so const __typedPlayback does not collide (31.4476ms)
✔ loadReactScriptSources fetches vendor/react texts into cached Promise and clears cache on rejection (19.1717ms)
✔ bindTypedPlayground sets sandbox="allow-scripts", embeds reactSources for JSX, and aborts message listener via AbortSignal (19.9321ms)
✔ editor-ui pure helpers: lineNumbersText, lineOffset, and applyIndentEdit (8.4025ms)
✔ enhanceCodeEditor enforces non-trapping Tab/Esc accessibility, Ctrl/Cmd+Enter run, reset, and focusLine (11.8874ms)
✔ playgrounds integrate enhanceCodeEditor, single Reset button, and clickable [data-jump-line] errors (79.8223ms)
✔ router.js isInternalSpaLink classifies internal SPA queries vs external, hash, download, target, and modifier clicks (8.6614ms)
✔ router.js parseRouteParams merges file: #filters= cleanly and preserves search params (7.8783ms)
✔ router.js ensureScripts deduplicates script tags in sequential order and resolves immediately for loaded VM globals (8.2246ms)
✔ router.js nextRouteSignal and navigateTo abort previous route signals so keydown/message/visibilitychange listeners never accumulate (83.5412ms)
✔ navigateTo falls back to file:// #filters= or native navigation when pushState throws (16.8196ms)
✔ eager-only boot on ?path=web renders without lazy scripts and lazy-loads on openFinder/view=roadmap (10.6617ms)
✔ openFinder awaits ensureScripts and searches all 27 courses; worked example, trace panel & labs clean up on abort (28.8313ms)
✔ registerServiceWorker skips file: and missing serviceWorker, and registers sw.js on https: (7.6428ms)
✔ offlineCacheManager handles missing APIs/file: safely, counts status, precaches missing vendor URLs with progress, and clears cache (11.3928ms)
✔ sw.js routes /vendor/ cache-first, app shell stale-while-revalidate with ignoreSearch, ignores POST/cross-origin, and prunes stale caches on activate (1.6962ms)
✔ index.html loads only eager boot scripts while LAZY_CURRICULUM_SCRIPTS completes ALL_CURRICULUM_FILES + player.js (23.4656ms)
✔ createBrowserStubs provides minimal Map-backed storage and browser APIs (0.2953ms)
✔ all 27 courses load cleanly in vm with unique lesson titles and itemsByCourse entries (8.6973ms)
✔ loadCurriculumContext accepts extraFiles without crashing on browser stubs (11.2466ms)
✔ SITE_RUNTIME_ASSETS and getBuildAssets include HTML assets, workers, code-recorder, vendor, and lazy hooks (9.535ms)
✔ node build-site.mjs creates dist/ containing index.html and all expected assets (170.8225ms)
✔ importing build-site.mjs does not run buildSideEffects when imported as a module (39.9918ms)
ℹ tests 25
ℹ suites 0
ℹ pass 25
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 483.1416
```
`dist/vendor-manifest.json` contains 42 sorted relative forward-slash paths (`vendor/acorn/LICENSE` through `vendor/typescript/typescript.js`).

## Self-Review Notes
- Verified `sw.js` pre-caches only the 37 lightweight app shell entries (~0.86 MB) and softly caches `vendor-manifest.json` without touching `vendor/` (39.6 MB) during initial `install`.
- Verified `sw.js` calls `event.waitUntil(backgroundPromise)` synchronously in the `fetch` handler and guards `backgroundPromise` against unhandled rejections when offline.
- Verified `offline-cache.js` respects explicitly injected `null`/`undefined` dependencies (`'cachesApi' in opts`, etc.), never throws on `file:` or when `caches` / `serviceWorker` are absent, and handles `cachesApi.open` / `fetch` rejections safely.
- Verified `app.js` invokes `registerServiceWorker()` only once at startup, guarded by `typeof registerServiceWorker === 'function'`.
- Verified `dist/` remains pure static assets with zero new npm dependencies.
