const OFFLINE_VENDOR_CACHE = 'orbit-vendor-v1';
const VENDOR_MANIFEST_URL = 'vendor-manifest.json';

/**
 * Safely register the Service Worker on http(s) origins, skipping file:// and unsupported browsers.
 * @param {Navigator|object|null} [nav]
 * @param {Location|object|null} [loc]
 * @returns {Promise<ServiceWorkerRegistration|null>}
 */
async function registerServiceWorker(
  nav = typeof navigator !== 'undefined' ? navigator : undefined,
  loc = typeof location !== 'undefined' ? location : undefined
) {
  if (!nav || !loc) return null;
  if (loc.protocol === 'file:') return null;
  if (loc.protocol && loc.protocol !== 'https:' && loc.protocol !== 'http:') return null;
  if (!('serviceWorker' in nav) || !nav.serviceWorker || typeof nav.serviceWorker.register !== 'function') {
    return null;
  }
  try {
    return await nav.serviceWorker.register('sw.js');
  } catch {
    return null;
  }
}

function normalizeVendorManifest(payload) {
  const list = Array.isArray(payload)
    ? payload
    : (Array.isArray(payload?.files) ? payload.files : (Array.isArray(payload?.assets) ? payload.assets : []));
  return [...new Set(
    list
      .filter(entry => typeof entry === 'string')
      .map(entry => entry.trim().replace(/^\.\//, ''))
      .filter(Boolean)
  )];
}

/**
 * Manage on-demand offline caching and cache inspection for vendor/ runtimes.
 * @param {object} [deps]
 */
function offlineCacheManager(deps = {}) {
  const opts = deps || {};
  const cachesApi = 'cachesApi' in opts
    ? opts.cachesApi
    : (typeof caches !== 'undefined' ? caches : null);
  const fetchImpl = 'fetchImpl' in opts
    ? opts.fetchImpl
    : (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
  const navigatorObj = 'navigatorObj' in opts
    ? opts.navigatorObj
    : (typeof navigator !== 'undefined' ? navigator : null);
  const locationObj = 'locationObj' in opts
    ? opts.locationObj
    : (typeof location !== 'undefined' ? location : null);

  function canUseCaches() {
    if (locationObj?.protocol === 'file:') return false;
    return Boolean(cachesApi && typeof cachesApi.open === 'function');
  }

  function isSupported() {
    if (!canUseCaches()) return false;
    return Boolean(navigatorObj && 'serviceWorker' in navigatorObj && navigatorObj.serviceWorker);
  }

  async function loadManifestEntries() {
    if (!fetchImpl || locationObj?.protocol === 'file:') return [];
    try {
      const response = await fetchImpl(VENDOR_MANIFEST_URL);
      if (!response || !response.ok) return [];
      const data = await response.json();
      return normalizeVendorManifest(data);
    } catch {
      return [];
    }
  }

  async function getOfflineStatus() {
    const supported = isSupported();
    if (!canUseCaches() || !fetchImpl) {
      return { supported, cached: 0, total: 0, ready: false, missing: [] };
    }
    const entries = await loadManifestEntries();
    if (!entries.length) {
      return { supported, cached: 0, total: 0, ready: false, missing: [] };
    }

    try {
      const cache = await cachesApi.open(OFFLINE_VENDOR_CACHE);
      const missing = [];
      let cached = 0;
      for (const entry of entries) {
        const hit = await cache.match(entry);
        if (hit) cached++;
        else missing.push(entry);
      }
      return {
        supported,
        cached,
        total: entries.length,
        ready: cached === entries.length,
        missing
      };
    } catch {
      return { supported, cached: 0, total: entries.length, ready: false, missing: [...entries] };
    }
  }

  async function precacheAllVendorAssets(onProgress) {
    const supported = isSupported();
    if (!canUseCaches() || !fetchImpl) {
      return { supported, total: 0, cached: 0, downloaded: 0, skipped: 0, failed: 0, ready: false };
    }

    const entries = await loadManifestEntries();
    const total = entries.length;
    if (!total) {
      return { supported, total: 0, cached: 0, downloaded: 0, skipped: 0, failed: 0, ready: false };
    }

    let cache;
    try {
      cache = await cachesApi.open(OFFLINE_VENDOR_CACHE);
    } catch {
      return { supported, total, cached: 0, downloaded: 0, skipped: 0, failed: total, ready: false };
    }
    let completed = 0;
    let cached = 0;
    let downloaded = 0;
    let skipped = 0;
    let failed = 0;

    for (const url of entries) {
      try {
        const existing = await cache.match(url);
        if (existing) {
          cached++;
          skipped++;
        } else {
          const response = await fetchImpl(url);
          if (response && response.ok) {
            const copy = typeof response.clone === 'function' ? response.clone() : response;
            await cache.put(url, copy);
            cached++;
            downloaded++;
          } else {
            failed++;
          }
        }
      } catch {
        failed++;
      }

      completed++;
      if (typeof onProgress === 'function') {
        onProgress({
          completed,
          total,
          cached,
          downloaded,
          skipped,
          failed,
          url,
          percent: Math.round((completed / total) * 100)
        });
      }
    }

    return {
      supported,
      total,
      cached,
      downloaded,
      skipped,
      failed,
      ready: failed === 0 && cached === total
    };
  }

  async function clearRuntimeCache() {
    if (!canUseCaches() || typeof cachesApi.delete !== 'function') {
      return false;
    }
    try {
      return Boolean(await cachesApi.delete(OFFLINE_VENDOR_CACHE));
    } catch {
      return false;
    }
  }

  return {
    isSupported,
    getOfflineStatus,
    precacheAllVendorAssets,
    clearRuntimeCache
  };
}
