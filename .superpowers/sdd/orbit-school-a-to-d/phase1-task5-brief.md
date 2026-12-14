# Phase 1 Task 5 Brief: PWA Manifest, Service Worker, Offline Cache Manager & Build Packaging

## Goal
Make Orbit School installable as an offline-capable PWA with `manifest.webmanifest`, `sw.js` (pre-caching the app shell and lazily caching `vendor/` runtimes), `offline-cache.js` (for on-demand offline download/status/clear controls wired in Phase 2 Sync view), and complete `dist/` packaging in `build-site.mjs`.

## Files
- Create: `manifest.webmanifest`
- Create: `sw.js`
- Create: `offline-cache.js`
- Modify: `index.html`, `app.js`, `build-site.mjs`, `tests/helpers/load-site.mjs`, `tests/curriculum.test.mjs`, `tests/core.test.mjs`

## Interfaces
- `manifest.webmanifest`: valid JSON with `name: "Orbit School"`, `short_name: "Orbit"`, `start_url: "./"`, `display: "standalone"`, `background_color: "#faf9f6"`, `theme_color: "#a31187"`, and embedded data-URI SVG icon (`sizes: "any"`, `type: "image/svg+xml"`).
- `sw.js`:
  - `SHELL_CACHE = 'orbit-shell-v1'`, `VENDOR_CACHE = 'orbit-vendor-v1'`.
  - Pure helper or clean internal routing: same-origin `GET` requests under `/vendor/` -> cache-first in `VENDOR_CACHE`; same-origin app assets -> stale-while-revalidate (or network-first with cache fallback, supporting `ignoreSearch: true` fallback for `?v=` query strings when offline); cross-origin and non-GET requests -> ignored (pass through).
  - `activate` event deletes outdated cache names not in `[SHELL_CACHE, VENDOR_CACHE]` and calls `clients.claim()`.
- `offline-cache.js` produces:
  - `registerServiceWorker(nav?, loc?)` -> safely registers `'sw.js'` only when `loc.protocol !== 'file:'` and `'serviceWorker' in nav` (returns `Promise<ServiceWorkerRegistration | null>`).
  - `offlineCacheManager({ cachesApi, fetchImpl, navigatorObj, locationObj })` -> returns `{ isSupported(), getOfflineStatus(), precacheAllVendorAssets(onProgress?), clearRuntimeCache() }`, using `vendor-manifest.json` + `cachesApi.open('orbit-vendor-v1')` (never crashing if `caches` or `serviceWorker` is absent or on `file:`).
- `build-site.mjs`:
  - Adds `'sw.js'`, `'manifest.webmanifest'`, `'offline-cache.js'` (if not already scraped from `index.html`) to `SITE_RUNTIME_ASSETS`, generates `vendor-manifest.json` inside `dist/` listing all files under `vendor/` (relative forward-slash paths like `"vendor/acorn/acorn.js"`), and ensures `dist/` contains all of them.

## Requirements & TDD Steps
1. **RED:**
   - Extend `tests/curriculum.test.mjs` to assert `node build-site.mjs` outputs valid JSON in `dist/manifest.webmanifest`, `dist/vendor-manifest.json` (containing real paths like `vendor/acorn/acorn.js` and `vendor/pyodide/pyodide.js`), `dist/sw.js`, and `dist/offline-cache.js`.
   - Extend `tests/core.test.mjs` to test:
     - `registerServiceWorker` gracefully returns `null` on `file:` protocol and when `serviceWorker` is missing, and registers `'sw.js'` on `https:`.
     - `offlineCacheManager` with mocked `caches` + `fetch` accurately counts cached vs total vendor entries in `getOfflineStatus()`, downloads missing URLs with progress callbacks in `precacheAllVendorAssets()`, skips already-cached URLs, and clears `orbit-vendor-v1` in `clearRuntimeCache()`.
     - `sw.js` loaded in a `ServiceWorkerGlobalScope` VM stub routes `/vendor/...` requests cache-first, app shell requests stale-while-revalidate, ignores `POST` and cross-origin requests, and prunes stale cache keys on `activate`.
2. Run `node --test tests/curriculum.test.mjs tests/core.test.mjs` and verify it FAILS (`manifest.webmanifest`, `sw.js`, `offline-cache.js` missing).
3. **GREEN:**
   - Create `manifest.webmanifest`, `sw.js`, and `offline-cache.js`.
   - Link `<link rel="manifest" href="manifest.webmanifest">` and `<script src="offline-cache.js" defer></script>` in `index.html`, and invoke `registerServiceWorker()` cleanly in `app.js` on startup.
   - Update `build-site.mjs` to generate `dist/vendor-manifest.json` from `vendor/` and include `sw.js`, `manifest.webmanifest`, `offline-cache.js` in `dist/`. (Also update `tests/helpers/load-site.mjs` if needed).
4. Run `node build-site.mjs` and `node --test tests/curriculum.test.mjs tests/core.test.mjs` and verify ALL tests pass cleanly.

## Global Constraints
- Pure static output in `dist/`; zero new npm dependencies.
- `file://` protocol must degrade gracefully without throwing errors.
- Avoid forcing a 39.6 MB download of `vendor/` during normal initial Service Worker `install`.
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write full report to `.superpowers/sdd/orbit-school-a-to-d/phase1-task5-report.md`.
