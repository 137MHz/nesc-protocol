/* ==========================================================================
   NESC // SISTEMA PRO (modules/sistema-pro.js)
   1. Themes Studio v2 (Live Preview + 6 filtri + 10 temi True OLED + Random)
   2. Extra Preferenze Android/Pixel (Risparmio Batteria / Movimento Ridotto,
      Wake Lock schermo sempre acceso, Micro-suoni UI WebAudio, Tab Avvio)
   3. Nerd Telemetry Pro (Storage & Quota Inspector, pulizia Cache AI,
      FPS meter live, Display DPR, Moduli caricati & Stato PWA/SW)
   ========================================================================== */
(function (global) {
  'use strict';

  const PRO_PREFS_KEY = 'nesc_sys_pro_prefs_v1';
  const AI_CACHE_KEYS = [
    'nesc_ore_ai_cache_v2',
    'nesc_ore_ai_cache_v1',
    'nesc_semaforo_ai_cache_v1',
    'nesc_anno12_ai_cache_v1',
    'nesc_radar5_ai_cache_v1',
    'nesc_bio_ai_cache_v1',
    'nesc_picchi_ai_cache_v1',
    'nesc_year_ai_cache_v1',
    'nesc_moon_ai_cache_v1',
    'nesc_dec_ai_cache_v1',
    'nesc_manuale_ai_cache_v1'
  ];

  const OLED_THEMES = [
    { id: 'oled-obsidian', group: 'oled', tag: 'OLED', name: 'OLED Ossidiana', short: 'Ossidiana', sub: 'Nero #000 puro • Ciano & Smeraldo', swatches: ['#000000', '#00f0ff', '#39ff88'], meta: '#000000' },
    { id: 'oled-crimson', group: 'oled', tag: 'OLED', name: 'OLED Rubino', short: 'Rubino', sub: 'Nero #000 puro • Cremisi & Ambra', swatches: ['#000000', '#ff2a55', '#ff9e64'], meta: '#000000' },
    { id: 'oled-gold', group: 'oled', tag: 'OLED', name: 'OLED Oro Reale', short: 'Oro 24K', sub: 'Nero #000 puro • Oro 24K & Ghiaccio', swatches: ['#000000', '#ffd700', '#38bdf8'], meta: '#000000' },
    { id: 'oled-emerald', group: 'oled', tag: 'OLED', name: 'OLED Smeraldo', short: 'Smeraldo', sub: 'Nero #000 puro • Verde Neon & Ghiaccio', swatches: ['#000000', '#00ff87', '#60efff'], meta: '#000000' },
    { id: 'oled-violet', group: 'oled', tag: 'OLED', name: 'OLED Ametista', short: 'Ametista', sub: 'Nero #000 puro • Viola Elettrico & Magenta', swatches: ['#000000', '#c77dff', '#ff4dff'], meta: '#000000' },
    { id: 'oled-cobalt', group: 'oled', tag: 'OLED', name: 'OLED Cobalto', short: 'Cobalto', sub: 'Nero #000 puro • Zaffiro & Ciano', swatches: ['#000000', '#3b82f6', '#22d3ee'], meta: '#000000' },
    { id: 'oled-amber', group: 'oled', tag: 'OLED', name: 'OLED Ambra', short: 'Ambra', sub: 'Nero #000 puro • Fosforo Ambra Terminale', swatches: ['#000000', '#ffb000', '#ff6b00'], meta: '#000000' },
    { id: 'oled-rose', group: 'oled', tag: 'OLED', name: 'OLED Quarzo Neon', short: 'Quarzo', sub: 'Nero #000 puro • Rosa Neon & Iris', swatches: ['#000000', '#ff5ca8', '#a855f7'], meta: '#000000' },
    { id: 'oled-mint', group: 'oled', tag: 'OLED', name: 'OLED Menta Ghiaccio', short: 'Menta', sub: 'Nero #000 puro • Turchese & Menta', swatches: ['#000000', '#2dd4bf', '#a7f3d0'], meta: '#000000' },
    { id: 'oled-mono', group: 'oled', tag: 'OLED', name: 'OLED Monocromo Zero', short: 'Zero', sub: 'Nero #000 puro • Bianco & Titanio minimal', swatches: ['#000000', '#ffffff', '#94a3b8'], meta: '#000000' }
  ];

  let activeThemeCat = 'oled';
  let wakeLockSentinel = null;
  let audioCtx = null;
  let fpsRafId = null;

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  function loadProPrefs() {
    try {
      const raw = localStorage.getItem(PRO_PREFS_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          return {
            reducedMotion: Boolean(p.reducedMotion),
            keepAwake: Boolean(p.keepAwake),
            uiSounds: Boolean(p.uiSounds),
            startupMenu: String(p.startupMenu || 'last')
          };
        }
      }
    } catch (_) {}
    return { reducedMotion: false, keepAwake: false, uiSounds: false, startupMenu: 'last' };
  }

  function saveProPrefs(next) {
    try {
      if (global.NescAuthSync?.persistSet) {
        global.NescAuthSync.persistSet(PRO_PREFS_KEY, JSON.stringify(next));
      } else {
        localStorage.setItem(PRO_PREFS_KEY, JSON.stringify(next));
      }
    } catch (_) {}
  }

  async function syncWakeLock(enabled) {
    try {
      if (!enabled) {
        if (wakeLockSentinel) {
          await wakeLockSentinel.release();
          wakeLockSentinel = null;
        }
        return;
      }
      if ('wakeLock' in navigator && !wakeLockSentinel) {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
        wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
      }
    } catch (_) {}
  }

  function playUiTick() {
    try {
      const prefs = loadProPrefs();
      if (!prefs.uiSounds) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(760, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(420, audioCtx.currentTime + 0.032);
      gain.gain.setValueAtTime(0.035, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.036);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.038);
    } catch (_) {}
  }

  function applyProPrefs() {
    const p = loadProPrefs();
    document.documentElement.setAttribute('data-reduced-motion', p.reducedMotion ? '1' : '0');
    syncWakeLock(p.keepAwake);
  }

  // Listener globale leggero per micro-suoni UI
  let soundBound = false;
  function bindGlobalUiSounds() {
    if (soundBound) return;
    soundBound = true;
    document.addEventListener('click', (e) => {
      if (e.target.closest('button, .nesc-v2-tile, .m3-nav-item')) {
        playUiTick();
      }
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        const p = loadProPrefs();
        if (p.keepAwake) syncWakeLock(true);
      }
    });
  }

  /* ==========================================================================
     1. THEMES STUDIO v2 (CON 10 TEMI TRUE OLED + LIVE PREVIEW + RANDOM)
     ========================================================================== */
  function renderThemesStudio(allThemes, currentThemeId, onApplyTheme) {
    const pane = $('sub-sys-temi');
    if (!pane) return;

    let studioHost = $('nescThemesStudioHost');
    if (!studioHost) {
      studioHost = document.createElement('div');
      studioHost.id = 'nescThemesStudioHost';
      studioHost.style.marginBottom = '0.9rem';
      // Nasconde i vecchi contenitori griglia piatti dentro la prima card temi se presenti
      ['themesCategoryTabs', 'themeCatPixel', 'themeCatCyber', 'themeCatLight', 'themeCatPsy'].forEach((id) => {
        $(id)?.classList.add('hidden');
      });
      const firstCard = pane.querySelector('.m3-card');
      if (firstCard) firstCard.appendChild(studioHost);
      else pane.prepend(studioHost);
    }

    const curTheme = allThemes.find((t) => t.id === currentThemeId) || allThemes[0];
    const cats = [
      { id: 'oled', label: `🖤 OLED (${allThemes.filter((t) => t.group === 'oled').length})` },
      { id: 'pixel', label: `🎨 Pixel (${allThemes.filter((t) => t.group === 'pixel').length})` },
      { id: 'cyber', label: `⚡ Cyber (${allThemes.filter((t) => t.group === 'cyber').length})` },
      { id: 'light', label: `☀️ Chiari (${allThemes.filter((t) => t.group === 'light').length})` },
      { id: 'psy', label: `🌀 Psy (${allThemes.filter((t) => t.group === 'psy').length})` },
      { id: 'all', label: `Tutti (${allThemes.length})` }
    ];

    const visible = activeThemeCat === 'all' ? allThemes : allThemes.filter((t) => t.group === activeThemeCat);

    const isOled = curTheme.group === 'oled' || curTheme.id === 'pixel-amoled';
    const previewBanner = `
      <div class="m3-surface-box" style="margin-bottom:0.75rem;padding:0.75rem 0.85rem;border-left:3px solid ${curTheme.swatches[1]};background:${curTheme.swatches[0]};">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
          <div>
            <div style="font-size:0.68rem;font-weight:700;letter-spacing:0.07em;text-transform:uppercase;color:${curTheme.swatches[1]};">
              ${isOled ? '🖤 TRUE OLED #000000 ATTIVO' : '🎨 TEMA ATTIVO'}
            </div>
            <div style="font-size:1rem;font-weight:800;color:${curTheme.group === 'light' ? '#0f172a' : '#ffffff'};margin-top:0.1rem;">
              ${esc(curTheme.name)}
            </div>
            <div style="font-size:0.76rem;color:${curTheme.group === 'light' ? '#475569' : '#94a3b8'};">${esc(curTheme.sub)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <div class="nesc-theme-mini-dots">
              ${curTheme.swatches.map((hex) => `<span class="nesc-theme-mini-dot" style="width:12px;height:12px;background:${hex};border:1px solid rgba(255,255,255,0.35);"></span>`).join('')}
            </div>
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnRandomTheme" style="min-height:30px;font-size:0.74rem;">🎲 Sorprendimi</button>
          </div>
        </div>
      </div>
    `;

    const tabsHtml = `
      <div class="bar-btns" style="gap:0.35rem;flex-wrap:wrap;margin-bottom:0.75rem;">
        ${cats.map((c) => `
          <button type="button" class="m3-btn ${c.id === activeThemeCat ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-studio-cat="${c.id}" style="font-size:0.75rem;">${c.label}</button>
        `).join('')}
      </div>
    `;

    const cardsHtml = visible.map((t) => {
      const isAct = t.id === curTheme.id;
      const isLt = t.group === 'light';
      return `
        <button type="button" class="nesc-theme-studio-card ${isAct ? 'active' : ''}" data-studio-pick="${t.id}">
          <div class="nesc-theme-mini-mock" style="background:${t.swatches[0]};${isLt ? 'border-color:rgba(0,0,0,0.12);' : ''}">
            <div class="nesc-theme-mini-row">
              <span class="nesc-theme-mini-bar" style="width:46%;background:${t.swatches[1]};"></span>
              <span style="font-size:0.6rem;font-weight:800;color:${t.swatches[1]};font-family:Roboto Mono,monospace;">${esc(t.tag)}</span>
            </div>
            <div class="nesc-theme-mini-row">
              <span class="nesc-theme-mini-bar" style="width:68%;background:${t.swatches[2]};opacity:0.72;"></span>
              <div class="nesc-theme-mini-dots">
                <span class="nesc-theme-mini-dot" style="background:${t.swatches[1]};"></span>
                <span class="nesc-theme-mini-dot" style="background:${t.swatches[2]};"></span>
              </div>
            </div>
          </div>
          <div style="font-size:0.84rem;font-weight:700;color:var(--md-on-surface);line-height:1.25;">${isAct ? '✓ ' : ''}${esc(t.name)}</div>
          <div style="font-size:0.7rem;color:var(--md-on-surface-variant);margin-top:0.15rem;line-height:1.3;">${esc(t.sub)}</div>
        </button>
      `;
    }).join('');

    studioHost.innerHTML = `${previewBanner}${tabsHtml}<div class="nesc-theme-studio-grid">${cardsHtml}</div>`;

    studioHost.querySelectorAll('[data-studio-cat]').forEach((b) => {
      b.addEventListener('click', () => {
        activeThemeCat = b.getAttribute('data-studio-cat') || 'oled';
        renderThemesStudio(allThemes, document.documentElement.getAttribute('data-theme') || currentThemeId, onApplyTheme);
      });
    });

    studioHost.querySelectorAll('[data-studio-pick]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-studio-pick');
        if (typeof onApplyTheme === 'function') onApplyTheme(id);
        renderThemesStudio(allThemes, id, onApplyTheme);
      });
    });

    $('btnRandomTheme')?.addEventListener('click', () => {
      const pool = visible.length > 1 ? visible.filter((x) => x.id !== curTheme.id) : allThemes;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick && typeof onApplyTheme === 'function') {
        onApplyTheme(pick.id);
        renderThemesStudio(allThemes, pick.id, onApplyTheme);
      }
    });
  }

  /* ==========================================================================
     2. EXTRA PREFERENZE ANDROID / PIXEL (IN #sub-sys-pref)
     ========================================================================== */
  function mountExtraPrefs() {
    const pane = $('sub-sys-pref');
    if (!pane || $('nescProPrefsCard')) return;
    const prefs = loadProPrefs();

    const card = document.createElement('section');
    card.className = 'm3-card';
    card.id = 'nescProPrefsCard';
    card.style.marginTop = '0.85rem';
    card.innerHTML = `
      <div class="card-header-row" style="margin-bottom:0.55rem;">
        <div>
          <span class="m3-overline">Ottimizzazione Pixel &amp; Android</span>
          <h3>⚡ Prestazioni, Schermo &amp; Avvio</h3>
        </div>
        <span class="m3-badge-tonal">Pro</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:0.65rem;">
        <label style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;cursor:pointer;">
          <div>
            <div style="font-size:0.88rem;font-weight:700;">🔋 Movimento Ridotto &amp; Risparmio Batteria</div>
            <div class="m3-helper-text" style="margin:0;font-size:0.75rem;">Disattiva animazioni e glitch continui per massima fluidità 120Hz e batteria OLED.</div>
          </div>
          <input type="checkbox" id="chkProReducedMotion" ${prefs.reducedMotion ? 'checked' : ''} />
        </label>
        <label style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;cursor:pointer;">
          <div>
            <div style="font-size:0.88rem;font-weight:700;">☀️ Schermo Sempre Acceso (Wake Lock)</div>
            <div class="m3-helper-text" style="margin:0;font-size:0.75rem;">Impedisce lo spegnimento dello schermo mentre leggi stese lunghe o la Mappa Stellare.</div>
          </div>
          <input type="checkbox" id="chkProKeepAwake" ${prefs.keepAwake ? 'checked' : ''} />
        </label>
        <label style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;cursor:pointer;">
          <div>
            <div style="font-size:0.88rem;font-weight:700;">🔊 Micro-Suoni UI Tattili</div>
            <div class="m3-helper-text" style="margin:0;font-size:0.75rem;">Breve click acustico sintetizzato (WebAudio) al tocco di pulsanti e schede.</div>
          </div>
          <input type="checkbox" id="chkProUiSounds" ${prefs.uiSounds ? 'checked' : ''} />
        </label>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap;padding-top:0.35rem;border-top:1px solid var(--md-outline-variant);">
          <div>
            <div style="font-size:0.88rem;font-weight:700;">🚀 Scheda di Avvio Preferita</div>
            <div class="m3-helper-text" style="margin:0;font-size:0.75rem;">Scegli quale pilastro aprire automaticamente quando lanci NESC.</div>
          </div>
          <select id="selectProStartupMenu" class="m3-select" style="min-width:155px;min-height:36px;">
            <option value="last" ${prefs.startupMenu === 'last' ? 'selected' : ''}>Ultima usata</option>
            <option value="registro" ${prefs.startupMenu === 'registro' ? 'selected' : ''}>Identità</option>
            <option value="calendario" ${prefs.startupMenu === 'calendario' ? 'selected' : ''}>Tempo</option>
            <option value="tarocchi" ${prefs.startupMenu === 'tarocchi' ? 'selected' : ''}>Lame</option>
            <option value="tavolo" ${prefs.startupMenu === 'tavolo' ? 'selected' : ''}>Tavolo</option>
          </select>
        </div>
      </div>
    `;

    const stack = pane.querySelector('.nesc-settings-stack') || pane;
    stack.appendChild(card);

    const persistAndApply = () => {
      const next = {
        reducedMotion: Boolean($('chkProReducedMotion')?.checked),
        keepAwake: Boolean($('chkProKeepAwake')?.checked),
        uiSounds: Boolean($('chkProUiSounds')?.checked),
        startupMenu: $('selectProStartupMenu')?.value || 'last'
      };
      saveProPrefs(next);
      applyProPrefs();
      global.NescBridge?.toast?.('Preferenze avanzate aggiornate.', 'ok');
    };

    ['chkProReducedMotion', 'chkProKeepAwake', 'chkProUiSounds', 'selectProStartupMenu'].forEach((id) => {
      $(id)?.addEventListener('change', persistAndApply);
    });
  }

  /* ==========================================================================
     3. NERD TELEMETRY PRO (STORAGE INSPECTOR + FPS LIVE + HARDWARE HUD)
     ========================================================================== */
  function computeStorageBreakdown() {
    const buckets = {
      memory: 0,
      dossiers: 0,
      chat: 0,
      agenda: 0,
      aiCache: 0,
      other: 0
    };
    let totalBytes = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const v = localStorage.getItem(k) || '';
        const bytes = (k.length + v.length) * 2;
        totalBytes += bytes;
        if (k.includes('memory')) buckets.memory += bytes;
        else if (k.includes('history')) buckets.dossiers += bytes;
        else if (k.includes('chat')) buckets.chat += bytes;
        else if (k.includes('key_dates') || k.includes('piano72')) buckets.agenda += bytes;
        else if (AI_CACHE_KEYS.includes(k) || k.includes('ai_cache')) buckets.aiCache += bytes;
        else buckets.other += bytes;
      }
    } catch (_) {}
    return { totalKB: Math.round(totalBytes / 1024), buckets };
  }

  function clearOnlyAiCaches() {
    let cleared = 0;
    AI_CACHE_KEYS.forEach((k) => {
      try {
        if (localStorage.getItem(k) !== null) {
          localStorage.removeItem(k);
          cleared++;
        }
      } catch (_) {}
    });
    return cleared;
  }

  function startFpsMonitor(elId) {
    if (fpsRafId) cancelAnimationFrame(fpsRafId);
    let frames = 0;
    let lastTs = performance.now();
    const tick = (now) => {
      const el = $(elId);
      const pane = $('sub-sys-nerd');
      if (!el || !pane || pane.classList.contains('hidden')) {
        fpsRafId = null;
        return;
      }
      frames++;
      if (now - lastTs >= 600) {
        const fps = Math.round((frames * 1000) / (now - lastTs));
        el.textContent = `${fps} FPS`;
        el.style.color = fps >= 55 ? '#39ff88' : fps >= 35 ? '#ffc857' : '#ff3b5c';
        frames = 0;
        lastTs = now;
      }
      fpsRafId = requestAnimationFrame(tick);
    };
    fpsRafId = requestAnimationFrame(tick);
  }

  function mountNerdPro() {
    const pane = $('sub-sys-nerd');
    if (!pane) return;

    let card = $('nescNerdProCard');
    if (!card) {
      card = document.createElement('section');
      card.className = 'm3-card';
      card.id = 'nescNerdProCard';
      card.style.marginTop = '0.85rem';
      const stack = pane.querySelector('.nesc-settings-stack') || pane;
      stack.prepend(card);
    }

    const st = computeStorageBreakdown();
    const pct = Math.min(100, Math.max(1, Math.round((st.totalKB / 5120) * 100)));
    const kb = (b) => `${(b / 1024).toFixed(1)} KB`;
    const nescModules = Object.keys(window).filter((k) => k.startsWith('Nesc')).sort();
    const dpr = window.devicePixelRatio || 1;
    const swStatus = 'serviceWorker' in navigator && navigator.serviceWorker.controller ? '🟢 SW Attivo' : '⚪ SW Standby';
    const curTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const isOled = curTheme.startsWith('oled-') || curTheme === 'pixel-amoled';

    card.innerHTML = `
      <div class="card-header-row" style="margin-bottom:0.6rem;">
        <div>
          <span class="m3-overline">Diagnostica Dispositivo &amp; Storage Live</span>
          <h3>🔬 Telemetria Hardware &amp; Memoria</h3>
        </div>
        <span class="m3-badge-tonal" id="nerdLiveFpsBadge" style="font-family:Roboto Mono,monospace;color:#39ff88;">-- FPS</span>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:0.45rem;margin-bottom:0.75rem;">
        <div class="m3-surface-box" style="margin:0;padding:0.5rem 0.6rem;">
          <div style="font-size:0.66rem;color:var(--md-on-surface-variant);">DISPLAY</div>
          <div style="font-size:0.86rem;font-weight:700;font-family:Roboto Mono,monospace;">${window.innerWidth}×${window.innerHeight} @${dpr.toFixed(1)}x</div>
        </div>
        <div class="m3-surface-box" style="margin:0;padding:0.5rem 0.6rem;">
          <div style="font-size:0.66rem;color:var(--md-on-surface-variant);">MODULI NESC</div>
          <div style="font-size:0.86rem;font-weight:700;color:#00f0ff;">${nescModules.length} moduli live</div>
        </div>
        <div class="m3-surface-box" style="margin:0;padding:0.5rem 0.6rem;">
          <div style="font-size:0.66rem;color:var(--md-on-surface-variant);">PWA / RETE</div>
          <div style="font-size:0.82rem;font-weight:700;">${swStatus}</div>
        </div>
        <div class="m3-surface-box" style="margin:0;padding:0.5rem 0.6rem;">
          <div style="font-size:0.66rem;color:var(--md-on-surface-variant);">TEMA / OLED</div>
          <div style="font-size:0.82rem;font-weight:700;color:${isOled ? '#39ff88' : 'var(--md-on-surface)'};">${isOled ? '🖤 OLED #000' : esc(curTheme)}</div>
        </div>
      </div>

      <div class="m3-surface-box" style="margin-bottom:0.65rem;padding:0.65rem 0.75rem;">
        <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:0.35rem;">
          <strong>💾 LocalStorage Usato</strong>
          <span style="font-family:Roboto Mono,monospace;">${st.totalKB} KB / 5.120 KB (${pct}%)</span>
        </div>
        <div style="height:6px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;margin-bottom:0.5rem;">
          <div style="height:100%;width:${pct}%;background:${pct > 80 ? '#ff3b5c' : '#00f0ff'};"></div>
        </div>
        <div style="display:flex;gap:0.6rem;flex-wrap:wrap;font-size:0.74rem;color:var(--md-on-surface-variant);">
          <span>🧠 Memoria: <strong>${kb(st.buckets.memory)}</strong></span>
          <span>🗂️ Dossier: <strong>${kb(st.buckets.dossiers)}</strong></span>
          <span>💬 Chat: <strong>${kb(st.buckets.chat)}</strong></span>
          <span>📅 Date/72h: <strong>${kb(st.buckets.agenda)}</strong></span>
          <span>✨ Cache AI: <strong>${kb(st.buckets.aiCache)}</strong></span>
          <span>⚙️ Altro: <strong>${kb(st.buckets.other)}</strong></span>
        </div>
      </div>

      <div class="bar-btns" style="gap:0.45rem;flex-wrap:wrap;">
        <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnNerdClearAiCache">🧹 Pulisci solo Cache AI</button>
        <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnNerdRefreshStats">↻ Aggiorna Telemetria</button>
      </div>
    `;

    $('btnNerdClearAiCache')?.addEventListener('click', () => {
      const n = clearOnlyAiCaches();
      mountNerdPro();
      global.NescBridge?.toast?.(n > 0 ? `Pulite ${n} cache AI (dati utente intatti).` : 'Cache AI già vuota.', 'ok');
    });
    $('btnNerdRefreshStats')?.addEventListener('click', () => mountNerdPro());

    startFpsMonitor('nerdLiveFpsBadge');
  }

  /* ==========================================================================
     4. GUIDA OPERATIVA COMPLETA ("A PROVA DI STUPIDO") — #sub-sys-guida
     ========================================================================== */
  function renderGuidaCompleta() {
    const pane = $('sub-sys-guida');
    if (!pane || pane.dataset.nescGuidaV2 === '1') return;
    pane.dataset.nescGuidaV2 = '1';

    pane.innerHTML = `
      <div class="nesc-settings-stack">
        <section class="m3-card" style="border-left:3px solid #00f0ff;">
          <span class="m3-overline">Guida Rapida N.E.S.C. • Zero tecnicismi</span>
          <h2 style="margin:0.2rem 0 0.45rem;">Come usare N.E.S.C. in 60 secondi</h2>
          <p class="m3-helper-text" style="margin:0 0 0.7rem;">
            Non serve conoscere la numerologia o i tarocchi. N.E.S.C. traduce i tuoi dati e le tue domande in indicazioni pratiche su <strong>cosa conviene fare</strong> e <strong>cosa evitare</strong>.
          </p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:0.55rem;">
            <div class="m3-surface-box" style="margin:0;padding:0.65rem;border-left:3px solid #00f0ff;">
              <div style="font-weight:700;font-size:0.84rem;margin-bottom:0.25rem;">1️⃣ Crea il tuo Profilo</div>
              <div style="font-size:0.8rem;opacity:0.88;">Inserisci nome e data di nascita in <strong>Identità</strong>. Puoi creare più profili (es. tu, partner, collega): ogni profilo ha memoria e dossier separati.</div>
            </div>
            <div class="m3-surface-box" style="margin:0;padding:0.65rem;border-left:3px solid #39ff88;">
              <div style="font-weight:700;font-size:0.84rem;margin-bottom:0.25rem;">2️⃣ Funziona subito Offline (o con tua AI)</div>
              <div style="font-size:0.8rem;opacity:0.88;">Di base lavora <strong>100% offline</strong> gratis. Se vuoi testi ancora più personalizzati, in <em>Sistema → Motore AI</em> puoi incollare una tua chiave gratuita (es. Google Gemini).</div>
            </div>
            <div class="m3-surface-box" style="margin:0;padding:0.65rem;border-left:3px solid #ff2bd6;">
              <div style="font-weight:700;font-size:0.84rem;margin-bottom:0.25rem;">3️⃣ Leggi, Ascolta o Esporta</div>
              <div style="font-size:0.8rem;opacity:0.88;">Su ogni scheda trovi <strong>🔊 Ascolta</strong> (lettura vocale), <strong>🎙️ Audio Overview</strong> (mini-podcast a 2 voci) e <strong>📸 Story 9:16</strong> per salvare o condividere card grafiche.</div>
            </div>
          </div>
        </section>

        <section class="m3-card">
          <span class="m3-overline">I 5 Pilastri spiegati semplice</span>
          <h3 style="margin:0.2rem 0 0.6rem;">Quando usare ciascun menù?</h3>

          <details class="m3-surface-box" open style="padding:0.65rem 0.8rem;margin-bottom:0.5rem;">
            <summary style="cursor:pointer;font-weight:700;font-size:0.88rem;color:#00f0ff;">🪪 1. IDENTITÀ — Chi sei e come funzioni</summary>
            <ul style="margin:0.5rem 0 0;padding-left:1.15rem;font-size:0.82rem;line-height:1.55;">
              <li><strong>Manuale d’Uso Personale:</strong> una scheda di 1 pagina con i tuoi punti di forza e i tuoi punti ciechi (ottima da esportare in <em>Story 9:16</em>).</li>
              <li><strong>Pilastri &amp; Verdetto / Lettere 1–9 / Griglia 3×3:</strong> i numeri principali del tuo nome e data di nascita, spiegati in italiano chiaro.</li>
              <li><strong>Incrocio a Due (Sinastria):</strong> confronta due profili per capire punti di intesa e possibili attriti.</li>
              <li><strong>Telemetria &amp; Grafici Animati:</strong> 6 grafici visivi. Puoi premere <em>🃏 Importa Lame</em> o <em>🧭 Importa Tavolo</em> per far leggere ai grafici anche le tue stese e i tuoi dossier!</li>
              <li><strong>Oracolo:</strong> incrocia una tua domanda o stesa con i tuoi prossimi 7–30 giorni per dirti <em>quando</em> conviene agire.</li>
            </ul>
          </details>

          <details class="m3-surface-box" style="padding:0.65rem 0.8rem;margin-bottom:0.5rem;">
            <summary style="cursor:pointer;font-weight:700;font-size:0.88rem;color:#39ff88;">⏳ 2. TEMPO — Quando agire e quando fermarsi</summary>
            <ul style="margin:0.5rem 0 0;padding-left:1.15rem;font-size:0.82rem;line-height:1.55;">
              <li><strong>Oggi &amp; Finestra Tattica:</strong> il punteggio operativo della giornata in 3 secondi.</li>
              <li><strong>Quadrante 24h &amp; Ore Planetarie:</strong> striscia scorrevole centrata sull’ora attuale. Tocca qualsiasi ora (o i filtri <em>Soldi, Messaggi, Azione, Limiti</em>) per sapere cosa fare in quella fascia.</li>
              <li><strong>Semaforo Mensile &amp; Panorama 12 Mesi:</strong> tocca un giorno sul calendario o un mese sul grafico per aprire la scheda pratica.</li>
              <li><strong>Agenda Date Chiave:</strong> salva colloqui, scadenze o firme; N.E.S.C. le incrocia col tuo Semaforo e te le ricorda nel Briefing Mattutino.</li>
              <li><strong>Radar 5 Assi, Bioritmi, Picchi, Luna &amp; Mappa Stellare:</strong> panoramica completa su energia fisica/mentale, fasi lunari e cielo reale con GPS.</li>
            </ul>
          </details>

          <details class="m3-surface-box" style="padding:0.65rem 0.8rem;margin-bottom:0.5rem;">
            <summary style="cursor:pointer;font-weight:700;font-size:0.88rem;color:#ffc857;">🃏 3. LAME — Tarocchi (78) e Vera Sibilla (52)</summary>
            <ul style="margin:0.5rem 0 0;padding-left:1.15rem;font-size:0.82rem;line-height:1.55;">
              <li><strong>Tarocchi RWS (78):</strong> Croce Celtica (10 carte), Albero della Vita, Taglio Secco (1–2 carte) e galleria completa.</li>
              <li><strong>Vera Sibilla Italiana (52):</strong> Piramidi Rovesciate (10 o 15 carte), Quadrato 3×3 e galleria delle 52 lame.</li>
              <li><strong>Consiglio:</strong> dopo una stesa puoi salvarla nei Dossier, inviarla all’<em>Oracolo</em> o farla analizzare in <em>Prospettive</em>.</li>
            </ul>
          </details>

          <details class="m3-surface-box" style="padding:0.65rem 0.8rem;margin-bottom:0.5rem;">
            <summary style="cursor:pointer;font-weight:700;font-size:0.88rem;color:#ff2bd6;">🧭 4. TAVOLO — Decisioni, Strategia e Chat</summary>
            <ul style="margin:0.5rem 0 0;padding-left:1.15rem;font-size:0.82rem;line-height:1.55;">
              <li><strong>⚡ Più usati in Tavolo:</strong> la barra in alto si adatta da sola e mette in prima fila i 4 strumenti che usi di più.</li>
              <li><strong>Parla con Nesc &amp; Dossier:</strong> chat diretta collegata alla <em>Memoria Locale v2</em> (ricorda i tuoi obiettivi e contesti in automatico, separati per profilo).</li>
              <li><strong>Matrice Decisionale (A vs B) &amp; Piano 72 Ore:</strong> confronta due scelte secche oppure trasforma un obiettivo in 6 azioni spuntabili su 3 giorni.</li>
              <li><strong>Sala Guerra (Dominio, Il Ring, Messaggi, Bunker, Soggetti):</strong> simula uno scontro difficile, decodifica un messaggio ambiguo o prepara risposte lucide a freddo.</li>
              <li><strong>Sfogo Vocale, Sogni &amp; Frequenze (432/528 Hz):</strong> detta a voce uno sfogo per trasformarlo in fatti, analizza un sogno o fai un reset mentale rapido.</li>
            </ul>
          </details>

          <details class="m3-surface-box" style="padding:0.65rem 0.8rem;">
            <summary style="cursor:pointer;font-weight:700;font-size:0.88rem;color:#b8a4ff;">⚙️ 5. SISTEMA — Temi OLED, Glitch, AI e Backup</summary>
            <ul style="margin:0.5rem 0 0;padding-left:1.15rem;font-size:0.82rem;line-height:1.55;">
              <li><strong>Aspetto &amp; Temi Studio:</strong> scegli tra oltre 45 temi (inclusi <strong>10 temi True OLED #000000</strong> per risparmiare batteria) e <strong>20 Effetti Glitch</strong>.</li>
              <li><strong>Motore AI (BYOK):</strong> incolla la tua API key personale (Gemini, OpenAI, Claude, Groq, OpenRouter). Resta salvata solo sul tuo dispositivo.</li>
              <li><strong>Memoria Locale v2 &amp; Backup JSON:</strong> gestisci i ricordi appresi per ogni profilo ed esporta/ripristina tutti i tuoi dati in un file <code>.json</code> (le chiavi AI non vengono mai incluse nel backup).</li>
            </ul>
          </details>
        </section>

        <section class="m3-card">
          <span class="m3-overline">Domande Frequenti &amp; Link Utili</span>
          <h3 style="margin:0.2rem 0 0.55rem;">Dubbi rapidi</h3>
          <ul style="margin:0 0 0.75rem;padding-left:1.15rem;font-size:0.82rem;line-height:1.55;">
            <li><strong>I miei dati personali vengono caricati su un server?</strong> No. Profili, dossier, sogni, chat e Memoria v2 restano sul tuo dispositivo.</li>
            <li><strong>Come ottengo una chiave AI gratuita?</strong> Su <em>Google AI Studio</em> puoi generare una chiave Gemini gratuita in 1 minuto e incollarla in <em>Sistema → Motore AI</em>.</li>
            <li><strong>L’app funziona in aereo o senza rete?</strong> Sì, tutti i calcoli numerologici, i mazzi di carte, il Semaforo, le Ore Planetarie e le frequenze audio funzionano offline.</li>
          </ul>
          <div class="bar-btns" style="gap:0.45rem;flex-wrap:wrap;">
            <a href="./privacy.html" target="_blank" rel="noopener" class="m3-btn m3-btn-tonal m3-btn-sm" style="text-decoration:none;">🛡️ Privacy Policy &amp; GDPR</a>
            <a href="./rewards-guide.html" target="_blank" rel="noopener" class="m3-btn m3-btn-outlined m3-btn-sm" style="text-decoration:none;">🎁 Guida Google Rewards</a>
          </div>
        </section>
      </div>
    `;
  }

  function getTotalStorageKB() {
    return computeStorageBreakdown().totalKB;
  }

  function init() {
    applyProPrefs();
    bindGlobalUiSounds();
  }

  global.NescSistemaPro = {
    OLED_THEMES,
    init,
    loadProPrefs,
    applyProPrefs,
    renderThemesStudio,
    mountExtraPrefs,
    mountNerdPro,
    renderGuidaCompleta,
    getTotalStorageKB
  };
})(typeof window !== 'undefined' ? window : globalThis);
