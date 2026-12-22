const CACHE_NAME = 'nesc-m3-v54';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=54',
  './auth-sync.js?v=54',
  './lexicon.js?v=54',
  './engine.js?v=54',
  './tarot-art.js?v=54',
  './charts.js?v=54',
  './modules/session-prompts.js?v=54',
  './modules/arcana-pro.js?v=54',
  './modules/radar-triage.js?v=54',
  './modules/war-room.js?v=54',
  './modules/sibilla-deck.js?v=54',
  './app.js?v=54',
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
