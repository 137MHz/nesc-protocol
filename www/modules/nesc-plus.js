/* ==========================================================================
   NESC // MODULO PLUS (v102)
   1) Statistiche di Precisione & Top 3 Arcani (Identità -> Grafici)
   2) Generatore Frequenze Focus 432Hz / 528Hz / Rumore Rosa (Olistica)
   3) Card Story 9:16 "Transito di Oggi" (Tempo -> Oggi / Data)
   4) Blocco Privacy a PIN 4 cifre (Impostazioni -> Preferenze)
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_PIN_KEY = 'nesc_privacy_pin_v1';
  let audioCtx = null;
  let activeOsc = null;
  let activeOsc2 = null;
  let activeNoise = null;
  let activeGain = null;
  let focusTimerId = null;
  let focusOscRaf = null;
  let focusRemainingSec = 0;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     1) STATISTICHE DI PRECISIONE & TOP 3 ARCANI
     ------------------------------------------------------------------------ */
  function renderPrecisionStats() {
    const host = document.getElementById('nescPrecisionStatsBox');
    if (!host) return;
    const list = global.NescAuthSync?.loadLocalHistory ? global.NescAuthSync.loadLocalHistory() : [];
    const total = list.length;
    const rated = list.filter((x) => x && x.outcome);
    const hits = rated.filter((x) => x.outcome === 'hit').length;
    const partials = rated.filter((x) => x.outcome === 'partial').length;
    const misses = rated.filter((x) => x.outcome === 'miss').length;
    const accuracy = rated.length ? Math.round(((hits + partials * 0.5) / rated.length) * 100) : null;

    const cardFreq = new Map();
    const deck = global.NescEngine?.FULL_TAROT_DECK || [];
    const cardNames = deck.map((c) => c.name).filter(Boolean);

    list.slice(0, 60).forEach((item) => {
      const hay = `${item?.title || ''} ${item?.plainText || ''} ${item?.outputText || ''}`;
      cardNames.forEach((name) => {
        if (name.length >= 4 && hay.includes(name)) {
          cardFreq.set(name, (cardFreq.get(name) || 0) + 1);
        }
      });
    });

    const topCards = Array.from(cardFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    host.innerHTML = `
      <div class="card-header-row" style="margin-bottom:0.55rem;">
        <div>
          <span class="m3-overline">Telemetria Dossier &amp; Esiti</span>
          <h3>Precisione &amp; Arcani Ricorrenti</h3>
        </div>
        <span class="m3-badge-tonal">${accuracy !== null ? `Precisione ${accuracy}%` : 'Nessun esito'}</span>
      </div>
      <div class="bar-btns" style="margin-bottom:0.55rem;">
        <span class="m3-badge-tonal">Dossier totali: ${total}</span>
        <span class="m3-badge-tonal">✓ Centrati: ${hits}</span>
        <span class="m3-badge-tonal">~ Parziali: ${partials}</span>
        <span class="m3-badge-tonal">✕ Mancati: ${misses}</span>
      </div>
      <div class="m3-helper-text">
        <strong>Top 3 Carte Ricorrenti:</strong>
        ${topCards.length ? topCards.map(([n, cnt]) => `${escapeHtml(n)} (${cnt}×)`).join(' • ') : 'Salva e valuta qualche lettura nei Dossier per vedere le carte ricorrenti.'}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     2) GENERATORE FREQUENZE FOCUS (OLISTICA OFFLINE)
     ------------------------------------------------------------------------ */
  function stopFocusAudio(silent = false) {
    if (focusTimerId) {
      clearInterval(focusTimerId);
      focusTimerId = null;
    }
    if (focusOscRaf) {
      cancelAnimationFrame(focusOscRaf);
      focusOscRaf = null;
    }
    const oscHost = document.getElementById('focusAudioOscHost');
    if (oscHost) {
      oscHost.classList.add('hidden');
      oscHost.innerHTML = '';
    }
    try { activeOsc?.stop(); } catch (_) {}
    try { activeOsc2?.stop(); } catch (_) {}
    try { activeNoise?.stop(); } catch (_) {}
    try { activeGain?.disconnect(); } catch (_) {}
    activeOsc = null;
    activeOsc2 = null;
    activeNoise = null;
    activeGain = null;
    focusRemainingSec = 0;

    const btn = document.getElementById('btnToggleFocusAudio');
    const status = document.getElementById('focusAudioStatus');
    if (btn) btn.textContent = '▶ Avvia Frequenza';
    if (status) status.textContent = 'Pronto (100% offline)';
    if (!silent) global.NescBridge?.toast?.('Audio focus interrotto.', 'ok');
  }

  async function startFocusAudio() {
    const mode = document.getElementById('selectFocusFreqMode')?.value || '432';
    const mins = parseInt(document.getElementById('selectFocusMinutes')?.value || '3', 10) || 3;
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) {
      global.NescBridge?.toast?.('Audio Web non supportato su questo dispositivo.', 'err');
      return;
    }
    stopFocusAudio(true);

    try {
      if (!audioCtx || audioCtx.state === 'closed') audioCtx = new AudioCtx();
      if (audioCtx.state !== 'running') {
        await audioCtx.resume();
      }
    } catch (_) {
      try {
        audioCtx = new AudioCtx();
        await audioCtx.resume();
      } catch (err) {
        global.NescBridge?.toast?.('Impossibile avviare audio su questo dispositivo.', 'err');
        return;
      }
    }

    const t0 = audioCtx.currentTime;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(0.09, t0 + 0.55);
    gain.connect(audioCtx.destination);
    activeGain = gain;

    if (mode === 'pink') {
      const bufferSize = audioCtx.sampleRate * 2;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
      }
      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      noise.connect(gain);
      noise.start();
      activeNoise = noise;
    } else if (mode === 'alpha10' || mode === 'beta18' || mode === 'theta6') {
      const cfg = mode === 'alpha10' ? { base: 200, diff: 10 } : mode === 'beta18' ? { base: 220, diff: 18 } : { base: 180, diff: 6 };
      const oscL = audioCtx.createOscillator();
      const oscR = audioCtx.createOscillator();
      oscL.type = 'sine';
      oscR.type = 'sine';
      oscL.frequency.setValueAtTime(cfg.base, audioCtx.currentTime);
      oscR.frequency.setValueAtTime(cfg.base + cfg.diff, audioCtx.currentTime);
      if (typeof audioCtx.createStereoPanner === 'function') {
        const panL = audioCtx.createStereoPanner();
        const panR = audioCtx.createStereoPanner();
        panL.pan.value = -0.85;
        panR.pan.value = 0.85;
        oscL.connect(panL).connect(gain);
        oscR.connect(panR).connect(gain);
      } else {
        oscL.connect(gain);
        oscR.connect(gain);
      }
      oscL.start();
      oscR.start();
      activeOsc = oscL;
      activeOsc2 = oscR;
    } else {
      const freq = mode === '528' ? 528 : 432;
      const osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.connect(gain);
      osc.start();
      activeOsc = osc;
    }

    const oscHost = document.getElementById('focusAudioOscHost');
    if (oscHost) {
      const colMap = { '432': '#00f0ff', '528': '#39ff88', pink: '#ff7ae5', alpha10: '#b8a4ff', beta18: '#ffc857', theta6: '#ff2bd6' };
      const col = colMap[mode] || '#00f0ff';
      const waveFreq = mode === 'beta18' ? 0.09 : mode === 'theta6' ? 0.03 : mode === 'pink' ? 0.065 : 0.05;
      oscHost.classList.remove('hidden');
      oscHost.innerHTML = `
        <svg viewBox="0 0 300 44" style="width:100%;height:44px;border-radius:10px;background:rgba(6,8,16,0.55);border:1px solid var(--md-outline-variant);">
          <line x1="0" y1="22" x2="300" y2="22" stroke="rgba(255,255,255,0.1)" stroke-width="1" />
          <path id="focusOscPath" d="M 0 22 L 300 22" fill="none" stroke="${col}" stroke-width="2" />
        </svg>
      `;
      let phase = 0;
      const animOsc = () => {
        const pathEl = document.getElementById('focusOscPath');
        if (!pathEl) return;
        phase += 0.14;
        const pts = [];
        for (let x = 0; x <= 300; x += 6) {
          const jitter = mode === 'pink' ? (Math.sin(x * 0.21 + phase * 1.7) * 4) : 0;
          const y = 22 + Math.sin(x * waveFreq + phase) * 13 + jitter;
          pts.push(`${x === 0 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
        }
        pathEl.setAttribute('d', pts.join(' '));
        focusOscRaf = requestAnimationFrame(animOsc);
      };
      focusOscRaf = requestAnimationFrame(animOsc);
    }

    focusRemainingSec = mins * 60;
    const btn = document.getElementById('btnToggleFocusAudio');
    const status = document.getElementById('focusAudioStatus');
    if (btn) btn.textContent = '⏹ Ferma Audio';

    const updateTimerText = () => {
      const mm = String(Math.floor(focusRemainingSec / 60)).padStart(2, '0');
      const ss = String(focusRemainingSec % 60).padStart(2, '0');
      if (status) status.textContent = `In corso • ${mm}:${ss}`;
    };
    updateTimerText();

    focusTimerId = setInterval(() => {
      focusRemainingSec -= 1;
      if (focusRemainingSec <= 0) {
        stopFocusAudio(true);
        global.NescBridge?.toast?.('Sessione audio focus completata.', 'ok');
        return;
      }
      updateTimerText();
    }, 1000);
  }

  /* ------------------------------------------------------------------------
     3) BLOCCO PRIVACY A PIN (4 CIFRE)
     ------------------------------------------------------------------------ */
  function loadPinPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_PIN_KEY);
      return raw ? JSON.parse(raw) : { enabled: false, pin: '' };
    } catch (_) {
      return { enabled: false, pin: '' };
    }
  }

  function savePinPrefs(obj) {
    try {
      localStorage.setItem(STORAGE_PIN_KEY, JSON.stringify(obj));
    } catch (_) {}
  }

  function initPinLock() {
    const prefs = loadPinPrefs();
    const chk = document.getElementById('prefPinLockEnabled');
    const inp = document.getElementById('inputPrefPinCode');
    const btnSave = document.getElementById('btnSavePrefPin');
    const overlay = document.getElementById('nescPinLockOverlay');
    const unlockInp = document.getElementById('inputUnlockPin');
    const unlockBtn = document.getElementById('btnUnlockPin');
    const unlockErr = document.getElementById('pinUnlockError');

    if (chk) chk.checked = Boolean(prefs.enabled && prefs.pin);
    if (inp && prefs.pin) inp.value = prefs.pin;

    const showLockIfEnabled = () => {
      const cur = loadPinPrefs();
      if (cur.enabled && /^\d{4}$/.test(cur.pin) && overlay) {
        if (unlockInp) unlockInp.value = '';
        if (unlockErr) unlockErr.classList.add('hidden');
        overlay.classList.remove('hidden');
        setTimeout(() => unlockInp?.focus?.(), 60);
      }
    };

    const tryUnlock = () => {
      const cur = loadPinPrefs();
      if ((unlockInp?.value || '').trim() === cur.pin) {
        overlay?.classList.add('hidden');
        if (unlockErr) unlockErr.classList.add('hidden');
        if (unlockInp) unlockInp.value = '';
      } else if (unlockErr) {
        unlockErr.classList.remove('hidden');
      }
    };

    unlockBtn?.addEventListener('click', tryUnlock);
    unlockInp?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') tryUnlock();
    });

    showLockIfEnabled();

    let wasHidden = false;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        wasHidden = true;
      } else if (document.visibilityState === 'visible' && wasHidden) {
        wasHidden = false;
        showLockIfEnabled();
      }
    });

    try {
      global.Capacitor?.Plugins?.App?.addListener?.('appStateChange', (state) => {
        if (state && state.isActive === false) {
          wasHidden = true;
        } else if (state && state.isActive === true && wasHidden) {
          wasHidden = false;
          showLockIfEnabled();
        }
      });
    } catch (_) {}

    chk?.addEventListener('change', () => {
      const cur = loadPinPrefs();
      if (chk.checked && !/^\d{4}$/.test(inp?.value || cur.pin || '')) {
        chk.checked = false;
        global.NescBridge?.toast?.('Inserisci prima un PIN di 4 cifre e premi Salva PIN.', 'err');
        return;
      }
      savePinPrefs({ enabled: chk.checked, pin: (inp?.value || cur.pin || '').trim() });
      global.NescBridge?.toast?.(chk.checked ? 'Blocco PIN attivato.' : 'Blocco PIN disattivato.', 'ok');
    });

    btnSave?.addEventListener('click', () => {
      const val = (inp?.value || '').trim();
      if (!/^\d{4}$/.test(val)) {
        global.NescBridge?.toast?.('Il PIN deve avere esattamente 4 cifre.', 'err');
        return;
      }
      if (chk) chk.checked = true;
      savePinPrefs({ enabled: true, pin: val });
      global.NescBridge?.toast?.('PIN a 4 cifre salvato e attivato.', 'ok');
    });
  }

  function init() {
    renderPrecisionStats();
    initPinLock();

    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-subtab="reg-grafici"]')) {
        renderPrecisionStats();
      } else if (e.target.closest('#btnToggleFocusAudio')) {
        if (activeOsc || activeNoise) stopFocusAudio(false);
        else startFocusAudio();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.NescPlus = {
    renderPrecisionStats,
    stopFocusAudio
  };
})(typeof window !== 'undefined' ? window : globalThis);
