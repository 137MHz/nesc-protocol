const CACHE_NAME = 'nesc-m3-v43';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=43',
  './auth-sync.js?v=43',
  './lexicon.js?v=43',
  './engine.js?v=43',
  './tarot-art.js?v=43',
  './charts.js?v=43',
  './modules/session-prompts.js?v=43',
  './modules/arcana-pro.js?v=43',
  './modules/radar-triage.js?v=43',
  './modules/war-room.js?v=43',
  './app.js?v=43',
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
