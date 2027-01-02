/* ==========================================================================
   NESC // TELEMETRIA ANONIMA COOKIELESS (core/telemetry.js)
   Traccia zone attive vs zone morte (menu, subtab, tempo per sezione,
   utilizzo funzioni chiave) verso GA4 in modalità cookieless (ZERO pop-up,
   ZERO cookie di profilazione, ZERO dati personali o contenuti privati).
   ========================================================================== */
(function (global) {
  'use strict';

  const MID = 'G-15WMWQ9S53';
  const SEC = 'oQ4h0r01T4u0m9d9S8k_vQ';
  const sessionStartMs = Date.now();
  const visitedZones = new Set();
  let currentZone = 'registro';
  let currentZoneEnteredMs = Date.now();
  let pulseSent = false;

  function getCid() {
    try {
      return localStorage.getItem('nesc_ga_cid_v1') || `${Date.now()}.0`;
    } catch (_) {
      return `${Date.now()}.0`;
    }
  }

  function getRuntimePlatform() {
    try {
      if (global.Capacitor?.isNativePlatform?.()) return 'android_capacitor';
      if (global.matchMedia?.('(display-mode: standalone)')?.matches) return 'pwa_standalone';
    } catch (_) {}
    return 'web_browser';
  }

  function cleanToken(val, fallback = 'unknown') {
    const s = String(val || '').trim().toLowerCase().replace(/[^a-z0-9/_-]/g, '_').slice(0, 48);
    return s || fallback;
  }

  function sendEvent(eventName, params = {}) {
    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      const safeName = cleanToken(eventName, 'nesc_event');
      const enriched = Object.assign(
        {
          app_platform: getRuntimePlatform(),
          app_theme: document.documentElement?.getAttribute('data-theme') || 'dark',
          ai_active: Boolean(global.NescBridge?.isAiActive?.()) ? 1 : 0
        },
        params
      );

      if (typeof global.gtag === 'function') {
        global.gtag('event', safeName, enriched);
        return;
      }

      const url = `https://www.google-analytics.com/mp/collect?measurement_id=${MID}&api_secret=${SEC}`;
      const body = JSON.stringify({
        client_id: getCid(),
        events: [{ name: safeName, params: enriched }]
      });
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        if (navigator.sendBeacon(url, new Blob([body], { type: 'text/plain;charset=UTF-8' }))) return;
      }
      fetch(url, { method: 'POST', mode: 'no-cors', keepalive: true, body }).catch(() => {});
    } catch (_) {}
  }

  function trackZone(zoneType, zoneId) {
    const cleanId = cleanToken(zoneId, 'home');
    const now = Date.now();
    const prevSec = Math.min(3600, Math.max(0, Math.round((now - currentZoneEnteredMs) / 1000)));
    const prevZone = currentZone;
    currentZone = cleanId;
    currentZoneEnteredMs = now;
    visitedZones.add(cleanId);

    sendEvent(zoneType === 'menu' ? 'nesc_menu_open' : 'nesc_subtab_open', {
      zone_id: cleanId,
      prev_zone: prevZone,
      prev_dwell_sec: prevSec,
      distinct_zones: visitedZones.size
    });

    if (typeof global.nescGaTrack === 'function') {
      global.nescGaTrack(zoneType === 'menu' ? cleanId : `tab/${cleanId}`);
    }
  }

  function trackFeature(featureName, detail = '') {
    sendEvent('nesc_feature_use', {
      feature: cleanToken(featureName, 'action'),
      detail: cleanToken(detail, 'default'),
      active_zone: currentZone
    });
  }

  function sendSessionPulse() {
    if (pulseSent) return;
    pulseSent = true;
    const totalSec = Math.min(7200, Math.max(1, Math.round((Date.now() - sessionStartMs) / 1000)));
    const lastDwell = Math.min(3600, Math.max(0, Math.round((Date.now() - currentZoneEnteredMs) / 1000)));
    sendEvent('nesc_session_summary', {
      session_sec: totalSec,
      distinct_zones: visitedZones.size,
      last_zone: currentZone,
      last_dwell_sec: lastDwell
    });
  }

  function bindAutoListeners() {
    document.addEventListener('click', (e) => {
      const target = e.target?.closest?.('button, [data-subtab], [data-menu]');
      if (!target) return;

      const subtab = target.getAttribute?.('data-subtab');
      if (subtab) {
        trackZone('subtab', subtab);
        return;
      }
      const menu = target.getAttribute?.('data-menu');
      if (menu) {
        trackZone('menu', menu);
        return;
      }

      const id = target.id || '';
      if (id === 'btnStoryShare') trackFeature('story_share', currentZone);
      else if (id === 'btnStoryDownload') trackFeature('story_download', currentZone);
      else if (id === 'btnChartsImportLame') trackFeature('charts_import', 'lame');
      else if (id === 'btnChartsImportTavolo') trackFeature('charts_import', 'tavolo');
      else if (id === 'btnChartsImportAll') trackFeature('charts_import', 'all');
      else if (/^btn.*Tts$/i.test(id) || /ascolta/i.test(target.textContent || '')) {
        trackFeature('audio_tts', id || currentZone);
      }
    }, true);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') sendSessionPulse();
      else pulseSent = false;
    });
    global.addEventListener('pagehide', sendSessionPulse);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindAutoListeners, { once: true });
  } else {
    bindAutoListeners();
  }

  global.NescTelemetry = {
    sendEvent,
    trackZone,
    trackFeature
  };
})(typeof window !== 'undefined' ? window : globalThis);
