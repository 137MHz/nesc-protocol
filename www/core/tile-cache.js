/* ==========================================================================
   NESC // CACHE INTELLIGENTE TILE OVERVIEW (ZERO RE-RENDER INUTILI)
   Evita il ricalcolo sincrono e la ricostruzione DOM/SVG delle tile hub
   quando profilo, data, ora e cronologia non sono cambiati.
   ========================================================================== */
(function (global) {
  'use strict';

  function storageSig(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return '0';
      return `${raw.length}:${raw.slice(0, 24)}:${raw.slice(-16)}`;
    } catch (_) {
      return '0';
    }
  }

  function getHistorySig() {
    return storageSig('nesc_readings_history_v1');
  }

  function getProfilesSig() {
    return storageSig('nesc_saved_profiles_v1');
  }

  function getProfileSig(profile) {
    if (!profile) return 'none';
    return `${profile.fullName || ''}|${profile.birthDateStr || profile.birthDate || ''}|${profile.gender || ''}`;
  }

  function shouldSkip(hostEl, cacheKey) {
    return Boolean(
      hostEl &&
      cacheKey &&
      hostEl.dataset.nescTileKey === cacheKey &&
      hostEl.childElementCount > 0
    );
  }

  function mark(hostEl, cacheKey) {
    if (hostEl && cacheKey) {
      hostEl.dataset.nescTileKey = cacheKey;
    }
  }

  function invalidateAll() {
    document.querySelectorAll('[data-nesc-tile-key]').forEach((el) => {
      delete el.dataset.nescTileKey;
    });
  }

  global.NescTileCache = {
    getHistorySig,
    getProfilesSig,
    getProfileSig,
    shouldSkip,
    mark,
    invalidateAll
  };
})(typeof window !== 'undefined' ? window : globalThis);
