const CACHE_NAME = 'nesc-m3-v273';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=253',
  './core/perf.css?v=273',
  './core/glitch-fx.css?v=273',
  './core/ui-upgrades.css?v=136',
  './core/ui-v2.css?v=273',
  './core/oled-themes.css?v=273',
  './core/ux-polish.css?v=273',
  './core/view-loader.js?v=107',
  './core/router-reset.js?v=273',
  './core/tile-cache.js?v=273',
  './core/ai-client.js?v=273',
  './core/module-loader.js?v=273',
  './core/telemetry.js?v=273',
  './core/launcher-icons.js?v=117',
  './core/ui-tiles.js?v=163',
  './views/registro.js?v=207',
  './views/calendario.js?v=237',
  './views/tarocchi.js?v=207',
  './views/tavolo.js?v=246',
  './views/impostazioni.js?v=246',
  './auth-sync.js?v=273',
  './lexicon.js?v=104',
  './engine.js?v=273',
  './tarot-art.js?v=118',
  './charts.js?v=252',
  './modules/session-prompts.js?v=104',
  './modules/arcana-pro.js?v=273',
  './modules/radar-triage.js?v=203',
  './modules/war-room.js?v=273',
  './modules/sibilla-deck.js?v=273',
  './modules/pitagorica-map.js?v=273',
  './modules/card-export.js?v=104',
  './modules/nesc-plus.js?v=197',
  './modules/nesc-memory.js?v=273',
  './modules/planetary-hours.js?v=273',
  './modules/semaforo-panel.js?v=273',
  './modules/radar5-panel.js?v=273',
  './modules/tempo-panels.js?v=273',
  './modules/key-dates.js?v=273',
  './modules/moon-panel.js?v=273',
  './modules/tavolo-pro.js?v=273',
  './modules/identita-pro.js?v=273',
  './modules/sistema-pro.js?v=273',
  './modules/lame-pro.js?v=273',
  './modules/ritual-pro.js?v=273',
  './modules/audio-overview.js?v=273',
  './modules/star-map.js?v=273',
  './modules/tavolo-tactics.js?v=246',
  './app.js?v=273',
  './privacy.html',
  './rewards-guide.html',
  './manifest.json',
  './nerd-meta.json',
  './icons/icon-source.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon.svg',
  './icons/nerd-logo.png'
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

  // Escludi richieste cross-origin, endpoint dinamici /api/* e pacchetti .apk dal caching del Service Worker
  if (reqUrl.origin !== self.location.origin || reqUrl.pathname.startsWith('/api/') || reqUrl.pathname.endsWith('.apk')) {
    return;
  }

  const isDynamicAsset = ['document', 'script', 'style'].includes(event.request.destination) || reqUrl.pathname.endsWith('.json');
  const fetchReq = isDynamicAsset ? new Request(event.request, { cache: 'no-cache' }) : event.request;

  event.respondWith(
    fetch(fetchReq)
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
