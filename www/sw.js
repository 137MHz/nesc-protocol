<<<<<<< HEAD
const CACHE_NAME = 'nesc-m3-v165';
=======
const CACHE_NAME = 'nesc-m3-v164';
>>>>>>> cafffa2080c4fc5546fbcf96f26208862f12d8cf
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=130',
  './core/perf.css?v=107',
  './core/glitch-fx.css?v=110',
  './core/ui-upgrades.css?v=130',
  './core/ui-v2.css?v=163',
  './core/view-loader.js?v=107',
  './core/launcher-icons.js?v=117',
  './core/ui-tiles.js?v=161',
  './views/registro.js?v=151',
  './views/calendario.js?v=141',
  './views/tarocchi.js?v=141',
  './views/tavolo.js?v=141',
  './views/impostazioni.js?v=159',
  './auth-sync.js?v=104',
  './lexicon.js?v=104',
  './engine.js?v=118',
  './tarot-art.js?v=118',
  './charts.js?v=160',
  './modules/session-prompts.js?v=104',
  './modules/arcana-pro.js?v=106',
  './modules/radar-triage.js?v=106',
  './modules/war-room.js?v=106',
  './modules/sibilla-deck.js?v=130',
  './modules/pitagorica-map.js?v=104',
  './modules/card-export.js?v=104',
  './modules/nesc-plus.js?v=129',
  './modules/nesc-memory.js?v=153',
<<<<<<< HEAD
  './app.js?v=165',
=======
  './app.js?v=164',
>>>>>>> cafffa2080c4fc5546fbcf96f26208862f12d8cf
  './privacy.html',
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
