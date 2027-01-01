/* ==========================================================================
   NESC // CARICATORE MODULI ON-DEMAND (core/module-loader.js)
   Carica i moduli pesanti (Mappa Stellare, Pitagorica, War Room, Audio
   Overview) solo quando l'utente li apre davvero, alleggerendo il boot.
   ========================================================================== */
(function (global) {
  'use strict';

  const CACHE_VER = '270';
  const REGISTRY = {
    'star-map': {
      src: `modules/star-map.js?v=${CACHE_VER}`,
      globalName: 'NescStarMap',
      autoInit: false
    },
    'pitagorica-map': {
      src: `modules/pitagorica-map.js?v=${CACHE_VER}`,
      globalName: 'NescPitagoricaMap',
      autoInit: true
    },
    'war-room': {
      src: `modules/war-room.js?v=${CACHE_VER}`,
      globalName: 'NescWarRoom',
      autoInit: true
    },
    'audio-overview': {
      src: `modules/audio-overview.js?v=${CACHE_VER}`,
      globalName: 'NescAudioOverview',
      autoInit: true
    }
  };

  const pending = new Map();
  const initialized = new Set();

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[data-lazy-src="${src}"]`);
      if (existing && existing.dataset.loaded === '1') {
        resolve();
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.dataset.lazySrc = src;
      s.onload = () => {
        s.dataset.loaded = '1';
        resolve();
      };
      s.onerror = () => reject(new Error(`Impossibile caricare il modulo ${src}`));
      document.body.appendChild(s);
    });
  }

  async function ensure(name) {
    const entry = REGISTRY[name];
    if (!entry) return null;
    if (global[entry.globalName]) {
      if (entry.autoInit && !initialized.has(name) && typeof global[entry.globalName].init === 'function') {
        initialized.add(name);
        try {
          global[entry.globalName].init();
        } catch (err) {
          console.error(`NescModuleLoader init warning (${name}):`, err);
        }
      }
      return global[entry.globalName];
    }

    if (!pending.has(name)) {
      pending.set(
        name,
        loadScript(entry.src)
          .then(() => {
            const mod = global[entry.globalName] || null;
            if (mod && entry.autoInit && !initialized.has(name) && typeof mod.init === 'function') {
              initialized.add(name);
              try {
                mod.init();
              } catch (err) {
                console.error(`NescModuleLoader init warning (${name}):`, err);
              }
            }
            return mod;
          })
          .catch((err) => {
            pending.delete(name);
            throw err;
          })
      );
    }

    return pending.get(name);
  }

  global.NescModuleLoader = {
    ensure,
    isLoaded: (name) => Boolean(REGISTRY[name] && global[REGISTRY[name].globalName])
  };
})(typeof window !== 'undefined' ? window : globalThis);
