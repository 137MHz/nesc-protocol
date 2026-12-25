const CACHE_NAME = 'nesc-m3-v100';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=100',
  './auth-sync.js?v=100',
  './lexicon.js?v=100',
  './engine.js?v=100',
  './tarot-art.js?v=100',
  './charts.js?v=100',
  './modules/session-prompts.js?v=100',
  './modules/arcana-pro.js?v=100',
  './modules/radar-triage.js?v=100',
  './modules/war-room.js?v=100',
  './modules/sibilla-deck.js?v=100',
  './modules/pitagorica-map.js?v=100',
  './modules/card-export.js?v=100',
  './app.js?v=100',
  './manifest.json',
  './icons/icon-source.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  let reqUrl;
  try {
    reqUrl = new URL(event.request.url);
  } catch (_) {
    return;
  }

  // Escludi richieste cross-origin ed endpoint dinamici /api/* dal caching del Service Worker
  if (reqUrl.origin !== self.location.origin || reqUrl.pathname.startsWith('/api/')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((networkRes) => {
        if (networkRes && networkRes.ok && (networkRes.type === 'basic' || networkRes.type === 'cors')) {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return networkRes;
      })
      .catch(() =>
        caches.match(event.request, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html', { ignoreSearch: true });
          }
          return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
        })
      )
  );
});
