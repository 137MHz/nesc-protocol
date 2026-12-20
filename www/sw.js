const CACHE_NAME = 'nesc-m3-v41';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=41',
  './auth-sync.js?v=41',
  './lexicon.js?v=41',
  './engine.js?v=41',
  './tarot-art.js?v=41',
  './charts.js?v=41',
  './modules/session-prompts.js?v=41',
  './modules/arcana-pro.js?v=41',
  './modules/radar-triage.js?v=41',
  './modules/war-room.js?v=41',
  './app.js?v=41',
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
