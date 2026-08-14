const CACHE_VERSION = 'veri-v3';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const API_CACHE = `${CACHE_VERSION}-api`;

// Only cache truly static assets — NOT HTML navigation routes
const PRECACHE_URLS = [
  '/manifest.json',
  '/favicon.ico',
];

// Install: precache non-HTML assets only
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

// Activate: delete old caches and claim clients
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((name) => name.startsWith('veri-') && name !== STATIC_CACHE && name !== API_CACHE)
          .map((name) => caches.delete(name))
      )
    ).then(() => self.clients.claim())
  );
});

// Fetch handler
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Skip non-GET requests
  if (event.request.method !== 'GET') return;
  // Skip non-HTTP(S) requests (chrome-extension etc.)
  if (!url.protocol.startsWith('http')) return;

  // ── CRITICAL: Never cache HTML navigation requests ──────────────────────
  // The `mode === 'navigate'` check catches all top-level page loads.
  // Serving a stale cached HTML page causes an infinite reload loop because
  // Next.js expects to serve fresh HTML on every navigation.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/'))
    );
    return;
  }

  // Also skip Next.js internal HMR / dev server requests
  if (url.pathname.startsWith('/_next/webpack-hmr') ||
      url.pathname.startsWith('/__nextjs')) {
    return;
  }

  // API calls (external): network-first, fallback to cached
  if (
    url.hostname.includes('googleapis.com') ||
    url.hostname.includes('wikipedia.org') ||
    url.hostname.includes('supabase.co')
  ) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(API_CACHE).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Static assets (JS, CSS, images, fonts): cache-first
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type === 'opaque') {
          return response;
        }
        const clone = response.clone();
        caches.open(STATIC_CACHE).then((cache) => cache.put(event.request, clone));
        return response;
      });
    })
  );
});
