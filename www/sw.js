const CACHE_NAME = 'nesc-m3-v50';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=50',
  './auth-sync.js?v=50',
  './lexicon.js?v=50',
  './engine.js?v=50',
  './tarot-art.js?v=50',
  './charts.js?v=50',
  './modules/session-prompts.js?v=50',
  './modules/arcana-pro.js?v=50',
  './modules/radar-triage.js?v=50',
  './modules/war-room.js?v=50',
  './modules/sibilla-deck.js?v=50',
  './app.js?v=50',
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
