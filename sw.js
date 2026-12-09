/* ==========================================================================
   DILIP KUMAR PORTFOLIO — HIGH-SPEED STALE-WHILE-REVALIDATE SERVICE WORKER
   Accelerates repeat loads and static assets across desktop & mobile edges
   ========================================================================== */

const CACHE_NAME = 'dilip-portfolio-cache-v20261209';

const PRECACHE_URLS = [
  './',
  './index.html',
  './assets/css/main.css?v=20261209-halo-v1',
  './assets/css/components.css?v=20261209-halo-v1',
  './assets/css/animations.css?v=20261209-halo-v1',
  './assets/css/swarm.css?v=20261209-halo-v1',
  './assets/css/liquid-glass.css?v=20261209-halo-v1',
  './assets/css/halo-theme.css?v=20261209-halo-v1',
  './assets/images/profile/DSC_0004_web.jpg',
  './assets/images/favicon.svg?v=20261122'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_URLS).catch(() => {});
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isFontCdn = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';

  if (!isSameOrigin && !isFontCdn) return;

  // Skip large streaming video range requests
  if (req.headers.get('range') || url.pathname.endsWith('.mp4') || url.pathname.endsWith('.webm')) {
    return;
  }

  // Network-first for HTML documents so fresh updates arrive immediately
  if (req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Stale-While-Revalidate for CSS, JS, images, fonts, and audio
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
