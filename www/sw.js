const CACHE_NAME = 'nesc-m3-v23';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=23',
  './firebase-config.js?v=23',
  './auth-sync.js?v=23',
  './lexicon.js?v=23',
  './engine.js?v=23',
  './tarot-art.js?v=23',
  './charts.js?v=23',
  './app.js?v=23',
  './manifest.json',
  './icons/icon.svg',
  './icons/logo-source.webp'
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

// Strategia Network-First con fallback su cache ignorando query string (?v=23) quando offline
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((networkRes) => {
        const clone = networkRes.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        return networkRes;
      })
      .catch(() =>
        caches
          .match(event.request, { ignoreSearch: true })
          .then((cached) => cached || caches.match('./index.html', { ignoreSearch: true }))
      )
  );
});
