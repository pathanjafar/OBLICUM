// Raise this number with every release that changes scripts. Returning visitors then get one complete set of files.
const SHELL_CACHE = 'orbit-shell-v21';
const VENDOR_CACHE = 'orbit-vendor-v1';
const ACTIVE_CACHES = [SHELL_CACHE, VENDOR_CACHE];

// Pre-cache only lightweight app shell assets; vendor/ (39.6 MB) is cached lazily or on demand.
const SHELL_ASSETS = [
  './',
  'index.html',
  'styles.css',
  'player.css',
  'knowledge-tree.css',
  'tutor.js',
  'tutor.css',
  'knowledge-tree.js',
  'tree-topic-guides.js',
  'tree-diagrams.js',
  'full-stack-topics.js',
  'full-stack-map.js',
  'course-topics.js',
  'course-topic-checks.js',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'offline-cache.js',
  'catalog.js',
  'lessons.js',
  'workshops.js',
  'web-topics.js',
  'online-courses.js',
  'course-path.js',
  'editor-ui.js',
  'progress.js',
  'sync.js',
  'review-queue.js',
  'dashboard.js',
  'router.js',
  'app.js',
  'roadmap-content.js',
  'java-course.js',
  'java-runs.js',
  'python-dsa.js',
  'dsa-traces.js',
  'dsa-experiments.js',
  'python-playback.js',
  'code-recorder.js',
  'preview-recorder.js',
  'python-playground.js',
  'python-fundamentals.js',
  'lesson-scenarios.js',
  'predict-questions.js',
  'predict-data.js',
  'predict-types.js',
  'predict-react.js',
  'predict-frameworks.js',
  'predict-web.js',
  'predict-web-courses.js',
  'predict-node.js',
  'predict-java.js',
  'predict-systems.js',
  'lesson-traces.js',
  'code-player.js',
  'lesson-activities.js',
  'teaching-notes.js',
  'lesson-teaching.js',
  'roadmap-checks.js',
  'ts-react-labs.js',
  'framework-runners.js',
  'node-runner.js',
  'simulators.js',
  'diff-hints.js',
  'capstone-lab.js',
  'portfolio.js',
  'interactive-curriculum.js',
  'roadmap-labs.js',
  'roadmap-plan.js',
  'roadmap.js',
  'course-checkpoints.js',
  'learning-plan.js',
  'topic-exercises.js',
  'theory-extensions.js',
  'study-topics.js',
  'study-examples.js',
  'study-browser.js',
  'study-react.js',
  'study-next.js',
  'study-backend.js',
  'study-labs.js',
  'study-guide.js',
  'player.js',
  'python-worker.js',
  'python-trace.py',
  'sql-trace-worker.js',
  'ts-shims.js',
  'typescript-worker.js',
  'node-worker.js'
];

/**
 * Classify a fetch request into 'vendor', 'shell', or 'ignore' (cross-origin / non-GET).
 * @param {Request|string|{url?: string, method?: string}} request
 * @param {string} scopeHref
 * @returns {'vendor'|'shell'|'ignore'}
 */
function classifyRequest(request, scopeHref = 'https://orbit.school/') {
  if (!request) return 'ignore';
  const method = (typeof request === 'string' ? 'GET' : request.method || 'GET').toUpperCase();
  if (method !== 'GET') return 'ignore';

  const rawUrl = typeof request === 'string' ? request : request.url;
  if (!rawUrl) return 'ignore';

  let url;
  let scopeUrl;
  try {
    scopeUrl = new URL(scopeHref);
    url = new URL(rawUrl, scopeUrl);
  } catch {
    return 'ignore';
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return 'ignore';
  if (url.origin !== scopeUrl.origin) return 'ignore';

  const basePath = scopeUrl.pathname.endsWith('/')
    ? scopeUrl.pathname
    : scopeUrl.pathname.replace(/[^/]*$/, '');
  if (url.pathname.startsWith(basePath + 'vendor/') || url.pathname.startsWith('/vendor/')) {
    return 'vendor';
  }

  return 'shell';
}

async function cacheFirst(request, cacheName, cachesApi, fetchImpl) {
  const cache = await cachesApi.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetchImpl(request);
  if (response && response.ok) {
    const copy = typeof response.clone === 'function' ? response.clone() : response;
    try {
      await cache.put(request, copy);
    } catch {}
  }
  return response;
}

function staleWhileRevalidate(request, cacheName, cachesApi, fetchImpl) {
  let bgPromise = Promise.resolve();
  const responsePromise = (async () => {
    const cache = await cachesApi.open(cacheName);
    let cached = await cache.match(request);
    if (!cached) {
      cached = await cache.match(request, { ignoreSearch: true });
    }
    if (!cached && typeof request === 'object' && request?.mode === 'navigate') {
      cached = (await cache.match('./')) || (await cache.match('index.html'));
    }

    const networkPromise = Promise.resolve()
      .then(() => fetchImpl(request))
      .then(async response => {
        if (response && response.ok) {
          const copy = typeof response.clone === 'function' ? response.clone() : response;
          try {
            await cache.put(request, copy);
          } catch {}
        }
        return response;
      });

    if (cached) {
      bgPromise = networkPromise.catch(() => undefined);
      return cached;
    }

    return networkPromise.catch(async err => {
      if (typeof request === 'object' && request?.mode === 'navigate') {
        const fallback = (await cache.match('./')) || (await cache.match('index.html'));
        if (fallback) return fallback;
      }
      throw err;
    });
  })();

  return {
    responsePromise,
    backgroundPromise: responsePromise.then(() => bgPromise, () => undefined)
  };
}

const swScope = typeof self !== 'undefined' ? self : globalThis;
const swCaches = swScope.caches || (typeof caches !== 'undefined' ? caches : null);
const swFetch = typeof swScope.fetch === 'function'
  ? swScope.fetch.bind(swScope)
  : (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
const swClients = swScope.clients || (typeof clients !== 'undefined' ? clients : null);

if (typeof swScope?.addEventListener === 'function' && swCaches) {
  swScope.addEventListener('install', event => {
    event.waitUntil(
      swCaches.open(SHELL_CACHE)
        .then(async cache => {
          // cache:'reload' skips the browser HTTP cache, so a new shell version never precaches stale files.
          const fresh = typeof Request === 'function' ? SHELL_ASSETS.map(url => new Request(url, { cache: 'reload' })) : SHELL_ASSETS;
          await cache.addAll(fresh);
          if (swFetch) {
            try {
              const res = await swFetch('vendor-manifest.json');
              if (res && res.ok) {
                const copy = typeof res.clone === 'function' ? res.clone() : res;
                await cache.put('vendor-manifest.json', copy);
              }
            } catch {}
          }
        })
        .then(() => (typeof swScope.skipWaiting === 'function' ? swScope.skipWaiting() : undefined))
    );
  });

  swScope.addEventListener('activate', event => {
    event.waitUntil(
      swCaches.keys()
        .then(async keys => {
          const outdated = keys.filter(key => /^orbit-(shell|vendor)-/.test(key) && !ACTIVE_CACHES.includes(key));
          await Promise.all(outdated.map(key => swCaches.delete(key)));
          if (typeof swClients?.claim === 'function') await swClients.claim();
          // A page opened before the update still runs the old scripts and would load new ones beside them.
          // Not awaited: the reload itself waits for this event to finish.
          if (outdated.some(key => key.startsWith('orbit-shell-')) && typeof swClients?.matchAll === 'function') {
            for (const client of await swClients.matchAll({ type: 'window' })) client.navigate?.(client.url)?.catch?.(() => {});
          }
        })
    );
  });

  swScope.addEventListener('fetch', event => {
    if (!event?.request || !swFetch) return;
    const scopeHref = swScope.registration?.scope || swScope.location?.href || 'https://orbit.school/';
    const route = classifyRequest(event.request, scopeHref);
    if (route === 'ignore') return;

    if (route === 'vendor') {
      event.respondWith(cacheFirst(event.request, VENDOR_CACHE, swCaches, swFetch));
      return;
    }

    const { responsePromise, backgroundPromise } = staleWhileRevalidate(event.request, SHELL_CACHE, swCaches, swFetch);
    event.respondWith(responsePromise);
    if (typeof event.waitUntil === 'function') {
      event.waitUntil(backgroundPromise);
    }
  });

  swScope.addEventListener('message', event => {
    const data = event?.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'SKIP_WAITING' && typeof swScope.skipWaiting === 'function') {
      event.waitUntil?.(swScope.skipWaiting());
      return;
    }
    if (data.type === 'CACHE_VENDOR' && Array.isArray(data.urls) && swFetch && typeof event.waitUntil === 'function') {
      event.waitUntil((async () => {
        const cache = await swCaches.open(VENDOR_CACHE);
        for (const url of data.urls) {
          if (typeof url !== 'string' || !url.trim()) continue;
          if (await cache.match(url)) continue;
          try {
            const response = await swFetch(url);
            if (response && response.ok) {
              const copy = typeof response.clone === 'function' ? response.clone() : response;
              await cache.put(url, copy);
            }
          } catch {}
        }
      })());
    }
  });
}
