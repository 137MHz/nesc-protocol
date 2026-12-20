const CACHE_NAME = 'nesc-m3-v42';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=42',
  './auth-sync.js?v=42',
  './lexicon.js?v=42',
  './engine.js?v=42',
  './tarot-art.js?v=42',
  './charts.js?v=42',
  './modules/session-prompts.js?v=42',
  './modules/arcana-pro.js?v=42',
  './modules/radar-triage.js?v=42',
  './modules/war-room.js?v=42',
  './app.js?v=42',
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
