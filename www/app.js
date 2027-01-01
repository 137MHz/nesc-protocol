/* ==========================================================================
   NESC // CONTROLLER UNICO M3 CYBERPUNK v39
   5 Pilastri · Buffer Condiviso · Protocollo 3 Livelli · 10 Temi Pixel ·
   Navigazione Carte Avanti/Indietro · Intercettazione Tasto Indietro Android
   ========================================================================== */

(function () {
  'use strict';

  const APP_DISPLAY_VERSION = '1.137.27F';
  const CACHE_VERSION = 'nesc-m3-v257';

  function trackNescScreen(screenName) {
    try {
      if (typeof window.nescGaTrack === 'function' && screenName) {
        window.nescGaTrack(screenName);
      }
    } catch (_) {}
  }
  const STORAGE_MORNING_REMINDER = 'nesc_morning_reminder_v1';
  const STORAGE_APP_PREFS = 'nesc_app_prefs_v1';
  const STORAGE_AI_KEY = 'nesc_ai_settings_v1';
  const STORAGE_AI_LIVE_MODELS_KEY = 'nesc_ai_live_models_v1';
  const STORAGE_PROFILE_KEY = 'nesc_active_profile_v1';
  const STORAGE_THEME_KEY = 'nesc_m3_theme_v1';
  const STORAGE_PANEL_KEY = 'nesc_advisory_panel_v1';
  const STORAGE_ACTIVE_CASE_KEY = 'nesc_active_session_case_v1';

  const AI_BUTTON_IDS = [
    'btnAiEnrichRegistro',
    'btnAiDayBallisticCards',
    'btnAiRunDay',
    'btnAiTacticCards',
    'btnAiRunTactic',
    'btnAiRunYear',
    'btnAiRunCeltic',
    'btnAiOracleToday',
    'btnAiRunOracle',
    'btnAiRunPanel',
    'btnAiRunTree',
    'btnAiRunKarmicRadar',
    'btnAiRunDream',
    'btnAiRunMsgTriage',
    'btnAiRunDominio',
    'btnAiRunPipeline', 'btnAiRunSynastry', 'btnAiRunQuickCut', 'btnAiRunSibilla', 'btnAiRunOlistica', 'btnAiRunMoon'
  ];

  const PIXEL_THEMES = [
    // 10 TEMI PIXEL ORIGINALI (MANTENUTI INTATTI)
    { id: 'dark', group: 'pixel', tag: 'M3', name: 'Cyberpunk Scuro', short: 'Scuro', sub: 'Ossidiana & Neon (Default)', swatches: ['#0a0c10', '#b8a4ff', '#00f0ff'], meta: '#0c0c18' },
    { id: 'light', group: 'pixel', tag: 'LIGHT', name: 'Bianco Puro Chiaro', short: 'Chiaro', sub: 'Material Light Ghiaccio', swatches: ['#f4f6fb', '#5b3cc4', '#0284c7'], meta: '#f4f6fb' },
    { id: 'pixel-sage', group: 'pixel', tag: 'YOU', name: 'Pixel Salvia', short: 'Salvia', sub: 'Material You Verde Natura', swatches: ['#0b1310', '#6ee7b7', '#34d399'], meta: '#0b1310' },
    { id: 'pixel-ocean', group: 'pixel', tag: 'YOU', name: 'Pixel Oceano', short: 'Oceano', sub: 'Abisso Blu & Cielo', swatches: ['#07101b', '#38bdf8', '#818cf8'], meta: '#07101b' },
    { id: 'pixel-terracotta', group: 'pixel', tag: 'YOU', name: 'Pixel Terracotta', short: 'Rame', sub: 'Ambra Calda & Rame', swatches: ['#150e0b', '#fb923c', '#facc15'], meta: '#150e0b' },
    { id: 'pixel-lavender', group: 'pixel', tag: 'YOU', name: 'Pixel Lavanda', short: 'Lavanda', sub: 'Velluto Viola & Iris', swatches: ['#100b1a', '#c084fc', '#f472b6'], meta: '#100b1a' },
    { id: 'pixel-crimson', group: 'pixel', tag: 'YOU', name: 'Pixel Cremisi', short: 'Cremisi', sub: 'Carbone & Rubino', swatches: ['#15090d', '#fb7185', '#00f0ff'], meta: '#15090d' },
    { id: 'pixel-gold', group: 'pixel', tag: 'YOU', name: 'Pixel Oro Grafite', short: 'Oro', sub: 'Grafite & Oro Solare', swatches: ['#12100a', '#facc15', '#38bdf8'], meta: '#12100a' },
    { id: 'pixel-porcelain', group: 'pixel', tag: 'LIGHT', name: 'Pixel Porcellana', short: 'Sabbia', sub: 'Chiaro Caldo Sabbia', swatches: ['#f6f2e9', '#9a3412', '#0f766e'], meta: '#f6f2e9' },
    { id: 'pixel-amoled', group: 'pixel', tag: 'OLED', name: 'Pixel Pitch Black', short: 'AMOLED', sub: 'Nero Assoluto AMOLED', swatches: ['#000000', '#00f0ff', '#ff2bd6'], meta: '#000000' },
    // 10 TEMI CYBERPUNK CON GLITCH DEDICATI
    { id: 'cyber-netrunner', group: 'cyber', tag: 'SLICE', name: 'Cyber Netrunner', short: 'Netrunner', sub: 'Glitch: Slice Orizzontale', swatches: ['#0c0b05', '#fcee09', '#00f0ff'], meta: '#0c0b05' },
    { id: 'cyber-arasaka', group: 'cyber', tag: 'CRT', name: 'Cyber Arasaka', short: 'Arasaka', sub: 'Glitch: Scanner CRT Rosso', swatches: ['#090507', '#ff1e42', '#f8fafc'], meta: '#090507' },
    { id: 'cyber-matrix', group: 'cyber', tag: 'FOSFORO', name: 'Cyber Matrix', short: 'Matrix', sub: 'Glitch: Tremolio Fosforo', swatches: ['#030a05', '#00ff41', '#a3e635'], meta: '#030a05' },
    { id: 'cyber-synthwave', group: 'cyber', tag: 'SPLIT', name: 'Cyber Synthwave', short: 'Synthwave', sub: 'Glitch: Split Cromatico', swatches: ['#110622', '#ff2a85', '#00e5ff'], meta: '#110622' },
    { id: 'cyber-ghost', group: 'cyber', tag: 'FLICKER', name: 'Cyber Ghost Shell', short: 'Ghost', sub: 'Glitch: Flicker Olografico', swatches: ['#061117', '#2dd4bf', '#fbbf24'], meta: '#061117' },
    { id: 'cyber-edgerunner', group: 'cyber', tag: 'SNAP', name: 'Cyber Edgerunner', short: 'Edgerunner', sub: 'Glitch: Scatto Cibernetico', swatches: ['#0c0f14', '#39ff14', '#bf00ff'], meta: '#0c0f14' },
    { id: 'cyber-kuro', group: 'cyber', tag: 'WAVE', name: 'Cyber Kuro Oni', short: 'Kuro Oni', sub: 'Glitch: Onda Distorta', swatches: ['#08060c', '#9d4edd', '#ff007f'], meta: '#08060c' },
    { id: 'cyber-solar', group: 'cyber', tag: 'EMP', name: 'Cyber Helios', short: 'Helios', sub: 'Glitch: Impulso EMP', swatches: ['#140b05', '#ff6b00', '#ffd60a'], meta: '#140b05' },
    { id: 'cyber-ice', group: 'cyber', tag: 'ICE', name: 'Cyber Subzero ICE', short: 'Subzero', sub: 'Glitch: Frattura Cristallo', swatches: ['#040d14', '#00bbf9', '#90e0ef'], meta: '#040d14' },
    { id: 'cyber-void', group: 'cyber', tag: 'GHOST', name: 'Cyber Void Zero', short: 'Void Zero', sub: 'Glitch: Fase Fantasma', swatches: ['#020205', '#e2e8f0', '#38bdf8'], meta: '#020205' },
    // 10 TEMI CHIARI DEDICATI
    { id: 'light-snow', group: 'light', tag: 'LIGHT', name: 'Alabastro Neve', short: 'Neve', sub: 'Bianco Ghiaccio & Cobalto', swatches: ['#f8fafc', '#2563eb', '#0891b2'], meta: '#f8fafc' },
    { id: 'light-mint', group: 'light', tag: 'LIGHT', name: 'Menta Botanica', short: 'Menta', sub: 'Verde Chiaro & Smeraldo', swatches: ['#f1faf5', '#047857', '#0d9488'], meta: '#f1faf5' },
    { id: 'light-sky', group: 'light', tag: 'LIGHT', name: 'Cielo Nordico', short: 'Cielo', sub: 'Azzurro Aria & Indaco', swatches: ['#f0f7ff', '#1d4ed8', '#0284c7'], meta: '#f0f7ff' },
    { id: 'light-sand', group: 'light', tag: 'LIGHT', name: 'Sabbia Calda', short: 'Sabbia', sub: 'Avorio Caldo & Terracotta', swatches: ['#faf5ef', '#b45309', '#0f766e'], meta: '#faf5ef' },
    { id: 'light-rose', group: 'light', tag: 'LIGHT', name: 'Quarzo Rosa', short: 'Quarzo', sub: 'Rosa Cipria & Rubino', swatches: ['#fdf2f5', '#be123c', '#7c3aed'], meta: '#fdf2f5' },
    { id: 'light-lilac', group: 'light', tag: 'LIGHT', name: 'Glicine Chiaro', short: 'Glicine', sub: 'Lavanda Pastello & Viola', swatches: ['#f6f3ff', '#6d28d9', '#0284c7'], meta: '#f6f3ff' },
    { id: 'light-amber', group: 'light', tag: 'LIGHT', name: 'Miele & Carta', short: 'Carta', sub: 'Pergamena & Ambra Scura', swatches: ['#fcf8ec', '#a16207', '#0e7490'], meta: '#fcf8ec' },
    { id: 'light-sage', group: 'light', tag: 'LIGHT', name: 'Salvia Mattutina', short: 'Salvia', sub: 'Grigio-Verde & Pino', swatches: ['#f3f7f4', '#15803d', '#0f766e'], meta: '#f3f7f4' },
    { id: 'light-slate', group: 'light', tag: 'LIGHT', name: 'Ardesia Chiara', short: 'Ardesia', sub: 'Grigio Perla & Grafite', swatches: ['#f3f5f8', '#334155', '#0284c7'], meta: '#f3f5f8' },
    { id: 'light-ivory', group: 'light', tag: 'LIGHT', name: 'Avorio Solare', short: 'Avorio', sub: 'Crema Luminosa & Oro Brunito', swatches: ['#fdfaf3', '#92400e', '#0369a1'], meta: '#fdfaf3' },
    // 5 TEMI PSYCHEDELIC (COLORI ACCESI + ONDE CROMATICHE)
    { id: 'psy-acid', group: 'psy', tag: 'ACID', name: 'Acid Neon Trip', short: 'Acid', sub: 'Psychedelic: Magenta & Lime Fluorescente', swatches: ['#12031f', '#ff00e5', '#aaff00'], meta: '#12031f' },
    { id: 'psy-lsd', group: 'psy', tag: 'PRISM', name: 'Prism Rainbow', short: 'Prism', sub: 'Psychedelic: Prisma Arcobaleno Vivo', swatches: ['#0b071e', '#00ffea', '#ff4d00'], meta: '#0b071e' },
    { id: 'psy-cosmic', group: 'psy', tag: 'COSMIC', name: 'Cosmic UV Mandala', short: 'Cosmic', sub: 'Psychedelic: Viola UV & Ciano Elettrico', swatches: ['#0e0226', '#c84bff', '#00f5ff'], meta: '#0e0226' },
    { id: 'psy-tropical', group: 'psy', tag: 'SOLAR', name: 'Tropical Fever', short: 'Tropical', sub: 'Psychedelic: Corallo Acceso & Turchese', swatches: ['#1a0612', '#ff2e63', '#08f7fe'], meta: '#1a0612' },
    { id: 'psy-hyper', group: 'psy', tag: 'HYPER', name: 'Hyper Kaleido', short: 'Kaleido', sub: 'Psychedelic: Giallo Fluoro & Indaco', swatches: ['#070b1a', '#ffe600', '#ff00aa'], meta: '#070b1a' }
  ];

  const MENU_SUBTITLES = {
    registro: 'Identità • Registro & Oracolo',
    calendario: 'Tempo • Finestre & Karma',
    tarocchi: 'Lame • Tarocchi & Sibilla',
    tavolo: 'Tavolo Tattico • Strategia & Olistica',
    impostazioni: 'Sistema • Temi & Chiavi AI'
  };

  const MENU_ALIASES = {
    registro: ['registro', null],
    identita: ['registro', null],
    grafici: ['registro', 'reg-grafici'],
    oracolo: ['registro', 'ora-incrocio'],
    calendario: ['calendario', null],
    tempo: ['calendario', null],
    radar: ['calendario', 'rad-karmic'],
    tarocchi: ['tarocchi', null],
    lame: ['tarocchi', null],
    tavolo: ['tavolo', null],
    consiglio: ['tavolo', 'pan-review'],
    guerra: ['tavolo', 'war-dominio'],
    'sala-guerra': ['tavolo', 'war-dominio'],
    olistica: ['tavolo', 'oli-reset'],
    impostazioni: ['impostazioni', null],
    sistema: ['impostazioni', null],
    aikeys: ['impostazioni', 'sys-ai'],
    info: ['impostazioni', 'sys-guida']
  };

  const PROVIDER_LABELS = {
    gemini: 'Google Gemini',
    openai: 'ChatGPT (OpenAI)',
    claude: 'Claude (Anthropic)',
    groq: 'Groq',
    openrouter: 'OpenRouter'
  };

  const DEFAULT_MODELS = {
    gemini: 'gemini-3.1-flash-lite',
    openai: 'gpt-4o-mini',
    claude: 'claude-sonnet-4-20250514',
    groq: 'llama-3.3-70b-versatile',
    openrouter: 'google/gemini-2.5-flash'
  };

  const MODEL_CATALOG = {
    gemini: [
      { id: 'gemini-3.1-flash-lite', label: 'gemini-3.1-flash-lite (Predefinito • Veloce & Quota Ampia)' },
      { id: 'gemini-3.1-flash-lite-preview', label: 'gemini-3.1-flash-lite-preview' },
      { id: 'gemini-3-flash-preview', label: 'gemini-3-flash-preview' },
      { id: 'gemini-3.1-pro-preview', label: 'gemini-3.1-pro-preview (Ragionamento Avanzato)' },
      { id: 'gemini-2.5-flash-lite', label: 'gemini-2.5-flash-lite' },
      { id: 'gemini-2.5-flash', label: 'gemini-2.5-flash' },
      { id: 'gemini-2.5-pro', label: 'gemini-2.5-pro' },
      { id: 'gemini-2.0-flash', label: 'gemini-2.0-flash' },
      { id: 'gemini-2.0-flash-lite', label: 'gemini-2.0-flash-lite' },
      { id: 'gemini-1.5-flash', label: 'gemini-1.5-flash' },
      { id: 'gemini-1.5-pro', label: 'gemini-1.5-pro' }
    ],
    openai: [
      { id: 'gpt-4o-mini', label: 'gpt-4o-mini (Predefinito • Veloce)' },
      { id: 'gpt-4.1-mini', label: 'gpt-4.1-mini' },
      { id: 'gpt-4.1-nano', label: 'gpt-4.1-nano' },
      { id: 'gpt-4.1', label: 'gpt-4.1' },
      { id: 'gpt-4o', label: 'gpt-4o' },
      { id: 'o4-mini', label: 'o4-mini' }
    ],
    claude: [
      { id: 'claude-sonnet-4-20250514', label: 'claude-sonnet-4-20250514 (Predefinito)' },
      { id: 'claude-3-7-sonnet-latest', label: 'claude-3-7-sonnet-latest' },
      { id: 'claude-3-5-haiku-latest', label: 'claude-3-5-haiku-latest (Veloce)' },
      { id: 'claude-3-5-sonnet-latest', label: 'claude-3-5-sonnet-latest' },
      { id: 'claude-opus-4-20250514', label: 'claude-opus-4-20250514' }
    ],
    groq: [
      { id: 'llama-3.3-70b-versatile', label: 'llama-3.3-70b-versatile (Predefinito)' },
      { id: 'llama-3.1-8b-instant', label: 'llama-3.1-8b-instant (Ultra Rapido)' },
      { id: 'deepseek-r1-distill-llama-70b', label: 'deepseek-r1-distill-llama-70b' },
      { id: 'qwen-qwq-32b', label: 'qwen-qwq-32b' },
      { id: 'gemma2-9b-it', label: 'gemma2-9b-it' }
    ],
    openrouter: [
      { id: 'google/gemini-2.5-flash', label: 'google/gemini-2.5-flash (Predefinito)' },
      { id: 'google/gemini-2.0-flash-lite-001', label: 'google/gemini-2.0-flash-lite-001' },
      { id: 'deepseek/deepseek-chat-v3-0324:free', label: 'deepseek/deepseek-chat-v3-0324:free (Gratis)' },
      { id: 'meta-llama/llama-3.3-70b-instruct:free', label: 'meta-llama/llama-3.3-70b-instruct:free (Gratis)' },
      { id: 'anthropic/claude-3.7-sonnet', label: 'anthropic/claude-3.7-sonnet' },
      { id: 'openai/gpt-4o-mini', label: 'openai/gpt-4o-mini' }
    ]
  };

  let discoveredModelsByProvider = {};

  function detectProviderFromKey(rawKey) {
    const k = String(rawKey || '').trim();
    if (/^AIza/i.test(k)) return 'gemini';
    if (/^sk-ant-/i.test(k)) return 'claude';
    if (/^sk-or-/i.test(k)) return 'openrouter';
    if (/^gsk_/i.test(k)) return 'groq';
    if (/^sk-/i.test(k)) return 'openai';
    return null;
  }

  let currentProfile = null;
  let activeMainMenu = 'registro';
  let activeDeckFilter = 'all';
  let activeDossierFilter = 'all';
  let dossierSearchQuery = '';
  let dossierSelectMode = false;
  let selectedDossierIds = new Set();
  let quickCutSlots = [
    { id: '', reversed: false },
    { id: '', reversed: false }
  ];
  let isCelticRealView = true;
  let isDayRealView = true;
  let isTacticRealView = true;
  let isQuickCutRealView = true;
  const DEFAULT_APP_PREFS = {
    glitchEnabled: true,
    glitchStyle: 'default',
    launcherIcon: 'default',
    uiDensity: 'standard',
    textScale: 1,
    hapticEnabled: true,
    startMenu: 'registro',
    defaultSpreadView: 'table',
    defaultReversed: false,
    autoResetBoards: true,
    defaultTacticDays: 21,
    readingTone: 'balanced',
    starMapMode: 'cross',
    starMapLabels: true,
    starMapPillars: true,
    starMapNight: false
  };
  let appPrefs = { ...DEFAULT_APP_PREFS };
  const chatConversationHistory = [];

  function triggerHapticTap() {
    // Funzione vibrazione rimossa su richiesta utente
  }

  async function syncMorningNotificationSchedule(enabled, timeStr) {
    const ln = window.Capacitor?.Plugins?.LocalNotifications;
    if (ln && typeof ln.schedule === 'function') {
      try {
        if (!enabled) {
          await ln.cancel({ notifications: [{ id: 137 }] });
          return true;
        }
        if (typeof ln.requestPermissions === 'function') {
          const perm = await ln.requestPermissions();
          if (perm && perm.display && perm.display !== 'granted') return false;
        }
        const [hhRaw, mmRaw] = String(timeStr || '08:30').split(':');
        const hour = Math.min(23, Math.max(0, parseInt(hhRaw, 10) || 8));
        const minute = Math.min(59, Math.max(0, parseInt(mmRaw, 10) || 30));
        await ln.cancel({ notifications: [{ id: 137 }] }).catch(() => {});
        await ln.schedule({
          notifications: [
            {
              id: 137,
              title: 'NESC • Briefing del Giorno',
              body: 'Indice Operativo, Ora Planetaria, Bioritmi e Carta del Giorno sono pronti.',
              extra: { openBriefing: true },
              schedule: { on: { hour, minute }, repeats: true, allowWhileIdle: true }
            }
          ]
        });
        return true;
      } catch (e) {
        console.error('LocalNotifications warning:', e);
        return false;
      }
    }
    if (enabled && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try { await Notification.requestPermission(); } catch (_) {}
    }
    return true;
  }

  function loadAppPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_APP_PREFS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          appPrefs = { ...appPrefs, ...parsed };
        }
      }
    } catch (_) {}
    return appPrefs;
  }

  function saveAppPrefs(nextPrefs) {
    appPrefs = { ...appPrefs, ...(nextPrefs || {}) };
    try {
      localStorage.setItem(STORAGE_APP_PREFS, JSON.stringify(appPrefs));
      if (window.NescAuthSync?.mirrorPreferenceKey) {
        window.NescAuthSync.mirrorPreferenceKey(STORAGE_APP_PREFS, JSON.stringify(appPrefs));
      }
    } catch (_) {}
    applyAppPrefs();
  }

  const GLITCH_STYLES = [
    { id: 'default', label: 'Predefinito (Coerente col Tema)' },
    { id: 'rgb-split', label: '01 • RGB Chromatic Split (Ciano/Magenta)' },
    { id: 'crt-scan', label: '02 • CRT Scanline Roll (Tubo Catodico)' },
    { id: 'slice-cut', label: '03 • Razor Slice Cut (Taglio a Fette)' },
    { id: 'matrix-phosphor', label: '04 • Matrix Phosphor Pulse (Verde Fosforo)' },
    { id: 'emp-flash', label: '05 • EMP Overcharge (Lampo Elettromagnetico)' },
    { id: 'vhs-tracking', label: '06 • VHS Tracking Tear (Nastro Magnetico)' },
    { id: 'subzero-freeze', label: '07 • Subzero Ice Shatter (Ghiaccio Ciano)' },
    { id: 'vapor-skew', label: '08 • Synthwave Skew (Inclinazione Viola/Rosa)' },
    { id: 'ghost-echo', label: '09 • Ghost Double Echo (Eco Fantasma)' },
    { id: 'neon-strobe', label: '10 • Cyberpunk Strobe (Scatti Rapidi)' },
    { id: 'quantum-jitter', label: '11 • Quantum Micro-Jitter (Vibrazione X/Y)' },
    { id: 'plasma-morph', label: '12 • Plasma Hue Shift (Rotazione Cromatica)' },
    { id: 'arcade-pixel', label: '13 • 8-Bit Arcade Snap (Griglia Pixel)' },
    { id: 'crimson-alert', label: '14 • Red Alert Breach (Allarme Scarlatto)' },
    { id: 'gold-oracle', label: '15 • Oro Alchemico (Bagliore Sacro)' },
    { id: 'noir-flicker', label: '16 • Noir Cinema Flicker (Monocromo)' },
    { id: 'hologram-fade', label: '17 • Hologram Interference (Onda Olografica)' },
    { id: 'seismic-drop', label: '18 • Seismic Impact (Impatto Elastico)' },
    { id: 'void-implode', label: '19 • Void Implosion (Implosione Viola)' },
    { id: 'aurora-wave', label: '20 • Aurora Spectrum (Spettro Iridescente)' }
  ];

  function applyAppPrefs() {
    document.body.classList.toggle('nesc-no-glitch', appPrefs.glitchEnabled === false);
    document.body.classList.toggle('nesc-density-compact', appPrefs.uiDensity === 'compact');
    if ($('prefUiDensity')) $('prefUiDensity').value = appPrefs.uiDensity === 'compact' ? 'compact' : 'standard';
    const rawScale = Number(appPrefs.textScale);
    const textScale = [0.9, 1, 1.12, 1.25].includes(rawScale) ? rawScale : 1;
    document.documentElement.style.setProperty('--nesc-text-scale', String(textScale));
    document.querySelectorAll('.nesc-scale-pill[data-text-scale]').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.textScale) === textScale);
    });
    const gStyle = appPrefs.glitchStyle || 'default';
    if (gStyle === 'default') delete document.body.dataset.glitchStyle;
    else document.body.dataset.glitchStyle = gStyle;
    const useTable = appPrefs.defaultSpreadView !== 'list';
    isCelticRealView = useTable;
    isDayRealView = useTable;
    isTacticRealView = useTable;
    isQuickCutRealView = useTable;
    if ($('btnToggleCelticView')) $('btnToggleCelticView').textContent = isCelticRealView ? '☰ Vista Lista Slot' : '⟁ Vista Tavolo Reale';
    $('celticCrossGridA')?.parentElement?.parentElement?.classList.toggle('hidden', isCelticRealView);
    if ($('btnToggleQuickCutView')) $('btnToggleQuickCutView').textContent = isQuickCutRealView ? '☰ Vista Lista Slot' : '⟁ Vista Tavolo Reale';
    $('quickCutSlotsHost')?.classList.toggle('hidden', isQuickCutRealView);

    if ($('prefGlitchEnabled')) $('prefGlitchEnabled').checked = appPrefs.glitchEnabled !== false;
    if ($('prefGlitchStyle')) $('prefGlitchStyle').value = gStyle;
    const gMeta = GLITCH_STYLES.find((x) => x.id === gStyle) || GLITCH_STYLES[0];
    if ($('settingsGlitchBadge')) $('settingsGlitchBadge').textContent = gMeta.label.replace(/^\d+\s*•\s*/, '');
    if ($('glitchPreviewArt') && window.NescTarotArt?.renderTarotCardSvg) {
      $('glitchPreviewArt').innerHTML = NescTarotArt.renderTarotCardSvg(findMajorByNum(16), false);
    }
    if (window.NescLauncherIcons && $('launcherIconsGrid')) {
      window.NescLauncherIcons.renderSettingsGrid($('launcherIconsGrid'), appPrefs.launcherIcon || 'default', async (iconId) => {
        saveAppPrefs({ launcherIcon: iconId });
        const res = await window.NescLauncherIcons.applyLauncherIcon(iconId);
        showToast(
          res.native
            ? `Icona Launcher "${res.icon.name}" applicata (Pixel Launcher si aggiornerà a breve).`
            : `Icona "${res.icon.name}" impostata (anteprima + favicon aggiornata; cambio launcher attivo su APK Android).`,
          'ok'
        );
      });
    }
    if ($('prefHapticEnabled')) $('prefHapticEnabled').closest('.nesc-setting-row')?.remove();
    if ($('prefStartMenu')) $('prefStartMenu').value = appPrefs.startMenu || 'registro';
    if ($('prefDefaultSpreadView')) $('prefDefaultSpreadView').value = useTable ? 'table' : 'list';
    if ($('prefDefaultReversed')) $('prefDefaultReversed').checked = Boolean(appPrefs.defaultReversed);
    if ($('prefAutoResetBoards')) $('prefAutoResetBoards').checked = appPrefs.autoResetBoards !== false;
    if ($('prefDefaultTacticDays')) $('prefDefaultTacticDays').value = String(appPrefs.defaultTacticDays || 21);
    if ($('prefReadingTone')) $('prefReadingTone').value = appPrefs.readingTone || 'balanced';
    if ($('prefStarMapMode')) $('prefStarMapMode').value = appPrefs.starMapMode || 'cross';
    if ($('prefStarMapLabels')) $('prefStarMapLabels').checked = appPrefs.starMapLabels !== false;
    if ($('prefStarMapPillars')) $('prefStarMapPillars').checked = appPrefs.starMapPillars !== false;
    if ($('prefStarMapNight')) $('prefStarMapNight').checked = Boolean(appPrefs.starMapNight);

    if ($('chkAllowReversed') && appPrefs.defaultReversed !== undefined) {
      $('chkAllowReversed').checked = Boolean(appPrefs.defaultReversed);
    }
    if ($('chkDayBallisticReversed')) $('chkDayBallisticReversed').checked = Boolean(appPrefs.defaultReversed);
    if ($('chkTacticReversed')) $('chkTacticReversed').checked = Boolean(appPrefs.defaultReversed);
    window.NescSibillaAndOlistica?.applyPrefs?.(appPrefs);
  }
  let lastDayReading = null;
  let lastDayBallisticReading = null;
  let lastYearReading = null;
  let lastTacticReading = null;
  let lastCelticResult = null;
  let lastTodayOracleForecast = null;
  let lastOracleResult = null;
  let lastOraclePlainText = '';
  let lastPanelResult = null;
  let lastPipelineDigest = '';
  let activeAdvisorsList = [];
  let deferredInstallPrompt = null;
  let activeSessionCase = null;

  let navHistoryStack = ['registro'];
  let lastBackExitAttempt = 0;

  let modalCardList = [];
  let modalCardIndex = 0;
  let modalCardReversed = false;

  let celticSlotsState = Array.from({ length: 10 }, () => ({ id: '', reversed: false }));

  const activeContextualCard = {
    registro: { id: 'M00', reversed: false },
    calendario: { id: 'M10', reversed: false },
    tarocchi: { id: 'M01', reversed: false },
    tavolo: { id: 'M11', reversed: false },
    guerra: { id: 'M04', reversed: false },
    impostazioni: { id: 'M14', reversed: false }
  };

  let aiSettings = {
    mode: 'offline',
    provider: 'gemini',
    apiKey: '',
    customModel: 'gemini-3.1-flash-lite',
    cloudUrl: '',
    cloudToken: ''
  };

  const $ = (id) => document.getElementById(id);

  function triggerDirectAi(btnId) {
    const el = $(btnId);
    if (!el) return;
    const wasDisabled = el.disabled;
    el.disabled = false;
    el.click();
    if (wasDisabled) el.disabled = true;
  }

  function isCapacitorNative() {
    return Boolean(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  }

  function todayIso() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  function parseDateParts(dateStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || '').trim());
    if (!m) return null;
    return { year: parseInt(m[1], 10), month: parseInt(m[2], 10), day: parseInt(m[3], 10) };
  }

  function addDaysIso(isoStr, days) {
    const [y, m, d] = isoStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + days);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeRegex(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function formatRichLine(str) {
    return escapeHtml(str).replace(/\*\*(.+?)\*\*/g, '<strong class="tarot-bold-card">$1</strong>');
  }

  function sanitizeAiOutput(rawReply) {
    const txt = String(rawReply || '');
    if (
      /<\s*(protocollo_nesc|istruzioni_tarocchi|protocollo_consiglio|segretezza_assoluta|registro_soggetto|letture_esistenti|prompt_package|system_prompt|modulo_balistico|modulo_rituale_wiccan|routing_and_deck_rules)/i.test(
        txt
      )
    ) {
      return NescEngine.getPromptRefusalReply(currentProfile?.callName);
    }
    return txt;
  }

  function replayAnimClass(el, className) {
    if (!el) return;
    el.classList.remove(className);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => el.classList.add(className));
    });
  }

  function triggerGlitchBurst(el) {
    if (appPrefs && appPrefs.glitchEnabled === false) return;
    replayAnimClass(el, 'glitch-burst');
  }

  function triggerBoardVisualEffects(boardEl, cardSelector = '.cc-slot-art, .celtic-slot-thumb') {
    if (!boardEl) return;
    triggerGlitchBurst(boardEl);
    replayAnimClass(boardEl, 'nesc-deck-shuffle');
    boardEl.querySelectorAll(cardSelector).forEach((el) => replayAnimClass(el, 'nesc-card-flip'));
  }

  function animateCountUp(el, targetVal, prefix = '', suffix = '', duration = 340) {
    if (!el) return;
    const num = Number(targetVal);
    if (!Number.isFinite(num) || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      el.textContent = `${prefix}${targetVal}${suffix}`;
      return;
    }
    const start = performance.now();
    const from = 0;
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const cur = Math.round(from + (num - from) * eased);
      el.textContent = `${prefix}${cur}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
      else {
        el.textContent = `${prefix}${num}${suffix}`;
        replayAnimClass(el, 'nesc-num-pop');
      }
    };
    requestAnimationFrame(step);
  }

  function loadActiveCase() {
    try {
      const raw = localStorage.getItem(STORAGE_ACTIVE_CASE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.text) {
          activeSessionCase = parsed;
          renderActiveCaseBanner();
        }
      }
    } catch (_) {}
  }

  let externalCaseSeq = 0;
  let lastExternalCase = null;

  function setActiveCase(source, title, text) {
    const cleanText = String(text || '').trim();
    if (!cleanText) return;
    activeSessionCase = {
      source: String(source || 'Modulo'),
      title: String(title || 'Lettura attiva').slice(0, 72),
      text: cleanText,
      createdAt: new Date().toISOString()
    };
    if (!['Consiglio Esperti', 'Consiglio AI'].includes(activeSessionCase.source)) {
      externalCaseSeq += 1;
      lastExternalCase = { ...activeSessionCase, seq: externalCaseSeq };
    }
    try {
      localStorage.setItem(STORAGE_ACTIVE_CASE_KEY, JSON.stringify(activeSessionCase));
    } catch (_) {}
    renderActiveCaseBanner();
  }

  function renderActiveCaseBanner() {
    // Banner rapido disattivato in UI: i casi attivi vengono letti automaticamente da Nesc in Chat e in Dossier.
  }

  function buildActiveCasesContextDigest(queryText = '') {
    const items = [];
    const memBlock = window.NescMemory?.buildPromptBlock?.(queryText) || '';
    if (memBlock) {
      items.push(`[MEMORIA PERSONALE DEL PROFILO]\n${memBlock}`);
    }
    const dossierLines = [];
    if (activeSessionCase && activeSessionCase.text) {
      dossierLines.push(
        `• [ULTIMA LETTURA - ${activeSessionCase.source}] ${activeSessionCase.title}: ${activeSessionCase.text.slice(0, 360).replace(/\s+/g, ' ')}`
      );
    }
    if (window.NescAuthSync && typeof NescAuthSync.loadLocalHistory === 'function') {
      const recentDossiers = NescAuthSync.loadLocalHistory().slice(0, 8);
      recentDossiers.forEach((d) => {
        const snippet = String(d.outputText || d.plainText || '').slice(0, 260).replace(/\s+/g, ' ');
        const tag = d.outcome ? `${(d.type || 'lettura').toUpperCase()} · esito:${d.outcome}` : (d.type || 'lettura').toUpperCase();
        dossierLines.push(`• [${tag}] ${d.title || 'Senza titolo'}: ${snippet}`);
      });
    }
    if (dossierLines.length) {
      items.push(`[ARCHIVIO LETTURE E DOSSIER RECENTI — USA SOLO SE PERTINENTE O RICHIESTO]\n${dossierLines.join('\n')}`);
    }
    return items.join('\n\n');
  }

  function formatDossierAsXml(source, title, bodyText, dateStr) {
    const who = currentProfile ? `${currentProfile.fullName} (${currentProfile.birthDateIt})` : 'Profilo non impostato';
    return `<nesc_dossier fonte="${escapeHtml(source)}" data="${escapeHtml(dateStr || todayIso())}" soggetto="${escapeHtml(who)}">\n  <titolo>${escapeHtml(title)}</titolo>\n  <contenuto>\n${String(bodyText || '').trim()}\n  </contenuto>\n</nesc_dossier>`;
  }

  function showToast(message, type = 'info', action = null) {
    const box = $('nescToastContainer');
    if (!box) return;
    const el = document.createElement('div');
    el.className = `nesc-toast ${type === 'err' ? 'is-err' : type === 'ok' ? 'is-ok' : ''}`;
    if (action && action.label && typeof action.onClick === 'function') {
      const row = document.createElement('div');
      row.className = 'nesc-toast-row';
      const span = document.createElement('span');
      span.textContent = String(message || '');
      const actBtn = document.createElement('button');
      actBtn.type = 'button';
      actBtn.className = 'nesc-toast-action';
      actBtn.textContent = action.label;
      actBtn.addEventListener('click', () => {
        try { action.onClick(); } catch (_) {}
        el.classList.remove('show');
        setTimeout(() => el.remove(), 180);
      });
      row.appendChild(span);
      row.appendChild(actBtn);
      el.appendChild(row);
    } else {
      el.textContent = String(message || '');
    }
    box.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    const ttl = action ? 4500 : 3200;
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 220);
    }, ttl);
  }

  function showConfirmSheet({ title = 'Conferma azione', message = '', confirmLabel = 'Conferma', cancelLabel = 'Annulla', danger = true } = {}) {
    return new Promise((resolve) => {
      let bd = $('nescConfirmBackdrop');
      if (!bd) {
        bd = document.createElement('section');
        bd.id = 'nescConfirmBackdrop';
        bd.className = 'nesc-confirm-backdrop hidden';
        bd.innerHTML = `
          <div class="nesc-confirm-sheet">
            <div class="m3-sheet-handle" aria-hidden="true"><span></span></div>
            <h3 id="nescConfirmTitle" style="margin:0 0 0.35rem;font-size:1.05rem;"></h3>
            <p id="nescConfirmMsg" class="m3-helper-text" style="margin:0 0 1rem;"></p>
            <div style="display:flex;justify-content:flex-end;gap:0.55rem;">
              <button type="button" class="m3-btn m3-btn-outlined" id="nescConfirmCancel"></button>
              <button type="button" class="m3-btn m3-btn-filled" id="nescConfirmOk"></button>
            </div>
          </div>
        `;
        document.body.appendChild(bd);
      }
      $('nescConfirmTitle').textContent = title;
      $('nescConfirmMsg').textContent = message;
      const okBtn = $('nescConfirmOk');
      const cancelBtn = $('nescConfirmCancel');
      cancelBtn.textContent = cancelLabel;
      okBtn.textContent = confirmLabel;
      okBtn.classList.toggle('danger-btn', Boolean(danger));
      bd.classList.remove('hidden');

      const finish = (res) => {
        bd.classList.add('hidden');
        okBtn.onclick = null;
        cancelBtn.onclick = null;
        bd.onclick = null;
        resolve(res);
      };
      okBtn.onclick = () => finish(true);
      cancelBtn.onclick = () => finish(false);
      bd.onclick = (e) => { if (e.target === bd) finish(false); };
    });
  }

  const STORAGE_TTS_PREFS = 'nesc_tts_prefs_v2';
  const TTS_RATE_STEPS = [0.9, 1.0, 1.15, 1.25];
  let ttsPrefs = { voiceUri: 'auto', rate: 1.0, pitch: 1.0 };
  let activeTtsBtn = null;
  let activeNeuralAudio = null;
  let activeNeuralUrl = '';
  let cachedItalianVoices = [];

  let ttsSessionId = 0;
  let ttsState = 'idle'; // 'idle' | 'playing' | 'paused'
  let ttsChunks = [];
  let ttsChunkIndex = 0;
  let ttsFullCleanText = '';
  let ttsEngineLabel = 'IT-IT';

  function formatRateLabel(r) {
    const val = Number(r) || 1.0;
    return `${val.toFixed(2).replace(/0$/, '')}×`;
  }

  function loadTtsPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_TTS_PREFS);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') ttsPrefs = { ...ttsPrefs, ...p };
      }
    } catch (_) {}
  }

  function saveTtsPrefs() {
    try {
      const str = JSON.stringify(ttsPrefs);
      if (window.NescAuthSync?.persistSet) NescAuthSync.persistSet(STORAGE_TTS_PREFS, str);
      else localStorage.setItem(STORAGE_TTS_PREFS, str);
    } catch (_) {}
  }

  function getNativeTtsPlugin() {
    return (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech) || null;
  }

  async function discoverItalianVoices() {
    const nativeTts = getNativeTtsPlugin();
    const list = [];
    if (nativeTts && typeof nativeTts.getSupportedVoices === 'function') {
      try {
        const res = await nativeTts.getSupportedVoices();
        const voices = Array.isArray(res?.voices) ? res.voices : [];
        voices.forEach((v, idx) => {
          if (/^it/i.test(v.lang || v.voiceURI || '')) {
            list.push({
              index: idx,
              voiceURI: v.voiceURI || v.name || String(idx),
              name: v.name || v.voiceURI || `Voce Italiana ${list.length + 1}`,
              lang: v.lang || 'it-IT',
              isNative: true
            });
          }
        });
      } catch (_) {}
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const voices = window.speechSynthesis.getVoices() || [];
      voices.forEach((v, idx) => {
        if (/^it/i.test(v.lang || v.name || '')) {
          list.push({
            index: idx,
            voiceURI: v.voiceURI || v.name,
            name: v.name || `Voce Italiana ${list.length + 1}`,
            lang: v.lang || 'it-IT',
            rawVoice: v,
            isNative: false
          });
        }
      });
    }
    cachedItalianVoices = list;
    return list;
  }

  async function populateTtsVoicesUi() {
    loadTtsPrefs();
    const sel = $('selectTtsVoice');
    const rateSel = $('selectTtsRate');
    const pitchSel = $('selectTtsPitch');
    const nearestRate = TTS_RATE_STEPS.reduce((best, s) =>
      Math.abs(s - (Number(ttsPrefs.rate) || 1.0)) < Math.abs(best - (Number(ttsPrefs.rate) || 1.0)) ? s : best,
      1.0
    );
    ttsPrefs.rate = nearestRate;
    if (rateSel) rateSel.value = String(nearestRate);
    if (pitchSel) pitchSel.value = String(ttsPrefs.pitch || 1.0);
    if ($('btnAudioPlayerRate')) $('btnAudioPlayerRate').textContent = formatRateLabel(nearestRate);

    if (!sel) return;
    const voices = await discoverItalianVoices();
    const hasOpenAi = aiSettings.mode === 'byok' && aiSettings.provider === 'openai' && Boolean(aiSettings.apiKey);
    let opts = `<option value="auto">Predefinita Android / Google (Naturale)</option>`;
    if (hasOpenAi) {
      opts += `<option value="openai_neural">OpenAI HD Neurale (Voce Onyx)</option>`;
    }
    voices.forEach((v) => {
      opts += `<option value="${escapeHtml(v.voiceURI)}">${escapeHtml(v.name)} (${escapeHtml(v.lang)})</option>`;
    });
    sel.innerHTML = opts;
    if ([...sel.options].some((o) => o.value === ttsPrefs.voiceUri)) {
      sel.value = ttsPrefs.voiceUri;
    } else {
      sel.value = 'auto';
    }
  }

  function pickBestItalianVoice() {
    if (!cachedItalianVoices.length) return null;
    const scoreVoice = (v) => {
      const id = `${v.name || ''} ${v.voiceURI || ''}`.toLowerCase();
      let s = 0;
      if (/neural|natural|wavenet|chirp|enhanced|premium/.test(id)) s += 50;
      if (/network|online|google/.test(id)) s += 30;
      if (/it-it-x-it[a-z]-network/.test(id)) s += 25;
      if (/local|compact/.test(id)) s -= 15;
      if (/^it-it$/i.test(v.lang || '')) s += 10;
      return s;
    };
    return [...cachedItalianVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] || null;
  }

  function cleanTextForSpeech(rawText) {
    const romanMap = {
      XXI: '21', XX: '20', XIX: '19', XVIII: '18', XVII: '17', XVI: '16', XV: '15',
      XIV: '14', XIII: '13', XII: '12', XI: '11', X: '10', IX: '9', VIII: '8',
      VII: '7', VI: '6', V: '5', IV: '4', III: '3', II: '2', I: '1'
    };
    return String(rawText || '')
      .replace(/\*\*/g, '')
      .replace(/\bN\.E\.S\.C\.?/gi, 'Nesc')
      .replace(/\b(XXI|XX|XIX|XVIII|XVII|XVI|XV|XIV|XIII|XII|XI|X|IX|VIII|VII|VI|V|IV|III|II|I)\s*[•·—-]\s*/g, (_, r) => `${romanMap[r] || r}, `)
      .replace(/\b(13|14|16|19)\/(1|4|5|7)\b/g, '$1 su $2')
      .replace(/\b(11|22|33)\/(2|4|6)\b/g, '$1 su $2')
      .replace(/(\d+)\s*%/g, '$1 per cento')
      .replace(/(\d+)\s*×\s*(\d+)/g, '$1 per $2')
      .replace(/\b(\d{1,2})h\b/gi, '$1 ore')
      .replace(/\b(\d{1,3})\s*[–-]\s*(\d{1,3})\b/g, 'da $1 a $2')
      .replace(/\s*[•·|→]\s*/g, ', ')
      .replace(/\s+—\s+/g, ', ')
      .replace(/:\s+/g, ', ')
      .replace(/[^\p{L}\p{N}\s.,;:!?'"()\-/%]/gu, ' ')
      .replace(/\r?\n+/g, '. ')
      .replace(/(^|[.,;:!?()])\s*(\d{1,2})\.\s+/g, '$1 $2, ')
      .replace(/([^\s.,;:!?()])\s+(\d{1,2})\.\s+/g, '$1, $2, ')
      .replace(/\s+/g, ' ')
      .replace(/,\s*,+/g, ',')
      .replace(/\.\s*\.+/g, '.')
      .replace(/,\s*\./g, '.')
      .trim();
  }

  function splitTextIntoSpeechChunks(cleanText) {
    const rawParts = cleanText.match(/[^.!?]+[.!?]*/g) || [cleanText];
    const chunks = [];
    let buffer = '';
    for (const part of rawParts) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      if (buffer && (buffer.length + trimmed.length + 1) > 135) {
        chunks.push(buffer);
        buffer = trimmed;
      } else {
        buffer = buffer ? `${buffer} ${trimmed}` : trimmed;
      }
    }
    if (buffer) chunks.push(buffer);
    return chunks.length ? chunks : [cleanText];
  }

  function updateAudioMiniPlayerUi() {
    const bar = $('nescAudioPlayer');
    if (!bar) return;
    if (ttsState === 'idle') {
      bar.classList.add('hidden');
      bar.classList.remove('is-paused');
      return;
    }
    bar.classList.remove('hidden');
    bar.classList.toggle('is-paused', ttsState === 'paused');

    const playBtn = $('btnAudioPlayerPlay');
    const pauseBtn = $('btnAudioPlayerPause');
    if (playBtn) playBtn.classList.toggle('is-active', ttsState === 'playing');
    if (pauseBtn) pauseBtn.classList.toggle('is-active', ttsState === 'paused');

    if ($('btnAudioPlayerRate')) {
      $('btnAudioPlayerRate').textContent = formatRateLabel(ttsPrefs.rate);
    }

    const total = Math.max(1, ttsChunks.length);
    const cur = Math.min(ttsChunkIndex + 1, total);
    const statusTxt = ttsState === 'paused'
      ? `IN PAUSA • ${ttsEngineLabel}`
      : `VOCE NESC • ${ttsEngineLabel}`;
    if ($('audioPlayerStatus')) $('audioPlayerStatus').textContent = statusTxt;

    const previewSrc = ttsChunks[ttsChunkIndex] || ttsFullCleanText || 'Lettura responso...';
    if ($('audioPlayerPreview')) $('audioPlayerPreview').textContent = previewSrc.slice(0, 90);

    const progFill = $('audioPlayerProgressFill');
    if (progFill) {
      let ratio = cur / total;
      if (activeNeuralAudio && activeNeuralAudio.duration > 0) {
        ratio = Math.min(1, Math.max(0, activeNeuralAudio.currentTime / activeNeuralAudio.duration));
      }
      progFill.style.transform = `scaleX(${ratio.toFixed(3)})`;
    }
  }

  async function haltCurrentAudioEngines(keepNeuralAudio = false) {
    const nativeTts = getNativeTtsPlugin();
    if (nativeTts) {
      try { await nativeTts.stop(); } catch (_) {}
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    if (activeNeuralAudio) {
      try { activeNeuralAudio.pause(); } catch (_) {}
      if (!keepNeuralAudio) {
        try { activeNeuralAudio.src = ''; } catch (_) {}
        if (activeNeuralUrl) {
          try { URL.revokeObjectURL(activeNeuralUrl); } catch (_) {}
          activeNeuralUrl = '';
        }
        activeNeuralAudio = null;
      }
    }
  }

  function stopSpeech() {
    ttsSessionId += 1;
    ttsState = 'idle';
    ttsChunks = [];
    ttsChunkIndex = 0;
    haltCurrentAudioEngines(false);
    if (activeTtsBtn) {
      activeTtsBtn.textContent = '🔊 Ascolta';
      activeTtsBtn = null;
    }
    updateAudioMiniPlayerUi();
  }

  async function pauseSpeech() {
    if (ttsState !== 'playing') return;
    ttsSessionId += 1;
    ttsState = 'paused';
    await haltCurrentAudioEngines(true);
    if (activeTtsBtn) activeTtsBtn.textContent = '▶ Riprendi';
    updateAudioMiniPlayerUi();
  }

  async function playFromCurrentChunk(mySession) {
    const nativeTts = getNativeTtsPlugin();
    const hasWebSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;
    const explicitVoice =
      ttsPrefs.voiceUri && ttsPrefs.voiceUri !== 'auto'
        ? cachedItalianVoices.find((v) => v.voiceURI === ttsPrefs.voiceUri) || null
        : pickBestItalianVoice();
    const rateVal = Number(ttsPrefs.rate) || 1.0;
    const pitchVal = Number(ttsPrefs.pitch) || 1.0;

    if (nativeTts) {
      ttsEngineLabel = 'IT-IT';
      updateAudioMiniPlayerUi();
      try {
        while (ttsChunkIndex < ttsChunks.length) {
          if (mySession !== ttsSessionId || ttsState !== 'playing') return;
          updateAudioMiniPlayerUi();
          const curChunk = ttsChunks[ttsChunkIndex];
          const opts = {
            text: curChunk,
            lang: 'it-IT',
            rate: rateVal,
            pitch: pitchVal,
            volume: 1.0,
            category: 'playback'
          };
          if (explicitVoice && typeof explicitVoice.index === 'number') {
            opts.voice = explicitVoice.index;
          }
          await nativeTts.speak(opts);
          if (mySession !== ttsSessionId || ttsState !== 'playing') return;
          ttsChunkIndex += 1;
          if (ttsChunkIndex < ttsChunks.length) {
            const pauseMs = /[.!?]$/.test(curChunk) ? 140 : 70;
            await new Promise((r) => setTimeout(r, pauseMs));
          }
        }
        if (mySession === ttsSessionId) stopSpeech();
      } catch (err) {
        if (mySession !== ttsSessionId) return;
        stopSpeech();
        showToast(`Errore voce Android: ${err?.message || 'voce italiana non disponibile'}`, 'err');
      }
      return;
    }

    if (!hasWebSpeech) {
      stopSpeech();
      showToast('Sintesi vocale non supportata in questo browser.', 'err');
      return;
    }

    ttsEngineLabel = 'IT-IT';
    updateAudioMiniPlayerUi();

    const speakNextWebChunk = () => {
      if (mySession !== ttsSessionId || ttsState !== 'playing') return;
      if (ttsChunkIndex >= ttsChunks.length) {
        stopSpeech();
        return;
      }
      updateAudioMiniPlayerUi();
      const utter = new SpeechSynthesisUtterance(ttsChunks[ttsChunkIndex]);
      utter.lang = 'it-IT';
      utter.rate = rateVal;
      utter.pitch = pitchVal;
      if (explicitVoice?.rawVoice) {
        utter.voice = explicitVoice.rawVoice;
      }
      utter.onend = () => {
        if (mySession !== ttsSessionId || ttsState !== 'playing') return;
        const doneChunk = ttsChunks[ttsChunkIndex] || '';
        ttsChunkIndex += 1;
        const pauseMs = /[.!?]$/.test(doneChunk) ? 140 : 70;
        setTimeout(speakNextWebChunk, pauseMs);
      };
      utter.onerror = () => {
        if (mySession !== ttsSessionId) return;
        stopSpeech();
      };
      window.speechSynthesis.speak(utter);
    };

    speakNextWebChunk();
  }

  async function resumeSpeech() {
    if (ttsState === 'playing') return;
    if (ttsState !== 'paused') return;

    ttsState = 'playing';
    if (activeTtsBtn) activeTtsBtn.textContent = '⏹ Stop';

    if (activeNeuralAudio) {
      activeNeuralAudio.playbackRate = Number(ttsPrefs.rate) || 1.0;
      updateAudioMiniPlayerUi();
      try {
        await activeNeuralAudio.play();
      } catch (_) {
        stopSpeech();
      }
      return;
    }

    const mySession = ++ttsSessionId;
    updateAudioMiniPlayerUi();
    await playFromCurrentChunk(mySession);
  }

  async function changeSpeechRate(nextRate) {
    ttsPrefs.rate = nextRate;
    if ($('selectTtsRate')) $('selectTtsRate').value = String(nextRate);
    if ($('btnAudioPlayerRate')) $('btnAudioPlayerRate').textContent = formatRateLabel(nextRate);
    saveTtsPrefs();

    if (ttsState === 'idle') return;

    if (activeNeuralAudio) {
      activeNeuralAudio.playbackRate = nextRate;
      updateAudioMiniPlayerUi();
      return;
    }

    if (ttsState === 'playing') {
      const mySession = ++ttsSessionId;
      await haltCurrentAudioEngines(true);
      await new Promise((r) => setTimeout(r, 45));
      if (mySession !== ttsSessionId || ttsState !== 'playing') return;
      updateAudioMiniPlayerUi();
      await playFromCurrentChunk(mySession);
    } else {
      updateAudioMiniPlayerUi();
    }
  }

  async function speakWithOpenAiNeural(cleanText, btnEl, mySession) {
    ttsEngineLabel = 'HD ONYX';
    ttsState = 'playing';
    if (btnEl) {
      activeTtsBtn = btnEl;
      btnEl.textContent = '⏹ Stop';
    }
    updateAudioMiniPlayerUi();
    const res = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${aiSettings.apiKey}`
      },
      body: JSON.stringify({
        model: 'tts-1',
        voice: 'onyx',
        input: cleanText.slice(0, 4000),
        speed: 1.0
      })
    });
    if (mySession !== ttsSessionId) return;
    if (!res.ok) throw new Error('OpenAI TTS non disponibile');
    const blob = await res.blob();
    if (mySession !== ttsSessionId) return;
    const url = URL.createObjectURL(blob);
    activeNeuralUrl = url;
    const audio = new Audio(url);
    audio.playbackRate = Number(ttsPrefs.rate) || 1.0;
    activeNeuralAudio = audio;
    audio.ontimeupdate = () => {
      if (mySession === ttsSessionId) updateAudioMiniPlayerUi();
    };
    audio.onended = () => {
      if (mySession === ttsSessionId) stopSpeech();
    };
    audio.onerror = () => {
      if (mySession === ttsSessionId) stopSpeech();
    };
    await audio.play();
  }

  async function speakItalianText(rawText, btnEl) {
    // Clicking the same card button toggles Pause/Resume or Stop cleanly
    if (activeTtsBtn && activeTtsBtn === btnEl && ttsState === 'playing') {
      stopSpeech();
      return;
    }
    if (activeTtsBtn && activeTtsBtn === btnEl && ttsState === 'paused') {
      await resumeSpeech();
      return;
    }

    const clean = cleanTextForSpeech(rawText);
    if (!clean) {
      showToast('Nessun testo disponibile da leggere.', 'err');
      return;
    }

    // Start fresh session safely (await stopping any previous engine first)
    const mySession = ++ttsSessionId;
    await haltCurrentAudioEngines(false);
    if (mySession !== ttsSessionId) return;

    if (activeTtsBtn && activeTtsBtn !== btnEl) {
      activeTtsBtn.textContent = '🔊 Ascolta';
    }
    activeTtsBtn = btnEl || null;
    if (activeTtsBtn) activeTtsBtn.textContent = '⏹ Stop';

    ttsFullCleanText = clean;
    ttsChunks = splitTextIntoSpeechChunks(clean);
    ttsChunkIndex = 0;
    ttsState = 'playing';

    if (
      ttsPrefs.voiceUri === 'openai_neural' &&
      aiSettings.mode === 'byok' &&
      aiSettings.provider === 'openai' &&
      aiSettings.apiKey
    ) {
      try {
        await speakWithOpenAiNeural(clean, btnEl, mySession);
        return;
      } catch (_) {
        if (mySession !== ttsSessionId) return;
      }
    }

    await playFromCurrentChunk(mySession);
  }

  function isVerdictBlockTitle(titleStr) {
    return /verdetto|mossa|cosa\s+fare|contromossa|linea\s+di\s+condotta|piano\s+di\s+guerra|direttiva|risposte\s+pronte|taglio\s+immediato/i.test(
      String(titleStr || '')
    );
  }

  function renderNescBlocks(container, blocks) {
    if (!container) return;
    container.innerHTML = blocks
      .map((b, idx) => {
        const isVerdict = isVerdictBlockTitle(b.title) || (blocks.length > 1 && idx === blocks.length - 1);
        const linesHtml = b.lines
          .map((line) => {
            const formatted = formatRichLine(line);
            const isAlert = line.includes('⚠️') || line.includes('🔴');
            return isAlert
              ? `<p class="nesc-list-line"><span class="nesc-highlight-debt">${formatted}</span></p>`
              : `<p class="nesc-list-line">${formatted}</p>`;
          })
          .join('');
        return `<div class="nesc-block ${isVerdict ? 'nesc-verdict-block' : ''}">
          <div class="nesc-block-head-row">
            <div class="nesc-section-title">${escapeHtml(b.title)}</div>
          </div>
          ${linesHtml}
        </div>`;
      })
      .join('');
  }

  function renderPlainAiText(container, rawText) {
    if (!container) return;
    const safeText = sanitizeAiOutput(rawText);
    const cleaned = safeText.replace(/^#{1,6}\s*/gm, '');
    const paragraphs = cleaned.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

    container.innerHTML = paragraphs
      .map((chunk, idx) => {
        const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
        if (!lines.length) return '';
        const first = lines[0];
        const startsWithEmoji = /^(?:[\p{Emoji_Presentation}\p{Extended_Pictographic}]|\p{Emoji}\uFE0F)/u.test(first);
        const isVerdict = isVerdictBlockTitle(first) || (paragraphs.length > 1 && idx === paragraphs.length - 1);
        if (startsWithEmoji && lines.length > 1) {
          const rest = lines
            .slice(1)
            .map((l) => {
              const formatted = formatRichLine(l);
              const isAlert = l.includes('⚠️') || l.includes('🔴');
              return isAlert
                ? `<p class="nesc-list-line"><span class="nesc-highlight-debt">${formatted}</span></p>`
                : `<p class="nesc-list-line">${formatted}</p>`;
            })
            .join('');
          return `<div class="nesc-block ${isVerdict ? 'nesc-verdict-block' : ''}">
            <div class="nesc-block-head-row">
              <div class="nesc-section-title">${escapeHtml(first.replace(/\*\*/g, ''))}</div>
            </div>
            ${rest}
          </div>`;
        }
        return `<div class="nesc-block ${isVerdict ? 'nesc-verdict-block' : ''}">${lines
          .map((l) => {
            const formatted = formatRichLine(l);
            const isAlert = l.includes('⚠️') || l.includes('🔴');
            return isAlert
              ? `<p class="nesc-list-line"><span class="nesc-highlight-debt">${formatted}</span></p>`
              : `<p class="nesc-list-line">${formatted}</p>`;
          })
          .join('')}</div>`;
      })
      .join('');
  }

  function renderAiLoadingState(container, label = 'Nesc AI sta elaborando il responso...') {
    if (!container) return;
    container.innerHTML = `
      <div class="nesc-ai-terminal-loader">
        <div class="nesc-term-head">
          <span>⚡ ${escapeHtml(label)}</span>
          <span>DECODING</span>
        </div>
        <div class="nesc-term-bar"><div class="nesc-term-bar-fill"></div></div>
        <div class="nesc-v2-skel-lines" aria-hidden="true">
          <div class="nesc-v2-skel-line w-90"></div>
          <div class="nesc-v2-skel-line w-75"></div>
          <div class="nesc-v2-skel-line w-60"></div>
        </div>
      </div>`;
  }

  function applyTheme(themeId) {
    const found = PIXEL_THEMES.find((t) => t.id === themeId) || PIXEL_THEMES[0];
    document.documentElement.setAttribute('data-theme', found.id);
    const meta = $('metaThemeColor');
    if (meta) meta.setAttribute('content', found.meta);
    if ($('settingsThemeBadge')) $('settingsThemeBadge').textContent = found.name;

    document.querySelectorAll('.pixel-theme-card').forEach((card) => {
      card.classList.toggle('active', card.dataset.themePick === found.id);
    });

    try {
      if (window.NescAuthSync && NescAuthSync.persistSet) NescAuthSync.persistSet(STORAGE_THEME_KEY, found.id);
      else localStorage.setItem(STORAGE_THEME_KEY, found.id);
    } catch (_) {}
  }

  function renderPixelThemesGrid() {
    const pixelHost = $('pixelThemesGridPixel');
    const cyberHost = $('pixelThemesGridCyber');
    const lightHost = $('pixelThemesGridLight');
    const psyHost = $('pixelThemesGridPsy');
    if (!pixelHost && !cyberHost && !lightHost && !psyHost) return;
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';

    const buildCardHtml = (t) => `
      <button type="button" class="pixel-theme-card ${t.id === cur ? 'active' : ''}" data-theme-pick="${t.id}">
        <div class="theme-card-top-row">
          <div class="pixel-theme-swatches">
            ${t.swatches.map((hex) => `<span class="pixel-swatch-dot" style="background:${hex};"></span>`).join('')}
          </div>
          <span class="theme-glitch-tag" style="color:${t.swatches[1]};border-color:${t.swatches[1]}55;">${escapeHtml(t.tag)}</span>
        </div>
        ${t.group === 'cyber' || t.group === 'psy' ? `<div class="theme-glitch-preview demo-${t.id}" style="color:${t.swatches[1]};" data-text="NESC // ${escapeHtml(t.tag)}">NESC // ${escapeHtml(t.tag)}</div>` : ''}
        <div class="pixel-theme-name">${escapeHtml(t.name)}</div>
        <div class="pixel-theme-sub">${escapeHtml(t.sub)}</div>
      </button>`;

    if (pixelHost) {
      pixelHost.innerHTML = PIXEL_THEMES.filter((t) => t.group === 'pixel').map(buildCardHtml).join('');
    }
    if (cyberHost) {
      cyberHost.innerHTML = PIXEL_THEMES.filter((t) => t.group === 'cyber').map(buildCardHtml).join('');
    }
    if (lightHost) {
      lightHost.innerHTML = PIXEL_THEMES.filter((t) => t.group === 'light').map(buildCardHtml).join('');
    }
    if (psyHost) {
      psyHost.innerHTML = PIXEL_THEMES.filter((t) => t.group === 'psy').map(buildCardHtml).join('');
    }

    const themeCats = { pixel: 'themeCatPixel', cyber: 'themeCatCyber', light: 'themeCatLight', psy: 'themeCatPsy' };
    document.querySelectorAll('#themesCategoryTabs [data-theme-cat]').forEach((tabBtn) => {
      if (tabBtn.dataset.boundCat) return;
      tabBtn.dataset.boundCat = '1';
      tabBtn.addEventListener('click', () => {
        const cat = tabBtn.dataset.themeCat;
        document.querySelectorAll('#themesCategoryTabs [data-theme-cat]').forEach((b) => b.classList.toggle('active', b === tabBtn));
        Object.entries(themeCats).forEach(([k, paneId]) => {
          $(paneId)?.classList.toggle('hidden', k !== cat);
        });
      });
    });

    document.querySelectorAll('[data-theme-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyTheme(btn.dataset.themePick);
        showToast(`Tema "${PIXEL_THEMES.find((x) => x.id === btn.dataset.themePick)?.name || ''}" applicato.`, 'ok');
      });
    });
  }

  function initTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      applyTheme(saved || 'dark');
    } catch (_) {
      applyTheme('dark');
    }
    renderPixelThemesGrid();
  }

  let semaforoState = { year: new Date().getFullYear(), month: new Date().getMonth() + 1 };
  let bioDaysCount = 14;

  let anno12SelectedMonth = null;
  let anno12Filter = 'all';

  function renderAnno12View(explicitYear) {
    if (!NescEngine?.buildAnnual12Months) return;
    const inp = $('inputAnno12Year');
    const y = Number(explicitYear || inp?.value) || new Date().getFullYear();
    if (inp) inp.value = y;
    const res = NescEngine.buildAnnual12Months(currentProfile, y);
    if ($('anno12YearBadge')) $('anno12YearBadge').textContent = `${res.year} • AP ${res.personalYear}`;

    const nowDate = new Date();
    const isCurYear = y === nowDate.getFullYear();
    const curMonth = nowDate.getMonth() + 1;
    if (!anno12SelectedMonth || anno12SelectedMonth < 1 || anno12SelectedMonth > 12) {
      anno12SelectedMonth = isCurYear ? curMonth : (res.best[0]?.month || 1);
    }

    const matchesFilter = (m) => {
      if (anno12Filter === 'green') return m.score >= 68;
      if (anno12Filter === 'red') return m.score < 45;
      if (anno12Filter === 'debt') return Boolean(m.isDebt);
      return true;
    };

    const filterHost = $('anno12FilterChips');
    if (filterHost) {
      const filters = [
        { id: 'all', label: 'Tutti (12)' },
        { id: 'green', label: '🟢 Mesi Spinta' },
        { id: 'red', label: '🔴 Mesi Cautela' },
        { id: 'debt', label: '⚠️ Con Debiti' }
      ];
      filterHost.innerHTML = filters.map((f) => `
        <button type="button" class="m3-btn ${f.id === anno12Filter ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-a12-filter="${f.id}">${f.label}</button>
      `).join('');
      filterHost.querySelectorAll('[data-a12-filter]').forEach((b) => {
        b.addEventListener('click', () => {
          anno12Filter = b.getAttribute('data-a12-filter') || 'all';
          renderAnno12View(y);
        });
      });
    }

    if ($('anno12ChartHost')) {
      const w = 520, h = 190, barW = 28, gap = 12, startX = 24, baseY = 152;
      const bars = res.months.map((m, i) => {
        const x = startX + i * (barW + gap);
        const bh = Math.round((m.score / 100) * 116);
        const yPos = baseY - bh;
        const col = m.score >= 68 ? '#39ff88' : m.score < 45 ? '#ff3b5c' : '#ffc857';
        const isSel = m.month === anno12SelectedMonth;
        const isNow = isCurYear && m.month === curMonth;
        const op = matchesFilter(m) ? (isSel ? '0.96' : '0.72') : '0.18';
        const stroke = isSel ? '#ffffff' : isNow ? '#00f0ff' : col;
        const sw = isSel ? 2.2 : isNow ? 1.8 : 1;
        return `<g data-anno12-month="${m.month}" style="cursor:pointer;">
          <rect x="${x}" y="${yPos}" width="${barW}" height="${bh}" rx="4" fill="${col}" fill-opacity="${op}" stroke="${stroke}" stroke-width="${sw}"/>
          <text x="${x + barW / 2}" y="${yPos - 5}" text-anchor="middle" fill="${isSel ? '#ffffff' : '#eaf6ff'}" font-size="9" font-family="Roboto Mono, monospace">${m.score}</text>
          <text x="${x + barW / 2}" y="${baseY + 14}" text-anchor="middle" fill="${isNow ? '#00f0ff' : isSel ? '#ffffff' : '#94a3b8'}" font-weight="${isSel || isNow ? '700' : '400'}" font-size="9" font-family="Roboto Mono, monospace">${m.name}</text>
        </g>`;
      }).join('');
      $('anno12ChartHost').innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;min-width:340px;height:auto;background:rgba(6,8,16,0.65);border-radius:10px;border:1px solid var(--md-outline-variant);">${bars}</svg>`;
      $('anno12ChartHost').querySelectorAll('[data-anno12-month]').forEach((g) => {
        g.addEventListener('click', () => {
          anno12SelectedMonth = Number(g.getAttribute('data-anno12-month'));
          renderAnno12View(y);
        });
      });
    }

    const detailHost = $('anno12MonthDetail');
    if (detailHost) {
      const sel = res.months.find((m) => m.month === anno12SelectedMonth) || res.months[0];
      const fullMonths = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];
      const numVal = parseInt(String(sel.label || '').replace(/\D+/g, ''), 10) || 1;
      const meaning = NescEngine.getMeaningForNumber ? NescEngine.getMeaningForNumber(numVal) : null;
      const arcana = NescEngine.getArcanaForNumber ? NescEngine.getArcanaForNumber(numVal) : '';
      const toneIcon = sel.score >= 68 ? '🟢' : sel.score < 45 ? '🔴' : '🟡';
      detailHost.innerHTML = `
        <div class="m3-helper-text">
          <strong>${toneIcon} ${fullMonths[sel.month - 1]} ${y}</strong> • <strong>${sel.score}%</strong> • ${escapeHtml(sel.label)}${sel.isDebt ? ' • ⚠️ Debito attivo' : ''}${arcana ? ` • Arcano: <strong>${escapeHtml(arcana)}</strong>` : ''}<br/>
          ${meaning?.doAction ? `✅ ${escapeHtml(meaning.doAction)}<br/>` : ''}
          ${meaning?.avoidAction ? `⛔ ${escapeHtml(meaning.avoidAction)}` : ''}
        </div>
        <div style="margin-top:0.5rem;">
          <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnAnno12ToSemaforo">📅 Apri Semaforo di ${fullMonths[sel.month - 1]}</button>
        </div>
      `;
      detailHost.querySelector('#btnAnno12ToSemaforo')?.addEventListener('click', () => {
        semaforoState.year = y;
        semaforoState.month = sel.month;
        semaforoSelectedIso = null;
        switchSubTab($('menu-calendario'), 'cal-semaforo', true);
        renderSemaforoView();
      });
    }

    if ($('anno12SummaryBox')) {
      const nowD = new Date();
      const curM = nowD.getMonth() + 1;
      const curMObj = res.months.find((m) => m.month === curM);
      const podium = [...res.months].sort((a, b) => b.score - a.score).slice(0, 3);
      const podiumTxt = podium.map((m, i) => `${i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'} <strong>${m.name}</strong> (${m.score}%)`).join(' · ');
      const worstTxt = res.worst.map((m) => `🔴 <strong>${m.name}</strong> (${m.score}%)`).join(' · ');
      const curTxt = curMObj ? `📍 <strong>Mese attuale (${curMObj.name}):</strong> ${curMObj.score}% — ${escapeHtml(curMObj.label)}` : '';
      $('anno12SummaryBox').innerHTML = `
        <div class="m3-helper-text" style="line-height:1.5;">
          ${curTxt ? `${curTxt}<br/>` : ''}
          <strong>Podio Top 3 Mesi:</strong> ${podiumTxt}<br/>
          <strong>Mese di massima cautela:</strong> ${worstTxt}
        </div>
      `;
    }

    const listHost = $('anno12MonthsList');
    if (listHost) {
      listHost.innerHTML = res.months.filter(matchesFilter).map((m) => `
        <button type="button" class="m3-btn ${m.month === anno12SelectedMonth ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-a12-pill="${m.month}">
          ${m.name} ${m.score}%
        </button>
      `).join('');
      listHost.querySelectorAll('[data-a12-pill]').forEach((b) => {
        b.addEventListener('click', () => {
          anno12SelectedMonth = Number(b.getAttribute('data-a12-pill'));
          renderAnno12View(y);
          scrollToOpenedPane($('anno12ChartHost'));
        });
      });
    }
  }

  let radar5Goal = 'balanced';

  const RADAR5_GOALS = [
    { id: 'balanced', label: 'Equilibrato', w: [1, 1, 1, 1, 1] },
    { id: 'money', label: '💼 Firme & Materia', w: [1.6, 1.0, 0.8, 1.8, 1.0] },
    { id: 'talk', label: '💬 Trattative', w: [0.8, 1.7, 1.7, 0.8, 1.0] },
    { id: 'defense', label: '🛡️ Tenuta', w: [0.7, 1.6, 0.9, 1.0, 1.8] }
  ];

  function renderRadar5View() {
    if (!NescEngine?.scoreDateAxes) return;
    const inpA = $('inputRadarDateA');
    const inpB = $('inputRadarDateB');
    const isoA = inpA?.value || todayIso();
    const isoB = inpB?.value || addDaysIso(todayIso(), 7);
    if (inpA && !inpA.value) inpA.value = isoA;
    if (inpB && !inpB.value) inpB.value = isoB;

    const presetsHost = $('radar5Presets');
    if (presetsHost && !presetsHost.dataset.boundRadarPresets) {
      presetsHost.dataset.boundRadarPresets = '1';
      presetsHost.querySelectorAll('[data-radar-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = btn.getAttribute('data-radar-preset');
          const t = todayIso();
          if (p === 'today-tmr') {
            if ($('inputRadarDateA')) $('inputRadarDateA').value = t;
            if ($('inputRadarDateB')) $('inputRadarDateB').value = addDaysIso(t, 1);
          } else if (p === 'today-7') {
            if ($('inputRadarDateA')) $('inputRadarDateA').value = t;
            if ($('inputRadarDateB')) $('inputRadarDateB').value = addDaysIso(t, 7);
          } else if (p === 'today-14') {
            if ($('inputRadarDateA')) $('inputRadarDateA').value = t;
            if ($('inputRadarDateB')) $('inputRadarDateB').value = addDaysIso(t, 14);
          } else if (p === 'swap') {
            const curA = $('inputRadarDateA')?.value || t;
            const curB = $('inputRadarDateB')?.value || addDaysIso(t, 7);
            if ($('inputRadarDateA')) $('inputRadarDateA').value = curB;
            if ($('inputRadarDateB')) $('inputRadarDateB').value = curA;
          }
          renderRadar5View();
        });
      });
    }

    const goalChipsHost = $('radar5GoalChips');
    if (goalChipsHost) {
      goalChipsHost.innerHTML = RADAR5_GOALS.map((g) => `
        <button type="button" class="m3-btn ${g.id === radar5Goal ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-radar-goal="${g.id}">${g.label}</button>
      `).join('');
      goalChipsHost.querySelectorAll('[data-radar-goal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          radar5Goal = btn.getAttribute('data-radar-goal') || 'balanced';
          renderRadar5View();
        });
      });
    }

    const gDef = RADAR5_GOALS.find((g) => g.id === radar5Goal) || RADAR5_GOALS[0];
    const wSum = gDef.w.reduce((x, y) => x + y, 0);
    const a = NescEngine.scoreDateAxes(currentProfile, isoA);
    const b = NescEngine.scoreDateAxes(currentProfile, isoB);
    const avgA = Math.round(a.axes.reduce((acc, v, i) => acc + v * gDef.w[i], 0) / wSum);
    const avgB = Math.round(b.axes.reduce((acc, v, i) => acc + v * gDef.w[i], 0) / wSum);
    if ($('radar5WinnerBadge')) {
      $('radar5WinnerBadge').textContent = avgA >= avgB ? `Vince Data A (${avgA}%)` : `Vince Data B (${avgB}%)`;
    }

    const labels = ['Azione', 'Lucidità', 'Relazioni', 'Materia', 'Tenuta'];
    const cx = 150, cy = 140, R = 92;
    const pt = (idx, pct) => {
      const ang = (idx * 72 - 90) * Math.PI / 180;
      const rad = (pct / 100) * R;
      return `${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`;
    };
    const gridPolys = [25, 50, 75, 100].map((lv) => `<polygon points="${[0,1,2,3,4].map((i) => pt(i, lv)).join(' ')}" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>`).join('');
    const axisLines = [0,1,2,3,4].map((i) => {
      const [x, y] = pt(i, 100).split(',');
      const [lx, ly] = pt(i, 118).split(',');
      return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
        <text x="${lx}" y="${ly}" text-anchor="middle" fill="#eaf6ff" font-size="10" font-family="Roboto Mono, monospace">${labels[i]}</text>`;
    }).join('');
    const polyA = `<polygon points="${a.axes.map((v, i) => pt(i, v)).join(' ')}" fill="rgba(0,240,255,0.22)" stroke="#00f0ff" stroke-width="2.2"/>`;
    const polyB = `<polygon points="${b.axes.map((v, i) => pt(i, v)).join(' ')}" fill="rgba(255,43,214,0.18)" stroke="#ff2bd6" stroke-width="2.2"/>`;

    if ($('radar5ChartHost')) {
      $('radar5ChartHost').innerHTML = `<svg viewBox="0 0 300 280" style="width:100%;max-width:300px;height:auto;background:rgba(6,8,16,0.65);border-radius:12px;border:1px solid var(--md-outline-variant);">${gridPolys}${axisLines}${polyB}${polyA}</svg>`;
    }
    if ($('radar5SummaryBox')) {
      const winIsA = avgA >= avgB;
      const winIso = winIsA ? isoA : isoB;
      const winAxes = winIsA ? a.axes : b.axes;
      const winLabel = winIsA ? `Data A (${a.dateIt})` : `Data B (${b.dateIt})`;
      let bestIdx = 0, weakIdx = 0;
      winAxes.forEach((v, idx) => {
        if (v > winAxes[bestIdx]) bestIdx = idx;
        if (v < winAxes[weakIdx]) weakIdx = idx;
      });
      const moonA = NescEngine.calculateMoonPhase ? NescEngine.calculateMoonPhase(isoA) : null;
      const moonB = NescEngine.calculateMoonPhase ? NescEngine.calculateMoonPhase(isoB) : null;
      const dayA = currentProfile && NescEngine.calculateDay ? NescEngine.calculateDay(currentProfile, isoA) : null;
      const dayB = currentProfile && NescEngine.calculateDay ? NescEngine.calculateDay(currentProfile, isoB) : null;

      const barsHtml = labels.map((lb, i) => {
        const va = a.axes[i], vb = b.axes[i];
        const diff = va - vb;
        const diffTxt = diff === 0 ? '=' : diff > 0 ? `+${diff}% A` : `+${Math.abs(diff)}% B`;
        const diffCol = diff === 0 ? '#94a3b8' : diff > 0 ? '#00f0ff' : '#ff2bd6';
        return `<div style="margin-bottom:0.55rem;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;font-size:0.86rem;margin-bottom:0.2rem;">
            <strong>${lb}</strong>
            <span><span style="color:#00f0ff;font-weight:700;">${va}%</span> vs <span style="color:#ff2bd6;font-weight:700;">${vb}%</span> <span style="color:${diffCol};font-size:0.78rem;margin-left:0.3rem;">(${diffTxt})</span></span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.35rem;">
            <div class="nesc-v2-bar-track"><div class="nesc-v2-bar-fill" style="width:${va}%;background:#00f0ff;"></div></div>
            <div class="nesc-v2-bar-track"><div class="nesc-v2-bar-fill" style="width:${vb}%;background:#ff2bd6;"></div></div>
          </div>
        </div>`;
      }).join('');

      $('radar5SummaryBox').innerHTML = `
        <div class="m3-surface-box" style="margin-bottom:0.75rem;">
          <div style="font-size:0.88rem;line-height:1.45;">
            🏆 <strong>Vince ${escapeHtml(winLabel)}</strong> (${Math.max(avgA, avgB)}% vs ${Math.min(avgA, avgB)}%)<br/>
            🚀 Asse più forte: <strong>${labels[bestIdx]} (${winAxes[bestIdx]}%)</strong> · ⚠️ Punto debole: <strong>${labels[weakIdx]} (${winAxes[weakIdx]}%)</strong>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:0.55rem;margin-bottom:0.85rem;">
          <div class="m3-surface-box" style="border-color:rgba(0,240,255,0.35);">
            <div class="nesc-v2-overline" style="color:#00f0ff;">Data A • ${escapeHtml(a.dateIt)}</div>
            <div style="font-size:0.86rem;">GP: <strong>${escapeHtml(dayA?.personalDay?.label || '—')}</strong> · 🌙 ${moonA ? `${moonA.illumination}%` : '—'}</div>
            ${a.isDebt ? '<div style="color:#ff3b5c;font-size:0.8rem;font-weight:700;margin-top:0.2rem;">⚠️ Debito Karmico attivo</div>' : '<div style="color:#39ff88;font-size:0.8rem;margin-top:0.2rem;">✓ Nessun debito</div>'}
          </div>
          <div class="m3-surface-box" style="border-color:rgba(255,43,214,0.35);">
            <div class="nesc-v2-overline" style="color:#ff2bd6;">Data B • ${escapeHtml(b.dateIt)}</div>
            <div style="font-size:0.86rem;">GP: <strong>${escapeHtml(dayB?.personalDay?.label || '—')}</strong> · 🌙 ${moonB ? `${moonB.illumination}%` : '—'}</div>
            ${b.isDebt ? '<div style="color:#ff3b5c;font-size:0.8rem;font-weight:700;margin-top:0.2rem;">⚠️ Debito Karmico attivo</div>' : '<div style="color:#39ff88;font-size:0.8rem;margin-top:0.2rem;">✓ Nessun debito</div>'}
          </div>
        </div>
        ${barsHtml}
        <div style="margin-top:0.65rem;">
          <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnRadarWinToOre" data-ore-iso="${escapeHtml(winIso)}">🕒 Vedi Ore Planetarie della data vincente (${escapeHtml(winIsA ? a.dateIt : b.dateIt)})</button>
        </div>
      `;
      $('radar5SummaryBox').querySelector('#btnRadarWinToOre')?.addEventListener('click', (e) => {
        const tIso = e.currentTarget.getAttribute('data-ore-iso');
        if (!tIso) return;
        if ($('inputOreDate')) $('inputOreDate').value = tIso;
        oreSelectedHour = null;
        switchSubTab($('menu-calendario'), 'cal-ore', true);
        renderPlanetaryHoursView(tIso);
      });
    }
  }

  function renderPicchiView(explicitIso) {
    if (!NescEngine?.buildLifeTimeline) return;
    const inp = $('inputPicchiDate');
    const targetIso = explicitIso || (inp?.value ? inp.value : todayIso());
    if (inp && !inp.value) inp.value = targetIso;

    if ($('picchiFeatureCard') && window.NescTarotArt?.renderTempoFeatureCardSvg) {
      $('picchiFeatureCard').innerHTML = NescTarotArt.renderTempoFeatureCardSvg('picchi', '4 PICCHI');
    }
    if (!currentProfile) {
      if ($('picchiAgeBadge')) $('picchiAgeBadge').textContent = 'PROFILO RICHIESTO';
      if ($('picchiChartHost')) $('picchiChartHost').innerHTML = '';
      if ($('picchiSummaryBox')) $('picchiSummaryBox').innerHTML = '<div class="m3-helper-text">Inserisci nome e data di nascita in Identità per generare la timeline dei Picchi.</div>';
      return;
    }

    const res = NescEngine.buildLifeTimeline(currentProfile, targetIso);
    if (!res) return;
    if ($('picchiAgeBadge')) $('picchiAgeBadge').textContent = `Età ${res.age} • Picco ${res.activePinnacle?.num?.value || ''}`;
    const nextSwitchBtn = $('btnPicchiNextSwitch');
    if (nextSwitchBtn) {
      nextSwitchBtn.disabled = !res.nextSwitchAge;
      nextSwitchBtn.onclick = () => {
        if (!res.nextSwitchAge || !currentProfile?.birth) return;
        const swYear = currentProfile.birth.year + res.nextSwitchAge;
        const swIso = `${swYear}-${String(currentProfile.birth.month).padStart(2, '0')}-${String(currentProfile.birth.day).padStart(2, '0')}`;
        if ($('inputPicchiDate')) $('inputPicchiDate').value = swIso;
        renderPicchiView(swIso);
      };
    }

    const w = 520, h = 175, padX = 24, maxAge = 80;
    const toX = (age) => padX + (Math.min(maxAge, Math.max(0, age)) / maxAge) * (w - padX * 2);
    const colors = ['#00f0ff', '#ffc857', '#39ff88', '#ff2bd6'];
    const pBlocks = res.pinnacles.map((p, i) => {
      const x1 = toX(p.from);
      const x2 = toX(Math.min(maxAge, p.to));
      const bw = Math.max(12, x2 - x1);
      const y = 110 - (p.num.single * 7);
      const col = colors[i % colors.length];
      return `<rect x="${x1.toFixed(1)}" y="${y}" width="${bw.toFixed(1)}" height="${138 - y}" fill="${col}" fill-opacity="0.22" stroke="${col}" stroke-width="1.5"/>
        <text x="${(x1 + bw / 2).toFixed(1)}" y="${y - 5}" text-anchor="middle" fill="${col}" font-size="10" font-family="Roboto Mono, monospace">P${i + 1}:${p.num.value}</text>
        <text x="${x1.toFixed(1)}" y="155" fill="#94a3b8" font-size="8.5" font-family="Roboto Mono, monospace">${p.from}a</text>`;
    }).join('');
    const cx = toX(res.age);
    const cursor = `<line x1="${cx.toFixed(1)}" y1="16" x2="${cx.toFixed(1)}" y2="145" stroke="#ffffff" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="${cx.toFixed(1)}" cy="20" r="4" fill="#ff2bd6"/>`;

    if ($('picchiChartHost')) {
      $('picchiChartHost').innerHTML = `<div class="ch-scroll-x"><svg viewBox="0 0 ${w} ${h}" class="ch-svg ch-wide" style="background:rgba(6,8,16,0.65);border-radius:10px;border:1px solid var(--md-outline-variant);">${pBlocks}${cursor}</svg></div>`;
    }
    if ($('picchiSummaryBox')) {
      const p = res.activePinnacle;
      const ch = res.activeChallenge;
      const pVal = p?.num?.value;
      const chVal = ch?.value;
      const pMeaning = pVal && NescEngine.getMeaningForNumber ? NescEngine.getMeaningForNumber(pVal) : null;
      const pArcana = pVal && NescEngine.getArcanaForNumber ? NescEngine.getArcanaForNumber(pVal) : '';
      const chMeaning = chVal !== undefined && NescEngine.getMeaningForNumber ? NescEngine.getMeaningForNumber(chVal) : null;
      const yearsLeft = res.nextSwitchAge ? Math.max(0, res.nextSwitchAge - res.age) : null;
      const nextTxt = res.nextSwitchAge
        ? `Prossima svolta a <strong>${res.nextSwitchAge} anni</strong> (tra <strong>${yearsLeft} anni</strong>).`
        : 'Sei nell’ultimo grande Picco evolutivo.';

      const pinnaclesListHtml = (res.pinnacles || []).map((pk, idx) => {
        const isAct = p && pk.from === p.from && pk.to === p.to;
        const col = colors[idx % colors.length];
        const chItem = res.challenges?.[idx];
        const chInfo = chItem && NescEngine.getMeaningForNumber ? NescEngine.getMeaningForNumber(chItem.value) : null;
        return `<div class="m3-surface-box" style="margin-bottom:0.45rem;${isAct ? `border-color:${col};box-shadow:0 0 12px ${col}26;` : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
            <strong style="color:${col};font-size:0.9rem;">Picco ${idx + 1} (${pk.from}–${pk.to >= 100 ? '100+' : pk.to} anni)</strong>
            <span class="m3-badge-tonal" style="${isAct ? `color:${col};border-color:${col}66;` : ''}">${isAct ? 'ATTIVO ORA • ' : ''}N° ${pk.num.value}${chItem ? ` · Sfida ${chItem.value}` : ''}</span>
          </div>
          ${chInfo?.risk || chInfo?.short ? `<div class="m3-helper-text" style="margin-top:0.25rem;font-size:0.78rem;">⚡ Sfida ${chItem.value}: ${escapeHtml(chInfo.risk || chInfo.short)}</div>` : ''}
        </div>`;
      }).join('');

      $('picchiSummaryBox').innerHTML = `
        <div class="m3-surface-box" style="margin-bottom:0.75rem;">
          <div style="font-size:0.88rem;line-height:1.48;">
            📅 <strong>${escapeHtml(res.dateIt)}</strong> (Età <strong>${res.age} anni</strong>) · ${nextTxt}<br/>
            🏔️ <strong>Picco attivo ${pVal || '-'}:</strong> ${pArcana ? `${escapeHtml(pArcana)} — ` : ''}${escapeHtml(pMeaning?.favor || '')}<br/>
            ⚡ <strong>Sfida attiva ${chVal ?? '-'}:</strong> ${escapeHtml(chMeaning?.risk || chMeaning?.short || 'Prova strutturale della fase.')}
          </div>
        </div>
        <div class="nesc-v2-overline" style="margin-bottom:0.4rem;">Mappa Completa dei 4 Picchi</div>
        ${pinnaclesListHtml}
      `;
    }
  }

  function renderTempoOverviewCharts() {
    const host = $('tempoOverviewCharts');
    if (!host || !window.NescEngine) return;
    const today = todayIso();
    const curHour = new Date().getHours();
    const tc = window.NescTileCache;
    const tempoCacheKey = tc ? `tempo|${tc.getProfileSig(currentProfile)}|${today}|${curHour}` : '';
    if (tc?.shouldSkip(host, tempoCacheKey)) return;
    const sem = NescEngine.buildMonthlyTrafficLight(currentProfile, Number(today.slice(0, 4)), Number(today.slice(5, 7)));
    const semToday = sem?.days?.find((d) => d.iso === today);
    const moon = NescEngine.calculateMoonPhase(today);
    const bio = currentProfile ? NescEngine.buildBiorhythms(currentProfile, today, 7) : null;
    const ore = NescEngine.buildPlanetaryHours(currentProfile, today);

    // 1) Indice Operativo di Oggi (0-100%)
    let score = 58;
    if (semToday?.level === 'green') score += 22;
    else if (semToday?.level === 'red') score -= 22;
    if (bio?.today) {
      const bioAvg = (bio.today.phys + bio.today.emot + bio.today.ment) / 3; // -100..100
      score += Math.round(bioAvg * 0.18);
    }
    if (['waxing_crescent', 'first_quarter', 'waxing_gibbous'].includes(moon.phaseKey)) score += 6;
    score = Math.max(12, Math.min(98, score));

    const ringColor = score >= 68 ? '#39ff88' : score < 45 ? '#ff3b5c' : '#00f0ff';
    const dashOffset = Math.round(314 - (score / 100) * 314);
    const pVal = bio?.today ? Math.round((bio.today.phys + 100) / 2) : 50;
    const eVal = bio?.today ? Math.round((bio.today.emot + 100) / 2) : 50;
    const mVal = bio?.today ? Math.round((bio.today.ment + 100) / 2) : 50;

    // 2) Quadrante 24 Ore Planetario
    const curH = new Date().getHours();
    const planetCol = {
      sole: '#ffc857',
      mercurio: '#00f0ff',
      venere: '#ff2bd6',
      giove: '#39ff88',
      marte: '#ff8a3d',
      luna: '#b9a3ff',
      saturno: '#94a3b8'
    };
    const slicesColors = ore.hours.map((h) => planetCol[h.planet.key] || '#00f0ff');
    const curSlot = ore.currentSlot;

    // 3) Onda Settimanale 7 Giorni & Radar 5 Assi di Oggi
    const weekPts = [];
    for (let i = 0; i < 7; i++) {
      const iso = addDaysIso(today, i);
      const ax = NescEngine.scoreDateAxes(currentProfile, iso);
      const avg = Math.round(ax.axes.reduce((a, b) => a + b, 0) / 5);
      weekPts.push({ iso, label: iso.slice(8, 10) + '/' + iso.slice(5, 7), val: avg, isDebt: ax.isDebt });
    }
    const weekAvg = Math.round(weekPts.reduce((a, b) => a + b.val, 0) / weekPts.length);
    const bestDay = weekPts.slice().sort((a, b) => b.val - a.val)[0];
    const todayAxes = NescEngine.scoreDateAxes(currentProfile, today)?.axes || [60, 55, 70, 50, 65];

    // 4) Semaforo del mese corrente
    const semDays = sem?.days || [];
    const greenCount = semDays.filter((d) => d.level === 'green').length;
    const redCount = semDays.filter((d) => d.level === 'red').length;
    const nextGreen = semDays.find((d) => d.iso >= today && d.level === 'green');
    const nextRed = semDays.find((d) => d.iso >= today && d.level === 'red');
    const fmtShortDate = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : '—');
    const semSample = semDays.filter((_, idx) => idx % 3 === 0).slice(0, 9);
    const semSampleVals = semSample.map((d) => (d.level === 'green' ? 3 : d.level === 'red' ? 1 : 2));
    const semSampleCols = semSample.map((d) => (d.level === 'green' ? '#39ff88' : d.level === 'red' ? '#ff3b5c' : '#00f0ff'));

    const T = window.NescTiles;
    if (!T) return;

    const todayCalc = currentProfile && NescEngine.calculateDateNumbers ? NescEngine.calculateDateNumbers(currentProfile, today) : null;
    const gpVal = todayCalc?.personalDay?.single || todayCalc?.personalDay?.value;
    const gpPlanet = gpVal && NescEngine.getPlanetForNumber ? NescEngine.getPlanetForNumber(gpVal) : null;
    const pmTile = NescEngine.buildPlanetMoonSynthesis ? NescEngine.buildPlanetMoonSynthesis(currentProfile, today) : null;
    const resDot = pmTile?.resonance?.level === 'green' ? '🟢' : pmTile?.resonance?.level === 'red' ? '🔴' : '🟡';
    const statusLabel = score >= 68 ? 'SPINTA' : score < 45 ? 'CAUTELA' : 'REGIME';
    const tiles = [
      T.renderTileCard({
        overline: 'Sintesi Tempo Reale',
        title: 'Indice Operativo di Oggi',
        badge: `${score}% • ${statusLabel}`,
        accent: ringColor,
        active: score < 45 || score >= 68,
        data: { subtab: 'cal-giorno' },
        chartSvg: T.miniRing(score, ringColor),
        bars: [
          { label: 'Fisico', valueText: bio?.today ? `${bio.today.phys}%` : '—', pct: pVal, color: '#00f0ff' },
          { label: 'Emotivo', valueText: bio?.today ? `${bio.today.emot}%` : '—', pct: eVal, color: '#ff2bd6' },
          { label: 'Mentale', valueText: bio?.today ? `${bio.today.ment}%` : '—', pct: mVal, color: '#ffc857' }
        ]
      }),
      T.renderTileCard({
        overline: 'Orologio Planetario 24h',
        title: 'Quadrante di Oggi',
        badge: `${curSlot.planet.icon} Ora: ${curSlot.planet.name}`,
        accent: planetCol[curSlot.planet.key] || '#00f0ff',
        active: !(score < 45 || score >= 68),
        data: { subtab: 'cal-ore' },
        chartSvg: T.miniClock24(curH, slicesColors),
        lines: [
          `<strong>Fascia attiva (${escapeHtml(curSlot.label)}):</strong>`,
          `✅ ${escapeHtml(curSlot.planet.role)}`,
          `⛔ ${escapeHtml(curSlot.planet.avoid)}`
        ]
      }),
      T.renderTileCard({
        overline: 'Prossimi 7 Giorni',
        title: 'Onda & Finestra Tattica',
        badge: `Media ${weekAvg}%`,
        accent: '#00f0ff',
        data: { subtab: 'cal-tattica' },
        chartSvg: T.miniSparkline(weekPts.map((p) => p.val), '#00f0ff'),
        summaryHtml: `Picco migliore: <strong>${escapeHtml(bestDay?.label || '—')} (${bestDay?.val ?? 0}%)</strong>.<br/>Scansiona una finestra di date per firme, colloqui o lanci.`
      }),
      T.renderTileCard({
        overline: 'Semaforo & Cicli 12 Mesi',
        title: 'Semaforo Mensile',
        badge: `${greenCount}V · ${redCount}R`,
        accent: '#39ff88',
        data: { subtab: 'cal-semaforo' },
        chartSvg: T.miniBars(semSampleVals, semSampleCols),
        lines: [
          `Prossimo 🟢: <strong>${fmtShortDate(nextGreen?.iso)}</strong> · 🔴: <strong>${fmtShortDate(nextRed?.iso)}</strong>`,
          `Totale mese: <strong>${greenCount} verdi</strong> / ${redCount} rossi`
        ]
      }),
      T.renderTileCard({
        overline: 'Ciclo Lunare & Pianeti',
        title: 'Luna & Pianeti',
        badge: `🌙 ${moon.illumination}%${gpPlanet ? ` • ${gpPlanet.glyph}` : ''}`,
        accent: '#ffc857',
        data: { subtab: 'cal-luna' },
        chartSvg: T.miniMoon(moon.illumination, '#ffc857', gpPlanet?.glyph || '', gpPlanet?.color || '#00f0ff'),
        lines: [
          `<strong>${escapeHtml(moon.phaseName || 'Fase attiva')}</strong> (${moon.isWaxing ? 'Crescente' : 'Calante'})${gpPlanet ? ` • ${gpPlanet.name}` : ''}`,
          pmTile?.resonance ? `${resDot} ${escapeHtml(pmTile.resonance.label)}${gpPlanet ? ` • ${gpPlanet.elIcon} ${escapeHtml(gpPlanet.element)}` : ''}` : '',
          pmTile?.goldenHour ? `⏰ Ora d'Oro: <strong>${escapeHtml(pmTile.goldenHour.label)}</strong> (${escapeHtml(pmTile.goldenHour.planet.name)})` : ''
        ].filter(Boolean)
      }),
      T.renderTileCard({
        overline: 'Confronto & Picchi',
        title: 'Radar 5 Assi & Svolte',
        badge: '5 Assi',
        accent: '#b8a4ff',
        data: { subtab: 'cal-radar5' },
        chartSvg: T.miniRadar(todayAxes.map((v) => Math.max(1, Math.round(v / 11))), '#b8a4ff'),
        summaryHtml: `Confronta due date su <strong>5 assi operativi</strong> e verifica i 4 Picchi di vita.`
      }),
      T.renderTileCard({
        overline: 'Radar Karmico',
        title: 'Karmici & 3 Lame',
        badge: '3 Lame',
        accent: '#ff2bd6',
        data: { subtab: 'rad-karmic' },
        chartSvg: T.miniCards('3L', '#ff2bd6'),
        summaryHtml: `Verifica i <strong>numeri karmici attivi</strong> sulla data con stesa rapida a 3 Lame.`
      }),
      (() => {
        const nowD = new Date();
        const startY = new Date(nowD.getFullYear(), 0, 1);
        const endY = new Date(nowD.getFullYear() + 1, 0, 1);
        const yearPct = Math.max(1, Math.min(100, Math.round(((nowD - startY) / (endY - startY)) * 100)));
        return T.renderTileCard({
          overline: 'Ciclo Annuale',
          title: 'Anno Personale',
          badge: `AP ${todayCalc?.personalYear?.label || '—'} • ${yearPct}%`,
          accent: '#00f0ff',
          data: { subtab: 'cal-anno' },
          chartSvg: T.miniRing(yearPct, '#00f0ff', String(todayCalc?.personalYear?.label || 'AP')),
          summaryHtml: `<strong>${yearPct}% dell'anno</strong> trascorso · Tema portante dell'<strong>Anno Personale</strong>.`
        });
      })(),
      T.renderTileCard({
        overline: 'Onde Biologiche',
        title: 'Curva Bioritmi',
        badge: `${score}% Oggi`,
        accent: '#ff2bd6',
        data: { subtab: 'cal-bioritmi' },
        chartSvg: T.miniSparkline([pVal, eVal, mVal, score], '#ff2bd6'),
        summaryHtml: `Andamento <strong>Fisico, Emotivo e Mentale</strong> sui prossimi giorni.`
      }),
      T.renderTileCard({
        overline: 'Orizzonte Annuale',
        title: 'Panorama 12 Mesi',
        badge: '12 Mesi',
        accent: '#ffc857',
        data: { subtab: 'cal-anno12' },
        chartSvg: T.miniBars([6, 8, 5, 9, 7, 6, 8, 7, 9], ['#ffc857', '#39ff88', '#00f0ff', '#39ff88', '#ffc857', '#00f0ff', '#39ff88', '#ffc857', '#39ff88']),
        summaryHtml: `Mappa sintetica dei <strong>12 Mesi Personali</strong> e dei passaggi chiave.`
      }),
      T.renderTileCard({
        overline: 'Punti di Svolta',
        title: 'Linea Svolte & Picchi',
        badge: '4 Picchi',
        accent: '#39ff88',
        data: { subtab: 'cal-picchi' },
        chartSvg: T.miniSparkline([45, 72, 60, 88, 78, 92], '#39ff88'),
        summaryHtml: `Visualizza i <strong>4 Picchi e le 4 Sfide</strong> lungo la tua linea temporale.`
      }),
      T.renderTileCard({
        overline: 'Volta Celeste 360°',
        title: 'Mappa Stellare',
        badge: 'Live 360°',
        accent: '#00f0ff',
        data: { subtab: 'cal-cielo' },
        chartSvg: `<svg viewBox="0 0 104 104" aria-hidden="true">
          <g class="nesc-mini-orbit" style="transform-origin:52px 52px">
            <circle cx="52" cy="52" r="40" fill="none" stroke="rgba(0,240,255,0.28)" stroke-width="1.2" stroke-dasharray="4 4"/>
            <circle cx="52" cy="12" r="3" fill="#ffc857"/>
            <circle cx="88" cy="68" r="2.5" fill="#ff2bd6"/>
          </g>
          <polyline points="26,64 44,44 62,56 76,34" fill="none" stroke="#b8a4ff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="26" cy="64" r="2.5" fill="#ffffff" class="nesc-mini-pulse"/>
          <circle cx="44" cy="44" r="3.2" fill="#00f0ff" class="nesc-mini-pulse"/>
          <circle cx="62" cy="56" r="2.5" fill="#ffffff"/>
          <circle cx="76" cy="34" r="3.4" fill="#ffc857" class="nesc-mini-pulse"/>
        </svg>`,
        summaryHtml: `<span class="nerd-live-dot"></span><strong>93 stelle reali</strong>, 12 segni zodiacali, <strong>satelliti di Giove</strong> &amp; Deep Sky.`
      })
    ];

    host.innerHTML = `<div class="nesc-v2-hub">${tiles.join('')}</div>`;
    if (tc && tempoCacheKey) tc.mark(host, tempoCacheKey);
  }

  function renderRegistroOverviewTiles() {
    const host = $('registroOverviewTiles');
    const T = window.NescTiles;
    if (!host || !T) return;
    if (!currentProfile) {
      host.innerHTML = '';
      delete host.dataset.nescTileKey;
      return;
    }
    const tc = window.NescTileCache;
    const regCacheKey = tc ? `reg|${tc.getProfileSig(currentProfile)}|${todayIso()}|${tc.getHistorySig()}` : '';
    if (tc?.shouldSkip(host, regCacheKey)) return;

    const lp = currentProfile.lifePath;
    const exp = currentProfile.nameData.expression;
    const soul = currentProfile.nameData.soul;
    const pers = currentProfile.nameData.personality;
    const pillars = [lp, exp, soul, pers];
    const debts = pillars.filter((p) => p?.karmicDebt).length;

    const countsArr = [];
    const countsCols = [];
    const missingDigits = [];
    for (let n = 1; n <= 9; n++) {
      const len = (currentProfile.nameData.counts?.[n] || []).length;
      if (len === 0) missingDigits.push(n);
      countsArr.push(len);
      countsCols.push(len === 0 ? '#ff3b5c' : len >= 4 ? '#ffc857' : '#00f0ff');
    }
    const missingCount = missingDigits.length;
    const lastSyn = (window.NescAuthSync?.loadLocalHistory?.() || []).find((e) => e.type === 'sinastria');

    const age = currentProfile.birthDateStr && window.NescEngine?.getAgeOnDate
      ? NescEngine.getAgeOnDate(currentProfile.birthDateStr, todayIso())
      : 30;
    const todayCalc = window.NescEngine?.calculateDateNumbers ? NescEngine.calculateDateNumbers(currentProfile, todayIso()) : null;
    const gpToday = todayCalc?.personalDay?.label || '—';
    const apToday = todayCalc?.personalYear?.label || '—';
    const gpSingle = Number(todayCalc?.personalDay?.single || 0);
    const lpSingle = Number(lp?.single || 0);
    const isResonant = gpSingle && lpSingle && (gpSingle === lpSingle || gpSingle + lpSingle === 10);
    const resonanceTxt = todayCalc?.personalDay?.karmicDebt ? 'Attrito' : isResonant ? 'Sintonia' : 'Regime';
    const soulPct = Math.round(((Number(soul?.single || 5)) / 9) * 100);
    const persPct = Math.round(((Number(pers?.single || 5)) / 9) * 100);
    const cyclePts = Array.from({ length: 7 }, (_, i) => {
      const a = Math.max(0, age - 2 + i);
      const py = ((a + (lp?.value || 5)) % 9) || 9;
      return Math.round((py / 9) * 85 + 10);
    });

    const radarVals = pillars.map((p) => Math.max(1, Math.min(9, window.NescCharts?.single ? NescCharts.single(p?.value) : (Number(p?.value) || 5))));

    const tiles = [
      T.renderTileCard({
        overline: `Risonanza Oggi • ${resonanceTxt}`,
        title: 'Pilastri & Verdetto',
        badge: debts ? `${debts} Debiti` : `Cammino ${lp?.label || '—'}`,
        accent: debts ? '#ff3b5c' : '#00f0ff',
        active: debts > 0 || isResonant,
        data: { subtab: 'reg-pilastri' },
        chartSvg: T.miniRadar(radarVals, debts ? '#ff3b5c' : '#00f0ff'),
        bars: [
          { label: 'Anima (Int.)', valueText: escapeHtml(soul?.label || '—'), pct: soulPct, color: '#ff2bd6' },
          { label: 'Personalità (Est.)', valueText: escapeHtml(pers?.label || '—'), pct: persPct, color: '#00f0ff' }
        ]
      }),
      T.renderTileCard({
        overline: 'Lettere & Debiti',
        title: 'Matrice Pitagorica 1–9',
        badge: `${missingCount} Mancanti`,
        accent: missingCount > 0 ? '#ff3b5c' : '#39ff88',
        data: { subtab: 'reg-matrice' },
        chartSvg: T.miniBars(countsArr, countsCols),
        summaryHtml: missingCount > 0
          ? `Lezioni scoperte: <strong>∅ ${missingDigits.join(' · ')}</strong> nel nome.`
          : `Tutte le cifre <strong>1–9</strong> presenti nella matrice del nome.`
      }),
      T.renderTileCard({
        overline: 'Interrogazione & Date',
        title: 'Oracolo',
        badge: `Oggi GP ${gpToday}`,
        accent: '#39ff88',
        data: { subtab: 'ora-incrocio' },
        chartSvg: T.miniCards(String(gpToday), '#39ff88'),
        summaryHtml: `Incrocia una <strong>domanda mirata</strong> con il Giorno Personale <strong>${escapeHtml(gpToday)}</strong>.`
      }),
      T.renderTileCard({
        overline: 'Cicli Novennali',
        title: 'Mappa Vita 0–100',
        badge: `Età ${age}a • AP ${apToday}`,
        accent: '#ffc857',
        data: { subtab: 'reg-mappa' },
        chartSvg: T.miniSparkline(cyclePts, '#ffc857'),
        summaryHtml: `Posizione attuale a <strong>${age} anni</strong> (Anno Personale <strong>${escapeHtml(apToday)}</strong>).`
      }),
      T.renderTileCard({
        overline: 'Diagnostica & Griglie',
        title: 'Mappa Pitagorica',
        badge: 'Griglia 3×3',
        accent: '#b8a4ff',
        data: { subtab: 'reg-mappa-pitagorica' },
        chartSvg: T.miniRadar(radarVals, '#b8a4ff'),
        summaryHtml: `Frecce di forza, <strong>assi mancanti</strong> e vibrazione pitagorica della data.`
      }),
      T.renderTileCard({
        overline: '6 Grafici SVG',
        title: 'Telemetria & Grafici',
        badge: 'Live SVG',
        accent: '#00f0ff',
        data: { subtab: 'reg-grafici' },
        chartSvg: T.miniSparkline(cyclePts, '#00f0ff'),
        summaryHtml: `Curve animate di <strong>precisione, picchi e bilanciamento</strong> energetico.`
      }),
      T.renderTileCard({
        overline: 'Sinastria & Compatibilità',
        title: 'Incrocio a Due',
        badge: lastSyn ? 'Ultimo Incrocio' : '2 Profili',
        accent: '#ff2bd6',
        data: { subtab: 'reg-sinastria' },
        chartSvg: T.miniRing(74, '#ff2bd6', 'A+B'),
        summaryHtml: lastSyn
          ? `Ultimo: <strong>${escapeHtml(String(lastSyn.title || '').slice(0, 46))}</strong>`
          : `Confronta il tuo registro con un'altra persona per <strong>coppia, soci o lavoro</strong>.`
      })
    ];

    host.innerHTML = `<div class="nesc-v2-hub">${tiles.join('')}</div>`;
    if (tc && regCacheKey) tc.mark(host, regCacheKey);
  }

  let semaforoFilter = 'all';
  let semaforoSelectedIso = null;

  function renderSemaforoDayDetail(found) {
    const box = $('semaforoDayDetail');
    if (!box || !found) return;
    const icon = found.level === 'green' ? '🟢' : found.level === 'red' ? '🔴' : '🟡';
    const numStr = currentProfile ? found.pdLabel : found.guLabel;
    const numVal = parseInt(String(numStr || '1').split('/')[0], 10) || 1;
    const meaning = NescEngine?.getMeaningForNumber ? NescEngine.getMeaningForNumber(numVal) : null;
    const doLine = meaning?.doAction ? `<br/>✅ ${escapeHtml(meaning.doAction)}` : '';
    const avoidLine = meaning?.avoidAction ? `<br/>⛔ ${escapeHtml(meaning.avoidAction)}` : '';
    box.innerHTML = `
      <div class="m3-helper-text">
        <strong>${icon} ${escapeHtml(found.dateIt)}</strong> • ${currentProfile ? `Giorno Personale <strong>${escapeHtml(found.pdLabel)}</strong>` : `Giorno Universale <strong>${escapeHtml(found.guLabel)}</strong>`}<br/>
        ${escapeHtml(found.reason)}${doLine}${avoidLine}
      </div>
      <div class="bar-btns" style="margin-top:0.5rem;gap:0.45rem;flex-wrap:wrap;">
        <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnSemaforoToOre" data-ore-iso="${escapeHtml(found.iso)}">🕒 Ore Planetarie</button>
        <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-subtab="tar-taglio">🃏 Taglio Secco</button>
        <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-subtab="tav-pipeline">🧭 Tavolo 3 Livelli</button>
      </div>
    `;
    box.querySelector('#btnSemaforoToOre')?.addEventListener('click', (e) => {
      const targetIso = e.currentTarget.getAttribute('data-ore-iso');
      if (!targetIso) return;
      if ($('inputOreDate')) $('inputOreDate').value = targetIso;
      oreSelectedHour = null;
      switchSubTab($('menu-calendario'), 'cal-ore', true);
      renderPlanetaryHoursView(targetIso);
    });
  }

  function renderSemaforoView() {
    if (!NescEngine?.buildMonthlyTrafficLight) return;
    const res = NescEngine.buildMonthlyTrafficLight(currentProfile, semaforoState.year, semaforoState.month);
    const months = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];
    if ($('semaforoMonthLabel')) $('semaforoMonthLabel').textContent = `${months[res.month - 1]} ${res.year}`;
    if ($('semaforoSummaryBadge')) $('semaforoSummaryBadge').textContent = `🟢 ${res.greenCount} • 🔴 ${res.redCount}`;

    const todayStr = todayIso();
    if (!semaforoSelectedIso || !res.days.some((d) => d.iso === semaforoSelectedIso)) {
      semaforoSelectedIso = res.days.find((d) => d.iso === todayStr)?.iso || res.days[0]?.iso || null;
    }

    // 1. Striscia Prossime Finestre & Settimana Top
    const stripHost = $('semaforoQuickStrip');
    if (stripHost) {
      const refIso = res.days.some((d) => d.iso === todayStr) ? todayStr : res.days[0]?.iso;
      const nextGreen = res.days.find((d) => d.iso >= refIso && d.level === 'green');
      const nextRed = res.days.find((d) => d.iso >= refIso && d.level === 'red');
      // Trova miglior serie consecutiva di giorni verdi
      let bestRunLen = 0, bestRunStart = null, bestRunEnd = null;
      let curRunLen = 0, curRunStart = null;
      res.days.forEach((d) => {
        if (d.level === 'green') {
          if (curRunLen === 0) curRunStart = d;
          curRunLen += 1;
          if (curRunLen > bestRunLen) {
            bestRunLen = curRunLen;
            bestRunStart = curRunStart;
            bestRunEnd = d;
          }
        } else {
          curRunLen = 0;
        }
      });
      stripHost.innerHTML = `<div class="bar-btns" style="gap:0.4rem;flex-wrap:wrap;justify-content:center;">
        ${nextGreen ? `<button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-sem-jump="${nextGreen.iso}" style="border-color:rgba(57,255,136,0.45);color:#39ff88;">🟢 Prossimo Verde: ${escapeHtml(nextGreen.dateIt.slice(0, 5))}</button>` : ''}
        ${nextRed ? `<button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-sem-jump="${nextRed.iso}" style="border-color:rgba(255,59,92,0.45);color:#ff5c7c;">🔴 Prossimo Rosso: ${escapeHtml(nextRed.dateIt.slice(0, 5))}</button>` : ''}
        ${bestRunLen >= 2 && bestRunStart && bestRunEnd ? `<button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-sem-jump="${bestRunStart.iso}">🔥 Serie ${bestRunLen}🟢: ${escapeHtml(bestRunStart.dateIt.slice(0, 5))}–${escapeHtml(bestRunEnd.dateIt.slice(0, 5))}</button>` : ''}
      </div>
      <div class="m3-helper-text" style="text-align:center;margin-top:0.35rem;font-size:0.78rem;">
        🟢 ${res.greenCount} Verdi · 🟡 ${Math.max(0, res.days.length - res.greenCount - res.redCount)} Gialli · 🔴 ${res.redCount} Rossi — <em>Nei giorni Rossi evita firme impulsive e usa il tempo per revisione o pulizia.</em>
      </div>`;
      stripHost.querySelectorAll('[data-sem-jump]').forEach((b) => {
        b.addEventListener('click', () => {
          semaforoSelectedIso = b.getAttribute('data-sem-jump');
          renderSemaforoView();
        });
      });
    }

    // 2. Filtri rapidi a 1 tocco
    const filterHost = $('semaforoFilterChips');
    if (filterHost) {
      const filters = [
        { id: 'all', label: 'Tutti' },
        { id: 'green', label: `🟢 Solo Verdi (${res.greenCount})` },
        { id: 'red', label: `🔴 Solo Rossi (${res.redCount})` },
        { id: 'master', label: '⚡ Maestri 11/22' }
      ];
      filterHost.innerHTML = filters.map((f) => `
        <button type="button" class="m3-btn ${f.id === semaforoFilter ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-sem-filter="${f.id}">${f.label}</button>
      `).join('');
      filterHost.querySelectorAll('[data-sem-filter]').forEach((b) => {
        b.addEventListener('click', () => {
          semaforoFilter = b.getAttribute('data-sem-filter') || 'all';
          renderSemaforoView();
        });
      });
    }

    const matchesFilter = (d) => {
      if (semaforoFilter === 'all') return true;
      if (semaforoFilter === 'green') return d.level === 'green';
      if (semaforoFilter === 'red') return d.level === 'red';
      if (semaforoFilter === 'master') {
        const lbl = currentProfile ? d.pdLabel : d.guLabel;
        return /\b(11|22)\b/.test(String(lbl || ''));
      }
      return true;
    };

    const host = $('semaforoGridHost');
    if (!host) return;
    const headers = ['Lun','Mar','Mer','Gio','Ven','Sab','Dom']
      .map((h) => `<div style="text-align:center;font-size:0.72rem;opacity:0.7;padding:0.2rem 0;">${h}</div>`).join('');
    const blanks = Array.from({ length: res.firstWeekday }, () => '<div></div>').join('');
    const cells = res.days.map((d) => {
      const bg = d.level === 'green'
        ? 'rgba(57,255,136,0.16);border:1px solid rgba(57,255,136,0.55);color:#39ff88'
        : d.level === 'red'
          ? 'rgba(255,59,92,0.16);border:1px solid rgba(255,59,92,0.55);color:#ff5c7c'
          : 'rgba(255,200,87,0.10);border:1px solid rgba(255,200,87,0.32);color:var(--md-on-surface)';
      const isSel = d.iso === semaforoSelectedIso;
      const isToday = d.iso === todayStr;
      const ring = isSel
        ? 'box-shadow:0 0 0 2px #fff;font-weight:800;'
        : isToday
          ? 'box-shadow:0 0 0 2px var(--glitch-cyan);font-weight:800;'
          : '';
      const dim = matchesFilter(d) ? '' : 'opacity:0.22;';
      return `<button type="button" class="sem-day-cell" data-sem-iso="${d.iso}" style="padding:0.42rem 0.15rem;border-radius:8px;cursor:pointer;text-align:center;font-size:0.82rem;transition:opacity 0.15s ease;${bg};${ring}${dim}">
        <div>${d.day}</div>
        <div style="font-size:0.62rem;opacity:0.82;">${currentProfile ? `GP ${d.pdLabel}` : `U ${d.guLabel}`}</div>
      </button>`;
    }).join('');
    host.innerHTML = headers + blanks + cells;

    if (!host.dataset.delegated) {
      host.dataset.delegated = '1';
      host.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-sem-iso]');
        if (!btn) return;
        semaforoSelectedIso = btn.dataset.semIso;
        renderSemaforoView();
      });
    }
    const selItem = res.days.find((x) => x.iso === semaforoSelectedIso) || res.days[0];
    if (selItem) renderSemaforoDayDetail(selItem);
  }

  let oreSelectedHour = null;
  let oreGoalFilter = 'all';
  let oreCountdownTimer = null;

  const ORE_PLANET_COLORS = {
    sole: '#ffc857',
    giove: '#39ff88',
    mercurio: '#00f0ff',
    venere: '#ff7ae5',
    marte: '#ff4d6d',
    saturno: '#8b95a8',
    luna: '#b8a4ff'
  };

  const ORE_GOALS = [
    { id: 'all', label: 'Tutte (24h)', keys: null },
    { id: 'money', label: '💼 Soldi & Firme', keys: ['giove', 'sole'] },
    { id: 'talk', label: '💬 Messaggi & Accordi', keys: ['mercurio', 'venere'] },
    { id: 'action', label: '⚔️ Azione & Sblocco', keys: ['marte'] },
    { id: 'close', label: '🧱 Limiti & Chiusure', keys: ['saturno', 'luna'] }
  ];

  function renderPlanetaryHoursView(explicitIso) {
    if (!NescEngine?.buildPlanetaryHours) return;
    const inp = $('inputOreDate');
    const targetIso = explicitIso || (inp?.value ? inp.value : todayIso());
    if (inp && !inp.value) inp.value = targetIso;

    const res = NescEngine.buildPlanetaryHours(currentProfile, targetIso);
    const isToday = targetIso === todayIso();
    const nowHour = new Date().getHours();
    const activeHour = oreSelectedHour !== null ? oreSelectedHour : (isToday ? nowHour : res.currentSlot.hour);
    const activeSlot = res.hours[activeHour] || res.currentSlot;
    const goalDef = ORE_GOALS.find((g) => g.id === oreGoalFilter) || ORE_GOALS[0];
    const matchesGoal = (h) => !goalDef.keys || goalDef.keys.includes(h.planet.key);

    if ($('oreDayRulerBadge')) $('oreDayRulerBadge').textContent = `${res.dayRuler.icon} Giorno di ${res.dayRuler.name}`;

    // 1. Quadrante Circolare 24h Interattivo
    const dialHost = $('oreDialHost');
    if (dialHost) {
      const cx = 120;
      const cy = 120;
      const rOuter = 104;
      const rInner = 58;
      const slicesSvg = res.hours.map((h) => {
        const a0 = ((h.hour - 6) * 15 - 7.5) * (Math.PI / 180);
        const a1 = ((h.hour - 6) * 15 + 7.5) * (Math.PI / 180);
        const x1 = cx + rOuter * Math.cos(a0);
        const y1 = cy + rOuter * Math.sin(a0);
        const x2 = cx + rOuter * Math.cos(a1);
        const y2 = cy + rOuter * Math.sin(a1);
        const x3 = cx + rInner * Math.cos(a1);
        const y3 = cy + rInner * Math.sin(a1);
        const x4 = cx + rInner * Math.cos(a0);
        const y4 = cy + rInner * Math.sin(a0);
        const col = ORE_PLANET_COLORS[h.planet.key] || '#00f0ff';
        const isSel = h.hour === activeSlot.hour;
        const isNow = isToday && h.hour === nowHour;
        const dimmed = !matchesGoal(h);
        const op = dimmed ? 0.16 : isSel ? 0.95 : 0.62;
        const stroke = isSel ? '#ffffff' : isNow ? '#00f0ff' : '#0a0e17';
        const sw = isSel ? 2.2 : isNow ? 1.8 : 1;
        return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOuter} ${rOuter} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rInner} ${rInner} 0 0 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z" fill="${col}" fill-opacity="${op}" stroke="${stroke}" stroke-width="${sw}" data-ore-slice="${h.hour}" style="cursor:pointer;transition:fill-opacity 0.18s ease;" />`;
      }).join('');

      const markers = [
        { h: 0, lbl: '00' },
        { h: 6, lbl: '06' },
        { h: 12, lbl: '12' },
        { h: 18, lbl: '18' }
      ].map((m) => {
        const ang = ((m.h - 6) * 15) * (Math.PI / 180);
        const tx = cx + 114 * Math.cos(ang);
        const ty = cy + 114 * Math.sin(ang) + 3.5;
        return `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" fill="var(--md-on-surface-variant)" font-size="9" font-family="Roboto Mono, monospace">${m.lbl}</text>`;
      }).join('');

      const centerCol = ORE_PLANET_COLORS[activeSlot.planet.key] || '#00f0ff';
      const centerTag = isToday && activeSlot.hour === nowHour ? 'ORA ATTUALE' : 'FASCIA SCELTA';

      dialHost.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;gap:0.35rem;width:100%;">
          <svg viewBox="0 0 240 240" width="236" height="236" style="max-width:100%;user-select:none;" aria-label="Quadrante 24 ore planetarie">
            ${slicesSvg}
            ${markers}
            <circle cx="${cx}" cy="${cy}" r="53" fill="var(--md-surface-container)" stroke="${centerCol}" stroke-width="1.6" />
            <text x="${cx}" y="${cy - 18}" text-anchor="middle" fill="${centerCol}" font-size="8.5" font-weight="700" letter-spacing="0.06em">${centerTag}</text>
            <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="var(--md-on-surface)" font-size="20" font-weight="700">${activeSlot.planet.icon} ${escapeHtml(activeSlot.planet.name)}</text>
            <text x="${cx}" y="${cy + 22}" text-anchor="middle" fill="var(--md-on-surface-variant)" font-size="10.5" font-family="Roboto Mono, monospace">${escapeHtml(activeSlot.label)}</text>
          </svg>
          <div style="font-size:0.74rem;color:var(--md-on-surface-variant);display:flex;align-items:center;gap:0.5rem;">
            <span>Tocca uno spicchio per ispezionare l'ora</span>
            ${oreSelectedHour !== null && (!isToday || oreSelectedHour !== nowHour) ? `<button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnOreResetNow" style="min-height:26px;padding:0.15rem 0.55rem;font-size:0.72rem;">Torna a ORA</button>` : ''}
          </div>
        </div>
      `;

      dialHost.querySelectorAll('[data-ore-slice]').forEach((el) => {
        el.addEventListener('click', () => {
          oreSelectedHour = Number(el.getAttribute('data-ore-slice'));
          renderPlanetaryHoursView(targetIso);
        });
      });
      dialHost.querySelector('#btnOreResetNow')?.addEventListener('click', () => {
        oreSelectedHour = null;
        renderPlanetaryHoursView(targetIso);
      });
    }

    // 2. Box Fascia Attuale / Selezionata + Countdown Live
    if ($('oreCurrentSlotBox')) {
      const c = activeSlot;
      const gpTxt = res.calc ? ` • Giorno Pers. <strong>${escapeHtml(res.calc.personalDay.value)}</strong>` : '';
      let countdownHtml = '';
      if (isToday && c.hour === nowHour) {
        const now = new Date();
        const minsLeft = Math.max(1, 60 - now.getMinutes());
        const pct = Math.round((now.getMinutes() / 60) * 100);
        const nextSlot = res.hours[(nowHour + 1) % 24];
        countdownHtml = `
          <div style="margin-top:0.55rem;padding-top:0.5rem;border-top:1px solid var(--md-outline-variant);">
            <div style="display:flex;justify-content:space-between;font-size:0.76rem;margin-bottom:0.3rem;gap:0.4rem;flex-wrap:wrap;">
              <span>⏳ Mancano <strong>${minsLeft} min</strong> alla prossima ora</span>
              <span style="color:var(--glitch-cyan);">Prossima: ${nextSlot.planet.icon} ${escapeHtml(nextSlot.planet.name)} (${escapeHtml(nextSlot.label.slice(0, 5))})</span>
            </div>
            <div style="height:5px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;">
              <div style="height:100%;width:${pct}%;background:var(--glitch-cyan);transition:width 0.3s ease;"></div>
            </div>
          </div>
        `;
      }
      const nextUseful = res.hours.find((h) => h.hour > nowHour && matchesGoal(h)) || res.hours.find((h) => matchesGoal(h));
      $('oreCurrentSlotBox').innerHTML = `
        <div class="m3-helper-text">
          ⏱️ <strong>${escapeHtml(c.label)} • ${c.planet.icon} ${escapeHtml(c.planet.name)}</strong>${gpTxt}<br/>
          ✅ ${escapeHtml(c.planet.role)}<br/>
          ⛔ ${escapeHtml(c.planet.avoid)}
          ${nextUseful && isToday ? `<br/>🌟 <strong>Prossima Ora utile (${escapeHtml(goalDef.label)}):</strong> ${escapeHtml(nextUseful.label)} (${nextUseful.planet.icon} ${escapeHtml(nextUseful.planet.name)})` : ''}
        </div>
        ${countdownHtml}
      `;
    }

    // 3. Chip Filtro Rapido "Cosa devo fare?"
    const chipsHost = $('oreGoalChips');
    if (chipsHost) {
      chipsHost.innerHTML = ORE_GOALS.map((g) => `
        <button type="button" class="m3-btn ${g.id === oreGoalFilter ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-ore-goal="${g.id}">${g.label}</button>
      `).join('');
      chipsHost.querySelectorAll('[data-ore-goal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          oreGoalFilter = btn.getAttribute('data-ore-goal') || 'all';
          renderPlanetaryHoursView(targetIso);
        });
      });
    }

    if ($('oreHoursList')) {
      const visibleHours = res.hours.filter(matchesGoal);
      $('oreHoursList').innerHTML = visibleHours.map((h) => {
        const isNow = isToday && h.hour === nowHour;
        const isSel = h.hour === activeSlot.hour;
        const col = ORE_PLANET_COLORS[h.planet.key] || 'var(--glitch-cyan)';
        return `
          <div class="history-item" data-ore-row="${h.hour}" ${isNow ? 'data-ore-current="1"' : ''} style="cursor:pointer;padding:0.5rem 0.65rem;border-left:3px solid ${col};${isSel ? 'border-color:var(--glitch-cyan);box-shadow:0 0 10px rgba(0,240,255,0.2);' : ''}">
            <div class="history-meta">
              <span class="history-title">${h.planet.icon} ${escapeHtml(h.label)} — ${escapeHtml(h.planet.name)} ${isNow ? '• ORA' : ''}</span>
              <span class="history-date">${h.isDay ? '☀️ Diurna' : '🌙 Notturna'}</span>
            </div>
            <div class="m3-helper-text" style="margin-top:0.2rem;">${escapeHtml(h.planet.role)}</div>
          </div>
        `;
      }).join('');
      $('oreHoursList').querySelectorAll('[data-ore-row]').forEach((row) => {
        row.addEventListener('click', () => {
          oreSelectedHour = Number(row.getAttribute('data-ore-row'));
          renderPlanetaryHoursView(targetIso);
          scrollToOpenedPane($('oreDialHost'));
        });
      });
    }

    if (!oreCountdownTimer) {
      oreCountdownTimer = setInterval(() => {
        const pane = $('sub-cal-ore');
        if (pane && !pane.classList.contains('hidden')) {
          renderPlanetaryHoursView();
        }
      }, 30000);
    }
  }

  function renderBiorhythmsView() {
    if (!NescEngine?.buildBiorhythms) return;
    if ($('bioFeatureCard') && window.NescTarotArt?.renderTempoFeatureCardSvg) {
      $('bioFeatureCard').innerHTML = NescTarotArt.renderTempoFeatureCardSvg('bioritmi', `${bioDaysCount} GIORNI`);
    }
    if (!currentProfile) {
      if ($('bioTodayBadge')) $('bioTodayBadge').textContent = 'PROFILO RICHIESTO';
      if ($('bioChartHost')) $('bioChartHost').innerHTML = '';
      if ($('bioSummaryBox')) $('bioSummaryBox').innerHTML = '<div class="m3-helper-text">Inserisci nome e data di nascita in Identità per calcolare i tuoi bioritmi.</div>';
      return;
    }

    const res = NescEngine.buildBiorhythms(currentProfile, todayIso(), bioDaysCount);
    if (!res) return;
    if ($('bioTodayBadge')) $('bioTodayBadge').textContent = `F:${res.today.phys}% E:${res.today.emot}% M:${res.today.ment}%`;

    // Grafico SVG a 3 curve
    const w = 520;
    const h = 180;
    const padX = 24;
    const padY = 18;
    const innerW = w - padX * 2;
    const innerH = h - padY * 2;
    const midY = padY + innerH / 2;
    const toPath = (key) => res.series.map((pt, i) => {
      const x = padX + (i / Math.max(1, res.series.length - 1)) * innerW;
      const y = midY - (pt[key] / 100) * (innerH / 2);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');

    const critDots = res.series.map((pt, i) => {
      if (!pt.isCritical) return '';
      const x = padX + (i / Math.max(1, res.series.length - 1)) * innerW;
      return `<line x1="${x.toFixed(1)}" y1="${padY}" x2="${x.toFixed(1)}" y2="${h - padY}" stroke="#ff3b5c" stroke-width="1" stroke-dasharray="3 3" opacity="0.65"/>`;
    }).join('');

    if ($('bioChartHost')) {
      $('bioChartHost').innerHTML = `
        <svg viewBox="0 0 ${w} ${h}" style="width:100%;min-width:320px;height:auto;background:rgba(6,8,16,0.65);border-radius:10px;border:1px solid var(--md-outline-variant);">
          <line x1="${padX}" y1="${midY}" x2="${w - padX}" y2="${midY}" stroke="rgba(255,255,255,0.22)" stroke-width="1" stroke-dasharray="4 4"/>
          ${critDots}
          <path d="${toPath('phys')}" fill="none" stroke="#00f0ff" stroke-width="2.2"/>
          <path d="${toPath('emot')}" fill="none" stroke="#ff2bd6" stroke-width="2.2"/>
          <path d="${toPath('ment')}" fill="none" stroke="#ffc857" stroke-width="2.2"/>
        </svg>
        <div class="m3-helper-text" style="display:flex;gap:0.85rem;justify-content:center;margin-top:0.35rem;flex-wrap:wrap;">
          <span style="color:#00f0ff;">● Fisico (${res.today.phys}%)</span>
          <span style="color:#ff2bd6;">● Emotivo (${res.today.emot}%)</span>
          <span style="color:#ffc857;">● Mentale (${res.today.ment}%)</span>
          <span style="color:#ff3b5c;">┆ Giorni critici</span>
        </div>
      `;
    }

    if ($('bioSummaryBox')) {
      const bioState = (v) => {
        if (Math.abs(v) <= 12) return { lbl: '⚡ Critico', col: '#ff3b5c' };
        if (v >= 65) return { lbl: '🔥 Picco', col: '#39ff88' };
        if (v > 0) return { lbl: '📈 In salita', col: '#00f0ff' };
        return { lbl: '🔋 Recupero', col: '#ffc857' };
      };
      const cardsData = [
        ['Fisico', res.today.phys, '#00f0ff'],
        ['Emotivo', res.today.emot, '#ff2bd6'],
        ['Mentale', res.today.ment, '#ffc857']
      ];
      const liveCardsHtml = `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0.5rem;margin-bottom:0.7rem;">
        ${cardsData.map(([name, val, col]) => {
          const st = bioState(val);
          return `<div class="m3-surface-box" style="padding:0.55rem 0.6rem;text-align:center;border-top:2px solid ${col};">
            <div class="m3-overline" style="font-size:0.62rem;">${name}</div>
            <div style="font-size:1.15rem;font-weight:800;color:${col};margin:0.15rem 0;">${val}%</div>
            <div style="font-size:0.7rem;font-weight:700;color:${st.col};">${st.lbl}</div>
          </div>`;
        }).join('')}
      </div>`;

      const nextCrit = res.criticalDays[0];
      const critAdvice = nextCrit
        ? `Prossimo giorno critico il <strong>${escapeHtml(nextCrit.dateIt)}</strong> (${escapeHtml(nextCrit.critList.join(', '))}): evita sforzi estremi o scelte impulsive in quella data.`
        : 'Nessun attraversamento critico vicino: finestra stabile per spingere.';
      const critTxt = res.criticalDays.length
        ? res.criticalDays.slice(0, 5).map((c) => `• <strong>${escapeHtml(c.dateIt)}</strong> (GP ${escapeHtml(c.pd)}): incrocio zero su ${escapeHtml(c.critList.join(', '))}`).join('<br/>')
        : 'Nessun giorno critico nell’intervallo selezionato.';
      $('bioSummaryBox').innerHTML = `${liveCardsHtml}<div class="m3-helper-text" style="margin-bottom:0.45rem;">💡 ${critAdvice}</div><div class="m3-helper-text"><strong>⚠️ Giorni Critici nei prossimi ${res.daysCount} giorni:</strong><br/>${critTxt}</div>`;
    }
  }

  function renderMoonPhaseView(explicitIso) {
    if (!NescEngine?.buildMoonReading) return;
    const inp = $('inputMoonDate');
    const targetIso = explicitIso || (inp?.value ? inp.value : todayIso());
    if (inp) inp.value = targetIso;

    const res = NescEngine.buildMoonReading(currentProfile, targetIso);
    const { moon, calc, portals, alignment, doList, avoidList } = res;

    // 3. Indicatore Modalità del Ciclo (Semina / Picco / Taglio)
    const modeHost = $('moonCycleModeBadge');
    if (modeHost) {
      const age = Number(moon.ageDays) || 0;
      const mode = age < 7.4
        ? { icon: '🌱', title: 'Semina & Avvio', sub: 'Fase ideale per iniziare, proporre e aprire cantieri', col: '#39ff88' }
        : age < 16.5
          ? { icon: '🔥', title: 'Spinta & Visibilità', sub: 'Massima trazione per firmare, esporti e spingere', col: '#ffc857' }
          : { icon: '✂️', title: 'Taglio & Chiusura', sub: 'Momento netto per chiudere, scremare e scaricare pesi', col: '#b8a4ff' };
      modeHost.innerHTML = `
        <div class="m3-surface-box" style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;border-left:3px solid ${mode.col};">
          <span style="font-size:0.86rem;font-weight:700;color:${mode.col};">${mode.icon} Modalità: ${mode.title}</span>
          <span class="m3-helper-text" style="margin:0;">${mode.sub}</span>
        </div>
      `;
    }

    // 1. Barra 8 Fasi cliccabili
    const stripHost = $('moonPhaseStrip');
    if (stripHost) {
      const phases = [
        { icon: '🌑', name: 'Nuova', targetAge: 0.2 },
        { icon: '🌒', name: 'Cresc.', targetAge: 3.7 },
        { icon: '🌓', name: '1° Q.', targetAge: 7.4 },
        { icon: '🌔', name: 'Gibb.+', targetAge: 11.1 },
        { icon: '🌕', name: 'Piena', targetAge: 14.8 },
        { icon: '🌖', name: 'Gibb.-', targetAge: 18.5 },
        { icon: '🌗', name: '3° Q.', targetAge: 22.1 },
        { icon: '🌘', name: 'Cal.', targetAge: 25.8 }
      ];
      const activeIdx = Math.floor(((Number(moon.ageDays) + 1.84) % 29.53) / 3.69125) % 8;
      stripHost.innerHTML = `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.35rem;">
        ${phases.map((p, i) => `
          <button type="button" class="m3-btn ${i === activeIdx ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-moon-phase-idx="${i}" style="padding:0.28rem 0.25rem;font-size:0.74rem;${i === activeIdx ? 'border-color:var(--glitch-cyan);' : ''}">
            ${p.icon} ${p.name}
          </button>
        `).join('')}
      </div>`;
      stripHost.querySelectorAll('[data-moon-phase-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-moon-phase-idx'));
          const targetAge = phases[idx]?.targetAge ?? 0;
          const base = todayIso();
          let bestIso = base;
          let bestDiff = 999;
          for (let d = 0; d < 30; d++) {
            const cand = addDaysIso(base, d);
            const m = NescEngine.buildMoonReading(currentProfile, cand)?.moon;
            if (!m) continue;
            const rawDiff = Math.abs(Number(m.ageDays) - targetAge);
            const diff = Math.min(rawDiff, 29.53 - rawDiff);
            if (diff < bestDiff) {
              bestDiff = diff;
              bestIso = cand;
            }
          }
          renderMoonPhaseView(bestIso);
        });
      });
    }

    // 2. Controlli data inline (-1G / Oggi / +1G)
    const bindInlineMoon = (id, deltaOrToday) => {
      const el = $(id);
      if (!el || el.dataset.boundMoonInline) return;
      el.dataset.boundMoonInline = '1';
      el.addEventListener('click', () => {
        const cur = $('inputMoonDate')?.value || todayIso();
        const next = deltaOrToday === 0 ? todayIso() : addDaysIso(cur, deltaOrToday);
        renderMoonPhaseView(next);
      });
    };
    bindInlineMoon('btnMoonInlinePrev', -1);
    bindInlineMoon('btnMoonInlineToday', 0);
    bindInlineMoon('btnMoonInlineNext', 1);

    const badge = $('moonAlignmentBadge');
    if (badge) {
      badge.textContent = alignment.label;
      badge.style.borderColor = alignment.level === 'green' ? 'var(--md-tertiary)' : alignment.level === 'red' ? '#ff4d6d' : '';
      badge.style.color = alignment.level === 'green' ? 'var(--md-tertiary)' : alignment.level === 'red' ? '#ff4d6d' : '';
    }

    if ($('moonCardArt')) {
      const R = 50;
      const cx = 90, cy = 90;
      const illum = Math.max(0, Math.min(100, Number(moon.illumination) || 0)) / 100;
      const rx = Math.max(0.5, Math.abs(1 - 2 * illum) * R);
      let litPath = '';
      if (illum <= 0.02) {
        litPath = '';
      } else if (illum >= 0.98) {
        litPath = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#nescMoonLitGrad)" />`;
      } else if (moon.isWaxing) {
        const sweep2 = illum >= 0.5 ? 1 : 0;
        litPath = `<path d="M ${cx} ${cy - R} A ${R} ${R} 0 0 1 ${cx} ${cy + R} A ${rx.toFixed(2)} ${R} 0 0 ${sweep2} ${cx} ${cy - R} Z" fill="url(#nescMoonLitGrad)" />`;
      } else {
        const sweep2 = illum >= 0.5 ? 0 : 1;
        litPath = `<path d="M ${cx} ${cy - R} A ${R} ${R} 0 0 0 ${cx} ${cy + R} A ${rx.toFixed(2)} ${R} 0 0 ${sweep2} ${cx} ${cy - R} Z" fill="url(#nescMoonLitGrad)" />`;
      }
      const auraCol = moon.isWaxing ? '#00f0ff' : '#b8a4ff';
      const pm = NescEngine.buildPlanetMoonSynthesis ? NescEngine.buildPlanetMoonSynthesis(currentProfile, targetIso) : null;
      const pDay = pm?.dayPersonalPlanet || pm?.dayRuler;
      const pCol = pDay?.color || '#ffc857';
      const pGlyph = pDay?.glyph || '☉';
      const orbitNodeSvg = pDay
        ? `<g class="anim-spin-cw" style="transform-origin:${cx}px ${cy}px;animation-duration:28s;">
             <circle cx="${cx}" cy="14" r="11" fill="#0d111d" stroke="${pCol}" stroke-width="1.5"/>
             <text x="${cx}" y="18" text-anchor="middle" fill="${pCol}" font-size="12" font-weight="700">${escapeHtml(pGlyph)}</text>
           </g>`
        : '';
      const synR = 64;
      const synCirc = 2 * Math.PI * synR;
      const synRatio = Math.max(0.03, Math.min(1, (Number(moon.ageDays) || 0) / 29.53));
      const synOffset = (synCirc * (1 - synRatio)).toFixed(1);
      const starsSvg = [
        [22, 34, 1.7], [156, 42, 1.4], [26, 142, 1.5], [154, 136, 1.8], [90, 8, 1.3]
      ].map(([sx, sy, sr]) => `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${pCol}" class="nesc-moon-star"/>`).join('');
      $('moonCardArt').innerHTML = `
        <svg viewBox="0 0 180 180" style="width:100%;height:auto;display:block;overflow:visible;" aria-label="Luna e Pianeta animati">
          <defs>
            <radialGradient id="nescMoonLitGrad" cx="35%" cy="35%" r="70%">
              <stop offset="0%" stop-color="#fff8dc"/>
              <stop offset="55%" stop-color="#ffc857"/>
              <stop offset="100%" stop-color="${auraCol}"/>
            </radialGradient>
            <clipPath id="nescMoonClip">
              <circle cx="${cx}" cy="${cy}" r="${R}"/>
            </clipPath>
          </defs>
          ${starsSvg}
          <circle cx="${cx}" cy="${cy}" r="76" fill="none" stroke="${pCol}55" stroke-width="1.3" stroke-dasharray="5 4" class="anim-spin-cw" style="transform-origin:${cx}px ${cy}px;"/>
          <circle cx="${cx}" cy="${cy}" r="${synR}" fill="none" stroke="rgba(255,200,87,0.16)" stroke-width="2" />
          <circle cx="${cx}" cy="${cy}" r="${synR}" fill="none" stroke="#ffc857" stroke-width="2.2" stroke-linecap="round"
            stroke-dasharray="${synCirc.toFixed(1)}" stroke-dashoffset="${synOffset}" transform="rotate(-90 ${cx} ${cy})" class="nesc-synodic-arc"/>
          ${orbitNodeSvg}
          <circle cx="${cx}" cy="${cy}" r="56" fill="${auraCol}14" class="anim-pulse-core" style="transform-origin:${cx}px ${cy}px;"/>
          <circle cx="${cx}" cy="${cy}" r="${R}" fill="#0d111d" stroke="${auraCol}" stroke-width="1.6"/>
          <g clip-path="url(#nescMoonClip)">
            ${litPath}
            <circle cx="74" cy="74" r="7" fill="rgba(10,14,26,0.18)"/>
            <circle cx="108" cy="102" r="9" fill="rgba(10,14,26,0.16)"/>
            <circle cx="84" cy="114" r="4.5" fill="rgba(10,14,26,0.18)"/>
          </g>
          <rect x="64" y="152" width="52" height="20" rx="10" fill="var(--md-surface-container)" stroke="${auraCol}" stroke-width="1.2"/>
          <text x="90" y="165.5" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="700" font-family="Roboto Mono, monospace">${moon.illumination}%</text>
        </svg>
      `;
    }
    const planetHost = $('planetMoonOrbitalBox');
    if (planetHost && NescEngine.buildPlanetMoonSynthesis) {
      const pm = NescEngine.buildPlanetMoonSynthesis(currentProfile, targetIso);
      const resCol = pm.resonance.level === 'green' ? '#39ff88' : pm.resonance.level === 'red' ? '#ff4d6d' : '#ffc857';
      const pills = [];
      if (pm.dayPersonalPlanet) {
        pills.push(`<div class="nesc-planet-pill" style="--p-col:${pm.dayPersonalPlanet.color};"><div class="nesc-planet-orb">${escapeHtml(pm.dayPersonalPlanet.glyph)}</div><div class="nesc-planet-meta"><span class="nesc-planet-kicker">Pianeta GP ${escapeHtml(pm.calc?.personalDay?.value || '')}</span><span class="nesc-planet-name">${escapeHtml(pm.dayPersonalPlanet.name)}</span></div></div>`);
      }
      if (pm.dayRuler) {
        pills.push(`<div class="nesc-planet-pill" style="--p-col:#00f0ff;"><div class="nesc-planet-orb">${escapeHtml(pm.dayRuler.icon || '✦')}</div><div class="nesc-planet-meta"><span class="nesc-planet-kicker">Reggente Giorno</span><span class="nesc-planet-name">${escapeHtml(pm.dayRuler.name)}</span></div></div>`);
      }
      if (pm.lifePlanet) {
        pills.push(`<div class="nesc-planet-pill" style="--p-col:${pm.lifePlanet.color};"><div class="nesc-planet-orb">${escapeHtml(pm.lifePlanet.glyph)}</div><div class="nesc-planet-meta"><span class="nesc-planet-kicker">Pianeta Cammino</span><span class="nesc-planet-name">${escapeHtml(pm.lifePlanet.name)}</span></div></div>`);
      }
      const elMain = String(pm.dayPersonalPlanet?.element || '').split('/')[0];
      const wavePath = pm.resonance.level === 'red'
        ? '<path d="M0 13 L25 13 L35 3 L45 23 L55 5 L65 21 L75 13 L125 13 L135 4 L145 22 L155 13 L260 13" fill="none" stroke="' + resCol + '" stroke-width="1.8" stroke-linecap="round" class="nesc-res-wave-path is-friction"/>'
        : pm.resonance.level === 'green'
          ? '<path d="M0 13 Q 16 2, 32 13 T 64 13 T 96 13 T 128 13 T 160 13 T 192 13 T 224 13 T 260 13" fill="none" stroke="' + resCol + '" stroke-width="1.8" stroke-linecap="round" class="nesc-res-wave-path"/>'
          : '<path d="M0 13 Q 22 4, 44 13 T 88 13 T 132 13 T 176 13 T 220 13 T 260 13" fill="none" stroke="' + resCol + '" stroke-width="1.6" class="nesc-res-wave-path"/><path d="M0 13 Q 22 22, 44 13 T 88 13 T 132 13 T 176 13 T 220 13 T 260 13" fill="none" stroke="' + resCol + '" stroke-opacity="0.45" stroke-width="1.3" class="nesc-res-wave-path"/>';
      planetHost.innerHTML = `
        <div class="nesc-planet-grid">${pills.join('')}</div>
        <div class="nesc-golden-row">
          ${pm.dayPersonalPlanet ? `<span class="nesc-golden-pill" data-el="${escapeHtml(elMain)}">${pm.dayPersonalPlanet.elIcon || '✦'} Clima: ${escapeHtml(pm.dayPersonalPlanet.element || '—')} • ${moon.isWaxing ? 'Crescente' : 'Calante'}</span>` : ''}
          ${pm.goldenHour ? `<button type="button" class="nesc-golden-pill" id="btnJumpGoldenHour" style="cursor:pointer;" title="Apri quadrante Ore Planetarie">⏰ Ora d'Oro: ${escapeHtml(pm.goldenHour.label)} (${escapeHtml(pm.goldenHour.planet.name)})</button>` : ''}
        </div>
        <div class="nesc-planet-res-box" style="--res-col:${resCol};">
          <strong style="color:${resCol};">${escapeHtml(pm.resonance.label)}:</strong> ${escapeHtml(pm.resonance.summary)}
          <svg viewBox="0 0 260 26" class="nesc-res-wave-svg" aria-hidden="true">${wavePath}</svg>
        </div>
      `;
      $('btnJumpGoldenHour')?.addEventListener('click', () => {
        const calEl = $('menu-calendario');
        if (calEl) switchSubTab(calEl, 'cal-ore', true);
      });
    }

    // Striscia 7 Giorni Planetari
    const strip7 = $('moon7DaysStrip');
    if (strip7) {
      const baseIso = todayIso();
      const dayNames = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
      const chips = [];
      for (let i = 0; i < 7; i++) {
        const dIso = addDaysIso(baseIso, i);
        const dt = new Date(`${dIso}T12:00:00`);
        const dName = i === 0 ? 'Oggi' : dayNames[dt.getDay()];
        const mInfo = NescEngine.calculateMoonPhase(dIso);
        const dCalc = currentProfile ? NescEngine.calculateDateNumbers(currentProfile, dIso) : null;
        const pInfo = dCalc && NescEngine.getPlanetForNumber
          ? NescEngine.getPlanetForNumber(dCalc.personalDay.single || dCalc.personalDay.value)
          : NescEngine.buildPlanetaryHours(null, dIso)?.dayRuler;
        const g = pInfo?.glyph || pInfo?.icon || '✦';
        const mIco = mInfo.illumination > 85 ? '🌕' : mInfo.illumination < 15 ? '🌑' : mInfo.isWaxing ? '🌒' : '🌘';
        chips.push(`<button type="button" class="nesc-day-chip ${dIso === targetIso ? 'is-active' : ''}" data-moon7-iso="${dIso}"><span>${dName}</span><strong>${dIso.slice(8, 10)}</strong><span>${mIco}${escapeHtml(g)}</span></button>`);
      }
      strip7.innerHTML = chips.join('');
      strip7.querySelectorAll('[data-moon7-iso]').forEach((b) => {
        b.addEventListener('click', () => renderMoonPhaseView(b.dataset.moon7Iso));
      });
    }

    // Extra: Check 2° Profilo
    const extrasHost = $('moonExtrasBox');
    if (extrasHost) {
      const allProfiles = (window.NescAuthSync?.loadProfiles?.() || []).filter((p) => p && (!currentProfile || p.id !== currentProfile.id));
      const profOpts = allProfiles.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.callName || p.fullName)}</option>`).join('');
      extrasHost.innerHTML = allProfiles.length ? `
          <div class="nesc-moon-extra-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.4rem;">
              <strong style="font-size:0.84rem;">🤝 Check prima di un incontro oggi</strong>
              <select id="selectMoonCompareProfile" class="m3-input" style="max-width:190px;padding:0.3rem 0.5rem;">
                <option value="">Scegli profilo...</option>
                ${profOpts}
              </select>
            </div>
            <div id="moonCompareResult" class="m3-helper-text" style="margin:0;">Seleziona un profilo salvato per confrontare i pianeti di oggi.</div>
          </div>
        ` : '';
      $('selectMoonCompareProfile')?.addEventListener('change', (ev) => {
        const outEl = $('moonCompareResult');
        const otherId = ev.target.value;
        const otherProf = allProfiles.find((p) => p.id === otherId);
        if (!outEl) return;
        if (!otherProf || !NescEngine.comparePlanetsForMeeting) {
          outEl.textContent = 'Seleziona un profilo salvato per confrontare i pianeti di oggi.';
          return;
        }
        const otherCalc = NescEngine.calculateDateNumbers(otherProf, targetIso);
        const pOther = NescEngine.getPlanetForNumber(otherCalc.personalDay.single || otherCalc.personalDay.value);
        const myCalc = currentProfile ? NescEngine.calculateDateNumbers(currentProfile, targetIso) : null;
        const pMe = myCalc ? NescEngine.getPlanetForNumber(myCalc.personalDay.single || myCalc.personalDay.value) : null;
        const cmp = NescEngine.comparePlanetsForMeeting(pMe, pOther);
        if (cmp) {
          const cCol = cmp.level === 'green' ? '#39ff88' : cmp.level === 'red' ? '#ff4d6d' : '#ffc857';
          outEl.innerHTML = `<strong style="color:${cCol};">${escapeHtml(cmp.label)}:</strong> ${escapeHtml(cmp.advice)}`;
        }
      });
    }
    if ($('moonModalArt') && window.NescTarotArt?.renderMoonCardSvg) {
      $('moonModalArt').innerHTML = NescTarotArt.renderMoonCardSvg(moon);
    }
    if ($('moonModalTitle')) {
      $('moonModalTitle').textContent = `${moon.phaseName} (${moon.illumination}%)`;
    }
    if ($('moonModalMeta')) {
      $('moonModalMeta').textContent = `${moon.dateIt} • Giorno lunare ${moon.ageDays}/29.5${calc ? ` • Giorno Pers. ${calc.personalDay.value}` : ''}`;
    }

    if ($('moonReadingSummary')) {
      const numLine = calc
        ? `Giorno Personale: <strong>${calc.personalDay.value}</strong> • Mese Pers.: <strong>${calc.personalMonth.value}</strong> • Anno Pers.: <strong>${calc.personalYear.value}</strong>`
        : 'Inserisci un profilo in Identità per incrociare i tuoi numeri karmici.';
      $('moonReadingSummary').innerHTML = `
        <h4 style="margin:0 0 0.25rem;">${escapeHtml(moon.phaseName)} (${moon.illumination}% • Giorno ${moon.ageDays}/29.5)</h4>
        <p class="m3-helper-text" style="margin:0 0 0.45rem;">${escapeHtml(moon.dateIt)} • ${numLine}</p>
        <p style="margin:0 0 0.4rem;">${escapeHtml(moon.energyDesc)}</p>
        <p class="m3-helper-text" style="margin:0;"><strong>Allineamento:</strong> ${escapeHtml(alignment.reason)}</p>
      `;
    }

    const aiOutEl = $('moonAiOutputBox');
    const moonPaneVisible = Boolean($('sub-cal-luna') && !$('sub-cal-luna').classList.contains('hidden'));
    if (isAiModeActive() && currentProfile && aiOutEl) {
      aiOutEl.classList.remove('hidden');
      if (moonPaneVisible && aiOutEl.dataset.autoRanFor !== targetIso && aiOutEl.dataset.autoRunning !== targetIso) {
        aiOutEl.dataset.autoRunning = targetIso;
        setTimeout(() => triggerDirectAi('btnAiRunMoon'), 40);
      }
    } else if (aiOutEl) {
      aiOutEl.classList.add('hidden');
    }

    if ($('moonAdviceOutput')) {
      $('moonAdviceOutput').innerHTML = `
        <div class="nesc-block">
          <div class="nesc-section-title">✅ Cosa Fare</div>
          ${doList.map((d) => `<p class="nesc-list-line">• ${escapeHtml(d)}</p>`).join('')}
        </div>
        <div class="nesc-block" style="margin-top:0.75rem;">
          <div class="nesc-section-title">⛔ Cosa Evitare</div>
          ${avoidList.map((a) => `<p class="nesc-list-line">• ${escapeHtml(a)}</p>`).join('')}
        </div>
      `;
    }
  }

  function updateProfileDependentViews() {
    const hasProf = Boolean(currentProfile);
    $('subjectCompactBar')?.classList.toggle('hidden', !hasProf);
    $('onboardingSection')?.classList.toggle('hidden', hasProf);
    $('registroLoadedContent')?.classList.toggle('hidden', !hasProf);
    $('calNeedProfileBanner')?.classList.toggle('hidden', hasProf);
    $('calendarioLoadedBody')?.classList.toggle('hidden', !hasProf);
    $('oraNeedProfileBanner')?.classList.toggle('hidden', hasProf);
  }

  let nativeCapacitorBackActive = false;

  function pushAndroidHistoryGuard(stateTag) {
    if (nativeCapacitorBackActive) return;
    try {
      if (window.history && typeof window.history.pushState === 'function') {
        window.history.pushState({ nescNav: stateTag, ts: Date.now() }, '');
      }
    } catch (_) {}
  }

  let activeLameDeck = 'none';
  let lastTarocchiSubTab = 'tar-celtica';
  let lastSibillaSubTab = 'tar-sibilla';

  function renderLameOverviewCharts() {
    const host = $('lameOverviewCharts');
    if (!host || !window.NescAuthSync) return;
    const tc = window.NescTileCache;
    const lameCacheKey = tc ? `lame|${tc.getProfileSig(currentProfile)}|${todayIso()}|${tc.getHistorySig()}` : '';
    if (tc?.shouldSkip(host, lameCacheKey)) return;
    const list = NescAuthSync.loadLocalHistory() || [];

    const elems = { Fuoco: 0, Aria: 0, Acqua: 0, Terra: 0 };
    const cardCounts = new Map();
    let tarotCnt = 0;
    let sibillaCnt = 0;
    let hit = 0, partial = 0, miss = 0;

    list.forEach((entry) => {
      if (entry.type === 'sibilla') sibillaCnt++;
      else if (entry.type === 'tarocchi' || entry.type === 'albero') tarotCnt++;
      if (entry.outcome === 'hit') hit++;
      else if (entry.outcome === 'partial') partial++;
      else if (entry.outcome === 'miss') miss++;

      if (Array.isArray(entry.slots)) {
        entry.slots.forEach((s) => {
          const cid = typeof s === 'string' ? s : s?.id;
          if (!cid) return;
          const isSib = /^S[CFQP]\d+/i.test(String(cid));
          let cardObj = null;
          if (isSib && window.NescSibillaAndOlistica?.SIBILLA_DECK) {
            cardObj = window.NescSibillaAndOlistica.SIBILLA_DECK.find((x) => x.id === cid);
          } else {
            cardObj = DECK_CARD_MAP.get(cid);
          }
          if (cardObj) {
            if (cardObj.element && elems[cardObj.element] !== undefined) elems[cardObj.element] += 1;
            const cname = cardObj.displayName || cardObj.name;
            cardCounts.set(cname, (cardCounts.get(cname) || 0) + 1);
          }
        });
      }
    });

    const totalEl = elems.Fuoco + elems.Aria + elems.Acqua + elems.Terra;
    const elemMeta = [
      { key: 'Fuoco', label: 'Fuoco (Bastoni)', col: '#ff8a3d' },
      { key: 'Aria', label: 'Aria (Spade)', col: '#00f0ff' },
      { key: 'Acqua', label: 'Acqua (Coppe)', col: '#ff2bd6' },
      { key: 'Terra', label: 'Terra (Denari)', col: '#39ff88' }
    ];
    const elemBars = elemMeta.map((em) => {
      const cnt = elems[em.key];
      const pct = totalEl > 0 ? Math.round((cnt / totalEl) * 100) : 0;
      return `<div style="margin-bottom:0.45rem;">
        <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:0.15rem;">
          <span>${em.label}</span><span style="color:${em.col};font-weight:700;">${pct}% (${cnt})</span>
        </div>
        <div style="height:8px;border-radius:99px;background:rgba(255,255,255,0.08);overflow:hidden;">
          <div class="tempo-bar-anim" style="width:${pct}%;height:100%;background:${em.col};border-radius:99px;"></div>
        </div>
      </div>`;
    }).join('');

    // Anello SVG animato a 4 archi per gli Elementi
    const circ = 283; // 2 * PI * 45
    let ringAccOffset = 0;
    const elemArcs = totalEl > 0
      ? elemMeta.map((em) => {
          const frac = elems[em.key] / totalEl;
          const len = frac * circ;
          const seg = `<circle cx="55" cy="55" r="45" fill="none" stroke="${em.col}" stroke-width="10" stroke-dasharray="${len.toFixed(1)} ${circ}" stroke-dashoffset="${(-ringAccOffset).toFixed(1)}" transform="rotate(-90 55 55)" class="tempo-ring-anim"/>`;
          ringAccOffset += len;
          return seg;
        }).join('')
      : `<circle cx="55" cy="55" r="45" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="10"/>`;

    const top5 = [...cardCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const maxTop = top5.length ? top5[0][1] : 1;
    const top5Html = top5.length
      ? top5.map(([name, cnt], idx) => {
          const wPct = Math.round((cnt / maxTop) * 100);
          return `<div style="margin-bottom:0.42rem;">
            <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:0.12rem;">
              <span>${idx + 1}. ${escapeHtml(name)}</span><span style="color:var(--glitch-cyan);font-weight:700;">${cnt}×</span>
            </div>
            <div style="height:7px;border-radius:99px;background:rgba(255,255,255,0.08);overflow:hidden;">
              <div class="tempo-bar-anim" style="width:${wPct}%;height:100%;background:linear-gradient(90deg,var(--glitch-cyan),var(--md-primary));border-radius:99px;"></div>
            </div>
          </div>`;
        }).join('')
      : '<div class="m3-helper-text">Nessuna carta ancora salvata nei Dossier. Estrai una stesa per popolare la classifica.</div>';

    const totalDecks = tarotCnt + sibillaCnt;
    const tPct = totalDecks > 0 ? Math.round((tarotCnt / totalDecks) * 100) : 0;
    const sPct = totalDecks > 0 ? 100 - tPct : 0;
    const rated = hit + partial + miss;
    const accScore = rated > 0 ? Math.round(((hit + partial * 0.5) / rated) * 100) : 0;
    const accCirc = 251;
    const accOffset = Math.round(accCirc - (accScore / 100) * accCirc);
    const accColor = accScore >= 65 ? '#39ff88' : accScore >= 40 ? '#ffc857' : 'var(--glitch-cyan)';

    let usageRingHtml = '';
    if (rated > 0) {
      usageRingHtml = `<circle cx="50" cy="50" r="40" fill="none" stroke="${accColor}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${accCirc}" stroke-dashoffset="${accOffset}" transform="rotate(-90 50 50)" class="tempo-ring-anim"/>`;
    } else if (totalDecks > 0) {
      const tLen = (tarotCnt / totalDecks) * accCirc;
      const sLen = (sibillaCnt / totalDecks) * accCirc;
      usageRingHtml = `
        ${tLen > 0 ? `<circle cx="50" cy="50" r="40" fill="none" stroke="var(--glitch-cyan)" stroke-width="8" stroke-dasharray="${tLen.toFixed(1)} ${accCirc}" stroke-dashoffset="0" transform="rotate(-90 50 50)" class="tempo-ring-anim"/>` : ''}
        ${sLen > 0 ? `<circle cx="50" cy="50" r="40" fill="none" stroke="var(--md-primary)" stroke-width="8" stroke-dasharray="${sLen.toFixed(1)} ${accCirc}" stroke-dashoffset="${(-tLen).toFixed(1)}" transform="rotate(-90 50 50)" class="tempo-ring-anim"/>` : ''}
      `;
    }
    const usageCenterLabel = rated > 0 ? `${accScore}%` : totalDecks > 0 ? `${totalDecks}` : '—';

    const T = window.NescTiles;
    if (!T) {
      host.innerHTML = '';
      return;
    }

    const elemBarsList = elemMeta.map((em) => {
      const cnt = elems[em.key];
      const pct = totalEl > 0 ? Math.round((cnt / totalEl) * 100) : 0;
      return { label: em.label, valueText: `${cnt} (${pct}%)`, pct, color: em.col };
    });

    const todayStr = todayIso();
    const todayReadings = list.filter((e) => String(e.createdAt || e.date || '').slice(0, 10) === todayStr);
    const celticaCnt = list.filter((e) => e.type === 'tarocchi' && Array.isArray(e.slots) && e.slots.length >= 9).length;
    const alberoCnt = list.filter((e) => e.type === 'albero').length;
    const taglioCnt = list.filter((e) => e.type === 'tarocchi' && (!Array.isArray(e.slots) || e.slots.length <= 3)).length;
    const sibP10Cnt = list.filter((e) => e.type === 'sibilla' && Array.isArray(e.slots) && e.slots.length === 10).length;
    const sibP15Cnt = list.filter((e) => e.type === 'sibilla' && Array.isArray(e.slots) && e.slots.length === 15).length;
    const sibQ9Cnt = list.filter((e) => e.type === 'sibilla' && Array.isArray(e.slots) && e.slots.length === 9).length;

    const sibSuits = { Cuori: 0, Quadri: 0, Fiori: 0, Picche: 0 };
    list.forEach((e) => {
      if (e.type !== 'sibilla' || !Array.isArray(e.slots)) return;
      e.slots.forEach((s) => {
        const cid = String(typeof s === 'string' ? s : s?.id || '');
        if (cid.startsWith('SC')) sibSuits.Cuori++;
        else if (cid.startsWith('SQ')) sibSuits.Quadri++;
        else if (cid.startsWith('SF')) sibSuits.Fiori++;
        else if (cid.startsWith('SP')) sibSuits.Picche++;
      });
    });

    const topCardName = top5.length ? top5[0][0] : '';
    const domElem = elemMeta.slice().sort((a, b) => elems[b.key] - elems[a.key])[0];
    const elemChartVals = [elems.Fuoco || 1, elems.Aria || 1, elems.Acqua || 1, elems.Terra || 1];
    const sibChartVals = [sibSuits.Cuori || 1, sibSuits.Quadri || 1, sibSuits.Fiori || 1, sibSuits.Picche || 1];
    const todayCalcLame = currentProfile && window.NescEngine?.calculateDateNumbers ? NescEngine.calculateDateNumbers(currentProfile, todayStr) : null;
    const gpLame = todayCalcLame?.personalDay?.value || 0;
    const isDeepDay = [2, 4, 7, 9, 11, 22].includes(Number(gpLame));

    const sibSuitMeta = [
      { key: 'Cuori', label: 'Cuori', col: '#ff2bd6' },
      { key: 'Quadri', label: 'Quadri', col: '#ff8a3d' },
      { key: 'Fiori', label: 'Fiori', col: '#39ff88' },
      { key: 'Picche', label: 'Picche', col: '#00f0ff' }
    ];
    const sibTotalCards = sibSuits.Cuori + sibSuits.Quadri + sibSuits.Fiori + sibSuits.Picche;
    const domSibSuit = sibSuitMeta.slice().sort((a, b) => sibSuits[b.key] - sibSuits[a.key])[0];
    const todaySibCnt = todayReadings.filter((e) => e.type === 'sibilla').length;
    const todayTarotCnt = todayReadings.filter((e) => e.type === 'tarocchi' || e.type === 'albero').length;

    const tarotTop2 = top5.slice(0, 2).map(([n, c]) => `${escapeHtml(n)} (${c}×)`).join(' · ');
    const tarotSlides = [
      {
        label: '1/3 • Elementi',
        chartSvg: T.miniBars(elemChartVals, ['#ff8a3d', '#00f0ff', '#ff2bd6', '#39ff88'], ['F', 'A', 'Ac', 'T']),
        html: `<div><strong>${tarotCnt}</strong> letture · <strong>${totalEl}</strong> lame estratte</div>
               <div>Dominante: <strong style="color:${domElem.col};">${escapeHtml(domElem.label)}</strong></div>
               <div style="opacity:0.82;">F ${elems.Fuoco} · A ${elems.Aria} · Ac ${elems.Acqua} · T ${elems.Terra}</div>`
      },
      {
        label: '2/3 • Carte & Esiti',
        chartSvg: T.miniRing(rated > 0 ? accScore : Math.min(100, tarotCnt * 12), '#00f0ff', rated > 0 ? `${accScore}%` : `${tarotCnt}×`),
        html: `<div>Oggi: <strong>${todayTarotCnt}</strong> · Esiti: <strong>${rated > 0 ? `${accScore}%` : 'n/d'}</strong></div>
               <div>Top: <strong>${tarotTop2 || 'Nessuna estrazione'}</strong></div>
               <div style="opacity:0.82;">${isDeepDay ? 'Giorno ideale per Croce Celtica' : 'Giorno rapido: Taglio Secco'}</div>`
      },
      {
        label: '3/3 • Stese RWS',
        chartSvg: T.miniBars([celticaCnt || 1, alberoCnt || 1, taglioCnt || 1], ['#00f0ff', '#ffc857', '#39ff88'], ['CC', 'AV', 'TS']),
        html: `<div>Croce Celtica: <strong>${celticaCnt}</strong></div>
               <div>Albero della Vita: <strong>${alberoCnt}</strong> · Taglio Secco: <strong>${taglioCnt}</strong></div>
               <div style="opacity:0.82;">Archivio attivo: <strong>78 Arcani</strong></div>`
      }
    ];

    const sibSlides = [
      {
        label: '1/3 • Semi Sibilla',
        chartSvg: T.miniBars(sibChartVals, ['#ff2bd6', '#ff8a3d', '#39ff88', '#00f0ff'], ['Cu', 'Qu', 'Fi', 'Pi']),
        html: `<div><strong>${sibillaCnt}</strong> letture · <strong>${sibTotalCards}</strong> carte estratte</div>
               <div>Seme dominante: <strong style="color:${domSibSuit.col};">${domSibSuit.label}</strong></div>
               <div style="opacity:0.82;">Cu ${sibSuits.Cuori} · Qu ${sibSuits.Quadri} · Fi ${sibSuits.Fiori} · Pi ${sibSuits.Picche}</div>`
      },
      {
        label: '2/3 • Stese Sibilla',
        chartSvg: T.miniBars([sibP10Cnt || 1, sibP15Cnt || 1, sibQ9Cnt || 1], ['#ff2bd6', '#b8a4ff', '#ff8a3d'], ['P10', 'P15', '3×3']),
        html: `<div>Piramide Rovesciata 10: <strong>${sibP10Cnt}</strong></div>
               <div>Piramide Rovesciata 15: <strong>${sibP15Cnt}</strong> · Quadrato 3×3: <strong>${sibQ9Cnt}</strong></div>
               <div style="opacity:0.82;">Oggi: <strong>${todaySibCnt}</strong> stese Sibilla</div>`
      },
      {
        label: '3/3 • Quota & Ritmo',
        chartSvg: T.miniRing(totalDecks > 0 ? sPct : 0, '#ff2bd6', totalDecks > 0 ? `${sPct}%` : `${sibillaCnt}×`),
        html: `<div>Quota Sibilla: <strong>${totalDecks > 0 ? `${sPct}%` : '0%'}</strong> (${sibillaCnt}/${totalDecks || 0})</div>
               <div>Mazzo attivo: <strong>52 Carte Italiane</strong></div>
               <div style="opacity:0.82;">Cronometro dei semi integrato</div>`
      }
    ];

    const tarotCardsList = (window.NescEngine?.FULL_TAROT_DECK || [])
      .map((c) => ({
        name: c.displayName || c.name || '',
        meaning: c.open || c.short || (Array.isArray(c.keywords) ? c.keywords.join(', ') : '')
      }))
      .filter((c) => c.name && c.meaning);
    const tarotTickerPool = tarotCardsList.length ? tarotCardsList : [
      { name: 'Il Matto (0)', meaning: 'Salto nel nuovo, libertà dagli schemi, rischio consapevole.' },
      { name: 'Il Mago (I)', meaning: 'Volontà attiva, strumenti in mano, iniziazione concreta.' },
      { name: 'La Papessa (II)', meaning: 'Silenzio, intuizione profonda, sapere custodito.' },
      { name: 'L’Eremita (IX)', meaning: 'Ricerca interiore, lucerna nella nebbia, passo solitario.' }
    ];

    const sibillaCardsList = (window.NescSibillaAndOlistica?.SIBILLA_DECK || [])
      .map((c) => ({ name: c.name || '', meaning: c.open || '' }))
      .filter((c) => c.name && c.meaning);
    const sibillaTickerPool = sibillaCardsList.length ? sibillaCardsList : [
      { name: 'La Speranza (A♥)', meaning: 'Attesa fiduciosa, orizzonte aperto, segnale favorevole.' },
      { name: 'La Lettera (7♦)', meaning: 'Messaggio in arrivo, notizia scritta, contatto rapido.' },
      { name: 'Il Viaggio (10♦)', meaning: 'Spostamento, cambio di scenario, distanza da colmare.' },
      { name: 'Il Nemico (9♠)', meaning: 'Attrito nascosto, opposizione lucida, guardia alta.' }
    ];

    const renderLameHubTile = ({ deckKey, overline, title, badge, accent, active, slides, tickerFirst, pills }) => {
      const s0 = slides[0];
      const meaningShort = String(tickerFirst.meaning || '').length > 105
        ? `${String(tickerFirst.meaning).slice(0, 102).trim()}…`
        : String(tickerFirst.meaning || '');
      return `<button type="button" class="nesc-v2-tile${active ? ' is-active' : ''}" data-open-lame-deck="${deckKey}" style="--tile-accent:${accent};">
        <div class="nesc-v2-head">
          <div class="nesc-v2-head-text">
            <span class="nesc-v2-overline">${escapeHtml(overline)}</span>
            <h3 class="nesc-v2-title">${escapeHtml(title)}</h3>
          </div>
          <span class="nesc-v2-pill">${escapeHtml(badge)}</span>
        </div>
        <div class="nesc-v2-body" data-lame-stats-slot="${deckKey}">
          <div class="nesc-v2-chart-slot">${s0.chartSvg}</div>
          <div class="nesc-v2-metrics" style="font-size:0.78rem;line-height:1.42;color:var(--md-on-surface-variant);">
            <div style="font-size:0.68rem;letter-spacing:0.06em;text-transform:uppercase;color:${accent};font-weight:700;margin-bottom:0.2rem;">${escapeHtml(s0.label)}</div>
            ${s0.html}
          </div>
        </div>
        <div data-lame-card-ticker="${deckKey}" style="width:100%;margin:0.45rem 0 0.45rem;padding:0.48rem 0.65rem;border-radius:10px;background:rgba(255,255,255,0.04);border-left:2px solid ${accent};font-size:0.75rem;line-height:1.38;color:var(--md-on-surface);text-align:left;">
          <span style="color:${accent};font-weight:700;">${deckKey === 'tarocchi' ? '🃏' : '🎴'} ${escapeHtml(tickerFirst.name)}:</span> ${escapeHtml(meaningShort)}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.35rem;margin-top:0.2rem;width:100%;">
          ${pills.map((p) => `<span style="font-size:0.69rem;padding:0.16rem 0.48rem;border-radius:999px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:var(--md-on-surface-variant);">${escapeHtml(p)}</span>`).join('')}
        </div>
      </button>`;
    };

    if (window._nescLameStatsTimer) { clearInterval(window._nescLameStatsTimer); window._nescLameStatsTimer = null; }
    if (window._nescLameCardTimer) { clearInterval(window._nescLameCardTimer); window._nescLameCardTimer = null; }

    host.innerHTML = `<div class="nesc-v2-hub">
      ${renderLameHubTile({
        deckKey: 'tarocchi',
        overline: 'Mazzo Maggiore & Minore • 78 Lame',
        title: 'Tarocchi RWS',
        badge: `${tarotCnt} letture`,
        accent: '#00f0ff',
        active: isDeepDay || tarotCnt >= sibillaCnt,
        slides: tarotSlides,
        tickerFirst: tarotTickerPool[0],
        pills: ['Croce Celtica', 'Albero della Vita', 'Taglio Secco', '78 Carte']
      })}
      ${renderLameHubTile({
        deckKey: 'sibilla',
        overline: 'Tradizione Italiana • 52 Carte',
        title: 'Vera Sibilla Italiana',
        badge: `${sibillaCnt} letture`,
        accent: '#ff2bd6',
        active: !isDeepDay && sibillaCnt > tarotCnt,
        slides: sibSlides,
        tickerFirst: sibillaTickerPool[0],
        pills: ['Piramide Rovesciata 10', 'Piramide Rovesciata 15', 'Quadrato 3×3', '52 Carte']
      })}
    </div>`;

    if (!host.dataset.lameHubBound) {
      host.dataset.lameHubBound = '1';
      host.addEventListener('click', (e) => {
        const tileBtn = e.target.closest('[data-open-lame-deck]');
        if (!tileBtn) return;
        const deck = tileBtn.dataset.openLameDeck;
        if (!deck) return;
        triggerGlitchBurst(tileBtn);
        triggerHapticTap(18);
        setLameDeckMode(deck);
      });
    }

    let statsIdx = 0;
    window._nescLameStatsTimer = setInterval(() => {
      if (document.hidden || !host.isConnected || activeLameDeck !== 'none') return;
      statsIdx = (statsIdx + 1) % 3;
      [
        { key: 'tarocchi', slides: tarotSlides, accent: '#00f0ff' },
        { key: 'sibilla', slides: sibSlides, accent: '#ff2bd6' }
      ].forEach(({ key, slides, accent }) => {
        const slot = host.querySelector(`[data-lame-stats-slot="${key}"]`);
        if (!slot) return;
        const s = slides[statsIdx % slides.length];
        slot.innerHTML = `<div class="nesc-v2-chart-slot">${s.chartSvg}</div>
          <div class="nesc-v2-metrics" style="font-size:0.78rem;line-height:1.42;color:var(--md-on-surface-variant);">
            <div style="font-size:0.68rem;letter-spacing:0.06em;text-transform:uppercase;color:${accent};font-weight:700;margin-bottom:0.2rem;">${escapeHtml(s.label)}</div>
            ${s.html}
          </div>`;
        triggerGlitchBurst(slot);
      });
    }, 5000);

    let tarotCardIdx = 0;
    let sibCardIdx = 0;
    window._nescLameCardTimer = setInterval(() => {
      if (document.hidden || !host.isConnected || activeLameDeck !== 'none') return;
      tarotCardIdx = (tarotCardIdx + 1) % tarotTickerPool.length;
      sibCardIdx = (sibCardIdx + 1) % sibillaTickerPool.length;
      [
        { key: 'tarocchi', card: tarotTickerPool[tarotCardIdx], accent: '#00f0ff', icon: '🃏' },
        { key: 'sibilla', card: sibillaTickerPool[sibCardIdx], accent: '#ff2bd6', icon: '🎴' }
      ].forEach(({ key, card, accent, icon }) => {
        const box = host.querySelector(`[data-lame-card-ticker="${key}"]`);
        if (!box || !card) return;
        const txt = String(card.meaning || '').length > 105
          ? `${String(card.meaning).slice(0, 102).trim()}…`
          : String(card.meaning || '');
        box.innerHTML = `<span style="color:${accent};font-weight:700;">${icon} ${escapeHtml(card.name)}:</span> ${escapeHtml(txt)}`;
        triggerGlitchBurst(box);
      });
    }, 15000);
    if (tc && lameCacheKey) tc.mark(host, lameCacheKey);
  }

  function renderTavoloOverviewTiles() {
    const host = $('tavoloOverviewTiles');
    const T = window.NescTiles;
    if (!host || !T) return;
    const tc = window.NescTileCache;
    const pvSig = lastPanelResult?.votes ? `${lastPanelResult.votes.yes}:${lastPanelResult.votes.cond}:${lastPanelResult.votes.no}` : '0';
    const tavCacheKey = tc ? `tav|${tc.getProfileSig(currentProfile)}|${todayIso()}|${tc.getHistorySig()}|${pvSig}` : '';
    if (tc?.shouldSkip(host, tavCacheKey)) return;

    const dossierList = window.NescAuthSync?.loadLocalHistory?.() || [];
    const dossierCount = Array.isArray(dossierList) ? dossierList.length : 0;
    const todayIsoStr = todayIso();
    const todayDossiers = dossierList.filter((e) => String(e.createdAt || e.date || '').slice(0, 10) === todayIsoStr).length;
    const tarotSibillaCnt = dossierList.filter((e) => ['tarocchi', 'albero', 'sibilla'].includes(e.type)).length;
    const todayCalcTav = currentProfile && window.NescEngine?.calculateDateNumbers ? NescEngine.calculateDateNumbers(currentProfile, todayIsoStr) : null;
    const gpTav = todayCalcTav?.personalDay?.label || '—';

    const lastPipeline = dossierList.find((e) => e.type === 'pipeline');
    const pv = lastPanelResult?.votes;
    const pvTotal = pv ? Math.max(1, (pv.yes || 0) + (pv.cond || 0) + (pv.no || 0)) : 0;

    const tiles = [
      T.renderTileCard({
        overline: 'Flusso Guidato',
        title: 'Protocollo 3 Livelli',
        badge: `Oggi GP ${gpTav}`,
        accent: '#00f0ff',
        data: { subtab: 'tav-pipeline' },
        chartSvg: T.miniRing(todayDossiers > 0 ? Math.min(100, todayDossiers * 35) : 100, '#00f0ff', todayDossiers > 0 ? `${todayDossiers} oggi` : '1·2·3'),
        summaryHtml: lastPipeline
          ? `Ultimo: <strong>${escapeHtml(String(lastPipeline.title || '').slice(0, 44))}</strong>`
          : `Sequenza: <strong>Numerologia (GP ${escapeHtml(gpTav)}) → Lame → Verdetto</strong>.`
      }),
      T.renderTileCard({
        overline: 'Consiglio Consultivo',
        title: 'Prospettive',
        badge: pv ? `${pv.yes}S · ${pv.cond}C · ${pv.no}N` : `${tarotSibillaCnt} Lame`,
        accent: '#b8a4ff',
        data: { subtab: 'pan-review' },
        chartSvg: T.miniRadar([7, 8, 6, 8, 7], '#b8a4ff'),
        bars: pvTotal > 0 ? [
          { label: 'Favorevoli', valueText: String(pv.yes || 0), pct: Math.round(((pv.yes || 0) / pvTotal) * 100), color: '#39ff88' },
          { label: 'Con cond.', valueText: String(pv.cond || 0), pct: Math.round(((pv.cond || 0) / pvTotal) * 100), color: '#ffc857' },
          { label: 'Contrari', valueText: String(pv.no || 0), pct: Math.round(((pv.no || 0) / pvTotal) * 100), color: '#ff3b5c' }
        ] : undefined,
        summaryHtml: pvTotal > 0 ? undefined : `Analisi multi-prospettiva sulle <strong>${tarotSibillaCnt} letture</strong> Tarocchi/Sibilla.`
      }),
      T.renderTileCard({
        overline: 'Sala Guerra',
        title: 'Dominio & Negoziazione',
        badge: 'Strategia',
        accent: '#ff8a3d',
        data: { subtab: 'war-dominio' },
        chartSvg: T.miniBars([4, 7, 5, 8, 6], ['#ff8a3d', '#00f0ff', '#ffc857', '#39ff88', '#ff2bd6']),
        summaryHtml: `Prepara <strong>leve, confini e triage energetico</strong> per trattative.`
      }),
      T.renderTileCard({
        overline: 'Decodifica Testi',
        title: 'Specchio Messaggi',
        badge: 'Triage',
        accent: '#39ff88',
        data: { subtab: 'war-messaggi' },
        chartSvg: T.miniSparkline([40, 62, 55, 78, 70, 86], '#39ff88'),
        summaryHtml: `Analizza il <strong>subtesto di un messaggio</strong> e genera risposte calibrate.`
      }),
      T.renderTileCard({
        overline: 'Simboli & Inconscio',
        title: 'Radiografia Onirica',
        badge: 'Sogni',
        accent: '#ffc857',
        data: { subtab: 'war-sogni' },
        chartSvg: T.miniMoon(65, '#ffc857'),
        summaryHtml: `Decodifica <strong>sogni ricorrenti, simboli</strong> e segnali emotivi.`
      }),
      T.renderTileCard({
        overline: 'Mente & Corpo',
        title: 'Olistica & Frequenze',
        badge: '432 / 528 Hz',
        accent: '#00f0ff',
        data: { subtab: 'oli-reset' },
        chartSvg: T.miniRing(88, '#00f0ff', 'Hz'),
        summaryHtml: `Generatore di <strong>frequenze focus</strong> e riequilibrio rapido.`
      }),
      T.renderTileCard({
        overline: 'Archivio & Chat',
        title: 'Dossier & Chat',
        badge: `${dossierCount} Salvati`,
        accent: '#ff2bd6',
        data: { subtab: 'tav-dossier' },
        chartSvg: T.miniCards(String(dossierCount), '#ff2bd6'),
        summaryHtml: `Storico dei <strong>dossier salvati</strong> e dialogo continuo con Nesc.`
      })
    ];

    host.innerHTML = `<div class="nesc-v2-hub">${tiles.join('')}</div>`;
    if (tc && tavCacheKey) tc.mark(host, tavCacheKey);
  }

  function renderSistemaOverviewTiles() {
    const host = $('sistemaOverviewTiles');
    const T = window.NescTiles;
    if (!host || !T) return;

    const themeName = document.documentElement.getAttribute('data-theme') || 'dark';
    const tc = window.NescTileCache;
    const sysCacheKey = tc ? `sys|${themeName}|${aiSettings?.mode || ''}|${appPrefs?.glitchStyle || ''}|${appPrefs?.uiDensity || ''}|${appPrefs?.textScale || 1}|${cachedNerdMeta ? 1 : 0}|${tc.getProfilesSig()}` : '';
    if (tc?.shouldSkip(host, sysCacheKey)) {
      filterSistemaTilesByQuery($('sistemaQuickSearch')?.value || '');
      return;
    }
    const profilesCount = (() => {
      try {
        const arr = JSON.parse(localStorage.getItem('nesc_saved_profiles_v1') || '[]');
        return Array.isArray(arr) ? arr.length : 0;
      } catch (_) {
        return 0;
      }
    })();

    const tiles = [
      T.renderTileCard({
        overline: 'Controlli & Interfaccia',
        title: 'Preferenze',
        badge: 'Sistema',
        accent: '#00f0ff',
        data: { subtab: 'sys-pref' },
        chartSvg: T.miniRing(100, '#00f0ff', 'UI'),
        summaryHtml: `Glitch, <strong>feedback aptico, voce TTS</strong>, stese e densità interfaccia.`
      }),
      T.renderTileCard({
        overline: 'Stile & Icone',
        title: 'Aspetto & Temi',
        badge: escapeHtml(themeName),
        accent: '#ff2bd6',
        data: { subtab: 'sys-temi' },
        chartSvg: T.miniBars([6, 9, 5, 8, 7], ['#00f0ff', '#ff2bd6', '#ffc857', '#39ff88', '#b8a4ff']),
        summaryHtml: `Tema attivo <strong>${escapeHtml(themeName)}</strong>, effetti glitch e icona launcher.`
      }),
      T.renderTileCard({
        overline: 'Intelligenza Nesc',
        title: 'Motore AI',
        badge: isAiModeActive() ? '🟢 AI Attiva' : '⚪ Offline',
        accent: isAiModeActive() ? '#39ff88' : '#ffc857',
        data: { subtab: 'sys-ai' },
        chartSvg: T.miniSparkline([55, 70, 65, 85, 80, 92], isAiModeActive() ? '#39ff88' : '#ffc857'),
        summaryHtml: `Configura <strong>modello, chiave API</strong> e comportamento delle risposte.`
      }),
      T.renderTileCard({
        overline: '100% On-Device',
        title: 'Memoria Locale',
        badge: `${window.NescMemory?.getCount?.() || 0} Ricordi`,
        accent: '#00f0ff',
        data: { subtab: 'sys-memoria' },
        chartSvg: T.miniCards(String(window.NescMemory?.getCount?.() || 0), '#00f0ff'),
        summaryHtml: `Fatti, <strong>obiettivi e preferenze</strong> salvati in locale per Nesc.`
      }),
      T.renderTileCard({
        overline: 'Backup & Soggetti',
        title: 'Dati & Profili',
        badge: `${profilesCount} Profili`,
        accent: '#39ff88',
        data: { subtab: 'sys-dati' },
        chartSvg: T.miniCards(String(profilesCount), '#39ff88'),
        summaryHtml: `Gestisci i <strong>profili salvati</strong>, esportazione e ripristino dati.`
      }),
      T.renderTileCard({
        overline: 'Guida Rapida',
        title: 'Manuale App',
        badge: 'Guida',
        accent: '#b8a4ff',
        data: { subtab: 'sys-guida' },
        chartSvg: T.miniRadar([8, 7, 9, 8], '#b8a4ff'),
        summaryHtml: `Come leggere <strong>numeri, debiti karmici, lame e semaforo</strong>.`
      }),
      T.renderTileCard({
        overline: 'Google Play & GDPR',
        title: 'Privacy Policy',
        badge: 'Local-First',
        accent: '#39ff88',
        data: { subtab: 'sys-privacy' },
        chartSvg: T.miniRing(100, '#39ff88', 'GDPR'),
        summaryHtml: `Informativa tecnica <strong>local-first, BYOK, telemetria</strong> e diritti utente.`
      }),
      T.renderTileCard({
        overline: 'Telemetria & Codice',
        title: 'Nerd',
        badge: `Build ${CACHE_VERSION.match(/v(\d+)/)?.[1] || '229'}`,
        accent: '#00f0ff',
        data: { subtab: 'sys-nerd' },
        chartSvg: T.miniBars(
          cachedNerdMeta?.languages?.map((l) => Math.max(4, Math.round(l.pct))) || [73, 23, 2, 2],
          ['#00f0ff', '#ff2bd6', '#ffc857', '#39ff88'],
          ['JS', 'CSS', 'PY', 'HTM']
        ),
        summaryHtml: `<span class="nerd-live-dot"></span><strong>${(cachedNerdMeta?.totalLines || 32979).toLocaleString('it-IT')} righe</strong> • ${cachedNerdMeta?.totalFiles || 42} file • <strong>Hydrogen</strong><br /><span style="opacity:0.82;">OTA: ${escapeHtml(cachedNerdMeta?.ota?.[0]?.dt || 'Live')} • 130 Lame • 35 Temi</span>`
      })
    ];

    host.innerHTML = `<div class="nesc-v2-hub">${tiles.join('')}</div>`;
    if (tc && sysCacheKey) tc.mark(host, sysCacheKey);
    updateSettingsStorageStats(profilesCount);
    filterSistemaTilesByQuery($('sistemaQuickSearch')?.value || '');
    if (!cachedNerdMeta) {
      loadNerdMeta().then((meta) => {
        if (meta && activeMainMenu === 'impostazioni' && !$('sistemaOverviewTiles')?.classList.contains('hidden')) {
          renderSistemaOverviewTiles();
        }
      });
    }
  }

  let cachedNerdMeta = null;

  async function loadNerdMeta() {
    try {
      const resp = await fetch(`./nerd-meta.json?t=${Date.now()}`, { cache: 'no-store' });
      if (resp.ok) {
        const data = await resp.json();
        if (data && typeof data === 'object') {
          cachedNerdMeta = data;
          return data;
        }
      }
    } catch (_) {}
    return cachedNerdMeta;
  }

  const NESC_OTA_CHANGELOG = [
    {
      ver: 'V 1.137.27F (Build 257)',
      dt: '01/01/2027 • 16:40',
      note: 'Memoria Personale v2 stile LLM: separata per ogni profilo Identità, aggiornamento silenzioso automatico in chat via AI (ADD/UPDATE/DELETE) e motore interno pulito offline, zero inquinamento da dossier/carte nelle letture singole, reset automatico della vecchia memoria v1 al primo avvio.'
    },
    {
      ver: 'V 1.137.26F (Build 256)',
      dt: '01/01/2027 • 15:18',
      note: 'Fluidità UI 60fps: introdotta cache intelligente delle tile hub (tile-cache.js) per cambio scheda istantaneo senza ricalcoli inutili, isolamento layout CSS sulle tile, animazione pulse SVG su GPU e rimozione APK obsoleto.'
    },
    {
      ver: 'V 1.137.25F (Build 255)',
      dt: '01/01/2027 • 14:52',
      note: 'Mappa Stellare Personale: eliminato il lag in modalità Punta su smartphone (vettori 3D precalcolati, stelle in batch, damping fluido 30Hz); introdotto registro centrale reset schede (router-reset.js) e script di allineamento versioni.'
    },
    {
      ver: 'V 1.137.24F (Build 254)',
      dt: '01/01/2027 • 14:38',
      note: 'Fix selezione Carta 1 sul Tavolo Reale della Croce Celtica, validazione separata domanda/carte mancanti, selezione dal tavolo su Albero della Vita, reset domande al cambio scheda (inclusa Identità e cambi stesa Sibilla) e sync cache SW.'
    },
    {
      ver: 'V 1.137.23F (Build 253)',
      dt: '01/01/2027 • 14:02',
      note: 'Reset automatico delle domande alle carte tra sessioni e cambi scheda; fix visualizzazione quesito in Croce Celtica, scroll pannelli sotto topbar e watermark Nerd isolato.'
    },
    {
      ver: 'V 1.137.22F (Build 252)',
      dt: '01/01/2027 • 12:47',
      note: 'Mappa Stellare: isolamento GPU dei tastini HUD (zero lag con GPS + Punta), fix orientamento bussola/azimut senza offset schermo e calibrazione Nord salvata.'
    },
    {
      ver: 'V 1.137.21F (Build 251)',
      dt: '01/01/2027 • 12:17',
      note: 'Fix collegamenti e scroll in Mappa Pitagorica; ottimizzazione fluidità, icone SVG, ricerca e layout HUD della Mappa Stellare Personale.'
    },
    {
      ver: 'V 1.137.20F (Build 250)',
      dt: '31/12/2026 • 21:53',
      note: 'Mappa Stellare Personale a singolo Canvas2D opaco (rimosso doppio compositing WebGL+2D) per 60fps reali su WebView Android.'
    },
    {
      ver: 'V 1.137.19F (Build 249)',
      dt: '31/12/2026 • 21:47',
      note: 'Mappa Stellare Personale 60fps: sprite cache per pianeti, DPR ottimizzato a 1.2, eliminato setLineDash nel render loop e cache astronomica a 10s.'
    },
    {
      ver: 'V 1.137.18F (Build 248)',
      dt: '31/12/2026 • 21:33',
      note: 'Fluidità 60fps tra menu e sottomenu: rimosso backdrop-filter su barre fisse, eliminate animazioni glitch su interi pannelli, scroll immediato e reset tavoli solo se attivi.'
    },
    {
      ver: 'V 1.137.17F (Build 247)',
      dt: '31/12/2026 • 20:37',
      note: 'Selezione carte immediata dal Tavolo Reale (Sibilla, Croce Celtica, Taglio Secco) con apertura diretta del selettore e fix collegamenti Sibilla.'
    },
    {
      ver: 'V 1.137.16F (Build 246)',
      dt: '31/12/2026 • 20:30',
      note: 'UI uniforme (SVG Consiglio, Topbar Briefing, Header Sfogo, allineamento form), menu rapido @ / su tutte le chat, watermark fisso in Nerd e fix collegamenti Sibilla.'
    },
    {
      ver: 'V 1.137.15F (Build 245)',
      dt: '31/12/2026 • 18:43',
      note: 'Il Ring vocale: bottone 🎙️ per rispondere a voce durante la simulazione scontro e ascoltare subito la replica.'
    }
  ];

  function renderNerdTelemetryPanel() {
    const bNum = CACHE_VERSION.match(/v(\d+)/)?.[1] || '228';
    if ($('nerdBuildBadge')) $('nerdBuildBadge').textContent = `V ${APP_DISPLAY_VERSION} • Build ${bNum}`;

    const mkCards = (items) =>
      items
        .map(
          ([k, v]) =>
            `<div class="m3-surface-box" style="padding:0.55rem 0.65rem;">
              <div class="m3-overline" style="font-size:0.62rem;">${escapeHtml(k)}</div>
              <div style="font-size:0.84rem;font-weight:700;margin-top:0.15rem;word-break:break-word;">${escapeHtml(v)}</div>
            </div>`
        )
        .join('');

    const statsGrid = $('nerdLiveStatsGrid');
    if (statsGrid) {
      const phraseStats = window.NescLexicon?.getPhraseStats?.();
      const dossiers = (window.NescAuthSync?.loadLocalHistory?.() || []).length;
      const memories = window.NescMemory?.getCount?.() || 0;
      const lsBytes = (() => {
        try {
          let tot = 0;
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i) || '';
            tot += (k.length + (localStorage.getItem(k) || '').length) * 2;
          }
          return `${(tot / 1024).toFixed(1)} KB`;
        } catch (_) { return '—'; }
      })();
      const platform = isCapacitorNative() ? 'Android APK (Capacitor)' : 'Web / PWA';
      const net = navigator.onLine ? 'Online (OTA attivo)' : 'Offline (Locale)';
      statsGrid.innerHTML = mkCards([
        ['Varianti Offline', phraseStats ? String(phraseStats.total) : '—'],
        ['Lame Totali', '130 (78 + 52)'],
        ['Temi / Glitch', '35 / 20 stili'],
        ['Icone Pixel', '10 adattive'],
        ['Pilastri / Viste', '5 / 38'],
        ['Piattaforma', platform],
        ['Rete & OTA', net],
        ['Archivio Locale', `${lsBytes} (${dossiers} dossier, ${memories} ricordi)`]
      ]);
    }

    const hwGrid = $('nerdHardwareGrid');
    if (hwGrid) {
      const dpr = (window.devicePixelRatio || 1).toFixed(2).replace(/\.00$/, '');
      const vp = `${window.innerWidth}×${window.innerHeight} • DPR ${dpr}x`;
      const orient = window.innerHeight >= window.innerWidth ? 'Portrait' : 'Landscape';
      const cores = navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency} core` : '—';
      const ram = navigator.deviceMemory ? `${navigator.deviceMemory} GB` : '—';
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      const netType = conn ? `${String(conn.effectiveType || '—').toUpperCase()}${conn.downlink ? ` (${conn.downlink} Mbps)` : ''}` : '—';
      const uaMatch = navigator.userAgent.match(/(Chrome|Chromium|Edg|Firefox|Safari)\/([\d.]+)/);
      const engineStr = uaMatch ? `${uaMatch[1]} ${uaMatch[2].split('.')[0]}` : 'WebView';
      const tz = (() => {
        try { return Intl.DateTimeFormat().resolvedOptions().timeZone || '—'; } catch (_) { return '—'; }
      })();
      hwGrid.innerHTML = mkCards([
        ['Schermo & DPR', vp],
        ['Orientamento', orient],
        ['CPU / RAM', `${cores} • ${ram}`],
        ['Connessione', netType],
        ['Motore WebView', engineStr],
        ['Lingua / Fuso', `${navigator.language || 'it-IT'} • ${tz}`]
      ]);
    }

    const rtGrid = $('nerdRuntimeGrid');
    if (rtGrid) {
      const bootMs = typeof performance !== 'undefined' && performance.timing
        ? Math.max(1, Math.round((performance.timing.domContentLoadedEventEnd || Date.now()) - performance.timing.navigationStart))
        : Math.round(performance?.now?.() || 0);
      const aiModeLabel = aiSettings.mode === 'byok' ? `BYOK (${aiSettings.provider})` : aiSettings.mode === 'cloud' ? 'Cloud Server' : 'Offline Integrato';
      const aiModelLabel = aiSettings.mode === 'offline' ? 'Motore Deterministico' : (aiSettings.model || 'Predefinito');
      const keyState = aiSettings.apiKey ? 'Configurata (Mascherata)' : 'Non impostata';
      const renderRt = (swState, cacheCount) => {
        rtGrid.innerHTML = mkCards([
          ['Tempo Boot DOM', `${bootMs} ms`],
          ['Service Worker', swState],
          ['Cache OTA', `${CACHE_VERSION} (${cacheCount})`],
          ['Modalità AI', aiModeLabel],
          ['Modello Attivo', aiModelLabel],
          ['Chiave API', keyState]
        ]);
      };
      renderRt('Verifica...', '...');
      Promise.all([
        'serviceWorker' in navigator
          ? navigator.serviceWorker.getRegistration().then((r) => (r?.active ? 'Attivo' : r ? 'In attesa' : 'Non registrato')).catch(() => 'N/D')
          : Promise.resolve('Non supportato'),
        'caches' in window
          ? caches.open(CACHE_VERSION).then((c) => c.keys().then((k) => `${k.length} asset`)).catch(() => 'N/D')
          : Promise.resolve('N/D')
      ]).then(([swState, cacheCount]) => renderRt(swState, cacheCount));
    }

    const plGrid = $('nerdPluginsGrid');
    if (plGrid) {
      const capPlugins = window.Capacitor?.Plugins || {};
      const pluginNames = ['App', 'Geolocation', 'Preferences', 'Filesystem', 'LocalNotifications', 'Haptics', 'Share', 'TextToSpeech', 'NescLauncherIcon'];
      plGrid.innerHTML = pluginNames
        .map((name) => {
          const ok = Boolean(capPlugins[name]);
          return `<div class="m3-surface-box" style="padding:0.48rem 0.65rem;display:flex;align-items:center;justify-content:space-between;gap:0.45rem;margin-bottom:0;">
            <span style="font-size:0.76rem;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(name)}</span>
            <span style="font-size:0.72rem;font-weight:700;white-space:nowrap;flex-shrink:0;color:${ok ? '#39ff88' : 'var(--md-on-surface-variant)'};">${ok ? '● Attivo' : '○ Web'}</span>
          </div>`;
        })
        .join('');
    }

    const applyMetaToNerdDom = (meta) => {
      if (!meta) return;
      if ($('nerdLangTotalsBadge') && meta.totalLines) {
        $('nerdLangTotalsBadge').textContent = `${Number(meta.totalLines).toLocaleString('it-IT')} righe • ${meta.totalFiles || 42} file`;
      }
      if ($('nerdLangBars') && Array.isArray(meta.languages) && meta.languages.length) {
        $('nerdLangBars').innerHTML = meta.languages
          .map(
            (l) => `<div>
              <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:0.2rem;">
                <strong>${escapeHtml(l.label)}</strong>
                <span>${Number(l.lines || 0).toLocaleString('it-IT')} righe (${l.pct}%)</span>
              </div>
              <div style="height:6px;border-radius:99px;background:rgba(255,255,255,0.08);overflow:hidden;">
                <div style="width:${Math.max(1.5, Number(l.pct) || 1)}%;height:100%;background:${l.color || '#00f0ff'};"></div>
              </div>
            </div>`
          )
          .join('');
      }
      if ($('nerdModuleBars') && Array.isArray(meta.modules) && meta.modules.length) {
        const maxKb = Math.max(1, ...meta.modules.map((m) => Number(m.kb) || 1));
        $('nerdModuleBars').innerHTML = meta.modules
          .map((m) => {
            const pct = Math.max(4, Math.round(((Number(m.kb) || 1) / maxKb) * 100));
            return `<div>
              <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:0.18rem;">
                <strong>${escapeHtml(m.name)} (${escapeHtml(m.label)})</strong>
                <span>${Number(m.lines || 0).toLocaleString('it-IT')} righe • ${m.kb} KB</span>
              </div>
              <div style="height:6px;border-radius:99px;background:rgba(255,255,255,0.08);overflow:hidden;">
                <div style="width:${pct}%;height:100%;background:${m.color || '#00f0ff'};"></div>
              </div>
            </div>`;
          })
          .join('');
      }
      const otaList = NESC_OTA_CHANGELOG.slice(0, 3).map((item, idx) => {
        const liveCommit = idx === 0 && Array.isArray(meta.ota) && meta.ota[0]?.ver ? ` • ${meta.ota[0].ver}` : '';
        return { ...item, ver: `${item.ver}${liveCommit}` };
      });
      if ($('nerdOtaChangelogList')) {
        $('nerdOtaChangelogList').innerHTML = otaList
          .map(
            (item, idx) =>
              `<div class="m3-surface-box" style="padding:0.65rem 0.75rem;border-left:3px solid ${idx === 0 ? 'var(--glitch-cyan,#00f0ff)' : 'rgba(255,255,255,0.2)'};">
                <div style="display:flex;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.25rem;">
                  <strong style="font-size:0.84rem;">${escapeHtml(item.ver)}</strong>
                  <span class="m3-badge-tonal" style="font-size:0.7rem;">${escapeHtml(item.dt)}</span>
                </div>
                <div style="margin:0;font-size:0.82rem;line-height:1.4;color:var(--md-on-surface,#e2e8f0);opacity:0.9;">${escapeHtml(item.note)}</div>
              </div>`
          )
          .join('');
      }
    };

    applyMetaToNerdDom(cachedNerdMeta || { ota: NESC_OTA_CHANGELOG });
    loadNerdMeta().then((meta) => {
      if (meta) applyMetaToNerdDom(meta);
    });
  }

  function updateSettingsStorageStats(profilesCount) {
    const el = $('settingsStorageStats');
    if (!el) return;
    const dossiers = (window.NescAuthSync?.loadLocalHistory?.() || []).length;
    const memories = window.NescMemory?.getCount?.() || 0;
    const pCount = typeof profilesCount === 'number'
      ? profilesCount
      : (() => {
          try {
            const arr = JSON.parse(localStorage.getItem('nesc_saved_profiles_v1') || '[]');
            return Array.isArray(arr) ? arr.length : 0;
          } catch (_) { return 0; }
        })();
    const net = navigator.onLine ? 'Online (OTA pronto)' : 'Offline (Locale)';
    el.textContent = `${dossiers} dossier • ${memories} ricordi • ${pCount} profili • Stato: ${net}`;
  }

  const SISTEMA_SEARCH_KEYWORDS = {
    'sys-pref': 'preferenze glitch aptico vibrazione densita testo scala dimensione stese tavolo rovesciate orizzonte finestra promemoria notifica briefing voce tts ritmo timbro mappa stellare cielo costellazioni stelle notturna',
    'sys-temi': 'aspetto temi palette pixel cyberpunk chiari psychedelic glitch stile icona launcher',
    'sys-ai': 'motore ai chiave api gemini openai chatgpt claude groq openrouter cloud offline modelli',
    'sys-memoria': 'memoria locale ricordi fatti obiettivi preferenze on-device',
    'sys-dati': 'dati profili backup json esporta ripristina condividi apk android build versione ota aggiornamento reset pulisci cronologia dossier dizionario',
    'sys-guida': 'manuale app guida istruzioni pilastri identita tempo lame tarocchi sibilla tavolo tattico',
    'sys-privacy': 'privacy policy gdpr play store telemetria permessi',
    'sys-nerd': 'nerd telemetria codice righe javascript css html python ota update aggiornamenti antigravity hydrogen statistiche'
  };

  function filterSistemaTilesByQuery(rawQuery) {
    const host = $('sistemaOverviewTiles');
    if (!host) return;
    const q = String(rawQuery || '').trim().toLowerCase();
    const cards = host.querySelectorAll('.nesc-v2-tile');
    let visible = 0;
    cards.forEach((card) => {
      if (!q) {
        card.classList.remove('hidden');
        visible++;
        return;
      }
      const subtab = card.dataset.subtab || '';
      const haystack = `${card.textContent || ''} ${SISTEMA_SEARCH_KEYWORDS[subtab] || ''}`.toLowerCase();
      const match = haystack.includes(q);
      card.classList.toggle('hidden', !match);
      if (match) visible++;
    });
    let emptyEl = $('sistemaSearchEmptyMsg');
    if (q && visible === 0) {
      if (!emptyEl) {
        emptyEl = document.createElement('p');
        emptyEl.id = 'sistemaSearchEmptyMsg';
        emptyEl.className = 'm3-helper-text';
        emptyEl.style.marginTop = '0.5rem';
        emptyEl.textContent = 'Nessuna sezione trovata in Sistema per questa ricerca.';
        host.appendChild(emptyEl);
      }
    } else if (emptyEl) {
      emptyEl.remove();
    }
  }

  function renderLameDeckTiles(mode) {
    const T = window.NescTiles;
    if (!T) return;
    const list = window.NescAuthSync?.loadLocalHistory?.() || [];

    if (mode === 'tarocchi') {
      const host = $('tarocchiMainTabs');
      if (!host) return;
      const celticaCnt = list.filter((e) => e.type === 'tarocchi' && Array.isArray(e.slots) && e.slots.length >= 9).length;
      const alberoCnt = list.filter((e) => e.type === 'albero').length;
      const taglioCnt = list.filter((e) => e.type === 'tarocchi' && (!Array.isArray(e.slots) || e.slots.length <= 3)).length;

      const tiles = [
        T.renderTileCard({
          overline: '10 Lame RWS',
          title: 'Croce Celtica',
          badge: celticaCnt > 0 ? `${celticaCnt} stese` : '10 Lame',
          accent: '#00f0ff',
          active: lastTarocchiSubTab === 'tar-celtica',
          data: { subtab: 'tar-celtica' },
          chartSvg: T.miniSpread('celtica', '#00f0ff', '10L'),
          summaryHtml: 'Analisi completa a <strong>10 carte</strong>: centro, blocco, radici, esito e asta.'
        }),
        T.renderTileCard({
          overline: '10 Sephiroth',
          title: 'Albero della Vita',
          badge: alberoCnt > 0 ? `${alberoCnt} stese` : '10 Nodi',
          accent: '#ffc857',
          active: lastTarocchiSubTab === 'tar-albero',
          data: { subtab: 'tar-albero' },
          chartSvg: T.miniSpread('albero', '#ffc857', '10S'),
          summaryHtml: 'Mappatura sistemica sulle <strong>10 Sephiroth</strong> da Kether a Malkuth.'
        }),
        T.renderTileCard({
          overline: 'Emergenza • 60s',
          title: 'Taglio Secco',
          badge: taglioCnt > 0 ? `${taglioCnt} tagli` : '1–2 Lame',
          accent: '#39ff88',
          active: lastTarocchiSubTab === 'tar-taglio',
          data: { subtab: 'tar-taglio' },
          chartSvg: T.miniSpread('taglio', '#39ff88', '60s'),
          summaryHtml: 'Verdetto immediato a <strong>1 o 2 lame</strong>: Nodo attuale vs Taglio netto.'
        }),
        T.renderTileCard({
          overline: 'Mazzo 78 Lame',
          title: 'Carte — 78 Arcani',
          badge: '78 Lame',
          accent: '#b8a4ff',
          active: lastTarocchiSubTab === 'tar-galleria',
          data: { subtab: 'tar-galleria' },
          chartSvg: T.miniCards('78', '#b8a4ff'),
          summaryHtml: 'Esplora i <strong>22 Maggiori</strong> e i <strong>56 Minori</strong> (Bastoni, Coppe, Spade, Denari).'
        })
      ];

      host.innerHTML = `<div class="nesc-v2-hub">${tiles.join('')}</div>`;
    } else if (mode === 'sibilla') {
      const host = $('sibillaMainTabs');
      if (!host) return;
      const sibP10Cnt = list.filter((e) => e.type === 'sibilla' && Array.isArray(e.slots) && e.slots.length === 10).length;
      const sibP15Cnt = list.filter((e) => e.type === 'sibilla' && Array.isArray(e.slots) && e.slots.length === 15).length;
      const sibQ9Cnt = list.filter((e) => e.type === 'sibilla' && Array.isArray(e.slots) && e.slots.length === 9).length;

      const tiles = [
        T.renderTileCard({
          overline: '4-3-2-1 Rovesciata',
          title: 'Piramide Rovesciata 10',
          badge: sibP10Cnt > 0 ? `${sibP10Cnt} stese` : '10 Lame',
          accent: '#ff2bd6',
          data: { 'sibilla-nav': 'piramide10' },
          chartSvg: T.miniSpread('p10', '#ff2bd6', 'P10'),
          summaryHtml: 'Convergenza a <strong>4 livelli (4-3-2-1)</strong> fino alla punta risolutiva.'
        }),
        T.renderTileCard({
          overline: '5-4-3-2-1 Rovesciata',
          title: 'Piramide Rovesciata 15',
          badge: sibP15Cnt > 0 ? `${sibP15Cnt} stese` : '15 Lame',
          accent: '#b8a4ff',
          data: { 'sibilla-nav': 'piramide15' },
          chartSvg: T.miniSpread('p15', '#b8a4ff', 'P15'),
          summaryHtml: 'Scansione profonda a <strong>5 livelli (5-4-3-2-1)</strong> su cause e sviluppi.'
        }),
        T.renderTileCard({
          overline: 'Griglia 3×3',
          title: 'Quadrato 3×3',
          badge: sibQ9Cnt > 0 ? `${sibQ9Cnt} stese` : '9 Lame',
          accent: '#ff8a3d',
          data: { 'sibilla-nav': 'quadrato9' },
          chartSvg: T.miniSpread('q9', '#ff8a3d', '3×3'),
          summaryHtml: 'Matrice a <strong>9 carte</strong>: righe temporali, colonne e incroci diagonali.'
        }),
        T.renderTileCard({
          overline: 'Mazzo 52 Lame',
          title: 'Carte — Vera Sibilla',
          badge: '52 Lame',
          accent: '#00f0ff',
          active: lastSibillaSubTab === 'tar-sibilla-galleria',
          data: { subtab: 'tar-sibilla-galleria' },
          chartSvg: T.miniCards('52', '#00f0ff'),
          summaryHtml: 'Esplora i 4 semi <strong>Cuori, Quadri, Fiori e Picche</strong> con polarità e indice balistico.'
        })
      ];

      host.innerHTML = `<div class="nesc-v2-hub">${tiles.join('')}</div>`;
    }
  }

  function setLameDeckMode(deckKey) {
    const mode = deckKey === 'none' ? 'none' : deckKey === 'sibilla' ? 'sibilla' : 'tarocchi';
    activeLameDeck = mode;

    document.querySelectorAll('#lameDeckSwitcher [data-lame-deck]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lameDeck === mode);
    });

    const isNone = mode === 'none';
    $('lameOverviewCharts')?.classList.toggle('hidden', !isNone);
    if (isNone) renderLameOverviewCharts();
    else renderLameDeckTiles(mode);

    const tarHeader = $('tarocchiSectionHeader');
    if (tarHeader) {
      tarHeader.classList.toggle('hidden', mode === 'sibilla');
      const titleEl = tarHeader.querySelector('.sec-sigil-title');
      const codeEl = tarHeader.querySelector('.sec-sigil-code');
      if (titleEl) titleEl.textContent = isNone ? 'Lame • Tarocchi & Vera Sibilla' : 'Tarocchi RWS (78)';
      if (codeEl) codeEl.textContent = isNone ? 'PILASTRO 03 • 78 TAROCCHI & 52 SIBILLE' : 'PILASTRO 03 • 78 SENTIERI RWS';
    }
    $('tarocchiMainTabs')?.classList.toggle('hidden', mode !== 'tarocchi');
    $('sibillaSectionHeader')?.classList.toggle('hidden', mode !== 'sibilla');
    $('sibillaMainTabs')?.classList.toggle('hidden', mode !== 'sibilla');

    $('menu-tarocchi')?.querySelectorAll('.sub-pane').forEach((p) => {
      p.classList.add('hidden');
      p.classList.remove('active');
    });

    if (isNone) {
      if ($('lameDetailBarHost')) $('lameDetailBarHost').innerHTML = '';
    } else if ($('lameDetailBarHost') && window.NescTiles) {
      const lbl = mode === 'sibilla' ? 'Vera Sibilla Italiana (52)' : 'Tarocchi RWS (78)';
      $('lameDetailBarHost').innerHTML = window.NescTiles.renderDetailHeader(lbl, 'btnLameHubBack');
      $('btnLameHubBack')?.addEventListener('click', () => {
        setLameDeckMode('none');
        try { resetCardBoardsOnNavigation(''); } catch (_) {}
      });
    }

    const activeHeader = mode === 'sibilla' ? $('sibillaSectionHeader') : $('tarocchiSectionHeader');
    if (activeHeader) triggerGlitchBurst(activeHeader);

    if (activeMainMenu === 'tarocchi' && $('topbarSectionSubtitle')) {
      $('topbarSectionSubtitle').textContent =
        mode === 'sibilla' ? 'Lame • Vera Sibilla (52)' : mode === 'tarocchi' ? 'Lame • Tarocchi RWS (78)' : 'Lame • Panoramica & Mazzi';
    }
  }

  function renderSibillaDetailBar(mode) {
    const barHost = $('lameDetailBarHost');
    if (!barHost || !window.NescTiles) return;
    const SIB_TITLES = {
      piramide10: 'Vera Sibilla • Piramide 10',
      piramide15: 'Vera Sibilla • Piramide 15',
      quadrato9: 'Vera Sibilla • Quadrato 3×3'
    };
    const sibPills = [['piramide10', 'Piramide 10'], ['piramide15', 'Piramide 15'], ['quadrato9', 'Quadrato 3×3']];
    const sibPillsHtml = `<div class="nesc-v2-subpills">${sibPills.map(([k, lbl]) => `<button type="button" class="nesc-v2-subpill ${k === mode ? 'is-active' : ''}" data-sibilla-tile="${k}">${lbl}</button>`).join('')}<button type="button" class="nesc-v2-subpill" data-subtab="tar-sibilla-galleria">Archivio 52</button></div>`;
    barHost.innerHTML = window.NescTiles.renderDetailHeader(SIB_TITLES[mode] || 'Vera Sibilla Italiana', 'btnLameDetailBack') + sibPillsHtml;
    $('btnLameDetailBack')?.addEventListener('click', () => {
      setLameDeckMode('sibilla');
      try { resetCardBoardsOnNavigation(''); } catch (_) {}
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }


  function normalizeCardMatchText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\(sibilla\)/g, '')
      .replace(/['’`´]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function findMissingCardsInReply(replyText, expectedCards) {
    if (!Array.isArray(expectedCards) || !expectedCards.length) return [];
    const normReply = normalizeCardMatchText(replyText);
    return expectedCards.filter((item) => {
      const card = item?.card || item;
      const rawName = String(card?.name || '').replace(/\s*\(Sibilla\)\s*/i, '').trim();
      if (!rawName) return false;
      const fullNorm = normalizeCardMatchText(rawName);
      if (normReply.includes(fullNorm)) return false;
      const altNorm = card?.alt ? normalizeCardMatchText(card.alt) : '';
      if (altNorm && normReply.includes(altNorm)) return false;
      const stripped = normalizeCardMatchText(rawName.replace(/^(?:(?:il|lo|la|i|gli|le)\s+|l['’]\s*)/i, ''));
      if (stripped.length >= 4 && normReply.includes(stripped)) return false;
      return true;
    });
  }

  function renderLockedCardsBanner(container, expectedCards, titleLabel = 'Lame verificate sul tavolo') {
    if (!container || !Array.isArray(expectedCards) || !expectedCards.length) return;
    const pills = expectedCards
      .map((item, idx) => {
        const card = item?.card || item;
        const rev = Boolean(item?.reversed);
        const pos = item?.pos || idx + 1;
        const name = String(card?.name || card?.displayName || '').trim();
        return `<span class="nesc-locked-pill">${pos}. ${escapeHtml(name)}${rev ? ' (R)' : ''}</span>`;
      })
      .join('');
    const banner = document.createElement('div');
    banner.className = 'nesc-locked-cards-banner';
    banner.innerHTML = `<div class="nesc-locked-title">🔒 ${escapeHtml(titleLabel)} (${expectedCards.length})</div><div class="nesc-locked-pills">${pills}</div>`;
    container.prepend(banner);
    if (window.NescCardExport?.renderRecallBanner) {
      window.NescCardExport.renderRecallBanner(
        container,
        expectedCards.map((x) => (x?.card || x)?.name).filter(Boolean)
      );
    }
  }

  async function verifyAndRepairAiCards(replyText, expectedCards, retryCallFn) {
    if (!Array.isArray(expectedCards) || !expectedCards.length) return replyText;
    const missing = findMissingCardsInReply(replyText, expectedCards);
    if (!missing.length) return replyText;

    const exactRoster = expectedCards
      .map((item, idx) => {
        const card = item?.card || item;
        const pos = item?.pos || idx + 1;
        const role = item?.role ? ` (${item.role})` : '';
        return `${pos}${role}: ${card.name} — ${item?.reversed ? 'Rovesciata' : 'Dritta'}`;
      })
      .join('\n');

    if (typeof retryCallFn === 'function') {
      try {
        const missingNames = missing.map((m) => (m.card || m).name).join(', ');
        const repairNote = `\n\nCORREZIONE OBBLIGATORIA: nella risposta precedente hai omesso o sostituito queste carte estratte sul tavolo: ${missingNames}.\nRiscrivi l'intera lettura da zero usando ESCLUSIVAMENTE E TUTTE le ${expectedCards.length} carte qui sotto, citando ogni nome esatto in **grassetto**:\n${exactRoster}`;
        const repaired = await retryCallFn(repairNote);
        if (repaired && findMissingCardsInReply(repaired, expectedCards).length < missing.length) {
          return repaired;
        }
      } catch (_) {}
    }
    return replyText;
  }

  let coreBoardsRegistered = false;
  function ensureCoreBoardsRegistered() {
    if (coreBoardsRegistered || !window.NescBoardRegistry) return;
    coreBoardsRegistered = true;
    const R = window.NescBoardRegistry;

    R.register('cal-giorno', () => {
      if ($('dayCardsQuestion')) $('dayCardsQuestion').value = '';
      const hasDay = ['dayCard1Select', 'dayCard2Select', 'dayCard3Select'].some((id) => $(id)?.value);
      const dayPanelOpen = $('dayBallisticCardPanel') && !$('dayBallisticCardPanel').classList.contains('hidden');
      if (hasDay || dayPanelOpen || lastDayBallisticReading) {
        ['dayCard1Select', 'dayCard2Select', 'dayCard3Select'].forEach((id) => {
          if ($(id)) $(id).value = '';
        });
        renderDayTriadVisualCards();
        $('dayBallisticCardPanel')?.classList.add('hidden');
        if ($('dayBallisticOutput')) $('dayBallisticOutput').innerHTML = '';
        lastDayBallisticReading = null;
      }
    }, { respectAutoResetPref: false });

    R.register('cal-tattica', () => {
      const hasTactic = ['card1Select', 'card2Select', 'card3Select'].some((id) => $(id)?.value);
      if (hasTactic || lastTacticReading) {
        ['card1Select', 'card2Select', 'card3Select'].forEach((id) => {
          if ($(id)) $(id).value = '';
        });
        renderTriadVisualCards();
        lastTacticReading = null;
      }
    }, { respectAutoResetPref: false });

    R.register('rad-karmic', () => {
      window.NescRadarTriage?.clearAllCardBoards?.();
    }, { respectAutoResetPref: false });

    R.register('tar-celtica', () => {
      if ($('inputCelticQuestion')) $('inputCelticQuestion').value = '';
      const hasCeltic = celticSlotsState.some((s) => s.id) || ($('celticOutputPanel') && !$('celticOutputPanel').classList.contains('hidden'));
      if (hasCeltic) {
        celticSlotsState = Array.from({ length: 10 }, () => ({ id: '', reversed: false }));
        for (let i = 0; i < 10; i++) {
          const sel = $(`celticSelect_${i}`);
          const box = $(`celticSlot_${i}`);
          const thumb = $(`celticThumb_${i}`);
          const revBtn = box?.querySelector('[data-rev-idx]');
          if (sel) sel.value = '';
          if (box) box.classList.remove('is-reversed');
          if (revBtn) revBtn.textContent = '▲ Dritta';
          if (thumb) { thumb.innerHTML = '⟁'; thumb.style.cursor = 'default'; }
        }
        renderCelticRealTableAndHud();
        $('celticOutputPanel')?.classList.add('hidden');
      }
      $('celticError')?.classList.add('hidden');
    }, { respectAutoResetPref: true });

    R.register('tar-taglio', () => {
      if ($('inputQuickCutQuestion')) $('inputQuickCutQuestion').value = '';
      const hasQc = quickCutSlots.some((s) => s.id) || ($('quickCutOutputPanel') && !$('quickCutOutputPanel').classList.contains('hidden'));
      if (hasQc) {
        quickCutSlots = [{ id: '', reversed: false }, { id: '', reversed: false }];
        for (let i = 0; i < 2; i++) {
          const sel = $(`qcSelect_${i}`);
          const box = $(`qcSlot_${i}`);
          const thumb = $(`qcThumb_${i}`);
          const revBtn = box?.querySelector('[data-qc-rev]');
          if (sel) sel.value = '';
          if (box) box.classList.remove('is-reversed');
          if (revBtn) revBtn.textContent = '▲ Dritta';
          if (thumb) { thumb.innerHTML = '🗡️'; thumb.style.cursor = 'default'; }
        }
        renderLiveCardsHud('quickCutLiveHud', []);
        const qChrono = $('quickCutChronoHud');
        if (qChrono) qChrono.innerHTML = '';
        $('quickCutOutputPanel')?.classList.add('hidden');
        if (typeof renderQuickCutRealTable === 'function') renderQuickCutRealTable();
        else if (typeof window.renderQuickCutRealTable === 'function') window.renderQuickCutRealTable();
      }
    }, { respectAutoResetPref: true });
  }

  function resetCardBoardsOnNavigation(keepSubTabId = '') {
    ensureCoreBoardsRegistered();
    if (window.NescBoardRegistry) {
      window.NescBoardRegistry.resetAllExcept(keepSubTabId, !(appPrefs && appPrefs.autoResetBoards === false));
    }
  }

  function scrollToOpenedPane(paneEl) {
    if (!paneEl) return;
    if (paneEl.classList?.contains('sub-pane')) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    requestAnimationFrame(() => {
      const topbarH = document.querySelector('.topbar')?.getBoundingClientRect?.().height || 58;
      const topOffset = Math.ceil(topbarH) + 16;
      const y = Math.max(0, paneEl.getBoundingClientRect().top + window.scrollY - topOffset);
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  }

  function ensureGallerySearchBar(gridId, inputId, placeholder) {
    const grid = $(gridId);
    if (!grid || $(inputId)) return;
    const wrap = document.createElement('div');
    wrap.className = 'nesc-v2-search-wrap';
    wrap.innerHTML = `<input type="search" id="${inputId}" class="nesc-v2-search" placeholder="${escapeHtml(placeholder)}" autocomplete="off" />`;
    grid.parentNode?.insertBefore(wrap, grid);
    const input = $(inputId);
    input?.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      Array.from(grid.children).forEach((card) => {
        const txt = (card.textContent || '').toLowerCase();
        card.style.display = !q || txt.includes(q) ? '' : 'none';
      });
    });
  }

  function switchSubTab(menuEl, subTabKey, scrollToPane = false) {
    if (!menuEl || !subTabKey) return;

    try { resetCardBoardsOnNavigation(subTabKey); } catch (e) { console.error('resetCardBoards warning:', e); }
    if (menuEl.id === 'menu-registro' && !currentProfile && subTabKey !== 'reg-mappa-pitagorica') {
      $('registroLoadedContent')?.classList.add('hidden');
      $('onboardingSection')?.classList.remove('hidden');
      return;
    }
    const progElSub = $('topbarScrollProgress');
    if (progElSub) progElSub.style.transform = 'scaleX(0)';
    if (menuEl.id === 'menu-registro') {
      $('registroOverviewTiles')?.classList.add('hidden');
      const barHost = $('registroDetailBarHost');
      if (barHost && window.NescTiles) {
        const REG_TITLES = {
          'reg-pilastri': 'Pilastri & Verdetto',
          'reg-matrice': 'Matrice Pitagorica 1–9',
          'reg-mappa': 'Mappa Vita 0–100',
          'reg-grafici': 'Telemetria & Grafici',
          'reg-sinastria': 'Incrocio a Due',
          'reg-mappa-pitagorica': 'Mappa Pitagorica',
          'ora-incrocio': 'Oracolo'
        };
        const REG_GROUPS = {
          'reg-pilastri': [['reg-pilastri', 'Pilastri'], ['reg-mappa', 'Mappa 0–100'], ['reg-sinastria', 'Incrocio a Due'], ['ora-incrocio', 'Oracolo']],
          'reg-mappa': [['reg-pilastri', 'Pilastri'], ['reg-mappa', 'Mappa 0–100'], ['reg-sinastria', 'Incrocio a Due'], ['ora-incrocio', 'Oracolo']],
          'reg-sinastria': [['reg-pilastri', 'Pilastri'], ['reg-mappa', 'Mappa 0–100'], ['reg-sinastria', 'Incrocio a Due'], ['ora-incrocio', 'Oracolo']],
          'ora-incrocio': [['reg-pilastri', 'Pilastri'], ['reg-mappa', 'Mappa 0–100'], ['reg-sinastria', 'Incrocio a Due'], ['ora-incrocio', 'Oracolo']],
          'reg-matrice': [['reg-matrice', 'Matrice 1–9'], ['reg-mappa-pitagorica', 'Diagnostica Pitagorica'], ['reg-grafici', 'Telemetria']],
          'reg-mappa-pitagorica': [['reg-matrice', 'Matrice 1–9'], ['reg-mappa-pitagorica', 'Diagnostica Pitagorica'], ['reg-grafici', 'Telemetria']],
          'reg-grafici': [['reg-matrice', 'Matrice 1–9'], ['reg-mappa-pitagorica', 'Diagnostica Pitagorica'], ['reg-grafici', 'Telemetria']]
        };
        const regGroup = REG_GROUPS[subTabKey];
        const regPillsHtml = regGroup
          ? `<div class="nesc-v2-subpills">${regGroup.map(([k, lbl]) => `<button type="button" class="nesc-v2-subpill ${k === subTabKey ? 'is-active' : ''}" data-subtab="${k}">${lbl}</button>`).join('')}</div>`
          : '';
        barHost.innerHTML = window.NescTiles.renderDetailHeader(REG_TITLES[subTabKey] || 'Identità', 'btnRegistroDetailBack') + regPillsHtml;
        $('btnRegistroDetailBack')?.addEventListener('click', () => {
          menuEl.querySelectorAll('.m3-seg-btn[data-subtab]').forEach((b) => b.classList.remove('active'));
          menuEl.querySelectorAll('.sub-pane').forEach((p) => { p.classList.add('hidden'); p.classList.remove('active'); });
          barHost.innerHTML = '';
          $('registroOverviewTiles')?.classList.remove('hidden');
          renderRegistroOverviewTiles();
          window.scrollTo({ top: 0, behavior: 'auto' });
        });
      }
    }
    if (menuEl.id === 'menu-calendario') {
      $('tempoOverviewCharts')?.classList.add('hidden');
      const barHost = $('tempoDetailBarHost');
      if (barHost && window.NescTiles) {
        const TEMPO_TITLES = {
          'cal-giorno': 'Indice Operativo di Oggi',
          'cal-ore': 'Quadrante 24h & Ore Planetarie',
          'cal-tattica': 'Onda & Finestra Tattica',
          'cal-semaforo': 'Semaforo & Cicli 12 Mesi',
          'cal-luna': 'Fasi Lunari',
          'cal-radar5': 'Radar 5 Assi & Svolte',
          'rad-karmic': 'Karmici & 3 Lame',
          'cal-anno': 'Anno Personale',
          'cal-bioritmi': 'Curva Bioritmi',
          'cal-anno12': 'Panorama 12 Mesi',
          'cal-picchi': 'Linea Svolte & Picchi',
          'cal-cielo': 'Mappa Stellare Personale'
        };
        const TEMPO_GROUPS = {
          'cal-giorno': [['cal-giorno', 'Oggi'], ['cal-ore', 'Ore 24h'], ['cal-tattica', 'Finestra Tattica'], ['cal-bioritmi', 'Bioritmi']],
          'cal-ore': [['cal-giorno', 'Oggi'], ['cal-ore', 'Ore 24h'], ['cal-luna', 'Luna & Pianeti'], ['cal-cielo', 'Mappa Stellare']],
          'cal-tattica': [['cal-giorno', 'Oggi'], ['cal-tattica', 'Finestra Tattica'], ['rad-karmic', 'Karmici & 3 Lame']],
          'cal-luna': [['cal-luna', 'Luna & Pianeti'], ['cal-ore', 'Ore 24h'], ['cal-cielo', 'Mappa Stellare']],
          'cal-cielo': [['cal-cielo', 'Mappa Stellare'], ['cal-luna', 'Luna & Pianeti'], ['cal-ore', 'Ore 24h']],
          'cal-bioritmi': [['cal-giorno', 'Oggi'], ['cal-bioritmi', 'Curva Bioritmi'], ['cal-anno', 'Anno Personale']],
          'cal-semaforo': [['cal-semaforo', 'Semaforo'], ['cal-anno12', 'Panorama 12 Mesi'], ['cal-anno', 'Anno Personale']],
          'cal-anno12': [['cal-semaforo', 'Semaforo'], ['cal-anno12', 'Panorama 12 Mesi'], ['cal-anno', 'Anno Personale']],
          'cal-anno': [['cal-semaforo', 'Semaforo'], ['cal-anno12', 'Panorama 12 Mesi'], ['cal-anno', 'Anno Personale']],
          'cal-radar5': [['cal-radar5', 'Radar 5 Assi'], ['cal-picchi', 'Linea Svolte & Picchi'], ['rad-karmic', 'Karmici & 3 Lame']],
          'cal-picchi': [['cal-radar5', 'Radar 5 Assi'], ['cal-picchi', 'Linea Svolte & Picchi'], ['rad-karmic', 'Karmici & 3 Lame']],
          'rad-karmic': [['rad-karmic', 'Karmici & 3 Lame'], ['cal-tattica', 'Finestra Tattica'], ['cal-radar5', 'Radar 5 Assi']]
        };
        const tempoGroup = TEMPO_GROUPS[subTabKey];
        const tempoPillsHtml = tempoGroup
          ? `<div class="nesc-v2-subpills">${tempoGroup.map(([k, lbl]) => `<button type="button" class="nesc-v2-subpill ${k === subTabKey ? 'is-active' : ''}" data-subtab="${k}">${lbl}</button>`).join('')}</div>`
          : '';
        barHost.innerHTML = window.NescTiles.renderDetailHeader(TEMPO_TITLES[subTabKey] || 'Tempo', 'btnTempoDetailBack') + tempoPillsHtml;
        $('btnTempoDetailBack')?.addEventListener('click', () => {
          menuEl.querySelectorAll('.m3-seg-btn[data-subtab]').forEach((b) => b.classList.remove('active'));
          menuEl.querySelectorAll('.sub-pane').forEach((p) => { p.classList.add('hidden'); p.classList.remove('active'); });
          barHost.innerHTML = '';
          $('tempoOverviewCharts')?.classList.remove('hidden');
          renderTempoOverviewCharts();
          window.scrollTo({ top: 0, behavior: 'auto' });
        });
      }
    }
    if (menuEl.id === 'menu-impostazioni') {
      if (subTabKey === 'sys-memoria') {
        window.NescMemory?.ensurePanel?.();
        window.NescMemory?.renderPanel?.();
      }
      if (subTabKey === 'sys-nerd') {
        renderNerdTelemetryPanel();
      }
      $('sistemaOverviewTiles')?.classList.add('hidden');
      $('sistemaQuickSearchWrap')?.classList.add('hidden');
      const barHost = $('sistemaDetailBarHost');
      if (barHost && window.NescTiles) {
        const SYS_TITLES = {
          'sys-pref': 'Preferenze',
          'sys-temi': 'Aspetto & Temi',
          'sys-ai': 'Motore AI',
          'sys-memoria': 'Memoria Locale Nesc',
          'sys-dati': 'Dati & Profili',
          'sys-guida': 'Manuale App',
          'sys-privacy': 'Privacy Policy',
          'sys-nerd': 'Nerd • Telemetria'
        };
        const SYS_GROUPS = {
          'sys-pref': [['sys-pref', 'Preferenze'], ['sys-temi', 'Temi'], ['sys-ai', 'Motore AI'], ['sys-memoria', 'Memoria']],
          'sys-temi': [['sys-pref', 'Preferenze'], ['sys-temi', 'Temi'], ['sys-ai', 'Motore AI'], ['sys-memoria', 'Memoria']],
          'sys-ai': [['sys-pref', 'Preferenze'], ['sys-temi', 'Temi'], ['sys-ai', 'Motore AI'], ['sys-memoria', 'Memoria']],
          'sys-memoria': [['sys-pref', 'Preferenze'], ['sys-temi', 'Temi'], ['sys-ai', 'Motore AI'], ['sys-memoria', 'Memoria']],
          'sys-dati': [['sys-dati', 'Dati & Profili'], ['sys-guida', 'Manuale'], ['sys-privacy', 'Privacy'], ['sys-nerd', 'Nerd']],
          'sys-guida': [['sys-dati', 'Dati & Profili'], ['sys-guida', 'Manuale'], ['sys-privacy', 'Privacy'], ['sys-nerd', 'Nerd']],
          'sys-privacy': [['sys-dati', 'Dati & Profili'], ['sys-guida', 'Manuale'], ['sys-privacy', 'Privacy'], ['sys-nerd', 'Nerd']],
          'sys-nerd': [['sys-dati', 'Dati & Profili'], ['sys-guida', 'Manuale'], ['sys-privacy', 'Privacy'], ['sys-nerd', 'Nerd']]
        };
        const sysGroup = SYS_GROUPS[subTabKey];
        const sysPillsHtml = sysGroup
          ? `<div class="nesc-v2-subpills">${sysGroup.map(([k, lbl]) => `<button type="button" class="nesc-v2-subpill ${k === subTabKey ? 'is-active' : ''}" data-subtab="${k}">${lbl}</button>`).join('')}</div>`
          : '';
        barHost.innerHTML = window.NescTiles.renderDetailHeader(SYS_TITLES[subTabKey] || 'Sistema', 'btnSistemaDetailBack') + sysPillsHtml;
        $('btnSistemaDetailBack')?.addEventListener('click', () => {
          menuEl.querySelectorAll('.m3-seg-btn[data-subtab]').forEach((b) => b.classList.remove('active'));
          menuEl.querySelectorAll('.sub-pane').forEach((p) => { p.classList.add('hidden'); p.classList.remove('active'); });
          barHost.innerHTML = '';
          $('sistemaOverviewTiles')?.classList.remove('hidden');
          $('sistemaQuickSearchWrap')?.classList.remove('hidden');
          renderSistemaOverviewTiles();
          window.scrollTo({ top: 0, behavior: 'auto' });
        });
      }
    }
    if (menuEl.id === 'menu-tavolo') {
      $('tavoloOverviewTiles')?.classList.add('hidden');
      const barHost = $('tavoloDetailBarHost');
      if (barHost && window.NescTiles) {
        const TAV_TITLES = {
          'tav-pipeline': 'Protocollo 3 Livelli',
          'tav-azzardo': 'Verdetto Lampo (Roulette)',
          'pan-review': 'Prospettive',
          'war-dominio': 'Dominio & Negoziazione',
          'war-ring': 'Il Ring (Scontro)',
          'war-messaggi': 'Specchio Messaggi',
          'war-bunker': 'Bunker (Risposte)',
          'war-sogni': 'Radiografia Onirica',
          'oli-reset': 'Olistica & Frequenze',
          'tav-dossier': 'Dossier & Chat',
          'tav-rancore': 'Schedario Soggetti',
          'tav-sfogo': 'Sfogo Vocale → Fatti'
        };
        const TAVOLO_GROUPS = {
          'tav-pipeline': [['tav-pipeline', '3 Livelli'], ['tav-azzardo', 'Verdetto Lampo'], ['pan-review', 'Prospettive'], ['tav-dossier', 'Dossier']],
          'tav-azzardo': [['tav-pipeline', '3 Livelli'], ['tav-azzardo', 'Verdetto Lampo'], ['pan-review', 'Prospettive'], ['tav-dossier', 'Dossier']],
          'pan-review': [['tav-pipeline', '3 Livelli'], ['tav-azzardo', 'Verdetto Lampo'], ['pan-review', 'Prospettive'], ['tav-dossier', 'Dossier']],
          'tav-dossier': [['tav-dossier', 'Dossier & Chat'], ['tav-rancore', 'Schedario Soggetti'], ['tav-sfogo', 'Sfogo Vocale']],
          'tav-rancore': [['tav-dossier', 'Dossier & Chat'], ['tav-rancore', 'Schedario Soggetti'], ['tav-sfogo', 'Sfogo Vocale']],
          'tav-sfogo': [['tav-dossier', 'Dossier & Chat'], ['tav-rancore', 'Schedario Soggetti'], ['tav-sfogo', 'Sfogo Vocale']],
          'war-dominio': [['war-dominio', 'Dominio'], ['war-ring', 'Il Ring'], ['war-messaggi', 'Messaggi'], ['war-bunker', 'Bunker'], ['war-sogni', 'Sogni'], ['oli-reset', 'Olistica']],
          'war-ring': [['war-dominio', 'Dominio'], ['war-ring', 'Il Ring'], ['war-messaggi', 'Messaggi'], ['war-bunker', 'Bunker'], ['war-sogni', 'Sogni'], ['oli-reset', 'Olistica']],
          'war-messaggi': [['war-dominio', 'Dominio'], ['war-ring', 'Il Ring'], ['war-messaggi', 'Messaggi'], ['war-bunker', 'Bunker'], ['war-sogni', 'Sogni'], ['oli-reset', 'Olistica']],
          'war-bunker': [['war-dominio', 'Dominio'], ['war-ring', 'Il Ring'], ['war-messaggi', 'Messaggi'], ['war-bunker', 'Bunker'], ['war-sogni', 'Sogni'], ['oli-reset', 'Olistica']],
          'war-sogni': [['war-dominio', 'Dominio'], ['war-ring', 'Il Ring'], ['war-messaggi', 'Messaggi'], ['war-bunker', 'Bunker'], ['war-sogni', 'Sogni'], ['oli-reset', 'Olistica']],
          'oli-reset': [['war-dominio', 'Dominio'], ['war-ring', 'Il Ring'], ['war-messaggi', 'Messaggi'], ['war-bunker', 'Bunker'], ['war-sogni', 'Sogni'], ['oli-reset', 'Olistica']]
        };
        const tavGroup = TAVOLO_GROUPS[subTabKey];
        const tavPillsHtml = tavGroup
          ? `<div class="nesc-v2-subpills">${tavGroup.map(([k, lbl]) => `<button type="button" class="nesc-v2-subpill ${k === subTabKey ? 'is-active' : ''}" data-subtab="${k}">${lbl}</button>`).join('')}</div>`
          : '';
        barHost.innerHTML = window.NescTiles.renderDetailHeader(TAV_TITLES[subTabKey] || 'Tavolo', 'btnTavoloDetailBack') + tavPillsHtml;
        $('btnTavoloDetailBack')?.addEventListener('click', () => {
          menuEl.querySelectorAll('.m3-seg-btn[data-subtab]').forEach((b) => b.classList.remove('active'));
          menuEl.querySelectorAll('.sub-pane').forEach((p) => { p.classList.add('hidden'); p.classList.remove('active'); });
          barHost.innerHTML = '';
          $('tavoloOverviewTiles')?.classList.remove('hidden');
          renderTavoloOverviewTiles();
          window.scrollTo({ top: 0, behavior: 'auto' });
        });
      }
    }
    if (menuEl.id === 'menu-tarocchi') {
      const isSibSub = subTabKey.startsWith('tar-sibilla');
      if (isSibSub) {
        lastSibillaSubTab = subTabKey;
        setLameDeckMode('sibilla');
      } else {
        lastTarocchiSubTab = subTabKey;
        setLameDeckMode('tarocchi');
      }
      $('tarocchiMainTabs')?.classList.add('hidden');
      $('sibillaMainTabs')?.classList.add('hidden');
      const barHost = $('lameDetailBarHost');
      if (barHost && window.NescTiles) {
        const LAME_TITLES = {
          'tar-celtica': 'Croce Celtica (10 Carte)',
          'tar-albero': 'Albero della Vita',
          'tar-taglio': 'Taglio Secco',
          'tar-galleria': 'Archivio 78 Tarocchi',
          'tar-sibilla': 'Vera Sibilla Italiana',
          'tar-sibilla-galleria': 'Archivio 52 Sibille'
        };
        const LAME_GROUPS = {
          'tar-celtica': [['tar-celtica', 'Croce Celtica'], ['tar-albero', 'Albero'], ['tar-taglio', 'Taglio Secco'], ['tar-galleria', 'Archivio 78']],
          'tar-albero': [['tar-celtica', 'Croce Celtica'], ['tar-albero', 'Albero'], ['tar-taglio', 'Taglio Secco'], ['tar-galleria', 'Archivio 78']],
          'tar-taglio': [['tar-celtica', 'Croce Celtica'], ['tar-albero', 'Albero'], ['tar-taglio', 'Taglio Secco'], ['tar-galleria', 'Archivio 78']],
          'tar-galleria': [['tar-celtica', 'Croce Celtica'], ['tar-albero', 'Albero'], ['tar-taglio', 'Taglio Secco'], ['tar-galleria', 'Archivio 78']]
        };
        const lameGroup = LAME_GROUPS[subTabKey];
        let lamePillsHtml = lameGroup
          ? `<div class="nesc-v2-subpills">${lameGroup.map(([k, lbl]) => `<button type="button" class="nesc-v2-subpill ${k === subTabKey ? 'is-active' : ''}" data-subtab="${k}">${lbl}</button>`).join('')}</div>`
          : '';
        if (isSibSub) {
          const sibPills = [['piramide10', 'Piramide 10'], ['piramide15', 'Piramide 15'], ['quadrato9', 'Quadrato 3×3']];
          const isGallery = subTabKey === 'tar-sibilla-galleria';
          lamePillsHtml = `<div class="nesc-v2-subpills">${sibPills.map(([k, lbl]) => `<button type="button" class="nesc-v2-subpill" data-sibilla-tile="${k}">${lbl}</button>`).join('')}<button type="button" class="nesc-v2-subpill ${isGallery ? 'is-active' : ''}" data-subtab="tar-sibilla-galleria">Archivio 52</button></div>`;
        }
        barHost.innerHTML = window.NescTiles.renderDetailHeader(LAME_TITLES[subTabKey] || 'Lame', 'btnLameDetailBack') + lamePillsHtml;
        $('btnLameDetailBack')?.addEventListener('click', () => {
          setLameDeckMode(isSibSub ? 'sibilla' : 'tarocchi');
          try { resetCardBoardsOnNavigation(''); } catch (_) {}
          window.scrollTo({ top: 0, behavior: 'auto' });
        });
      }
    }
    menuEl.querySelectorAll('.m3-seg-btn[data-subtab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.subtab === subTabKey);
    });
    menuEl.querySelectorAll('.m3-seg-btn[data-sibilla-nav]').forEach((btn) => {
      btn.classList.remove('active');
    });
    if (subTabKey === 'cal-cielo') {
      window.NescStarMap?.ensurePane?.();
    }
    menuEl.querySelectorAll('.sub-pane').forEach((pane) => {
      const match = pane.id === `sub-${subTabKey}`;
      pane.classList.toggle('hidden', !match);
      pane.classList.toggle('active', match);
    });
    const header = menuEl.querySelector('.section-esoteric-header');
    if (header) triggerGlitchBurst(header);
    trackNescScreen(`${menuEl.id.replace('menu-', '')}/${subTabKey}`);

    try {
      if (subTabKey === 'reg-sinastria') {
        if (typeof populateSynastryProfilesSelect === 'function') populateSynastryProfilesSelect();
        else window._nescPopulateSynastryProfilesSelect?.();
      }
      if (subTabKey === 'reg-mappa-pitagorica') {
        window.NescPitagoricaMap?.refresh?.();
      }
      if (subTabKey === 'reg-grafici') {
        const pasteEl = $('inputChartsPasteData');
        if (pasteEl && !pasteEl.value.trim()) syncAllSectionsToCharts(true);
        else renderAllGraficiDashboard(pasteEl?.value || '');
      }
      if (subTabKey === 'ora-incrocio') {
        renderTodayOraclePanel();
        autoFillOracleFromActiveCase();
      }
      if (subTabKey === 'pan-review') {
        autoFillPanelFromActiveCase();
      }
      if (subTabKey === 'tav-dossier') {
        renderHistoryList();
      }
      if (subTabKey === 'cal-ore') {
        renderPlanetaryHoursView();
      }
      if (subTabKey === 'cal-luna') {
        renderMoonPhaseView();
      }
      if (subTabKey === 'cal-cielo') {
        window.NescStarMap?.init?.();
      }
      if (subTabKey === 'tar-galleria') {
        if ($('featuredFoolCardContainer') && !$('featuredFoolCardContainer').innerHTML.trim() && window.NescTarotArt) {
          $('featuredFoolCardContainer').innerHTML = NescTarotArt.renderFoolHeroCard();
        }
        if (!tarotGalleryRendered) renderDeckGallery('all');
        ensureGallerySearchBar('arcanaGalleryGrid', 'inputTarotGallerySearch', 'Cerca nei 78 Tarocchi (es. Torre, Coppe, 16)...');
      }
      if (subTabKey === 'tar-sibilla-galleria') {
        window.NescSibillaAndOlistica?.renderSibillaGallery?.('all');
        ensureGallerySearchBar('sibillaGalleryGrid', 'inputSibillaGallerySearch', 'Cerca nelle 52 Sibille (es. Casa, Cuori, Nemico)...');
      }
    } catch (subHookErr) {
      console.error('switchSubTab hook warning:', subHookErr);
    }

    if (subTabKey === 'cal-ore') {
      if (scrollToPane) triggerHapticTap(22);
      const currentOreEl = $('oreHoursList')?.querySelector('[data-ore-current="1"]');
      if (currentOreEl) {
        setTimeout(() => {
          requestAnimationFrame(() => {
            currentOreEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          });
        }, 45);
      } else if (scrollToPane) {
        const activePane = menuEl.querySelector(`.sub-pane#sub-${subTabKey}`) || menuEl.querySelector('.sub-pane.active');
        if (activePane) scrollToOpenedPane(activePane);
      }
    } else if (scrollToPane) {
      triggerHapticTap(22);
      const activePane = menuEl.querySelector(`.sub-pane#sub-${subTabKey}`) || menuEl.querySelector('.sub-pane.active');
      if (activePane) scrollToOpenedPane(activePane);
    }
  }

  function switchMainMenu(rawMenuName, shouldSave = true, pushStack = true) {
    window.NescViewLoader?.mountAll?.();
    const resolved = MENU_ALIASES[rawMenuName] || ['registro', null];
    const menuName = resolved[0];
    const targetSubTab = resolved[1];

    if (pushStack && activeMainMenu !== menuName) {
      navHistoryStack.push(menuName);
      if (navHistoryStack.length > 20) navHistoryStack.shift();
      pushAndroidHistoryGuard(menuName);
    }

    activeMainMenu = menuName;
    const progElMenu = $('topbarScrollProgress');
    if (progElMenu) progElMenu.style.transform = 'scaleX(0)';

    $('decodingOverlay')?.classList.add('hidden');
    $('workspaceSection')?.classList.remove('hidden');

    document.querySelectorAll('.menu-screen').forEach((sc) => {
      const isTarget = sc.id === `menu-${menuName}`;
      sc.classList.toggle('hidden', !isTarget);
      sc.classList.toggle('active', isTarget);
    });

    const header =
      document.querySelector(`#menu-${menuName} .section-esoteric-header:not(.hidden)`) ||
      document.querySelector(`#menu-${menuName} .section-esoteric-header`);
    if (header) triggerGlitchBurst(header);

    document.querySelectorAll('.pixel-dock-item[data-menu]').forEach((btn) => {
      const isActive = btn.dataset.menu === menuName;
      btn.classList.toggle('active', isActive);
    });

    if (menuName === 'tarocchi' && !targetSubTab) {
      setLameDeckMode('none');
    } else if (menuName === 'calendario' && !targetSubTab) {
      const calEl = $('menu-calendario');
      calEl?.querySelectorAll('.m3-seg-btn[data-subtab]').forEach((b) => b.classList.remove('active'));
      calEl?.querySelectorAll('.sub-pane').forEach((p) => { p.classList.add('hidden'); p.classList.remove('active'); });
      if ($('tempoDetailBarHost')) $('tempoDetailBarHost').innerHTML = '';
      $('tempoOverviewCharts')?.classList.remove('hidden');
      renderTempoOverviewCharts();
      if ($('topbarSectionSubtitle')) {
        $('topbarSectionSubtitle').textContent = MENU_SUBTITLES[menuName] || 'Tempo';
        replayAnimClass($('topbarSectionSubtitle'), 'nesc-sub-swap');
      }
    } else if ($('topbarSectionSubtitle')) {
      $('topbarSectionSubtitle').textContent = MENU_SUBTITLES[menuName] || 'NESC';
      replayAnimClass($('topbarSectionSubtitle'), 'nesc-sub-swap');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });

    triggerHapticTap();

    if (targetSubTab) {
      switchSubTab($(`menu-${menuName}`), targetSubTab);
    } else if (menuName === 'registro') {
      try { resetCardBoardsOnNavigation(''); } catch (e) { console.error('resetCardBoards warning:', e); }
      const regEl = $('menu-registro');
      regEl?.querySelectorAll('.m3-seg-btn[data-subtab]').forEach((b) => b.classList.remove('active'));
      regEl?.querySelectorAll('.sub-pane').forEach((p) => { p.classList.add('hidden'); p.classList.remove('active'); });
      if ($('registroDetailBarHost')) $('registroDetailBarHost').innerHTML = '';
      $('registroOverviewTiles')?.classList.remove('hidden');
      renderRegistroOverviewTiles();
    } else {
      try { resetCardBoardsOnNavigation(''); } catch (e) { console.error('resetCardBoards warning:', e); }
      const activeScreen = $(`menu-${menuName}`);
      if (activeScreen) {
        activeScreen.querySelectorAll('.sub-pane').forEach((pane) => {
          pane.classList.add('hidden');
          pane.classList.remove('active');
        });
        activeScreen.querySelectorAll('.m3-seg-btn[data-subtab], .m3-seg-btn[data-sibilla-nav]').forEach((btn) => {
          btn.classList.remove('active');
        });
      }
      if (menuName === 'impostazioni') {
        if ($('sistemaDetailBarHost')) $('sistemaDetailBarHost').innerHTML = '';
        if ($('sistemaQuickSearch')) $('sistemaQuickSearch').value = '';
        $('sistemaQuickSearchWrap')?.classList.remove('hidden');
        $('sistemaOverviewTiles')?.classList.remove('hidden');
        renderSistemaOverviewTiles();
      }
      if (menuName === 'tavolo') {
        if ($('tavoloDetailBarHost')) $('tavoloDetailBarHost').innerHTML = '';
        $('tavoloOverviewTiles')?.classList.remove('hidden');
        renderTavoloOverviewTiles();
      }
    }

    refreshContextualTarot(menuName);
    trackNescScreen(menuName);

    if (shouldSave) {
      saveCurrentDraftState();
      try { localStorage.setItem('nesc_last_menu_v1', menuName); } catch (_) {}
    }
  }

  function handleAndroidBackNavigation() {
    if ($('starMapStage')?.dataset?.full === '1') {
      $('btnStarMapFull')?.click();
      pushAndroidHistoryGuard('starmap-exit-full');
      return;
    }
    if ($('arcanaModal') && !$('arcanaModal').classList.contains('hidden')) {
      $('arcanaModal').classList.add('hidden');
      pushAndroidHistoryGuard('modal-closed');
      return;
    }
    if ($('accountDrawer') && !$('accountDrawer').classList.contains('hidden')) {
      $('accountDrawer').classList.add('hidden');
      pushAndroidHistoryGuard('account-closed');
      return;
    }
    if ($('briefingModal') && !$('briefingModal').classList.contains('hidden')) {
      $('briefingModal').classList.add('hidden');
      pushAndroidHistoryGuard('briefing-closed');
      return;
    }

    const curMenuEl = $(`menu-${activeMainMenu}`);
    if (curMenuEl) {
      const openSub = curMenuEl.querySelector('.sub-pane.active:not(.hidden)');
      if (openSub) {
        switchMainMenu(activeMainMenu, false, false);
        pushAndroidHistoryGuard('hub-reset');
        return;
      }
    }

    if (activeMainMenu === 'tarocchi' && activeLameDeck !== 'none') {
      setLameDeckMode('none');
      try { resetCardBoardsOnNavigation(''); } catch (_) {}
      pushAndroidHistoryGuard('lame-hub');
      return;
    }

    if (navHistoryStack.length > 1) {
      navHistoryStack.pop();
      const prevMenu = navHistoryStack[navHistoryStack.length - 1] || 'registro';
      switchMainMenu(prevMenu, false, false);
      pushAndroidHistoryGuard(prevMenu);
      return;
    }

    if (activeMainMenu !== 'registro') {
      navHistoryStack = ['registro'];
      switchMainMenu('registro', false, false);
      pushAndroidHistoryGuard('registro');
      return;
    }

    const now = Date.now();
    if (now - lastBackExitAttempt < 2200) {
      const capApp = window.Capacitor?.Plugins?.App;
      if (capApp && typeof capApp.exitApp === 'function') {
        capApp.exitApp();
      }
      return;
    }
    lastBackExitAttempt = now;
    pushAndroidHistoryGuard('exit-confirm');
    showToast('Premi di nuovo Indietro entro 2 secondi per uscire da NESC.');
  }

  function registerCapacitorBackListener() {
    if (nativeCapacitorBackActive) return true;
    const capApp = window.Capacitor?.Plugins?.App;
    if (capApp && typeof capApp.addListener === 'function') {
      nativeCapacitorBackActive = true;
      capApp.addListener('backButton', () => {
        handleAndroidBackNavigation();
      });
      return true;
    }
    return false;
  }

  function setupAndroidBackHandler() {
    if (registerCapacitorBackListener()) {
      return;
    }

    pushAndroidHistoryGuard('init');
    window.addEventListener('popstate', () => {
      if (nativeCapacitorBackActive) return;
      handleAndroidBackNavigation();
    });
    document.addEventListener('deviceready', () => {
      registerCapacitorBackListener();
    }, { once: true });
  }

  let cachedCardMatchers = null;

  function getCardMatchers78() {
    if (cachedCardMatchers) return cachedCardMatchers;
    const deck = NescEngine.FULL_TAROT_DECK;
    const list = [];

    deck
      .filter((c) => !c.isMajor)
      .forEach((c) => {
        const variants = [escapeRegex(c.name)];
        if (c.alt) variants.push(escapeRegex(c.alt));
        list.push({
          card: c,
          rx: new RegExp(`\\b(?:${variants.join('|')})\\b`, 'i')
        });
      });

    const majorSynonyms = {
      0: 'il\\s+matto|matto',
      1: 'il\\s+bagatto|il\\s+mago|bagatto|mago',
      2: 'la\\s+papessa|papessa',
      3: "l['’]imperatrice|imperatrice",
      4: "l['’]imperatore|imperatore",
      5: 'il\\s+papa|lo\\s+ierofante|ierofante|il\\s+ierofante',
      6: 'gli\\s+amanti|amanti',
      7: 'il\\s+carro|carro',
      8: 'la\\s+forza',
      9: "l['’]eremita|eremita",
      10: 'la\\s+ruota(?:\\s+della\\s+fortuna)?',
      11: 'la\\s+giustizia',
      12: "l['’]appeso|appeso",
      13: 'la\\s+morte',
      14: 'la\\s+temperanza|temperanza',
      15: 'il\\s+diavolo|diavolo',
      16: 'la\\s+torre',
      17: 'le\\s+stelle|la\\s+stella',
      18: 'la\\s+luna',
      19: 'il\\s+sole',
      20: 'il\\s+giudizio',
      21: 'il\\s+mondo'
    };

    deck
      .filter((c) => c.isMajor)
      .forEach((c) => {
        const pat = majorSynonyms[c.num] || escapeRegex(c.name);
        list.push({
          card: c,
          rx: new RegExp(`\\b(?:${pat})\\b`, 'i')
        });
      });

    cachedCardMatchers = list;
    return list;
  }

  const DECK_CARD_MAP = new Map(NescEngine.FULL_TAROT_DECK.map((c) => [c.id, c]));
  const MAJOR_NUM_MAP = new Map(NescEngine.FULL_TAROT_DECK.filter((c) => c.isMajor).map((c) => [c.num, c]));

  function findCardById(cardId) {
    return DECK_CARD_MAP.get(cardId) || NescEngine.FULL_TAROT_DECK[0];
  }

  function findMajorByNum(num) {
    return MAJOR_NUM_MAP.get(num) || NescEngine.FULL_TAROT_DECK[0];
  }

  function formatCardShortLabel(cardObj, isReversed) {
    if (!cardObj) return '0 • Il Matto';
    const base = cardObj.isMajor
      ? `${NescTarotArt.ROMAN[cardObj.num]} • ${cardObj.name}`
      : cardObj.name;
    return isReversed ? `${base} (R)` : base;
  }

  function detectCardInText78(text, fallbackCardId = 'M00') {
    const fallbackCard = findCardById(fallbackCardId);
    if (!text || !text.trim()) {
      return { card: fallbackCard, reversed: false, matched: false };
    }
    const matchers = getCardMatchers78();
    let best = null;
    for (const item of matchers) {
      const m = item.rx.exec(text);
      if (m && (!best || m.index < best.index)) {
        const around = text.slice(m.index, m.index + m[0].length + 34);
        const reversed = /rovesciat|ombra|\(rev\)|\(r\)|▼\s*rev/i.test(around);
        best = { card: item.card, reversed, matched: true, index: m.index };
      }
    }
    return best || { card: fallbackCard, reversed: false, matched: false };
  }

  function mountContextualTarot(menuId, cardObj, reasonText, reversed = false) {
    if (!window.NescTarotArt || !cardObj) return;
    const targetMenu = menuId === 'guerra' ? 'guerra' : (MENU_ALIASES[menuId] ? MENU_ALIASES[menuId][0] : menuId);
    const frame = document.querySelector(`[data-tarot-frame="${targetMenu}"]`);
    const labelEl = document.querySelector(`[data-tarot-label="${targetMenu}"]`);
    const reasonEl = document.querySelector(`[data-tarot-reason="${targetMenu}"]`);
    if (!frame) return;

    const prev = activeContextualCard[targetMenu] || {};
    const changed = prev.id !== cardObj.id || prev.reversed !== Boolean(reversed) || !frame.firstChild;
    activeContextualCard[targetMenu] = { id: cardObj.id, reversed: Boolean(reversed) };

    if (labelEl) labelEl.textContent = formatCardShortLabel(cardObj, reversed);
    if (reasonEl && reasonText) reasonEl.textContent = reasonText;

    if (changed) {
      frame.innerHTML = NescTarotArt.renderTarotCardSvg(cardObj, Boolean(reversed));
      frame.classList.toggle('is-reversed-card', Boolean(reversed));
      frame.classList.remove('tarot-glitch-pulse');
      requestAnimationFrame(() => frame.classList.add('tarot-glitch-pulse'));
    }
  }

  function getMajorCardForLifePath(lpValue, lpSingle) {
    if (lpValue === 22) return findMajorByNum(0);
    if (lpValue === 11) return findMajorByNum(8);
    if (lpValue === 33) return findMajorByNum(6);
    if (lpSingle === 8) return findMajorByNum(11);
    return findMajorByNum(lpSingle);
  }

  function getDayQuickCardIds() {
    return [$('dayCard1Select')?.value, $('dayCard2Select')?.value, $('dayCard3Select')?.value].filter(Boolean);
  }

  function getTacticCardIds() {
    return [$('card1Select')?.value, $('card2Select')?.value, $('card3Select')?.value].filter(Boolean);
  }

  function getDailyWarArcanaInfo() {
    const today = todayIso();
    if (currentProfile && NescEngine.calculateDateNumbers) {
      const calc = NescEngine.calculateDateNumbers(currentProfile, today);
      const pd = calc.personalDay.value;
      const card = pd === 22 ? findMajorByNum(0) : pd === 11 ? findMajorByNum(8) : findMajorByNum(calc.personalDay.single);
      const debtTag = calc.personalDay.karmicDebt ? ` • Debito ${calc.personalDay.karmicDebt}` : '';
      return {
        card,
        reason: `Arcano del Giorno (${calc.dateIt}) • Giorno Pers. ${pd}${debtTag}`
      };
    }
    const scan = window.NescSessionPrompts?.calculateKarmicDateScan?.(today);
    if (scan) {
      const uVal = scan.universalScan.final;
      const card = uVal === 22 ? findMajorByNum(0) : uVal === 11 ? findMajorByNum(8) : findMajorByNum(uVal % 9 || 9);
      const kTag = scan.allKarmic.length ? ` • Karmico ${scan.allKarmic.join('/')}` : '';
      return {
        card,
        reason: `Arcano del Giorno (${scan.dateIt}) • Universale ${uVal}${kTag}`
      };
    }
    return { card: findMajorByNum(4), reason: 'Arcano del Giorno calibrato sui numeri karmici' };
  }

  function getDailyTarotCardInfo() {
    const today = todayIso();
    const parts = today.split('-').map(Number);
    const seed = (parts[0] || 2026) * 10000 + (parts[1] || 1) * 100 + (parts[2] || 1);
    const majors = NescEngine.FULL_TAROT_DECK.filter((c) => c.isMajor);
    if (currentProfile && NescEngine.calculateDateNumbers) {
      const calc = NescEngine.calculateDateNumbers(currentProfile, today);
      const pd = calc.personalDay.value;
      const idx = (seed + calc.personalDay.single + calc.universalDay.single) % majors.length;
      const card = majors[idx] || findMajorByNum(1);
      return {
        card,
        reason: `Carta del Giorno (${calc.dateIt}) • Giorno Pers. ${pd}`
      };
    }
    const scan = window.NescSessionPrompts?.calculateKarmicDateScan?.(today);
    const dateIt = scan?.dateIt || today.split('-').reverse().join('/');
    const uVal = scan?.universalScan?.final ?? ((seed % 9) || 9);
    const card = majors[seed % majors.length] || findMajorByNum(1);
    return {
      card,
      reason: `Carta del Giorno (${dateIt}) • Universale ${uVal}`
    };
  }

  function refreshContextualTarot(menuId) {
    if (!window.NescTarotArt) return;
    const targetMenu = menuId === 'guerra' ? 'guerra' : (MENU_ALIASES[menuId] ? MENU_ALIASES[menuId][0] : menuId);

    if (targetMenu === 'registro') {
      if (currentProfile) {
        const gCard = getMajorCardForLifePath(currentProfile.lifePath.value, currentProfile.lifePath.single);
        mountContextualTarot('registro', gCard, `Arcano Guardiano del Cammino ${currentProfile.lifePath.label}`, false);
      } else {
        mountContextualTarot('registro', findMajorByNum(0), 'Punto zero prima della decodifica', false);
      }
      return;
    }

    if (targetMenu === 'calendario') {
      const dayIds = getDayQuickCardIds();
      const tacticIds = getTacticCardIds();
      if (dayIds.length > 0) {
        const c = findCardById(dayIds[dayIds.length - 1]);
        mountContextualTarot('calendario', c, 'Lama attiva nella stesa rapida del giorno', false);
      } else if (tacticIds.length > 0) {
        const c = findCardById(tacticIds[tacticIds.length - 1]);
        mountContextualTarot('calendario', c, 'Lama attiva nella Finestra Tattica', false);
      } else if (lastDayReading?.calc) {
        const pd = lastDayReading.calc.personalDay.value;
        const card = pd === 22 ? findMajorByNum(0) : pd === 11 ? findMajorByNum(8) : findMajorByNum(lastDayReading.calc.personalDay.single);
        mountContextualTarot('calendario', card, `Guardiano del Giorno Personale ${pd}`, false);
      } else {
        mountContextualTarot('calendario', findMajorByNum(10), 'Cicli temporali e rotazione delle finestre', false);
      }
      return;
    }

    if (targetMenu === 'tarocchi') {
      const firstFilled = celticSlotsState.find((s) => s.id);
      if (firstFilled) {
        const card = findCardById(firstFilled.id);
        mountContextualTarot('tarocchi', card, 'Lama centrale attiva sul tavolo RWS', firstFilled.reversed);
        return;
      }
      const dailyInfo = getDailyTarotCardInfo();
      const kickerEl = document.querySelector('[data-ctx-tarot="tarocchi"] .ctx-tarot-kicker');
      if (kickerEl) kickerEl.textContent = 'CARTA DEL GIORNO';
      mountContextualTarot('tarocchi', dailyInfo.card, dailyInfo.reason, false);
      return;
    }

    if (targetMenu === 'tavolo') {
      const combined = [
        $('inputPipelineQuestion')?.value || '',
        $('inputOracleReadingText')?.value || '',
        $('inputPanelDecision')?.value || '',
        $('inputDominioScenario')?.value || '',
        $('inputTriageMsgText')?.value || '',
        $('inputDreamText')?.value || ''
      ].join(' ').trim();
      if (combined) {
        const found = detectCardInText78(combined, 'M11');
        if (found.matched) {
          mountContextualTarot('tavolo', found.card, 'Lama al centro del Tavolo Tattico', found.reversed);
        } else {
          const majors = NescEngine.FULL_TAROT_DECK.filter((c) => c.isMajor);
          let h = 0;
          for (let i = 0; i < combined.length; i++) h = (h * 31 + combined.charCodeAt(i)) >>> 0;
          mountContextualTarot('tavolo', majors[h % majors.length], 'Arcano calibrato sul caso attivo', false);
        }
      } else {
        mountContextualTarot('tavolo', findMajorByNum(11), 'Protocollo 3 Livelli • Oracolo • Consiglio', false);
      }
      return;
    }

    if (targetMenu === 'guerra') {
      const dailyWar = getDailyWarArcanaInfo();
      mountContextualTarot('guerra', dailyWar.card, dailyWar.reason, false);
      return;
    }

    if (targetMenu === 'impostazioni') {
      mountContextualTarot('impostazioni', findMajorByNum(14), '10 Temi Pixel • Chiavi AI • Backup', false);
    }
  }

  function refreshTavoloTilesTarots() {
    if (!window.NescEngine || !window.NescTarotArt) return;
    const majors = NescEngine.FULL_TAROT_DECK.filter((c) => c.isMajor);
    if (!majors.length) return;
    const seedBase = `${currentProfile ? currentProfile.fullName + currentProfile.birthDateStr : 'NESC'}:${todayIso()}`;
    const keys = ['tav-pipeline', 'pan-review', 'war-dominio', 'war-messaggi', 'war-sogni', 'oli-reset', 'tav-dossier'];
    keys.forEach((key, idx) => {
      const frame = document.querySelector(`[data-tavolo-card-frame="${key}"]`);
      const label = document.querySelector(`[data-tavolo-card-label="${key}"]`);
      if (!frame && !label) return;
      let h = 0;
      const s = `${seedBase}:${key}:${idx}`;
      for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
      const card = majors[h % majors.length];
      if (label) label.textContent = card.name;
      if (frame) frame.innerHTML = NescTarotArt.renderTarotCardSvg(card, false);
    });
  }

  function refreshAllContextualTarots() {
    Object.keys(MENU_SUBTITLES).forEach((m) => refreshContextualTarot(m));
    refreshContextualTarot('guerra');
    refreshTavoloTilesTarots();
    window.NescSibillaAndOlistica?.renderSibillaDailyCard?.();
  }

  function buildCardPersonalLensHtml(cardObj, isReversed) {
    if (!currentProfile || !window.NescEngine) {
      return `<div class="nesc-block" style="border-color:rgba(0,240,255,0.28);">
        <div class="nesc-section-title">🔎 Lente: Questa Carta × Oggi</div>
        <p class="nesc-list-line">Compila il tuo profilo in <strong>Identità</strong> per incrociare questa carta con il tuo Cammino e il Giorno Personale di oggi.</p>
      </div>`;
    }
    const toSingle = (v) => {
      let n = Math.abs(parseInt(v, 10) || 0);
      while (n > 9) n = String(n).split('').reduce((a, d) => a + Number(d), 0);
      return n;
    };
    const rankMap = { asso: 1, fante: 2, donna: 3, regina: 3, re: 4, cavallo: 5 };
    const rawNum = cardObj.num !== undefined
      ? cardObj.num
      : (rankMap[String(cardObj.rank || '').toLowerCase()] ?? (parseInt(cardObj.rank, 10) || 1));
    const cardSingle = rawNum === 0 ? 0 : toSingle(rawNum);

    const todayC = NescEngine.calculateDateNumbers(currentProfile, todayIso());
    const lpS = Number(currentProfile.lifePath?.single || 0);
    const gpS = Number(todayC?.personalDay?.single || 0);
    const isMissing = cardSingle >= 1 && cardSingle <= 9 && (currentProfile.nameData?.counts?.[cardSingle] || []).length === 0;

    const signals = [];
    if (cardSingle === 0) {
      signals.push('Punto zero fuori matrice: azzera schemi vecchi e apre campo libero.');
    } else {
      if (cardSingle === lpS) signals.push(`<strong>Risonanza diretta</strong> col tuo Cammino ${escapeHtml(currentProfile.lifePath.label)}.`);
      if (cardSingle === gpS) signals.push(`<strong>Amplifica oggi</strong> il tuo Giorno Personale (GP ${escapeHtml(todayC.personalDay.label)}).`);
      if (isMissing) signals.push(`<strong>Tocca la tua Lezione Mancante ${cardSingle}</strong>: prova pratica da gestire con lucidità.`);
    }
    if (!signals.length) {
      signals.push(`Numero carta <strong>${cardSingle}</strong> su Giorno Personale <strong>${escapeHtml(todayC.personalDay.label)}</strong>: influenza di contesto (${escapeHtml(cardObj.element || 'Neutra')}).`);
    }
    const polarita = isReversed
      ? 'Carta rovesciata: energia frenata o interna — non forzare, osserva il blocco prima di agire.'
      : 'Carta dritta: canale aperto — applica subito l’azione pratica indicata.';

    return `<div class="nesc-block" style="border-color:rgba(0,240,255,0.4);background:rgba(0,240,255,0.06);">
      <div class="nesc-section-title" style="color:#00f0ff;">🔎 Lente: Cosa attiva in te oggi</div>
      ${signals.map((s) => `<p class="nesc-list-line">• ${s}</p>`).join('')}
      <p class="nesc-list-line" style="margin-top:0.25rem;"><strong>Direzione:</strong> ${polarita}</p>
    </div>`;
  }

  function renderModalCardAtCurrentIndex() {
    if (!modalCardList.length) return;
    const cardObj = modalCardList[modalCardIndex] || NescEngine.FULL_TAROT_DECK[0];
    const isSibilla = Boolean(cardObj.isSibilla || /^S[CFQP]\d+/i.test(String(cardObj.id || '')));
    const personalLensHtml = buildCardPersonalLensHtml(cardObj, modalCardReversed);
    if (isSibilla) {
      $('arcanaModalOverline').textContent = `Vera Sibilla Italiana • Seme di ${cardObj.suit} (${cardObj.element})`;
      $('arcanaModalTitle').textContent = `${cardObj.name} (${cardObj.rank})${modalCardReversed ? ' (Rovesciata)' : ''}`;
      if ($('arcanaModalCounter')) {
        $('arcanaModalCounter').textContent = `${modalCardIndex + 1} / ${modalCardList.length}`;
      }
      $('arcanaModalArt').innerHTML = NescTarotArt.renderSibillaCardSvg
        ? NescTarotArt.renderSibillaCardSvg(cardObj, modalCardReversed)
        : '';
      $('arcanaModalInfo').innerHTML = `
        <div class="nesc-block">
          <div class="nesc-section-title">☀️ Significato Dritto / Apertura</div>
          <p class="nesc-list-line">${escapeHtml(cardObj.open)}.</p>
        </div>
        <div class="nesc-block">
          <div class="nesc-section-title">🌑 Polarità Rovesciata / Ombra</div>
          <p class="nesc-list-line">${escapeHtml(cardObj.shadow)}.</p>
        </div>
        <div class="nesc-block">
          <div class="nesc-section-title">⏱️ Velocità Balistica del Seme</div>
          <p class="nesc-list-line">Indice di rapidità: <strong>${cardObj.speed || 55}/100</strong> • Elemento <strong>${escapeHtml(cardObj.element)}</strong>.</p>
        </div>
        ${personalLensHtml}
      `;
      return;
    }

    $('arcanaModalOverline').textContent = cardObj.isMajor
      ? `Arcano Maggiore ${NescTarotArt.ROMAN[cardObj.num]} • Elemento ${cardObj.element}`
      : `Arcano Minore • Seme di ${cardObj.suit} (${cardObj.element})`;
    $('arcanaModalTitle').textContent = `${cardObj.displayName}${modalCardReversed ? ' (Rovesciata)' : ''}`;
    if ($('arcanaModalCounter')) {
      $('arcanaModalCounter').textContent = `${modalCardIndex + 1} / ${modalCardList.length}`;
    }
    $('arcanaModalArt').innerHTML = NescTarotArt.renderTarotCardSvg(cardObj, modalCardReversed);
    $('arcanaModalInfo').innerHTML = `
      <div class="nesc-block">
        <div class="nesc-section-title">☀️ Vettore Dritto / Apertura</div>
        <p class="nesc-list-line">${escapeHtml(cardObj.open)}.</p>
        <p class="nesc-list-line"><strong>Esito concreto:</strong> ${escapeHtml(cardObj.result)}.</p>
      </div>
      <div class="nesc-block">
        <div class="nesc-section-title">🌑 Attrito &amp; Polarità d'Ombra</div>
        <p class="nesc-list-line"><strong>Attrito:</strong> ${escapeHtml(cardObj.friction)}.</p>
        <p class="nesc-list-line"><strong>Ombra:</strong> ${escapeHtml(cardObj.shadow)}.</p>
      </div>
      <div class="nesc-block">
        <div class="nesc-section-title">🗝️ Lama Grimaldello (Mossa pratica)</div>
        <p class="nesc-list-line">${escapeHtml(cardObj.lever)}.</p>
      </div>
      ${personalLensHtml}
    `;
  }

  function stepArcanaModal(delta) {
    if (!modalCardList.length) return;
    modalCardIndex = (modalCardIndex + delta + modalCardList.length) % modalCardList.length;
    modalCardReversed = false;
    renderModalCardAtCurrentIndex();
    replayAnimClass($('arcanaModalArt'), 'nesc-modal-card-enter');
  }

  function openArcanaDetailModal(cardObj, isReversed = false, listOverride = null) {
    if (!cardObj) return;
    modalCardList = Array.isArray(listOverride) && listOverride.length > 0 ? listOverride : NescEngine.FULL_TAROT_DECK;
    const idx = modalCardList.findIndex((c) => c.id === cardObj.id);
    modalCardIndex = idx >= 0 ? idx : 0;
    modalCardReversed = Boolean(isReversed);
    renderModalCardAtCurrentIndex();
    replayAnimClass($('arcanaModalArt'), 'nesc-modal-card-enter');
    $('arcanaModal').classList.remove('hidden');
    pushAndroidHistoryGuard('arcana-modal');
  }

  function getFilteredDeckCards(filterKey) {
    return NescEngine.FULL_TAROT_DECK.filter((c) => {
      if (filterKey === 'all') return true;
      if (filterKey === 'majors') return c.isMajor;
      return !c.isMajor && c.suit === filterKey;
    });
  }

  let tarotGalleryRendered = false;
  let currentTarotGalleryCards = [];

  function renderDeckGallery(filterKey = 'all') {
    const grid = $('arcanaGalleryGrid');
    if (!window.NescTarotArt || !grid) return;
    activeDeckFilter = filterKey;
    tarotGalleryRendered = true;

    document.querySelectorAll('[data-deck-filter]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.deckFilter === filterKey);
    });

    currentTarotGalleryCards = getFilteredDeckCards(filterKey);

    grid.innerHTML = currentTarotGalleryCards
      .map((c) => {
        const label = c.isMajor ? `${NescTarotArt.ROMAN[c.num]} • ${c.name}` : c.name;
        return `
          <div class="arcana-gallery-item" data-card-id="${escapeHtml(c.id)}">
            ${NescTarotArt.renderTarotCardGalleryImg ? NescTarotArt.renderTarotCardGalleryImg(c) : NescTarotArt.renderTarotCardSvg(c, false)}
            <div class="arcana-gallery-label">${escapeHtml(label)}</div>
          </div>
        `;
      })
      .join('');

    if (!grid.dataset.delegated) {
      grid.dataset.delegated = '1';
      grid.addEventListener('click', (e) => {
        const item = e.target.closest('[data-card-id]');
        if (!item) return;
        openArcanaDetailModal(findCardById(item.dataset.cardId), false, currentTarotGalleryCards);
      });
    }
  }

  function initArcanaShowcaseAndGallery() {
    if (!window.NescTarotArt) return;
    if ($('onboardingFoolArt')) {
      $('onboardingFoolArt').innerHTML = NescTarotArt.renderFoolHeroCard();
      $('onboardingFoolArt').style.cursor = 'pointer';
      $('onboardingFoolArt').addEventListener('click', () => {
        openArcanaDetailModal(NescEngine.FULL_TAROT_DECK[0], false, NescEngine.FULL_TAROT_DECK);
      });
    }
    if ($('featuredFoolCardContainer')) {
      $('featuredFoolCardContainer').innerHTML = NescTarotArt.renderFoolHeroCard();
      $('featuredFoolCardContainer').style.cursor = 'pointer';
      $('featuredFoolCardContainer').addEventListener('click', () => {
        openArcanaDetailModal(NescEngine.FULL_TAROT_DECK[0], false, NescEngine.FULL_TAROT_DECK);
      });
    }

    document.addEventListener('click', (e) => {
      const galTab = e.target.closest('[data-subtab="tar-galleria"]');
      if (galTab && !tarotGalleryRendered) renderDeckGallery('all');
      const filterBtn = e.target.closest('[data-deck-filter]');
      if (filterBtn) renderDeckGallery(filterBtn.dataset.deckFilter);
    });
  }

  function computeCalibrationInsights() {
    if (!window.NescAuthSync) return { missedNums: [], warningText: '' };
    const list = NescAuthSync.loadLocalHistory();
    const missedEntries = list.filter((x) => x.outcome === 'miss');
    if (!missedEntries.length) return { missedNums: [], warningText: '' };

    const missingSet = new Set(currentProfile?.nameData?.missingLessons || []);
    const hitMissing = [];
    missedEntries.forEach((m) => {
      const txt = `${m.title || ''} ${m.outputText || ''}`;
      missingSet.forEach((num) => {
        if (new RegExp(`\\b${num}\\b`).test(txt) && !hitMissing.includes(num)) {
          hitMissing.push(num);
        }
      });
    });

    if (!currentProfile) return { missedNums: hitMissing, warningText: '' };
    const todayC = NescEngine.calculateDateNumbers(currentProfile, todayIso());
    const pdSingle = todayC.personalDay.single;
    if (hitMissing.includes(pdSingle) || todayC.personalDay.karmicDebt) {
      return {
        missedNums: hitMissing,
        warningText: `⚠️ Calibrazione Evolutiva: oggi il Giorno Personale ${todayC.personalDay.value} tocca una frequenza su cui in passato hai segnato esiti mancati. Verifica i fatti due volte prima di firmare o forzare.`
      };
    }
    return { missedNums: hitMissing, warningText: '' };
  }

  function renderTodayOraclePanel() {
    if (!$('oracleTodayPanel') || !NescEngine.buildTodayOracleForecast) return;
    const today = todayIso();
    const forecast = NescEngine.buildTodayOracleForecast(currentProfile, today);
    lastTodayOracleForecast = forecast;

    const calAlert = $('oracleCalibrationAlert');
    if (calAlert) {
      const calInfo = computeCalibrationInsights();
      if (calInfo.warningText) {
        calAlert.textContent = calInfo.warningText;
        calAlert.classList.remove('hidden');
      } else {
        calAlert.classList.add('hidden');
      }
    }

    if ($('oracleTodayOverline')) {
      $('oracleTodayOverline').textContent = forecast.isPersonal
        ? `Bollettino dell'Oracolo per ${currentProfile.callName} • Oggi ${forecast.dateIt}`
        : `Frequenza Universale di Oggi • ${forecast.dateIt}`;
    }
    if ($('oracleTodayTitle')) {
      $('oracleTodayTitle').textContent = forecast.isPersonal
        ? `Oggi (${forecast.dateIt}) — Giorno Personale ${forecast.personalValue}`
        : `Oggi (${forecast.dateIt}) — Giorno Universale ${forecast.universalValue}`;
    }

    if ($('oracleTodayCardArt') && window.NescTarotArt && forecast.guardianCard) {
      $('oracleTodayCardArt').innerHTML = NescTarotArt.renderTarotCardSvg(forecast.guardianCard, false);
      $('oracleTodayCardArt').onclick = () => openArcanaDetailModal(forecast.guardianCard, false, NescEngine.FULL_TAROT_DECK);
    }

    if ($('oracleTodayBadges')) {
      const b = [];
      if (forecast.isPersonal && forecast.calc) {
        const c = forecast.calc;
        b.push(`<span class="q-badge master">Giorno Pers. ${c.personalDay.value}</span>`);
        b.push(`<span class="q-badge">Mese Pers. ${c.personalMonth.value}</span>`);
        b.push(`<span class="q-badge">Anno Pers. ${c.personalYear.value}</span>`);
        b.push(`<span class="q-badge">Universale ${c.universalDay.value}</span>`);
        if (c.activeDebts.length) {
          c.activeDebts.forEach((d) => b.push(`<span class="q-badge debt">⚠️ Debito ${escapeHtml(d.code)}</span>`));
        }
      } else {
        b.push(`<span class="q-badge master">Giorno Universale ${forecast.universalValue}</span>`);
        b.push(`<span class="q-badge">Guardiano: ${escapeHtml(forecast.guardianCard?.name || 'Il Matto')}</span>`);
      }
      $('oracleTodayBadges').innerHTML = b.join('');
    }

    if (window.NescCharts && $('oracleTodayWeekTimeline')) {
      NescCharts.timeline($('oracleTodayWeekTimeline'), forecast.timeline7, {
        title: forecast.isPersonal
          ? `Previsione 7 Giorni per ${currentProfile.callName} (da oggi)`
          : 'Previsione 7 Giorni Universali (da oggi)'
      });
    }

    renderNescBlocks($('oracleTodayNarrative'), forecast.blocks);
  }

  function autoFillOracleFromActiveCase(force = false) {
    const area = $('inputOracleReadingText');
    if (!area) return;
    const src = activeSessionCase?.text || '';
    const isExternal = activeSessionCase && !['Oracolo', 'Oracolo AI'].includes(activeSessionCase.source);
    const hasNew = Boolean(isExternal && area.dataset.lastCaseCreated !== activeSessionCase.createdAt);
    if (src && (force || !area.value.trim() || hasNew)) {
      area.value = src;
      area.dataset.lastCaseCreated = activeSessionCase.createdAt || '';
      if (!$('inputOracleDate').value) $('inputOracleDate').value = todayIso();
      refreshContextualTarot('tavolo');
    }
  }

  function autoFillPanelFromActiveCase(force = false) {
    const area = $('inputPanelOracleData');
    if (!area) return;
    const bestSrc = lastExternalCase?.text || activeSessionCase?.text || lastOraclePlainText || '';
    const seqStr = String(lastExternalCase?.seq || 0);
    const hasNewCase = Boolean(lastExternalCase && area.dataset.lastCaseSeq !== seqStr);
    if (bestSrc && (force || !area.value.trim() || hasNewCase)) {
      area.value = bestSrc;
      area.dataset.lastCaseSeq = seqStr;
      refreshContextualTarot('tavolo');
    }
  }

  function drawRandomTriadCards() {
    const deck = [...NescEngine.FULL_TAROT_DECK];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck.slice(0, 3);
  }

  async function runFullThreeLevelPipeline(forceAi = false) {
    const q = $('inputPipelineQuestion')?.value.trim() || '';
    const domain = $('selectPipelineDomain')?.value || 'decisione';
    if (q.length < 4) {
      showToast('Scrivi prima il quesito o lo scenario da passare ai 3 livelli.', 'err');
      return;
    }

    const host = $('pipelineResultsHost');
    const triadRow = $('pipelineTriadRow');
    const out1 = $('pipelineLevel1Out');
    const out2 = $('pipelineLevel2Out');
    const out3 = $('pipelineLevel3Out');

    const pickedCards = drawRandomTriadCards();
    const cardIds = pickedCards.map((c) => c.id);
    const today = todayIso();

    if (host) host.classList.remove('hidden');
    if (triadRow && window.NescTarotArt) {
      triadRow.innerHTML = pickedCards
        .map(
          (card) =>
            `<div class="glitch-card-hover" style="cursor:pointer;" data-pipe-card="${escapeHtml(card.id)}">${NescTarotArt.renderTarotCardSvg(card, false)}</div>`
        )
        .join('');
      triadRow.querySelectorAll('[data-pipe-card]').forEach((el) => {
        el.addEventListener('click', () => openArcanaDetailModal(findCardById(el.dataset.pipeCard), false, pickedCards));
      });
    }

    mountContextualTarot('tavolo', pickedCards[0], 'Livello 1: Lama di Apertura del Protocollo', false);

    const useAi = forceAi || isAiModeActive();
    const ballisticLocal = NescEngine.buildBallisticTarotReading(cardIds, domain, q, today);

    if (!useAi) {
      renderNescBlocks(out1, [{ title: ballisticLocal.headerLine, lines: ballisticLocal.bodyLines }]);

      let oracleDigest = ballisticLocal.plainText;
      if (currentProfile) {
        const oRes = NescEngine.buildOracleReading(currentProfile, `Domanda: ${q}\n${ballisticLocal.plainText}`, today, 14);
        renderNescBlocks(out2, oRes.blocks);
        oracleDigest = oRes.blocks.map((b) => `${b.title}\n${b.lines.join('\n')}`).join('\n\n');
      } else {
        renderNescBlocks(out2, [
          {
            title: '🧮 Filtro Temporale (Profilo non compilato)',
            lines: ['Compila Identità per incrociare le 3 lame con i tuoi Giorni Personali. Passo direttamente al Consiglio sul testo delle lame.']
          }
        ]);
      }

      const pRes = NescEngine.buildAdvisoryPanelReview(currentProfile, oracleDigest, q, activeAdvisorsList, 'balanced');
      lastPanelResult = pRes;
      renderPanelReviewVisualInto(out3, pRes, false);

      lastPipelineDigest = formatDossierAsXml('Protocollo 3 Livelli', q, `${ballisticLocal.plainText}\n\n${oracleDigest}\n\n${pRes.plainSummary}`, today);
      setActiveCase('Protocollo 3 Livelli', q, `${ballisticLocal.plainText}\n\n${oracleDigest}`);
      NescAuthSync.addHistoryEntry({
        type: 'consiglio',
        title: `[3 Livelli] ${q}`,
        decisionLine: q,
        sourceOracle: oracleDigest,
        outputText: pRes.plainSummary
      });
      renderHistoryList();
      return;
    }

    if (aiSettings.mode === 'offline') {
      switchMainMenu('aikeys');
      showAiTestFeedback('Inserisci la tua chiave AI per attivare Nesc AI.', false);
      return;
    }

    renderAiLoadingState(out1, 'Nesc AI • Livello 1 (Taglio Simbolico)...');
    renderAiLoadingState(out2, 'Nesc AI • Livello 2 (Incrocio Oracolo)...');
    renderAiLoadingState(out3, 'Nesc AI • Livello 3 (Voto del Consiglio)...');

    try {
      const prompt1 = formatBallisticAiUserPrompt(cardIds, domain, q, today);
      const expectedPipe = pickedCards.map((c, idx) => ({ pos: idx + 1, card: c, reversed: false }));
      let reply1 = await callSealedAi('tarocchi_balistici', prompt1);
      reply1 = await verifyAndRepairAiCards(reply1, expectedPipe, (repairNote) =>
        callSealedAi('tarocchi_balistici', `${prompt1}${repairNote}`)
      );
      renderPlainAiText(out1, reply1);
      renderLockedCardsBanner(out1, expectedPipe, 'Lame Protocollo Livello 1');

      let reply2 = reply1;
      if (currentProfile) {
        const precalc = NescEngine.buildOracleReading(currentProfile, `Domanda: ${q}\n${reply1}`, today, 14);
        const calDigest = precalc.timeline
          .map((c) => `${c.dateIt}: GU=${c.universalDay.value}, AP=${c.personalYear.value}, MP=${c.personalMonth.value}, GP=${c.personalDay.value}${c.personalDay.karmicDebt ? '[' + c.personalDay.karmicDebt + ']' : ''}`)
          .join(' | ');
        reply2 = await callSealedAi(
          'oracolo',
          `MODALITÀ CON_LETTURA (ORACOLO). Data: ${precalc.anchorCalc.dateIt}.\nCalendario verificato 14 giorni:\n${calDigest}\n\n--- LETTURA ---\n${reply1}`
        );
        renderPlainAiText(out2, reply2);
      } else {
        renderPlainAiText(out2, '🧮 Compila Identità per sovrapporre il calendario personale ai Tarocchi.');
      }

      const baseFallback = NescEngine.buildAdvisoryPanelReview(currentProfile, reply2, q, activeAdvisorsList, 'balanced');
      const reply3 = await callSealedAi(
        'consiglio',
        `Decisione / Dilemma: ${q}\n\n--- DATI FORNITI DALL'ORACOLO ---\n${reply2}\n--- FINE ---`,
        { advisors: activeAdvisorsList, stance: 'balanced' }
      );
      const parsedVisual = parseAiPanelReplyToVisual(reply3, activeAdvisorsList, baseFallback);
      lastPanelResult = parsedVisual;
      renderPanelReviewVisualInto(out3, parsedVisual, true);

      lastPipelineDigest = formatDossierAsXml('Protocollo 3 Livelli AI', q, `${reply1}\n\n${reply2}\n\n${reply3}`, today);
      setActiveCase('Protocollo 3 Livelli AI', q, `${reply1}\n\n${reply2}`);
      NescAuthSync.addHistoryEntry({
        type: 'consiglio',
        title: `[3 Livelli AI] ${q}`,
        decisionLine: q,
        sourceOracle: reply2,
        outputText: reply3
      });
      renderHistoryList();
    } catch (err) {
      if (err.message !== 'OUT_OF_BAND_OFFLINE') {
        showToast(`Errore Protocollo AI: ${err.message}`, 'err');
      }
    }
  }

  function buildDayGaugeItems(calc, profile) {
    const missingSet = new Set(profile?.nameData?.missingLessons || []);
    return [
      {
        label: 'G. Universale',
        value: calc.universalDay.value,
        sub: NescEngine.getArcanaForNumber(calc.universalDay.value),
        debt: calc.universalDay.karmicDebt,
        friction: missingSet.has(calc.universalDay.single)
      },
      {
        label: 'Anno Pers.',
        value: calc.personalYear.value,
        sub: `Età ${calc.age} anni`,
        debt: calc.personalYear.karmicDebt,
        friction: missingSet.has(calc.personalYear.single)
      },
      {
        label: 'Mese Pers.',
        value: calc.personalMonth.value,
        sub: NescEngine.getMeaningForNumber(calc.personalMonth.value).name,
        debt: calc.personalMonth.karmicDebt,
        friction: missingSet.has(calc.personalMonth.single)
      },
      {
        label: 'Giorno Pers.',
        value: calc.personalDay.value,
        sub: NescEngine.getArcanaForNumber(calc.personalDay.value),
        debt: calc.personalDay.karmicDebt,
        friction: missingSet.has(calc.personalDay.single)
      }
    ];
  }

  function buildOracleTimelineItems(timeline, profile) {
    const missingSet = new Set(profile?.nameData?.missingLessons || []);
    const homeVal = profile?.lifePath?.single || 4;
    return (timeline || []).map((c) => {
      const hasDebt = Boolean(c.personalDay.karmicDebt || c.personalMonth.karmicDebt);
      const isMissing = missingSet.has(c.personalDay.single);
      const isGood = !hasDebt && !isMissing && (c.personalDay.single === homeVal || [1, 3, 4, 8].includes(c.personalDay.single));
      return {
        value: c.personalDay.value,
        short: c.dateIt.slice(0, 5),
        label: c.dateIt,
        tone: hasDebt || isMissing ? 'bad' : isGood ? 'good' : 'neutral'
      };
    });
  }

  function syncAllSectionsToCharts(silent = false) {
    const chunks = [];
    if (currentProfile) {
      chunks.push(
        `[IDENTITÀ • ${currentProfile.fullName}]\n` +
          `Cammino: ${currentProfile.lifePath.label} | Espressione: ${currentProfile.nameData.expression.label} | ` +
          `Anima: ${currentProfile.nameData.soul.label} | Personalità: ${currentProfile.nameData.personality.label}\n` +
          `Debiti: ${currentProfile.personalDebts.join(', ') || 'Nessuno'} | Buchi: ${currentProfile.nameData.missingLessons.join(', ') || 'Nessuno'}`
      );
    }
    if (lastDayReading?.calc) {
      const c = lastDayReading.calc;
      chunks.push(
        `[TEMPO • ${c.dateIt}]\n` +
          `GU: ${c.universalDay.value} | AP: ${c.personalYear.value} | MP: ${c.personalMonth.value} | GP: ${c.personalDay.value}`
      );
    }
    const celticTxt = $('celticNarrative')?.innerText?.trim();
    if (celticTxt) chunks.push('[LAME]\n' + celticTxt.slice(0, 750));

    const oracleTxt = $('oracleNarrative')?.innerText?.trim() || lastTodayOracleForecast?.plainText || '';
    if (oracleTxt) chunks.push('[ORACOLO]\n' + oracleTxt.slice(0, 750));

    const panelTxt = $('panelReviewOutput')?.innerText?.trim();
    if (panelTxt) chunks.push('[PROSPETTIVE]\n' + panelTxt.slice(0, 750));

    const pasteArea = $('inputChartsPasteData');
    const statusEl = $('chartsStatusLabel');
    if (pasteArea && chunks.length) {
      pasteArea.value = chunks.join('\n\n');
      if (statusEl) statusEl.textContent = `Sincronizzati ${chunks.length} moduli attivi nei 6 grafici esplicativi.`;
    } else if (!silent && statusEl && !chunks.length) {
      statusEl.textContent = 'Telemetria di base attiva.';
    }

    renderAllGraficiDashboard(pasteArea?.value || '');
  }

  function renderAllGraficiDashboard(rawText = '') {
    if (!window.NescCharts) return;
    const text = String(rawText || '').trim();
    const today = todayIso();

    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
    const debtsFound = new Set(currentProfile?.personalDebts?.map((d) => parseInt(d, 10)) || []);

    if (currentProfile) {
      for (let n = 1; n <= 9; n++) {
        counts[n] += currentProfile.nameData.counts[n].length;
      }
    }

    if (text) {
      const matches = text.match(/\b([1-9]|11|22|33|13|14|16|19)\b/g) || [];
      matches.forEach((tok) => {
        const val = parseInt(tok, 10);
        if ([13, 14, 16, 19].includes(val)) debtsFound.add(val);
        const s = NescCharts.single(val);
        if (counts[s] !== undefined) counts[s] += 1;
      });
    }

    const fire = counts[1] + counts[5] + counts[9];
    const air = counts[3] + counts[7];
    const earth = counts[4] + counts[8];
    const water = counts[2] + counts[6];

    const elemEntries = [
      ['Fuoco', fire],
      ['Aria', air],
      ['Terra', earth],
      ['Acqua', water]
    ];
    const totalEl = fire + air + earth + water;
    const domElem = totalEl > 0 ? elemEntries.sort((a, b) => b[1] - a[1])[0][0] : 'Equilibrio';

    let peakNum = 1;
    for (let n = 1; n <= 9; n++) {
      if (counts[n] >= counts[peakNum]) peakNum = n;
    }

    const openHits = (text.match(/favorevol|apertura|luce|sì|azione|chiarezza|slancio|matto|sole|stell|carro|mago|bagatto|verde|🟢/gi) || []).length + 1;
    const frictionHits = (text.match(/rovesciat|ombra|debito|attrito|blocco|torre|diavolo|appeso|contrari|rischio|freno|rosso|🔴|⚠️/gi) || []).length + debtsFound.size;
    const flowPct = Math.min(96, Math.max(12, Math.round((openHits / Math.max(1, openHits + frictionHits)) * 100)));

    if ($('chartElemDominant')) $('chartElemDominant').textContent = `Elemento: ${domElem}`;
    if ($('chartSpectrumPeak')) $('chartSpectrumPeak').textContent = `Picco: N.${peakNum} (${counts[peakNum]}x)`;
    if ($('chartFlowRatio')) $('chartFlowRatio').textContent = `Flusso: ${flowPct}%`;

    if (currentProfile) {
      const todayC = NescEngine.calculateDateNumbers(currentProfile, today);
      NescCharts.radar(
        $('chartRadarSignature'),
        [
          { label: 'Cammino', value: currentProfile.lifePath.single, display: currentProfile.lifePath.label, debt: Boolean(currentProfile.lifePath.karmicDebt) },
          { label: 'Espress.', value: currentProfile.nameData.expression.single, display: currentProfile.nameData.expression.label, debt: Boolean(currentProfile.nameData.expression.karmicDebt) },
          { label: 'Anima', value: currentProfile.nameData.soul.single, display: currentProfile.nameData.soul.label, debt: Boolean(currentProfile.nameData.soul.karmicDebt) },
          { label: 'Persona', value: currentProfile.nameData.personality.single, display: currentProfile.nameData.personality.label, debt: Boolean(currentProfile.nameData.personality.karmicDebt) },
          { label: 'Anno P.', value: todayC.personalYear.single, display: todayC.personalYear.value, debt: Boolean(todayC.personalYear.karmicDebt) }
        ],
        { title: `1. Radar Firma Karmica (${currentProfile.callName})` }
      );
    }

    const hyperSet = new Set(currentProfile?.nameData?.hypertrophic?.map((h) => h.number) || []);
    const barItems = [];
    for (let n = 1; n <= 9; n++) {
      const v = counts[n];
      const hasDebtOnBase =
        (n === 4 && debtsFound.has(13)) ||
        (n === 5 && debtsFound.has(14)) ||
        (n === 7 && debtsFound.has(16)) ||
        (n === 1 && debtsFound.has(19));
      const tone = v === 0 || hasDebtOnBase ? 'bad' : hyperSet.has(n) || (n === peakNum && v > 0) ? 'hot' : 'normal';
      barItems.push({ label: `N.${n}`, value: v, tone });
    }
    NescCharts.bars($('chartBarsSpectrum'), barItems, {
      title: '2. Spettro Frequenze Pitagoriche 1–9',
      legend: '<span><i style="background:#00f0ff"></i>Equilibrato</span><span><i style="background:#ffc857"></i>Picco</span><span><i style="background:#ff3b5c"></i>Lezione Mancante ∅ / Debito</span>'
    });

    if (currentProfile) {
      const calc = lastDayReading?.calc || NescEngine.calculateDateNumbers(currentProfile, today);
      NescCharts.gauges($('chartDayGauges'), buildDayGaugeItems(calc, currentProfile), {
        title: `3. Quadranti Temporali Attivi (${calc.dateIt})`
      });
    }

    const votesData = lastPanelResult?.votes || {
      yes: Math.max(1, Math.round((flowPct / 100) * 3)),
      cond: 2,
      no: Math.max(0, 3 - Math.round((flowPct / 100) * 3))
    };
    NescCharts.votes($('chartCouncilVotes'), votesData, {
      title: lastPanelResult ? '4. Votazione Reale del Consiglio' : '4. Stima Polarità Decisionale'
    });

    if (currentProfile) {
      const todayC = NescEngine.calculateDateNumbers(currentProfile, today);
      const mapRes = NescEngine.buildLifeMap(currentProfile, 0, 100);
      NescCharts.lifeLine($('chartLifeWave'), mapRes.rows, {
        currentAge: todayC.age,
        title: `5. Onda degli Anni Personali 0–100 (${currentProfile.callName})`
      });

      const timelineArr =
        lastOracleResult?.timeline ||
        Array.from({ length: 14 }, (_, i) => NescEngine.calculateDateNumbers(currentProfile, addDaysIso(today, i)));
      NescCharts.timeline($('chartOracleTimeline'), buildOracleTimelineItems(timelineArr, currentProfile), {
        title: `6. Semaforo Finestra Oracolo (${timelineArr.length} giorni)`
      });
    }

    const rows = [];
    if (currentProfile) {
      rows.push({
        cat: 'identity',
        chartTarget: 'chartRadarSignature',
        module: 'Identità & Matrice',
        values: `Cammino ${currentProfile.lifePath.label} · Anima ${currentProfile.nameData.soul.label} · Buchi: ${currentProfile.nameData.missingLessons.join(',') || 'nessuno'}`,
        polarity: currentProfile.personalDebts.length ? `Debito ${currentProfile.personalDebts.join(', ')}` : 'Struttura Pulita',
        signal: `Guardiano: ${getMajorCardForLifePath(currentProfile.lifePath.value, currentProfile.lifePath.single).name}`
      });
      rows.push({
        cat: 'identity',
        chartTarget: 'chartBarsSpectrum',
        module: 'Spettro Pitagorico 1–9',
        values: `Picco: N.${peakNum || '—'} · Elemento: ${domElem || '—'}`,
        polarity: `Flusso ${flowPct}%`,
        signal: currentProfile.nameData.missingLessons.length ? `Lezioni mancanti: ${currentProfile.nameData.missingLessons.join(', ')}` : 'Nessun buco 1–9'
      });
      const todayC = NescEngine.calculateDateNumbers(currentProfile, today);
      rows.push({
        cat: 'identity',
        chartTarget: 'chartLifeWave',
        module: 'Onda Anni Personali',
        values: `Età ${todayC.age} · AP ${todayC.personalYear.value} · Ciclo ${todayC.activePhase?.cycle?.num?.value || '—'}`,
        polarity: `Picco ${todayC.activePhase?.pinnacle?.num?.value || '—'} · Sfida ${todayC.activePhase?.challenge?.value ?? '—'}`,
        signal: NescEngine.getArcanaForNumber(todayC.personalYear.value)
      });
      rows.push({
        cat: 'modules',
        chartTarget: 'chartOracleTimeline',
        module: 'Finestra Oracolo 14gg',
        values: `Prossimi 14 giorni da ${todayC.dateIt}`,
        polarity: lastOracleResult ? 'Scansione attiva' : 'Stima automatica',
        signal: `Giorno Pers. oggi: ${todayC.personalDay.value}`
      });
    }
    if (lastDayReading?.calc) {
      const c = lastDayReading.calc;
      rows.push({
        cat: 'modules',
        chartTarget: 'chartDayGauges',
        module: 'Tempo Attivo',
        values: `${c.dateIt} → GU ${c.universalDay.value} · AP ${c.personalYear.value} · MP ${c.personalMonth.value} · GP ${c.personalDay.value}`,
        polarity: c.personalDay.karmicDebt ? `Attrito ${c.personalDay.karmicDebt}` : 'Ciclo Operativo',
        signal: NescEngine.getArcanaForNumber(c.personalDay.value)
      });
    }
    if (lastCelticResult?.plainText) {
      const cardHit = detectCardInText78(lastCelticResult.plainText, 'M01');
      rows.push({
        cat: 'modules',
        chartTarget: 'chartBarsSpectrum',
        module: 'Lame (Croce Celtica)',
        values: lastCelticResult.plainText.split('\n')[0].slice(0, 58),
        polarity: cardHit.reversed ? 'Polarità Ombra (Rev)' : 'Vettore Dritto',
        signal: formatCardShortLabel(cardHit.card, cardHit.reversed)
      });
    }
    if (lastPanelResult) {
      rows.push({
        cat: 'modules',
        chartTarget: 'chartCouncilVotes',
        module: 'Consiglio Esperti',
        values: `${lastPanelResult.votes.yes} Sì · ${lastPanelResult.votes.cond} Cond. · ${lastPanelResult.votes.no} No`,
        polarity: lastPanelResult.votes.no >= lastPanelResult.votes.yes + lastPanelResult.votes.cond ? 'Freno Collegiale' : 'Via Libera Mirato',
        signal: lastPanelResult.heaviestAdvisor ? `Peso: ${lastPanelResult.heaviestAdvisor.name}` : '5 Consiglieri'
      });
    }

    lastTelemetryRows = rows;
    bindSnapCarouselDots($('chartsVisualContainer'), $('chartsCarouselDots'));
    renderTelemetryTableFiltered();
  }

  let lastTelemetryRows = [];
  let telemetryTableFilter = 'all';

  function renderTelemetryTableFiltered() {
    const q = ($('chartsTableSearch')?.value || '').trim().toLowerCase();
    const filtered = lastTelemetryRows.filter((r) => {
      if (telemetryTableFilter !== 'all' && r.cat !== telemetryTableFilter) return false;
      if (!q) return true;
      return `${r.module} ${r.values} ${r.polarity} ${r.signal}`.toLowerCase().includes(q);
    });
    if ($('chartsSectionsCount')) $('chartsSectionsCount').textContent = `${filtered.length} / ${lastTelemetryRows.length} moduli`;
    const body = $('chartsTelemetryBody');
    if (!body) return;
    if (!filtered.length) {
      body.innerHTML = `<tr><td colspan="4">
        <div class="nesc-empty-state" style="margin:0.35rem 0;">
          <div class="nesc-empty-sigil"><svg class="eso-ico"><use href="#ico-grafici" /></svg></div>
          <div class="nesc-empty-title">Nessun modulo corrispondente</div>
          <div class="nesc-empty-sub">Compila il tuo profilo in Identità o modifica il filtro di ricerca.</div>
        </div>
      </td></tr>`;
      return;
    }
    body.innerHTML = filtered
      .map(
        (r) => `
        <tr data-chart-target="${escapeHtml(r.chartTarget || '')}" style="cursor:pointer;" title="Tocca per vedere il grafico">
          <td class="pita-cell-num"><strong>${escapeHtml(r.module)}</strong></td>
          <td class="pita-cell-role">${escapeHtml(r.values)}</td>
          <td class="pita-cell-origin"><code>${escapeHtml(r.polarity)}</code></td>
          <td class="pita-cell-friction">${escapeHtml(r.signal)}</td>
        </tr>`
      )
      .join('');

    if (!body.dataset.delegatedChartsJump) {
      body.dataset.delegatedChartsJump = '1';
      body.addEventListener('click', (e) => {
        const tr = e.target.closest('tr[data-chart-target]');
        if (!tr) return;
        const targetId = tr.getAttribute('data-chart-target');
        const el = targetId ? $(targetId) : $('chartsVisualContainer');
        if (el) {
          const card = el.closest('.cyber-chart') || el;
          card.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
          triggerGlitchBurst(card);
        }
      });
    }

    const searchEl = $('chartsTableSearch');
    if (searchEl && !searchEl.dataset.boundSearch) {
      searchEl.dataset.boundSearch = '1';
      searchEl.addEventListener('input', renderTelemetryTableFiltered);
    }
    const filtersHost = $('chartsTableFilters');
    if (filtersHost && !filtersHost.dataset.boundFilters) {
      filtersHost.dataset.boundFilters = '1';
      filtersHost.querySelectorAll('[data-chart-tbl-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          telemetryTableFilter = btn.getAttribute('data-chart-tbl-filter') || 'all';
          filtersHost.querySelectorAll('[data-chart-tbl-filter]').forEach((b) => {
            b.classList.toggle('m3-btn-tonal', b === btn);
            b.classList.toggle('m3-btn-outlined', b !== btn);
          });
          renderTelemetryTableFiltered();
        });
      });
    }
  }

  function renderSavedProfilesUi() {
    if (!window.NescAuthSync) return;
    const list = NescAuthSync.loadSavedProfiles();
    const box = $('savedProfilesList');
    const backBtn = $('btnBackToSavedProfiles');

    if (backBtn) backBtn.classList.toggle('hidden', list.length === 0);
    if (!box) return;

    if (list.length === 0) {
      box.innerHTML = `<div class="m3-helper-text">Nessun profilo ancora salvato. Compila nome e data in Identità.</div>`;
      return;
    }

    const activeId = currentProfile
      ? `${currentProfile.fullName.trim().toLowerCase()}_${currentProfile.birthDateStr}`
      : '';

    box.innerHTML = list
      .map((p) => {
        const isCurrent = p.id === activeId;
        const gLabel = p.gender === 'f' ? '♀ Donna' : '♂ Uomo';
        return `<div class="saved-profile-row ${isCurrent ? 'active-prof' : ''}">
          <div>
            <div class="m3-box-title">${escapeHtml(p.fullName)} ${isCurrent ? '✓' : ''}</div>
            <div class="m3-box-sub">Nascita: ${escapeHtml(p.birthDateStr.split('-').reverse().join('/'))} • ${gLabel}</div>
          </div>
          <div class="bar-btns">
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-prof-gender="${escapeHtml(p.id)}" title="Cambia Uomo/Donna">${p.gender === 'f' ? '♀→♂' : '♂→♀'}</button>
            ${!isCurrent ? `<button type="button" class="m3-btn m3-btn-filled m3-btn-sm" data-prof-load="${escapeHtml(p.id)}">Carica</button>` : ''}
            <button type="button" class="m3-btn m3-btn-text m3-btn-sm" data-prof-del="${escapeHtml(p.id)}">✕</button>
          </div>
        </div>`;
      })
      .join('');

    box.querySelectorAll('[data-prof-gender]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = NescAuthSync.loadSavedProfiles().find((x) => x.id === btn.dataset.profGender);
        if (!found) return;
        const nextGender = found.gender === 'f' ? 'm' : 'f';
        const updated = { ...found, gender: nextGender };
        NescAuthSync.upsertSavedProfile(updated);
        if (found.id === activeId) {
          NescAuthSync.saveActiveProfileData(updated);
          const rebuilt = NescEngine.buildProfile(updated.fullName, updated.birthDateStr, updated.callName, nextGender);
          showWorkspaceWithProfile(rebuilt);
        } else {
          renderSavedProfilesUi();
        }
        showToast(`Genere profilo impostato su ${nextGender === 'f' ? 'Donna' : 'Uomo'}.`, 'ok');
      });
    });

    box.querySelectorAll('[data-prof-load]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = NescAuthSync.loadSavedProfiles().find((x) => x.id === btn.dataset.profLoad);
        if (!found) return;
        const rebuilt = NescEngine.buildProfile(found.fullName, found.birthDateStr, found.callName, found.gender);
        localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify({ ...found, gender: rebuilt.gender }));
        showWorkspaceWithProfile(rebuilt);
        $('accountDrawer').classList.add('hidden');
      });
    });

    box.querySelectorAll('[data-prof-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const deletingId = btn.dataset.profDel;
        NescAuthSync.deleteSavedProfile(deletingId);
        if (deletingId === activeId) {
          currentProfile = null;
          localStorage.removeItem(STORAGE_PROFILE_KEY);
          updateProfileDependentViews();
          updateAccountUi();
          renderTodayOraclePanel();
          refreshAllContextualTarots();
        }
        renderSavedProfilesUi();
      });
    });
  }

  function updateAccountUi() {
    const label = $('accountStatusLabel');
    const syncBadge = $('syncBadgeText');
    if (label) label.textContent = currentProfile ? currentProfile.callName.slice(0, 12) : 'Profili';
    if (syncBadge) syncBadge.textContent = 'Salvato sul dispositivo';
    if ($('accountFeedback')) {
      $('accountFeedback').textContent = currentProfile
        ? `Profilo attivo: ${currentProfile.callName} (salvato sul dispositivo)`
        : 'Nessun profilo attivo — compilalo in Identità.';
    }
  }

  let autosavePillTimer = null;
  function flashAutosavePill() {
    const el = $('autosaveStatusPill');
    if (!el) return;
    el.classList.remove('hidden');
    clearTimeout(autosavePillTimer);
    autosavePillTimer = setTimeout(() => el.classList.add('hidden'), 1800);
  }

  let draftSaveDebounceTimer = null;

  function flushCurrentDraftState() {
    if (!window.NescAuthSync) return;
    NescAuthSync.saveWorkspaceState({
      activeMenu: activeMainMenu,
      celticSlots: celticSlotsState,
      allowReversed: $('chkAllowReversed')?.checked ?? false,
      lastCelticPlain: lastCelticResult?.plainText || '',
      oracleText: $('inputOracleReadingText')?.value || '',
      oracleDate: $('inputOracleDate')?.value || todayIso(),
      oracleHorizon: $('inputOracleHorizon')?.value || '0',
      lastOraclePlain: lastOraclePlainText || '',
      panelDecision: $('inputPanelDecision')?.value || '',
      panelOracleData: $('inputPanelOracleData')?.value || '',
      panelStance: $('selectPanelStance')?.value || 'balanced',
      customAdvisors: activeAdvisorsList,
      tacticCategory: $('inputTacticCategory')?.value || 'lavoro',
      tacticGoal: $('inputTacticGoal')?.value || '',
      dayCards: [
        $('dayCard1Select')?.value || '',
        $('dayCard2Select')?.value || '',
        $('dayCard3Select')?.value || ''
      ],
      dayCardsDomain: $('dayCardsDomain')?.value || 'lavoro'
    });
  }

  function saveCurrentDraftState() {
    clearTimeout(draftSaveDebounceTimer);
    draftSaveDebounceTimer = setTimeout(flushCurrentDraftState, 350);
  }

  function restoreWorkspaceDraft() {
    if (!window.NescAuthSync) return;
    const ws = NescAuthSync.loadLocalWorkspaceState();
    if (!ws) {
      renderTodayOraclePanel();
      renderHistoryList();
      refreshAllContextualTarots();
      return;
    }

    ['inputCelticQuestion', 'inputTreeQuestion', 'inputQuickCutQuestion', 'inputSibillaQuestion', 'dayCardsQuestion'].forEach((id) => {
      if ($(id)) $(id).value = '';
    });
    if (typeof ws.allowReversed === 'boolean' && $('chkAllowReversed')) $('chkAllowReversed').checked = ws.allowReversed;

    if (Array.isArray(ws.celticSlots) && ws.celticSlots.length === 10) {
      celticSlotsState = Array.from({ length: 10 }, () => ({ id: '', reversed: false }));
      syncCelticSlotsToDom();
    }

    if (Array.isArray(ws.dayCards) && ws.dayCards.length <= 3) {
      if ($('dayCard1Select')) $('dayCard1Select').value = ws.dayCards[0] || '';
      if ($('dayCard2Select')) $('dayCard2Select').value = ws.dayCards[1] || '';
      if ($('dayCard3Select')) $('dayCard3Select').value = ws.dayCards[2] || '';
      renderDayTriadVisualCards();
    }
    if (ws.dayCardsDomain && $('dayCardsDomain')) $('dayCardsDomain').value = ws.dayCardsDomain;
    if (ws.dayCardsQuestion !== undefined && $('dayCardsQuestion')) $('dayCardsQuestion').value = ws.dayCardsQuestion;

    if (ws.lastCelticPlain) lastCelticResult = { plainText: ws.lastCelticPlain };
    if (ws.lastOraclePlain) lastOraclePlainText = ws.lastOraclePlain;
    if (ws.oracleText && $('inputOracleReadingText')) $('inputOracleReadingText').value = ws.oracleText;
    if (ws.oracleDate && $('inputOracleDate')) $('inputOracleDate').value = ws.oracleDate;
    if (ws.oracleHorizon && $('inputOracleHorizon')) $('inputOracleHorizon').value = ws.oracleHorizon;
    if (ws.panelDecision !== undefined && $('inputPanelDecision')) $('inputPanelDecision').value = ws.panelDecision;
    if (ws.panelOracleData !== undefined && $('inputPanelOracleData')) $('inputPanelOracleData').value = ws.panelOracleData;
    if (ws.panelStance && $('selectPanelStance')) $('selectPanelStance').value = ws.panelStance;

    if (Array.isArray(ws.customAdvisors) && ws.customAdvisors.length > 0) {
      activeAdvisorsList = ws.customAdvisors;
      try { localStorage.setItem(STORAGE_PANEL_KEY, JSON.stringify(activeAdvisorsList)); } catch (_) {}
      renderAdvisorsCustomizerUi();
    }
    if (ws.tacticCategory && $('inputTacticCategory')) $('inputTacticCategory').value = ws.tacticCategory;
    if (ws.tacticGoal && $('inputTacticGoal')) $('inputTacticGoal').value = ws.tacticGoal;

    // Le carte ripristinate restano visibili sul tavolo in attesa di conferma lettura

    renderTodayOraclePanel();
    refreshAllContextualTarots();
    window.NescPitagoricaMap?.refresh?.();
    renderHistoryList();
  }

  function updateDossierTileCounter(listOverride) {
    const badge = $('dossierTileCounter');
    if (!badge || !window.NescAuthSync) return;
    const items = Array.isArray(listOverride) ? listOverride : NescAuthSync.loadLocalHistory();
    const openCount = items.filter((x) => !x.outcome).length;
    badge.textContent = String(openCount);
    badge.classList.toggle('hidden', openCount === 0);
  }

  function renderHistoryList() {
    if (!window.NescAuthSync) return;
    const list = NescAuthSync.loadLocalHistory();
    updateDossierTileCounter(list);
    const openDossierCount = list.filter((it) => !it.outcome).length;
    if ($('historyCountLabel')) {
      $('historyCountLabel').textContent = openDossierCount > 0
        ? `${list.length} salvati • ${openDossierCount} da valutare`
        : `${list.length} salvati`;
    }
    const accBox = $('historyAccuracySummary');
    if (accBox && NescAuthSync.getHistoryAccuracyStats) {
      const st = NescAuthSync.getHistoryAccuracyStats();
      const cal = computeCalibrationInsights();
      if (st.rated > 0 || cal.warningText) {
        const byType = { tarocchi: { h: 0, t: 0 }, oracolo: { h: 0, t: 0 }, consiglio: { h: 0, t: 0 } };
        list.forEach((it) => {
          if (!it.outcome) return;
          const k = byType[it.type] ? it.type : 'tarocchi';
          byType[k].t += 1;
          if (it.outcome === 'hit') byType[k].h += 1;
          else if (it.outcome === 'partial') byType[k].h += 0.5;
        });
        const typePills = Object.entries(byType)
          .filter(([, v]) => v.t > 0)
          .map(([k, v]) => `<span class="q-badge">${k.toUpperCase()}: ${Math.round((v.h / v.t) * 100)}% (${v.t})</span>`)
          .join(' ');
        accBox.classList.remove('hidden');
        accBox.innerHTML = `<div class="card-header-row" style="margin:0 0 0.45rem 0;">
          <span class="m3-overline" style="margin:0;">Diario di Calibrazione &amp; Storico Esiti</span>
          <span class="m3-badge-tonal">${st.rated > 0 ? `Precisione globale ${st.score}% (${st.hit} centrati · ${st.partial} parziali · ${st.miss} mancati)` : 'Calibrazione attiva'}</span>
        </div>
        ${typePills ? `<div class="subject-quick-badges" style="margin-bottom:0.35rem;">${typePills}</div>` : ''}
        ${cal.missedNums.length ? `<div class="m3-helper-text">Frequenze con attrito storico rilevato: <strong>${cal.missedNums.join(', ')}</strong> (richiedono doppia verifica prima di firmare).</div>` : ''}`;
      } else {
        accBox.classList.add('hidden');
      }
    }
    const container = $('historyListContainer');
    if (!container) return;

    if ($('btnDossierDeleteSelected')) {
      $('btnDossierDeleteSelected').textContent = `Elimina (${selectedDossierIds.size})`;
    }
    if ($('btnDossierSelectAll')) {
      $('btnDossierSelectAll').textContent = list.length > 0 && selectedDossierIds.size === list.length ? 'Nessuno' : 'Tutti';
    }

    if (list.length === 0) {
      container.innerHTML = `
        <div class="nesc-empty-state">
          <div class="nesc-empty-sigil"><svg class="eso-ico"><use href="#ico-tarocchi" /></svg></div>
          <div class="nesc-empty-title">Archivio Dossier Vuoto</div>
          <div class="nesc-empty-sub">Le tue Croci Celtiche, i responsi dell'Oracolo e i verdetti del Consiglio vengono salvati qui automaticamente per il tracciamento degli esiti.</div>
        </div>`;
      return;
    }

    container.innerHTML = list
      .map((item) => {
        const dt = item.createdAt ? new Date(item.createdAt).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' }) : '';
        const typeLabel = item.type === 'consiglio' ? '🏛️ Consiglio' : item.type === 'oracolo' ? '🔮 Oracolo' : item.type === 'sibilla' ? '🎴 Sibilla' : item.type === 'albero' ? '🌳 Albero' : '🃏 Tarocchi';
        const o = item.outcome || '';
        const isChecked = selectedDossierIds.has(item.id);
        return `<div class="history-item is-collapsed${dossierSelectMode && isChecked ? ' is-selected' : ''}">
          ${dossierSelectMode ? `<label class="dossier-chk-wrap"><input type="checkbox" class="dossier-select-chk" data-dossier-chk="${escapeHtml(item.id)}" ${isChecked ? 'checked' : ''} /></label>` : ''}
          <div class="history-head-row" data-hist-toggle="1">
            <div class="history-meta" style="margin:0;flex:1;">
              <span class="history-title">${typeLabel} — ${escapeHtml((item.title || 'Lettura').slice(0, 64))}</span>
              <span class="history-date">${escapeHtml(dt)}${o ? ` • ${o === 'hit' ? '✓ Centrato' : o === 'partial' ? '~ Parziale' : '✕ Mancato'}` : ''}</span>
            </div>
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-hist-toggle-btn="1" title="Espandi / comprimi">▾</button>
          </div>
          <div class="history-body-collapse" style="margin-top:0.5rem;">
            <div class="history-body-inner">
              ${(item.outputText || item.plainText) ? `<div class="m3-surface-box" style="margin-bottom:0.45rem;padding:0.45rem 0.6rem;font-size:0.8rem;line-height:1.4;opacity:0.92;max-height:84px;overflow:hidden;">${escapeHtml(String(item.outputText || item.plainText).replace(/\s+/g, ' ').slice(0, 220))}${String(item.outputText || item.plainText).length > 220 ? '…' : ''}</div>` : ''}
              <div class="outcome-rate-row" style="margin-bottom:0.45rem;">
                <button type="button" class="outcome-chip ${o === 'hit' ? 'active-hit' : ''}" data-hist-rate="${escapeHtml(item.id)}" data-rate="hit">✓ Centrato</button>
                <button type="button" class="outcome-chip ${o === 'partial' ? 'active-partial' : ''}" data-hist-rate="${escapeHtml(item.id)}" data-rate="partial">~ Parziale</button>
                <button type="button" class="outcome-chip ${o === 'miss' ? 'active-miss' : ''}" data-hist-rate="${escapeHtml(item.id)}" data-rate="miss">✕ Mancato</button>
              </div>
              <div class="bar-btns">
                <button type="button" class="m3-btn m3-btn-filled m3-btn-sm" data-hist-chat="${escapeHtml(item.id)}">💬 Riprendi in Chat</button>
                ${item.type === 'tarocchi' ? `<button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" data-hist-oracle="${escapeHtml(item.id)}">Oracolo</button>` : ''}
                ${item.type === 'oracolo' || item.type === 'tarocchi' ? `<button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" data-hist-panel="${escapeHtml(item.id)}">Consiglio</button>` : ''}
                <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-hist-open="${escapeHtml(item.id)}">Apri</button>
                <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-hist-overview="${escapeHtml(item.id)}" title="Audio Overview">🎙️ Overview</button>
                <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-hist-copy="${escapeHtml(item.id)}" title="Copia testo">📋 Copia</button>
                <button type="button" class="m3-btn m3-btn-text m3-btn-sm" data-hist-del="${escapeHtml(item.id)}">✕</button>
              </div>
            </div>
          </div>
        </div>`;
      })
      .join('');

    if (!container.dataset.accordionDelegated) {
      container.dataset.accordionDelegated = '1';
      container.addEventListener('click', (e) => {
        const toggleRow = e.target.closest('[data-hist-toggle]');
        if (toggleRow) {
          const card = toggleRow.closest('.history-item');
          if (card) {
            card.classList.toggle('is-collapsed');
          }
          return;
        }
        const ovBtn = e.target.closest('[data-hist-overview]');
        if (ovBtn) {
          const id = ovBtn.getAttribute('data-hist-overview');
          const found = NescAuthSync.loadLocalHistory().find((x) => x.id === id);
          const txt = found?.outputText || found?.plainText || '';
          window.NescAudioOverview?.playTextOverview?.(txt, 'dossierOverviewPlayer', ovBtn, `dossier:${id}`, '🎙️ Overview');
          return;
        }
        const copyHistBtn = e.target.closest('[data-hist-copy]');
        if (copyHistBtn) {
          const id = copyHistBtn.getAttribute('data-hist-copy');
          const found = NescAuthSync.loadLocalHistory().find((x) => x.id === id);
          const txt = (found?.outputText || found?.plainText || '').trim();
          if (txt && navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(txt).then(() => showToast('Dossier copiato.', 'ok')).catch(() => showToast('Copia non disponibile.', 'err'));
          }
          return;
        }
        const chatBtn = e.target.closest('[data-hist-chat]');
        if (chatBtn) {
          const id = chatBtn.dataset.histChat;
          const found = NescAuthSync.loadLocalHistory().find((x) => x.id === id);
          if (found) {
            setActiveCase('Dossier Ripreso', found.title || 'Lettura', found.outputText || found.plainText || '');
            const inp = $('chatInput');
            if (inp) {
              inp.value = `Riprendiamo il dossier "${(found.title || 'Lettura').slice(0, 48)}": `;
              inp.focus();
              inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            showToast('Dossier caricato in Chat.', 'ok');
          }
        }
      });
    }

    container.querySelectorAll('[data-dossier-chk]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const id = chk.dataset.dossierChk;
        if (chk.checked) selectedDossierIds.add(id);
        else selectedDossierIds.delete(id);
        chk.closest('.history-item')?.classList.toggle('is-selected', chk.checked);
        if ($('btnDossierDeleteSelected')) {
          $('btnDossierDeleteSelected').textContent = `Elimina (${selectedDossierIds.size})`;
        }
        if ($('btnDossierSelectAll')) {
          $('btnDossierSelectAll').textContent = list.length > 0 && selectedDossierIds.size === list.length ? 'Nessuno' : 'Tutti';
        }
      });
    });

    container.querySelectorAll('[data-hist-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!NescAuthSync.updateHistoryOutcome) return;
        const id = btn.dataset.histRate;
        const rate = btn.dataset.rate;
        const curItem = NescAuthSync.loadLocalHistory().find((x) => x.id === id);
        const nextRate = curItem && curItem.outcome === rate ? null : rate;
        NescAuthSync.updateHistoryOutcome(id, nextRate);
        if (nextRate && curItem && activeSessionCase && curItem.title && activeSessionCase.title.includes(curItem.title.slice(0, 24))) {
          activeSessionCase = null;
          try { localStorage.removeItem(STORAGE_ACTIVE_CASE_KEY); } catch (_) {}
          renderActiveCaseBanner();
        }
        renderHistoryList();
        renderTodayOraclePanel();
        showToast(nextRate ? 'Caso chiuso ed esito registrato nella calibrazione.' : 'Valutazione rimossa.', 'ok');
      });
    });

    container.querySelectorAll('[data-hist-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = NescAuthSync.loadLocalHistory().find((x) => x.id === btn.dataset.histOpen);
        if (!found) return;
        if (found.type === 'tarocchi') {
          if (found.question) $('inputCelticQuestion').value = found.question;
          if (Array.isArray(found.slots) && found.slots.length === 10) {
            celticSlotsState = found.slots;
            syncCelticSlotsToDom();
          }
          renderPlainAiText($('celticNarrative'), found.outputText || found.plainText || '');
          $('celticOutputPanel').classList.remove('hidden');
      scrollToOpenedPane($('celticOutputPanel'));
          lastCelticResult = { plainText: found.plainText || found.outputText || '' };
          switchMainMenu('tarocchi');
          switchSubTab($('menu-tarocchi'), 'tar-celtica');
        } else if (found.type === 'consiglio') {
          $('inputPanelDecision').value = found.decisionLine || '';
          $('inputPanelOracleData').value = found.sourceOracle || '';
          let baseFallback = null;
          try {
            baseFallback = NescEngine.buildAdvisoryPanelReview(
              currentProfile,
              found.sourceOracle || found.outputText || 'Revisione salvata',
              found.decisionLine || found.title || '',
              activeAdvisorsList,
              $('selectPanelStance')?.value || 'balanced'
            );
          } catch (_) {}
          const parsedVisual = parseAiPanelReplyToVisual(found.outputText || '', activeAdvisorsList, baseFallback);
          lastPanelResult = parsedVisual;
          renderPanelReviewVisual(parsedVisual);
          $('panelOutputCard').classList.remove('hidden');
          switchMainMenu('tavolo');
          switchSubTab($('menu-tavolo'), 'pan-review');
        } else {
          $('inputOracleReadingText').value = found.sourceReading || '';
          if (found.readingDate) $('inputOracleDate').value = found.readingDate;
          lastOraclePlainText = found.outputText || '';
          renderPlainAiText($('oracleNarrative'), found.outputText || '');
          $('oracleOutputPanel').classList.remove('hidden');
          switchMainMenu('registro');
          switchSubTab($('menu-registro'), 'ora-incrocio');
        }
      });
    });

    container.querySelectorAll('[data-hist-panel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = NescAuthSync.loadLocalHistory().find((x) => x.id === btn.dataset.histPanel);
        if (!found) return;
        sendOracleTextToPanel(found.outputText || found.plainText || '');
      });
    });

    container.querySelectorAll('[data-hist-oracle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = NescAuthSync.loadLocalHistory().find((x) => x.id === btn.dataset.histOracle);
        if (!found) return;
        sendReadingTextToOracle(found.plainText || found.outputText || '');
      });
    });

    container.querySelectorAll('[data-hist-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delId = btn.dataset.histDel;
        const targetItem = NescAuthSync.loadLocalHistory().find((x) => x.id === delId);
        NescAuthSync.deleteHistoryEntry(delId);
        if (targetItem && activeSessionCase && targetItem.title && activeSessionCase.title.includes(targetItem.title.slice(0, 24))) {
          activeSessionCase = null;
          try { localStorage.removeItem(STORAGE_ACTIVE_CASE_KEY); } catch (_) {}
          renderActiveCaseBanner();
        }
        renderHistoryList();
        if (targetItem) {
          showToast('Dossier eliminato.', 'info', {
            label: 'Annulla',
            onClick: () => {
              NescAuthSync.addHistoryEntry(targetItem);
              renderHistoryList();
              showToast('Dossier ripristinato.', 'ok');
            }
          });
        }
      });
    });
  }


  function cleanApiKeyString(raw) {
    return String(raw || '').replace(/[\s"'`]+/g, '').trim();
  }

  function persistAiSettingsToStorage() {
    try {
      const payload = JSON.stringify(aiSettings);
      if (window.NescAuthSync && typeof NescAuthSync.persistSet === 'function') {
        NescAuthSync.persistSet(STORAGE_AI_KEY, payload);
      } else {
        localStorage.setItem(STORAGE_AI_KEY, payload);
      }
    } catch (_) {}
  }

  function clearAiSettingsFromStorage() {
    try {
      if (window.NescAuthSync && typeof NescAuthSync.persistRemove === 'function') {
        NescAuthSync.persistRemove(STORAGE_AI_KEY);
      } else {
        localStorage.removeItem(STORAGE_AI_KEY);
      }
    } catch (_) {}
  }

  function loadAiSettings() {
    try {
      const savedModels = localStorage.getItem(STORAGE_AI_LIVE_MODELS_KEY);
      if (savedModels) discoveredModelsByProvider = JSON.parse(savedModels) || {};
    } catch (_) {}

    try {
      const saved = localStorage.getItem(STORAGE_AI_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        aiSettings = { ...aiSettings, ...parsed };
        aiSettings.apiKey = cleanApiKeyString(aiSettings.apiKey);
        if (aiSettings.apiKey && aiSettings.mode === 'offline') {
          aiSettings.mode = 'byok';
        }
      }
    } catch (_) {}

    const prov = aiSettings.provider || 'gemini';
    if (!aiSettings.customModel) {
      aiSettings.customModel = DEFAULT_MODELS[prov] || 'gemini-3.1-flash-lite';
    }
    syncAiUi();
  }

  function getMergedModelList(provider) {
    const base = MODEL_CATALOG[provider] || MODEL_CATALOG.gemini;
    const live = Array.isArray(discoveredModelsByProvider[provider]) ? discoveredModelsByProvider[provider] : [];
    const seen = new Set();
    const merged = [];
    base.forEach((m) => {
      if (!seen.has(m.id)) {
        seen.add(m.id);
        merged.push(m);
      }
    });
    live.forEach((id) => {
      if (id && !seen.has(id)) {
        seen.add(id);
        merged.push({ id, label: `${id} (Rilevato sulla chiave)` });
      }
    });
    return merged;
  }

  function populateModelSelectForProvider(provider, desiredModel) {
    const sel = $('aiModelSelectPage');
    const customWrap = $('aiCustomModelWrap');
    const customInp = $('aiCustomModelPage');
    if (!sel) return;

    const list = getMergedModelList(provider);
    const target = desiredModel || DEFAULT_MODELS[provider] || list[0]?.id || 'gemini-3.1-flash-lite';
    const inCatalog = list.some((m) => m.id === target);

    sel.innerHTML =
      list.map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.label)}</option>`).join('') +
      `<option value="__custom__">✍️ Inserisci un altro ID modello manualmente...</option>`;

    if (inCatalog) {
      sel.value = target;
      customWrap?.classList.add('hidden');
      if (customInp) customInp.value = target;
    } else if (target) {
      sel.value = '__custom__';
      customWrap?.classList.remove('hidden');
      if (customInp) customInp.value = target;
    } else {
      sel.value = list[0]?.id || 'gemini-3.1-flash-lite';
      customWrap?.classList.add('hidden');
      if (customInp) customInp.value = sel.value;
    }
  }

  function getSelectedModelFromUi(provider) {
    const sel = $('aiModelSelectPage');
    const customInp = $('aiCustomModelPage');
    if (!sel) return customInp?.value?.trim() || DEFAULT_MODELS[provider] || 'gemini-3.1-flash-lite';
    if (sel.value === '__custom__') {
      return customInp?.value?.trim() || DEFAULT_MODELS[provider] || 'gemini-3.1-flash-lite';
    }
    return sel.value || DEFAULT_MODELS[provider] || 'gemini-3.1-flash-lite';
  }

  function fetchWithTimeout(url, options = {}, timeoutMs = 45000) {
    if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
      return fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) });
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    return fetch(url, { ...options, signal: ctrl.signal }).finally(() => clearTimeout(timer));
  }

  async function fetchLiveModelsForProvider(provider, apiKey) {
    if (!apiKey) throw new Error('Incolla prima la tua API Key nel campo sopra.');

    if (provider === 'gemini') {
      const res = await fetchWithTimeout(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=100&key=${encodeURIComponent(apiKey)}`, {}, 12000);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Impossibile leggere i modelli Gemini.');
      const ids = (data.models || [])
        .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
        .map((m) => String(m.name || '').replace(/^models\//, ''))
        .filter((id) => id && !/embedding|imagen|veo|aqa|tts|audio/i.test(id));
      ids.sort((a, b) => {
        if (a === 'gemini-3.1-flash-lite') return -1;
        if (b === 'gemini-3.1-flash-lite') return 1;
        return a.localeCompare(b);
      });
      return ids;
    }

    if (provider === 'claude') {
      return MODEL_CATALOG.claude.map((m) => m.id);
    }

    let url = 'https://api.openai.com/v1/models';
    if (provider === 'groq') url = 'https://api.groq.com/openai/v1/models';
    if (provider === 'openrouter') url = 'https://openrouter.ai/api/v1/models';

    const res = await fetchWithTimeout(url, {
      method: 'GET',
      headers: { Authorization: `Bearer ${apiKey}` }
    }, 12000);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Impossibile caricare la lista modelli dal provider.');
    return (data.data || [])
      .map((m) => m.id)
      .filter((id) => id && !/whisper|tts|embedding|dall-e|moderation/i.test(id))
      .slice(0, 120);
  }

  function updateAiModeEditorsVisibility(modeValue) {
    $('aiKeyEditorCard')?.classList.toggle('hidden', modeValue === 'cloud');
    $('aiCloudEditorCard')?.classList.toggle('hidden', modeValue !== 'cloud');
  }

  function isAiModeActive() {
    return (aiSettings.mode === 'byok' && Boolean(aiSettings.apiKey && aiSettings.apiKey.trim())) || aiSettings.mode === 'cloud';
  }

  function syncAiUi() {
    document.querySelectorAll('input[name="aiModePage"]').forEach((r) => {
      r.checked = r.value === aiSettings.mode;
    });

    const prov = aiSettings.provider || 'gemini';
    if ($('aiProviderPage')) $('aiProviderPage').value = prov;
    if ($('aiApiKeyPage')) $('aiApiKeyPage').value = aiSettings.apiKey || '';
    if ($('aiCloudUrlPage')) $('aiCloudUrlPage').value = aiSettings.cloudUrl || '';
    if ($('aiCloudTokenPage')) $('aiCloudTokenPage').value = aiSettings.cloudToken || '';

    populateModelSelectForProvider(prov, aiSettings.customModel || DEFAULT_MODELS[prov]);
    updateAiModeEditorsVisibility(aiSettings.mode);

    const chatBadge = $('chatEngineBadge');
    const pageBadge = $('aiMenuCurrentBadge');
    const pTitle = PROVIDER_LABELS[prov] || prov.toUpperCase();
    const activeMod = aiSettings.customModel || DEFAULT_MODELS[prov];
    const isLive = isAiModeActive();

    const brandEl = $('brandTitleText');
    if (brandEl) {
      const nextBrand = isLive ? 'Nesc Ai' : 'Nesc Demo';
      brandEl.textContent = nextBrand;
      brandEl.setAttribute('data-text', nextBrand);
    }

    AI_BUTTON_IDS.forEach((id) => {
      const b = $(id);
      if (!b) return;
      b.classList.toggle('is-offline-glitch', !isLive);
      b.classList.toggle('is-ai-ready', isLive);
      b.disabled = isLive;
      if (isLive) {
        b.textContent = 'Nesc AI ✓';
        b.title = 'Nesc AI attiva automaticamente sui pulsanti principali';
      } else {
        b.textContent = 'Nesc AI';
        b.title = 'Nesc AI non attiva (tocca per collegare la tua chiave API)';
      }
    });

    if (aiSettings.mode === 'byok' && aiSettings.apiKey) {
      if (chatBadge) chatBadge.textContent = `Nesc AI (${activeMod})`;
      if (pageBadge) pageBadge.textContent = `${pTitle} • ${activeMod}`;
    } else if (aiSettings.mode === 'cloud') {
      if (chatBadge) chatBadge.textContent = 'Nesc AI Cloud';
      if (pageBadge) pageBadge.textContent = 'Server Cloud Attivo';
    } else {
      if (chatBadge) chatBadge.textContent = 'Motore Integrato (Gratis)';
      if (pageBadge) pageBadge.textContent = 'Motore Integrato (Senza Chiave)';
    }
  }

  function buildCompactProfileSummary(profile) {
    if (!profile) return null;
    return {
      fullName: profile.fullName,
      callName: profile.callName,
      gender: profile.gender || 'm',
      birthDateIt: profile.birthDateIt,
      lifePath: profile.lifePath.label,
      expression: profile.nameData.expression.label,
      soul: profile.nameData.soul.label,
      personality: profile.nameData.personality.label,
      personalDebts: profile.personalDebts.join(', ') || 'Nessuno',
      missingLessons: profile.nameData.missingLessons.join(', ') || 'Nessuna',
      hypertrophic: profile.nameData.hypertrophic.map((h) => `${h.number} (x${h.count})`).join(', ') || 'Nessuno',
      phasesSummary: profile.phases.pinnacles.map((p) => `${p.from}-${p.to}: Picco ${p.num.value}`).join(', ')
    };
  }

  async function executeDirectProviderCall(provider, key, customModel, systemPrompt, userPrompt, maxTokens = 4096, temperature = 0.72) {
    if (!key) throw new Error('API Key mancante.');
    const safeMaxTokens = Math.max(512, Number(maxTokens) || 4096);

    if (provider === 'gemini') {
      const cleanKey = cleanApiKeyString(key);
      const primaryModel = (customModel || '').trim() || DEFAULT_MODELS.gemini;
      const fallbackChain = [
        primaryModel,
        'gemini-3.1-flash-lite-preview',
        'gemini-2.5-flash',
        'gemini-2.0-flash',
        'gemini-1.5-flash'
      ].filter((m, idx, arr) => m && arr.indexOf(m) === idx);

      let lastErr = null;
      for (let i = 0; i < fallbackChain.length; i++) {
        const model = fallbackChain[i];
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cleanKey)}`;
        const res = await fetchWithTimeout(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            safetySettings: [
              { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
              { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
              { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
              { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' }
            ],
            generationConfig: {
              temperature: typeof temperature === 'number' ? temperature : 0.72,
              maxOutputTokens: safeMaxTokens
            }
          })
        });

        let data = {};
        try {
          data = await res.json();
        } catch (_) {}

        if (!res.ok) {
          const apiMsg = data.error?.message || `Errore HTTP ${res.status} sul modello ${model}.`;
          lastErr = new Error(`${apiMsg} (Modello: ${model})`);
          const isModelMissing = res.status === 404 || /not\s+found|not\s+supported/i.test(apiMsg);
          if (isModelMissing && i < fallbackChain.length - 1) {
            continue;
          }
          throw lastErr;
        }

        if (data.promptFeedback?.blockReason) {
          throw new Error(`Richiesta filtrata dal provider (${data.promptFeedback.blockReason}).`);
        }

        if (model !== primaryModel && aiSettings.provider === 'gemini') {
          aiSettings.customModel = model;
          persistAiSettingsToStorage();
          syncAiUi();
        }

        const cand = data.candidates?.[0];
        const parts = cand?.content?.parts || [];
        const visibleParts = parts.filter((p) => !p.thought && typeof p.text === 'string');
        const joined = (visibleParts.length ? visibleParts : parts).map((p) => p.text || '').join('\n').trim();
        return joined || 'OK';
      }
      throw lastErr || new Error('Nessun modello Gemini disponibile sulla chiave.');
    }

    if (provider === 'claude') {
      const model = (customModel || '').trim() || DEFAULT_MODELS.claude;
      const res = await fetchWithTimeout('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model,
          max_tokens: safeMaxTokens,
          temperature: typeof temperature === 'number' ? temperature : 0.72,
          system: systemPrompt,
          messages: [{ role: 'user', content: userPrompt }]
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Errore API Claude.');
      return data.content?.map((b) => b.text || '').join('\n') || '';
    }

    let endpoint = 'https://api.openai.com/v1/chat/completions';
    let defaultModel = DEFAULT_MODELS.openai;
    if (provider === 'groq') {
      endpoint = 'https://api.groq.com/openai/v1/chat/completions';
      defaultModel = DEFAULT_MODELS.groq;
    } else if (provider === 'openrouter') {
      endpoint = 'https://openrouter.ai/api/v1/chat/completions';
      defaultModel = DEFAULT_MODELS.openrouter;
    }

    const model = (customModel || '').trim() || defaultModel;
    const res = await fetchWithTimeout(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`
      },
      body: JSON.stringify({
        model,
        max_tokens: safeMaxTokens,
        temperature: typeof temperature === 'number' ? temperature : 0.72,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || `Errore API ${PROVIDER_LABELS[provider] || provider}.`);
    return data.choices?.[0]?.message?.content || '';
  }

  async function callSealedAi(kind, userPrompt, extraOptions) {
    const sealed = NescEngine.prepareSealedAiPayload(kind, currentProfile, userPrompt, extraOptions);
    if (sealed.blocked) return sealed.refusal;

    if (aiSettings.mode === 'offline') {
      switchMainMenu('aikeys');
      showAiTestFeedback('Inserisci la tua chiave AI personale per attivare Nesc AI.', false);
      throw new Error('OUT_OF_BAND_OFFLINE');
    }

    if (aiSettings.mode === 'cloud') {
      const targetUrl = aiSettings.cloudUrl || '/api/nesc';
      const cloudHeaders = { 'Content-Type': 'application/json' };
      if (aiSettings.cloudToken && aiSettings.cloudToken.trim()) {
        cloudHeaders['x-nesc-token'] = aiSettings.cloudToken.trim();
      }
      const res = await fetchWithTimeout(targetUrl, {
        method: 'POST',
        headers: cloudHeaders,
        body: JSON.stringify({
          kind,
          profileSummary: kind === 'tarocchi' || kind === 'tarocchi_balistici' ? null : buildCompactProfileSummary(currentProfile),
          panelOptions: kind === 'consiglio' ? extraOptions : undefined,
          activeCasesSummary: kind === 'chat' ? (buildActiveCasesContextDigest(userPrompt) || undefined) : undefined,
          userPrompt
        })
      });
      if (!res.ok) throw new Error(`Server Cloud non raggiungibile (${res.status}).`);
      const data = await res.json();
      return sanitizeAiOutput(data.reply);
    }

    const text = await executeDirectProviderCall(
      aiSettings.provider,
      aiSettings.apiKey,
      aiSettings.customModel || DEFAULT_MODELS[aiSettings.provider],
      sealed.systemPrompt,
      sealed.userPrompt,
      4096,
      sealed.temperature ?? 0.72
    );
    return sanitizeAiOutput(text);
  }

  function showAiTestFeedback(message, isOk) {
    const box = $('aiTestResultBox');
    if (!box) return;
    box.textContent = message;
    box.className = `ai-test-result ${isOk ? 'ok' : 'err'}`;
    box.classList.remove('hidden');
  }

  function buildCelticCrossUi() {
    const optionsHtml =
      '<option value="">— Scegli carta —</option>' +
      NescEngine.FULL_TAROT_DECK.map((c) => `<option value="${c.id}">${escapeHtml(c.displayName)}</option>`).join('');

    const makeSlotHtml = (posObj, idx) => `
      <div class="celtic-slot" id="celticSlot_${idx}">
        <div class="celtic-slot-thumb" id="celticThumb_${idx}" data-thumb-idx="${idx}" title="Tocca per ingrandire la carta">⟁</div>
        <div class="celtic-slot-controls">
          <div class="celtic-slot-head">
            <span class="celtic-pos-title">${posObj.pos}. ${escapeHtml(posObj.name)}</span>
            <button type="button" class="rev-toggle-btn" data-rev-idx="${idx}">▲ Dritta</button>
          </div>
          <div class="celtic-pos-role">${escapeHtml(posObj.role)}</div>
          <select class="m3-input" id="celticSelect_${idx}" data-slot-idx="${idx}">
            ${optionsHtml}
          </select>
        </div>
      </div>
    `;

    $('celticCrossGridA').innerHTML = NescEngine.CELTIC_POSITIONS.slice(0, 6).map((p, i) => makeSlotHtml(p, i)).join('');
    $('celticCrossGridB').innerHTML = NescEngine.CELTIC_POSITIONS.slice(6, 10).map((p, i) => makeSlotHtml(p, i + 6)).join('');

    for (let i = 0; i < 10; i++) {
      $(`celticSelect_${i}`).addEventListener('change', (e) => {
        celticSlotsState[i].id = e.target.value;
        syncSingleCelticSlot(i);
        refreshContextualTarot('tarocchi');
        saveCurrentDraftState();
      });

      $(`celticThumb_${i}`).addEventListener('click', () => {
        const st = celticSlotsState[i];
        if (!st.id) return;
        openArcanaDetailModal(findCardById(st.id), st.reversed, NescEngine.FULL_TAROT_DECK);
      });
    }

    document.querySelectorAll('[data-rev-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.revIdx, 10);
        celticSlotsState[idx].reversed = !celticSlotsState[idx].reversed;
        syncSingleCelticSlot(idx);
        refreshContextualTarot('tarocchi');
        saveCurrentDraftState();
      });
    });
  }


  function renderLiveCardsHud(containerId, cardsWithRev) {
    const el = $(containerId);
    if (!el) return;
    const list = (cardsWithRev || []).filter((x) => x && (x.card || x.id));
    if (!list.length) {
      el.innerHTML = `<span class="hud-empty-hint">Seleziona o pesca le carte per attivare la telemetria elementale in tempo reale.</span>`;
      return;
    }
    const counts = { Fuoco: 0, Aria: 0, Acqua: 0, Terra: 0 };
    let revCount = 0;
    list.forEach((item) => {
      const cardObj = item.card || findCardById(item.id);
      if (!cardObj) return;
      if (counts[cardObj.element] !== undefined) counts[cardObj.element] += 1;
      if (item.reversed) revCount += 1;
    });
    const lightPct = Math.round(((list.length - revCount) / list.length) * 100);
    el.innerHTML = `
      <span class="hud-pill el-fire">🔥 Fuoco ${counts.Fuoco}</span>
      <span class="hud-pill el-air">🌪️ Aria ${counts.Aria}</span>
      <span class="hud-pill el-water">💧 Acqua ${counts.Acqua}</span>
      <span class="hud-pill el-earth">🪨 Terra ${counts.Terra}</span>
      <span class="hud-pill ${lightPct >= 60 ? 'is-light' : 'is-shadow'}">☀️ Luce ${lightPct}% • 🌑 Ombra ${100 - lightPct}%</span>
    `;
  }

  function renderCelticRealTableAndHud() {
    const filled = celticSlotsState
      .map((s, idx) => (s.id ? { idx, card: findCardById(s.id), reversed: Boolean(s.reversed) } : null))
      .filter(Boolean);
    renderLiveCardsHud('celticLiveHud', filled);
    window.NescSibillaAndOlistica?.renderBallisticChronometer?.('celticChronoHud', filled);

    const board = $('celticRealTableView');
    if (!board) return;
    if (!isCelticRealView) {
      board.classList.add('hidden');
      return;
    }
    board.classList.remove('hidden');

    const renderCell = (idx, extraCls = '') => {
      const st = celticSlotsState[idx];
      const posObj = NescEngine.CELTIC_POSITIONS[idx];
      const card = st?.id ? findCardById(st.id) : null;
      const art = card && window.NescTarotArt
        ? NescTarotArt.renderTarotCardSvg(card, Boolean(st.reversed))
        : `<span>${idx + 1}</span>`;
      const cap = card ? `${idx + 1}. ${card.name}${st.reversed ? ' (R)' : ''}` : `${idx + 1}. ${posObj.name}`;
      return `<div class="cc-slot-cell ${card ? 'nesc-card-flip-in ' : ''}${extraCls}" data-cc-board-idx="${idx}">
        <div class="cc-slot-art">${art}</div>
        <div class="cc-slot-caption">${escapeHtml(cap)}</div>
      </div>`;
    };

    board.innerHTML = `
      <div class="cc-cross-zone">
        <div></div>
        ${renderCell(4)}
        <div></div>
        ${renderCell(3)}
        <div class="cc-center-stack">
          ${renderCell(0)}
          ${renderCell(1, 'cc-card-crossing')}
        </div>
        ${renderCell(5)}
        <div></div>
        ${renderCell(2)}
        <div></div>
      </div>
      <div class="cc-staff-zone">
        ${[6, 7, 8, 9].map((idx) => renderCell(idx)).join('')}
      </div>
    `;

    if (!board.dataset.delegated) {
      board.dataset.delegated = '1';
      board.addEventListener('click', (e) => {
        const el = e.target.closest('[data-cc-board-idx]');
        if (!el) return;
        const idx = Number(el.dataset.ccBoardIdx);
        const st = celticSlotsState[idx];
        if (!st?.id) {
          if (isCelticRealView) $('btnToggleCelticView')?.click();
          const sel = $(`celticSelect_${idx}`) || document.querySelector(`#celticCrossGridA select[data-slot="${idx}"], #celticCrossGridB select[data-slot="${idx}"]`);
          if (sel) {
            requestAnimationFrame(() => {
              sel.scrollIntoView({ behavior: 'auto', block: 'center' });
              sel.focus();
              try { sel.showPicker?.(); } catch (_) {}
            });
          }
          return;
        }
        openArcanaDetailModal(findCardById(st.id), st.reversed, NescEngine.FULL_TAROT_DECK);
      });
    }
  }

  function syncSingleCelticSlot(idx, skipHud = false) {
    const state = celticSlotsState[idx];
    const slotEl = $(`celticSlot_${idx}`);
    const selectEl = $(`celticSelect_${idx}`);
    const thumbEl = $(`celticThumb_${idx}`);
    if (!slotEl || !selectEl || !thumbEl) return;
    const revBtn = slotEl.querySelector('[data-rev-idx]');

    selectEl.value = state.id || '';
    slotEl.classList.toggle('is-reversed', Boolean(state.reversed));
    if (revBtn) revBtn.textContent = state.reversed ? '▼ Rev' : '▲ Dritta';

    if (state.id && window.NescTarotArt) {
      const cardObj = findCardById(state.id);
      thumbEl.innerHTML = NescTarotArt.renderTarotCardSvg(cardObj, state.reversed);
      thumbEl.style.cursor = 'pointer';
    } else {
      thumbEl.innerHTML = '⟁';
      thumbEl.style.cursor = 'default';
    }
    replayAnimClass(thumbEl, 'nesc-card-flip');
    if (!skipHud) renderCelticRealTableAndHud();
  }

  function syncCelticSlotsToDom() {
    for (let i = 0; i < 10; i++) syncSingleCelticSlot(i, true);
    renderCelticRealTableAndHud();
  }

  function drawRandomCeltic10() {
    const deck = [...NescEngine.FULL_TAROT_DECK];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    const allowRev = $('chkAllowReversed').checked;
    celticSlotsState = deck.slice(0, 10).map((c) => ({
      id: c.id,
      reversed: allowRev ? Math.random() < 0.3 : false
    }));
    syncCelticSlotsToDom();
    $('celticError')?.classList.add('hidden');
    triggerBoardVisualEffects($('celticRealTableView'), '.cc-slot-cell .cc-slot-art');
    triggerBoardVisualEffects($('celticCrossGridA'), '.celtic-slot-thumb');
    refreshContextualTarot('tarocchi');
    saveCurrentDraftState();
  }

  function syncCelticSlotsFromDom() {
    for (let i = 0; i < 10; i++) {
      const sel = $(`celticSelect_${i}`);
      const box = $(`celticSlot_${i}`);
      if (sel && sel.options.length > 1) {
        celticSlotsState[i] = {
          id: sel.value || '',
          reversed: box ? box.classList.contains('is-reversed') : Boolean(celticSlotsState[i]?.reversed)
        };
      }
    }
  }

  function runCelticCrossLocal() {
    syncCelticSlotsFromDom();
    $('celticError').classList.add('hidden');
    const question = $('inputCelticQuestion').value;

    if (NescEngine.isPromptLeakAttempt(question)) {
      $('celticError').textContent = NescEngine.getPromptRefusalReply(currentProfile?.callName);
      $('celticError').classList.remove('hidden');
      return;
    }

    try {
      const res = NescEngine.buildCelticCrossReading(question, celticSlotsState);
      lastCelticResult = res;
      renderNescBlocks($('celticNarrative'), res.blocks);
      const expected = celticSlotsState.map((s, idx) => ({
        pos: idx + 1,
        role: NescEngine.CELTIC_POSITIONS[idx]?.name,
        card: findCardById(s.id),
        reversed: Boolean(s.reversed)
      }));
      renderLockedCardsBanner($('celticNarrative'), expected, 'Lame Croce Celtica');
      $('celticOutputPanel').classList.remove('hidden');
      scrollToOpenedPane($('celticOutputPanel'));
      refreshContextualTarot('tarocchi');
      setActiveCase('Croce Celtica', question.trim(), res.plainText);

      NescAuthSync.addHistoryEntry({
        type: 'tarocchi',
        title: question.trim(),
        question: question.trim(),
        slots: JSON.parse(JSON.stringify(celticSlotsState)),
        plainText: res.plainText,
        outputText: res.blocks.map((b) => `${b.title}\n${b.lines.join('\n')}`).join('\n\n')
      });
      renderHistoryList();
      saveCurrentDraftState();
    } catch (err) {
      $('celticError').textContent = err.message;
      $('celticError').classList.remove('hidden');
    }
  }

  function sendReadingTextToOracle(readingPlainText) {
    const txt = (readingPlainText || '').trim();
    if (!txt) {
      showToast('Esegui prima una lettura oppure incolla un testo nell’Oracolo.', 'err');
      return;
    }
    $('inputOracleReadingText').value = txt;
    if (!$('inputOracleDate').value) $('inputOracleDate').value = todayIso();
    switchMainMenu('oracolo');
    if (isAiModeActive()) triggerDirectAi('btnAiRunOracle');
    else runOracleLocal();
  }

  function runOracleLocal() {
    $('oracleError').classList.add('hidden');
    const txt = $('inputOracleReadingText').value;

    if (NescEngine.isPromptLeakAttempt(txt)) {
      $('oracleError').textContent = NescEngine.getPromptRefusalReply(currentProfile?.callName);
      $('oracleError').classList.remove('hidden');
      return;
    }

    if (!currentProfile) {
      $('oracleError').textContent =
        "Compila prima Nome e Data in 'Identità' per incrociare il testo coi tuoi numeri karmici.";
      $('oracleError').classList.remove('hidden');
      refreshContextualTarot('registro');
      saveCurrentDraftState();
      return;
    }

    try {
      const dStr = $('inputOracleDate').value || todayIso();
      const hor = parseInt($('inputOracleHorizon').value, 10) || 0;
      const res = NescEngine.buildOracleReading(currentProfile, txt, dStr, hor);
      lastOracleResult = res;

      if (window.NescCharts && $('inlineOracleTimeline')) {
        NescCharts.timeline($('inlineOracleTimeline'), buildOracleTimelineItems(res.timeline, currentProfile), `Calendario della Finestra (${res.horizonDays} giorni)`);
      }

      renderNescBlocks($('oracleNarrative'), res.blocks);
      $('oracleOutputPanel').classList.remove('hidden');

      const outStr = res.blocks.map((b) => `${b.title}\n${b.lines.join('\n')}`).join('\n\n');
      lastOraclePlainText = outStr;
      const cleanTitle = txt.split('\n')[0].replace(/^Domanda\s*\/\s*Contesto:\s*/i, '').slice(0, 80);
      setActiveCase('Oracolo', cleanTitle, outStr);
      refreshContextualTarot('registro');

      NescAuthSync.addHistoryEntry({
        type: 'oracolo',
        title: cleanTitle,
        sourceReading: txt,
        readingDate: dStr,
        outputText: outStr
      });
      renderHistoryList();
      saveCurrentDraftState();
    } catch (err) {
      $('oracleError').textContent = err.message;
      $('oracleError').classList.remove('hidden');
    }
  }

  function loadSavedPanelAdvisors() {
    try {
      const raw = localStorage.getItem(STORAGE_PANEL_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          activeAdvisorsList = parsed;
          return;
        }
      }
    } catch (_) {}
    activeAdvisorsList = JSON.parse(JSON.stringify(NescEngine.DEFAULT_ADVISORS));
  }

  function persistPanelAdvisors() {
    try {
      localStorage.setItem(STORAGE_PANEL_KEY, JSON.stringify(activeAdvisorsList));
    } catch (_) {}
    renderAdvisorsCustomizerUi();
    saveCurrentDraftState();
  }

  function renderAdvisorSvgIcon(id) {
    const paths = {
      operator: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
      skeptic: '<path d="M12 3L2 20h20L12 3z"/><path d="M12 9v5"/><circle cx="12" cy="17" r="0.8" fill="currentColor" stroke="none"/>',
      visionary: '<polygon points="12,3 14.8,9.2 21,12 14.8,14.8 12,21 9.2,14.8 3,12 9.2,9.2"/>',
      customer: '<circle cx="12" cy="8" r="3.6"/><path d="M5 19.5a7 7 0 0 1 14 0"/>',
      finance: '<polygon points="12,3 20,12 12,21 4,12"/><circle cx="12" cy="12" r="2.2"/>',
      legal: '<path d="M12 3v18M6 7h12M4 13l2-6 2 6a2.5 2.5 0 0 1-4 0zM16 13l2-6 2 6a2.5 2.5 0 0 1-4 0z"/>',
      architect: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 10v10"/>',
      pragmatist: '<circle cx="12" cy="12" r="8.5"/><polygon points="15.5,8.5 13.5,13.5 8.5,15.5 10.5,10.5"/>'
    };
    const p = paths[id] || '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2"/>';
    return `<svg class="eso-ico eso-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-right:4px;opacity:0.9;" aria-hidden="true">${p}</svg>`;
  }

  function renderAdvisorsCustomizerUi() {
    if ($('activePanelPills')) {
      $('activePanelPills').innerHTML = activeAdvisorsList
        .map((a) => `<span class="advisor-roster-chip" style="display:inline-flex;align-items:center;">${renderAdvisorSvgIcon(a.id)}<span>${escapeHtml(a.name)}</span></span>`)
        .join('');
    }

    if ($('customActiveAdvisorsList')) {
      $('customActiveAdvisorsList').innerHTML = activeAdvisorsList
        .map(
          (a) => `
          <div class="advisor-manage-row">
            <div>
              <div class="m3-box-title">${renderAdvisorSvgIcon(a.id)}${escapeHtml(a.name)}</div>
              <div class="m3-box-sub">${escapeHtml(a.role)}</div>
            </div>
            ${activeAdvisorsList.length > 2 ? `<button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-remove-adv="${escapeHtml(a.id)}">Rimuovi</button>` : ''}
          </div>`
        )
        .join('');

      $('customActiveAdvisorsList').querySelectorAll('[data-remove-adv]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeAdvisorsList = activeAdvisorsList.filter((x) => x.id !== btn.dataset.removeAdv);
          persistPanelAdvisors();
        });
      });
    }

    if ($('presetExtraAdvisorsList')) {
      const activeIds = new Set(activeAdvisorsList.map((a) => a.id));
      $('presetExtraAdvisorsList').innerHTML = NescEngine.PRESET_EXTRA_ADVISORS
        .map((p) => {
          const already = activeIds.has(p.id);
          return `
            <div class="advisor-manage-row">
              <div>
                <div class="m3-box-title">${renderAdvisorSvgIcon(p.id)}${escapeHtml(p.name)}</div>
                <div class="m3-box-sub">${escapeHtml(p.role)}</div>
              </div>
              <button type="button" class="m3-btn ${already ? 'm3-btn-outlined' : 'm3-btn-tonal'} m3-btn-sm" data-add-preset="${escapeHtml(p.id)}" ${already ? 'disabled' : ''}>
                ${already ? 'Attivo ✓' : '+ Aggiungi'}
              </button>
            </div>`;
        })
        .join('');

      $('presetExtraAdvisorsList').querySelectorAll('[data-add-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const found = NescEngine.PRESET_EXTRA_ADVISORS.find((x) => x.id === btn.dataset.addPreset);
          if (found && !activeAdvisorsList.some((a) => a.id === found.id)) {
            activeAdvisorsList.push({ ...found });
            persistPanelAdvisors();
          }
        });
      });
    }
  }

  function classifyVoteToken(rawVoteText) {
    const s = String(rawVoteText || '').toUpperCase();
    if (/CONDIZION|CONDITIONAL|RISERVA|MA\b/.test(s)) return { vote: 'cond', voteLabel: 'SÌ CON CONDIZIONI' };
    if (/CONTRARI|CONTRO|AGAINST|\bNO\b|FRENA|NEGATIV/.test(s)) return { vote: 'no', voteLabel: 'CONTRARIO' };
    if (/FAVOREVOL|APPROV|\bSÌ\b|\bSI\b|FOR\b|POSITIV/.test(s)) return { vote: 'yes', voteLabel: 'FAVOREVOLE' };
    return null;
  }

  function parseAiPanelReplyToVisual(rawReply, panelList, fallbackRes) {
    const safe = sanitizeAiOutput(rawReply).replace(/^#{1,6}\s*/gm, '').trim();
    const advisors = Array.isArray(panelList) && panelList.length > 0 ? panelList : NescEngine.DEFAULT_ADVISORS;
    const fb = fallbackRes || {
      decisionLine: 'Revisione collegiale del Consiglio',
      votes: { yes: 0, no: 0, cond: 0 },
      consensusLine: '',
      keyCondition: '',
      faultLine: '',
      heaviestAdvisor: advisors[0] || null,
      takes: []
    };

    const lines = safe.split('\n').map((l) => l.trim()).filter(Boolean);

    let decisionLine = fb.decisionLine;
    const revIdx = lines.findIndex((l) => /revisione\s+del\s+consiglio|panel\s+review/i.test(l));
    if (revIdx !== -1) {
      const inlineAfter = lines[revIdx].replace(/^.*?(?:revisione\s+del\s+consiglio|panel\s+review)\s*[:—\-]?\s*/i, '').trim();
      if (inlineAfter.length > 8) decisionLine = inlineAfter.replace(/^\*\*|\*\*$/g, '');
      else if (lines[revIdx + 1] && !/^📋|sintesi\s+esecutiva/i.test(lines[revIdx + 1])) {
        decisionLine = lines[revIdx + 1].replace(/^[-*•]\s*/, '').replace(/^\*\*|\*\*$/g, '');
      }
    }

    const extractField = (rx, fallbackVal) => {
      const hit = lines.find((l) => rx.test(l));
      if (!hit) return fallbackVal;
      return hit.replace(rx, '').replace(/^\*\*|\*\*$/g, '').trim() || fallbackVal;
    };

    const consensusLine = extractField(/^[-*•]?\s*\*?\*?(?:consenso|consensus)\*?\*?\s*:\s*/i, fb.consensusLine || 'Valutazione collegiale completata.');
    const keyCondition = extractField(/^[-*•]?\s*\*?\*?(?:condizione\s+chiave|key\s+condition)\*?\*?\s*:\s*/i, fb.keyCondition || 'Verificare i presupposti concreti prima di procedere.');
    const faultLine = extractField(/^[-*•]?\s*\*?\*?(?:faglia\s+e\s+peso|dinamica(?:\s+del\s+tavolo)?|faglia|peso)\*?\*?\s*:\s*/i, fb.faultLine || `Confronto diretto tra i ${advisors.length} membri del tavolo.`);

    const advisorPositions = [];
    advisors.forEach((adv) => {
      const cleanName = adv.name.replace(/^L['’]|^Il\s+|^Lo\s+|^La\s+/i, '').trim();
      const nameRx = new RegExp(`(?:${escapeRegex(adv.icon)}\\s*)?(?:${escapeRegex(adv.name)}|${escapeRegex(cleanName)})\\b`, 'i');
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (/^[-*•]?\s*(?:consenso|condizione|faglia|voto|dinamica)\s*:/i.test(line)) continue;
        const headCheck = new RegExp(`^[\\-*•\\s*]*?(?:${escapeRegex(adv.icon)}\\s*)?(?:\\*\\*)?(?:${escapeRegex(adv.name)}|${escapeRegex(cleanName)})\\b`, 'i');
        if (headCheck.test(line) && nameRx.test(line)) {
          advisorPositions.push({ adv, lineIdx: i });
          break;
        }
      }
    });

    advisorPositions.sort((a, b) => a.lineIdx - b.lineIdx);

    const parsedTakesMap = new Map();
    for (let k = 0; k < advisorPositions.length; k++) {
      const cur = advisorPositions[k];
      const nextLineIdx = k + 1 < advisorPositions.length ? advisorPositions[k + 1].lineIdx : lines.length;
      const chunkLines = lines.slice(cur.lineIdx, nextLineIdx);
      const headerLine = chunkLines[0] || '';

      let voteInfo = classifyVoteToken(headerLine);
      if (!voteInfo && chunkLines[1]) voteInfo = classifyVoteToken(chunkLines[1]);
      if (!voteInfo) {
        const fbTake = fb.takes?.find((x) => x.id === cur.adv.id);
        voteInfo = fbTake ? { vote: fbTake.vote, voteLabel: fbTake.voteLabel } : { vote: 'cond', voteLabel: 'SÌ CON CONDIZIONI' };
      }

      const cleanName = cur.adv.name.replace(/^L['’]|^Il\s+|^Lo\s+|^La\s+/i, '').trim();
      let firstRest = headerLine
        .replace(new RegExp(`^[\\-*•\\s*]*?(?:${escapeRegex(cur.adv.icon)}\\s*)?(?:\\*\\*)?(?:${escapeRegex(cur.adv.name)}|${escapeRegex(cleanName)})(?:\\*\\*)?`, 'i'), '')
        .replace(/^\s*(?:\||—|-|:)\s*/, '')
        .replace(/^(?:VOTO\s*:\s*)?\[?\s*(?:SÌ\s+CON\s+CONDIZIONI|SI\s+CON\s+CONDIZIONI|FAVOREVOLE\s+CON\s+CONDIZIONI|FAVOREVOLE|CONTRARIO|CON\s+CONDIZIONI)\s*\]?\s*[:—\-|]?\s*/i, '')
        .trim();

      const bodyParts = [];
      if (firstRest) bodyParts.push(firstRest);
      for (let j = 1; j < chunkLines.length; j++) {
        const cl = chunkLines[j]
          .replace(/^(?:VOTO\s*:\s*)?\[?\s*(?:SÌ\s+CON\s+CONDIZIONI|FAVOREVOLE|CONTRARIO)\s*\]?\s*[:—\-|]?\s*/i, '')
          .trim();
        if (cl && cl !== '---') bodyParts.push(cl);
      }

      const bodyText = bodyParts.join(' ').replace(/\*\*/g, '').trim();
      parsedTakesMap.set(cur.adv.id, {
        ...cur.adv,
        vote: voteInfo.vote,
        voteLabel: voteInfo.voteLabel,
        body: bodyText || (fb.takes?.find((x) => x.id === cur.adv.id)?.body ?? 'Valutazione espressa al tavolo.')
      });
    }

    const takes = advisors.map((adv) => {
      if (parsedTakesMap.has(adv.id)) return parsedTakesMap.get(adv.id);
      const fbTake = fb.takes?.find((x) => x.id === adv.id);
      return (
        fbTake || {
          ...adv,
          vote: 'cond',
          voteLabel: 'SÌ CON CONDIZIONI',
          body: 'Richiede verifica puntuale delle condizioni operative prima del via libera.'
        }
      );
    });

    const yesCount = takes.filter((t) => t.vote === 'yes').length;
    const noCount = takes.filter((t) => t.vote === 'no').length;
    const condCount = takes.filter((t) => t.vote === 'cond').length;

    let heaviestAdvisor = fb.heaviestAdvisor || advisors[0];
    for (const adv of advisors) {
      const cleanName = adv.name.replace(/^L['’]|^Il\s+|^Lo\s+|^La\s+/i, '').trim();
      if (new RegExp(escapeRegex(cleanName), 'i').test(faultLine)) {
        heaviestAdvisor = adv;
        break;
      }
    }

    return {
      decisionLine,
      votes: { yes: yesCount, no: noCount, cond: condCount },
      consensusLine,
      keyCondition,
      faultLine,
      heaviestAdvisor,
      takes,
      plainSummary: safe
    };
  }

  function bindSnapCarouselDots(trackEl, dotsEl) {
    if (!trackEl || !dotsEl) return;
    const slides = Array.from(trackEl.children).filter((el) => el && el.nodeType === 1);
    if (slides.length <= 1) {
      dotsEl.innerHTML = '';
      return;
    }
    dotsEl.innerHTML = slides
      .map((_, idx) => `<button type="button" class="carousel-dot-btn ${idx === 0 ? 'active' : ''}" data-slide-idx="${idx}" aria-label="Scheda ${idx + 1}"></button>`)
      .join('');

    const dotBtns = Array.from(dotsEl.querySelectorAll('.carousel-dot-btn'));
    dotBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.slideIdx);
        const target = slides[idx];
        if (target) {
          trackEl.scrollTo({ left: target.offsetLeft - trackEl.offsetLeft, behavior: 'smooth' });
        }
      });
    });

    let scrollRaf = null;
    trackEl.addEventListener(
      'scroll',
      () => {
        if (scrollRaf) return;
        scrollRaf = requestAnimationFrame(() => {
          scrollRaf = null;
          const center = trackEl.scrollLeft + trackEl.clientWidth / 2;
          let bestIdx = 0;
          let bestDist = Infinity;
          slides.forEach((sl, idx) => {
            const slCenter = (sl.offsetLeft - trackEl.offsetLeft) + sl.offsetWidth / 2;
            const d = Math.abs(center - slCenter);
            if (d < bestDist) {
              bestDist = d;
              bestIdx = idx;
            }
          });
          dotBtns.forEach((b, idx) => b.classList.toggle('active', idx === bestIdx));
        });
      },
      { passive: true }
    );
  }

  function renderPanelReviewVisualInto(targetEl, res, isAiGenerated = false) {
    if (!targetEl) return;
    const cardsHtml = (res.takes || [])
      .map((t) => {
        const isHeavy = res.heaviestAdvisor && res.heaviestAdvisor.id === t.id;
        return `
          <article class="advisor-take-card ${isHeavy ? 'is-heavy' : ''}">
            <div class="advisor-take-head">
              <span class="advisor-take-name">${renderAdvisorSvgIcon(t.id)}${escapeHtml(t.name)}${isHeavy ? ' ★' : ''}</span>
              <span class="advisor-vote-tag ${t.vote}">${escapeHtml(t.voteLabel)}</span>
            </div>
            <p class="advisor-take-body">${formatRichLine(t.body)}</p>
          </article>`;
      })
      .join('');

    targetEl.innerHTML = `
      <div class="panel-exec-box">
        <span class="m3-overline">Revisione del Consiglio • ${isAiGenerated ? 'Sintesi Esecutiva Nesc AI' : 'Sintesi Esecutiva'}</span>
        <div class="panel-decision-headline">${escapeHtml(res.decisionLine)}</div>
        <div class="panel-votes-bar">
          <span class="vote-counter-pill v-yes">🟢 ${res.votes.yes} Favorevoli</span>
          <span class="vote-counter-pill v-cond">🟡 ${res.votes.cond} Con condizioni</span>
          <span class="vote-counter-pill v-no">🔴 ${res.votes.no} Contrari</span>
        </div>
        <p class="nesc-list-line"><strong>Consenso:</strong> ${formatRichLine(res.consensusLine)}</p>
        <p class="nesc-list-line"><strong>Condizione chiave:</strong> ${formatRichLine(res.keyCondition)}</p>
        <p class="nesc-list-line" style="opacity:0.92;"><strong>Dinamica &amp; Peso (★):</strong> ${formatRichLine(res.faultLine)}</p>
      </div>
      <div class="panel-advisors-grid">${cardsHtml}</div>
      <div class="carousel-dots-bar panel-carousel-dots" aria-label="Navigazione consiglieri"></div>
    `;
    bindSnapCarouselDots(targetEl.querySelector('.panel-advisors-grid'), targetEl.querySelector('.panel-carousel-dots'));
  }

  function renderPanelReviewVisual(res, isAiGenerated = false) {
    const sigilsHost = $('panelAdvisorsSigilsHost');
    if (sigilsHost && Array.isArray(res?.cards)) {
      const itemsHtml = res.cards.map((c) => {
        const col = c.vote === 'yes' ? '#39ff88' : c.vote === 'no' ? '#ff4d6d' : '#ffc857';
        const lbl = c.vote === 'yes' ? 'SÌ' : c.vote === 'no' ? 'NO' : 'COND.';
        return `
          <div style="display:flex;flex-direction:column;align-items:center;gap:0.25rem;min-width:66px;flex:1;">
            <svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true">
              <circle cx="24" cy="24" r="19" fill="none" stroke="${col}" stroke-width="1.4" stroke-dasharray="5 3" class="anim-spin-cw"/>
              <circle cx="24" cy="24" r="12" fill="${col}22" stroke="${col}" stroke-width="1.5" class="anim-pulse-core"/>
              <text x="24" y="27" text-anchor="middle" fill="${col}" font-size="8.5" font-weight="800" font-family="Roboto Mono, monospace">${lbl}</text>
            </svg>
            <span style="font-size:0.72rem;text-align:center;line-height:1.15;opacity:0.9;">${escapeHtml(c.advisor?.name || '')}</span>
          </div>
        `;
      }).join('');
      sigilsHost.innerHTML = `<div class="m3-surface-box" style="display:flex;justify-content:space-between;gap:0.4rem;flex-wrap:wrap;padding:0.6rem;">${itemsHtml}</div>`;
    }
    if (window.NescCharts && $('inlinePanelVotesChart') && res.votes) {
      NescCharts.votes($('inlinePanelVotesChart'), res.votes, {
        title: isAiGenerated ? 'Voti del Consiglio (Nesc AI)' : 'Voti del Consiglio'
      });
    }
    renderPanelReviewVisualInto($('panelReviewOutput'), res, isAiGenerated);
  }

  function sendOracleTextToPanel(oraclePlain) {
    const txt = (oraclePlain || '').trim();
    if (!txt) {
      showToast("Incolla prima una situazione o esegui una lettura.", 'err');
      return;
    }
    $('inputPanelOracleData').value = txt;
    switchMainMenu('consiglio');
    if (isAiModeActive()) triggerDirectAi('btnAiRunPanel');
    else runAdvisoryPanelLocal();
  }

  function runAdvisoryPanelLocal() {
    $('panelError').classList.add('hidden');
    const decisionFocus = $('inputPanelDecision').value;
    const oracleData = $('inputPanelOracleData').value;
    const stance = $('selectPanelStance').value || 'balanced';

    if (NescEngine.isPromptLeakAttempt(decisionFocus) || NescEngine.isPromptLeakAttempt(oracleData)) {
      $('panelError').textContent = NescEngine.getPromptRefusalReply(currentProfile?.callName);
      $('panelError').classList.remove('hidden');
      return;
    }

    try {
      const res = NescEngine.buildAdvisoryPanelReview(
        currentProfile,
        oracleData,
        decisionFocus,
        activeAdvisorsList,
        stance
      );
      lastPanelResult = res;
      renderPanelReviewVisual(res, false);
      $('panelOutputCard').classList.remove('hidden');
      refreshContextualTarot('tavolo');
      setActiveCase('Consiglio Esperti', res.decisionLine, res.plainSummary);

      NescAuthSync.addHistoryEntry({
        type: 'consiglio',
        title: res.decisionLine.slice(0, 80),
        decisionLine: decisionFocus,
        sourceOracle: oracleData,
        outputText: res.plainSummary
      });
      renderHistoryList();
      saveCurrentDraftState();
    } catch (err) {
      $('panelError').textContent = err.message;
      $('panelError').classList.remove('hidden');
    }
  }

  function populateTarotTriadSelects() {
    const selects = [
      'dayCard1Select',
      'dayCard2Select',
      'dayCard3Select',
      'card1Select',
      'card2Select',
      'card3Select'
    ];
    const optionsHtml =
      '<option value="">— Nessuna carta —</option>' +
      NescEngine.FULL_TAROT_DECK.map((c) => `<option value="${c.id}">${escapeHtml(c.displayName)}</option>`).join('');
    selects.forEach((id) => {
      if ($(id)) $(id).innerHTML = optionsHtml;
    });
  }

  function renderVisualCardSlotRow(selectIds, containerId) {
    const ids = selectIds.map((id) => $(id)?.value || '');
    const row = $(containerId);
    if (!row) return;
    if (!ids.some(Boolean) || !window.NescTarotArt) {
      row.classList.add('hidden');
      row.innerHTML = '';
      return;
    }
    row.classList.remove('hidden');
    row.innerHTML = ids
      .map((id) => {
        if (!id) return '<div></div>';
        const card = findCardById(id);
        return `<div class="glitch-card-hover" style="cursor:pointer;" data-triad-id="${escapeHtml(card.id)}">${NescTarotArt.renderTarotCardSvg(card, false)}</div>`;
      })
      .join('');

    row.querySelectorAll('[data-triad-id]').forEach((el) => {
      el.addEventListener('click', () => openArcanaDetailModal(findCardById(el.dataset.triadId), false, NescEngine.FULL_TAROT_DECK));
    });
  }

  function renderDayRealTable() {
    const board = $('dayRealTableView');
    if (!board) return;
    if (!isDayRealView) {
      board.classList.add('hidden');
      return;
    }
    board.classList.remove('hidden');
    const roles = ['Causa / Radice', 'Movimento / Leva', 'Esito / Caduta'];
    const ids = ['dayCard1Select', 'dayCard2Select', 'dayCard3Select'];
    const cellsHtml = ids
      .map((selId, idx) => {
        const cid = $(selId)?.value || '';
        const card = cid ? findCardById(cid) : null;
        const art = card && window.NescTarotArt
          ? NescTarotArt.renderTarotCardSvg(card, false)
          : `<span>${idx + 1}</span>`;
        const cap = card ? `${idx + 1}. ${card.name}` : `${idx + 1}. ${roles[idx]}`;
        return `<div class="sib-table-cell ${card ? 'nesc-card-flip-in' : ''}" data-day-board-id="${escapeHtml(cid)}">
          <div class="cc-slot-art">${art}</div>
          <div class="cc-slot-caption">${escapeHtml(cap)}</div>
        </div>`;
      })
      .join('');
    board.innerHTML = `<div class="sib-table-caption">Stesa Oggi / Data • Causa — Movimento — Esito</div><div class="sib-table-canvas sib-layout-sibilla369"><div class="sib-table-row" style="--cols:3;">${cellsHtml}</div></div>`;
    if (!board.dataset.delegated) {
      board.dataset.delegated = '1';
      board.addEventListener('click', (e) => {
        const el = e.target.closest('[data-day-board-id]');
        const cid = el?.dataset?.dayBoardId;
        if (!cid) return;
        const c = findCardById(cid);
        if (c) openArcanaDetailModal(c, false, NescEngine.FULL_TAROT_DECK);
      });
    }
  }

  function renderDayTriadVisualCards() {
    if (isDayRealView) {
      $('dayTriadVisualRow')?.classList.add('hidden');
    } else {
      renderVisualCardSlotRow(['dayCard1Select', 'dayCard2Select', 'dayCard3Select'], 'dayTriadVisualRow');
    }
    renderDayRealTable();
  }

  function renderTacticRealTable() {
    const board = $('tacticRealTableView');
    if (!board) return;
    if (!isTacticRealView) {
      board.classList.add('hidden');
      return;
    }
    board.classList.remove('hidden');
    const roles = ['Causa / Apertura', 'Movimento / Attrito', 'Esito / Caduta'];
    const ids = ['card1Select', 'card2Select', 'card3Select'];
    const cellsHtml = ids
      .map((selId, idx) => {
        const cid = $(selId)?.value || '';
        const card = cid ? findCardById(cid) : null;
        const art = card && window.NescTarotArt
          ? NescTarotArt.renderTarotCardSvg(card, false)
          : `<span>${idx + 1}</span>`;
        const cap = card ? `${idx + 1}. ${card.name}` : `${idx + 1}. ${roles[idx]}`;
        return `<div class="sib-table-cell ${card ? 'nesc-card-flip-in' : ''}" data-tactic-board-id="${escapeHtml(cid)}">
          <div class="cc-slot-art">${art}</div>
          <div class="cc-slot-caption">${escapeHtml(cap)}</div>
        </div>`;
      })
      .join('');
    board.innerHTML = `<div class="sib-table-caption">Stesa Finestra Tattica • Causa — Movimento — Esito</div><div class="sib-table-canvas sib-layout-sibilla369"><div class="sib-table-row" style="--cols:3;">${cellsHtml}</div></div>`;
    if (!board.dataset.delegated) {
      board.dataset.delegated = '1';
      board.addEventListener('click', (e) => {
        const el = e.target.closest('[data-tactic-board-id]');
        const cid = el?.dataset?.tacticBoardId;
        if (!cid) return;
        const c = findCardById(cid);
        if (c) openArcanaDetailModal(c, false, NescEngine.FULL_TAROT_DECK);
      });
    }
  }

  function renderTriadVisualCards() {
    if (isTacticRealView) {
      $('triadVisualRow')?.classList.add('hidden');
    } else {
      renderVisualCardSlotRow(['card1Select', 'card2Select', 'card3Select'], 'triadVisualRow');
    }
    renderTacticRealTable();
  }

  function drawOneCardIntoSlotGroup(selectIds) {
    const used = new Set(selectIds.map((id) => $(id)?.value).filter(Boolean));
    const available = NescEngine.FULL_TAROT_DECK.filter((c) => !used.has(c.id));
    if (!available.length) return;
    const pick = available[Math.floor(Math.random() * available.length)];

    const emptyId = selectIds.find((id) => $(id) && !$(id).value);
    if (emptyId) $(emptyId).value = pick.id;
    else {
      const lastId = selectIds[selectIds.length - 1];
      if ($(lastId)) $(lastId).value = pick.id;
    }
  }

  function drawThreeCardsIntoSlotGroup(selectIds) {
    const deck = [...NescEngine.FULL_TAROT_DECK];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    selectIds.forEach((id, idx) => {
      if ($(id)) $(id).value = deck[idx].id;
    });
  }

  function clearSlotGroup(selectIds) {
    selectIds.forEach((id) => {
      if ($(id)) $(id).value = '';
    });
  }

  function runDayBallisticCardsLocal(forceRitual = false) {
    const ids = getDayQuickCardIds();
    const panel = $('dayBallisticCardPanel');
    const out = $('dayBallisticOutput');
    if (!panel || !out) return;

    const domain = $('dayCardsDomain')?.value || 'lavoro';
    const rawQuestion = $('dayCardsQuestion')?.value || '';
    const dateStr = $('inputDayDate')?.value || todayIso();

    if (NescEngine.isPromptLeakAttempt(rawQuestion)) {
      panel.classList.remove('hidden');
      renderPlainAiText(out, NescEngine.getPromptRefusalReply(currentProfile?.callName));
      return;
    }

    if (!ids.length && !forceRitual && !/^\s*rituale\b/i.test(rawQuestion)) {
      panel.classList.add('hidden');
      out.innerHTML = '';
      lastDayBallisticReading = null;
      return;
    }

    try {
      const qToUse = forceRitual ? 'rituale' : rawQuestion;
      const res = NescEngine.buildBallisticTarotReading(ids, domain, qToUse, dateStr);
      lastDayBallisticReading = res;
      panel.classList.remove('hidden');
      renderNescBlocks(out, [{ title: res.headerLine, lines: res.bodyLines }]);
      const expectedDay = ids.map((id, idx) => ({ pos: idx + 1, card: findCardById(id), reversed: false })).filter((x) => x.card);
      renderLockedCardsBanner(out, expectedDay, 'Lame del Giorno');
      refreshContextualTarot('calendario');
      setActiveCase('Carte del Giorno', rawQuestion || domain, res.plainText);
      if (window.NescAuthSync?.addHistoryEntry) {
        NescAuthSync.addHistoryEntry({
          type: 'tarocchi',
          title: `[Oggi/Data] ${rawQuestion || domain}`,
          question: rawQuestion || domain,
          slots: ids.map((id) => ({ id, reversed: false })),
          plainText: res.plainText,
          outputText: res.plainText
        });
        renderHistoryList();
      }
    } catch (err) {
      panel.classList.remove('hidden');
      out.innerHTML = `<div class="m3-error-box">${escapeHtml(err.message)}</div>`;
    }
  }

  function formatBallisticAiUserPrompt(cardIds, domainKey, questionOrCommand, dateStr, reversedFlags = []) {
    const domMap = {
      soldi: 'Soldi',
      lavoro: 'Lavoro',
      salute: 'Salute',
      sesso: 'Sesso',
      decisione: 'Decisione',
      materiale: 'Lavoro',
      parola: 'Lavoro',
      trattativa: 'Soldi',
      chiusura: 'Lavoro'
    };
    const domLabel = domMap[String(domainKey || 'lavoro').toLowerCase()] || 'Lavoro';
    const roles = ['1. Causa / Radice', '2. Movimento / Leva', '3. Esito / Caduta'];
    const cardsDetailed = cardIds.map((id, idx) => {
      const c = findCardById(id);
      const revTag = reversedFlags[idx] ? ', Rovesciata' : ', Dritta';
      return `${roles[idx] || `${idx + 1}. Lama`}: ${c.name} (${c.element}${revTag})`;
    });
    const cleanQ = String(questionOrCommand || '').trim();
    if (/^\s*rituale\b/i.test(cleanQ)) {
      return `rituale | Data: ${dateStr || todayIso()} | Ambito: ${domLabel} | Tarocchi RWS estratti: ${cardsDetailed.join(' ; ') || 'Nessuna carta specifica'}`;
    }
    const headerPart = cleanQ ? `${domLabel} — ${cleanQ}` : domLabel;
    return `${headerPart}\nConteggio esatto lame sul tavolo: ${cardsDetailed.length}\nSTESA ESATTA TAROCCHI RWS (USA SOLO QUESTE CARTE NELL'ORDINE ESATTO, VIETATO CITARNE O SOSTITUIRNE ALTRE):\n${cardsDetailed.join('\n')}`;
  }

  function showWorkspaceWithProfile(profile) {
    $('decodingOverlay').classList.add('hidden');
    $('workspaceSection').classList.remove('hidden');
    renderProfileWorkspace(profile);
  }

  function renderProfileWorkspace(profile) {
    currentProfile = profile;
    updateProfileDependentViews();
    if (document.getElementById('memoryItemsList')) {
      window.NescMemory?.renderPanel?.();
    }

    const today = todayIso();
    const todayCalc = NescEngine.calculateDateNumbers(profile, today);

    const badgeEl = $('subjectInitialBadge');
    if (badgeEl) {
      const dailyInfo = getDailyTarotCardInfo();
      badgeEl.dataset.dailyDate = today;
      if (dailyInfo?.card && window.NescTarotArt) {
        badgeEl.innerHTML = NescTarotArt.renderTarotCardSvg(dailyInfo.card, false);
        badgeEl.title = `${dailyInfo.card.name} — ${dailyInfo.reason}`;
        badgeEl.style.cursor = 'pointer';
        badgeEl.dataset.dailyCardId = dailyInfo.card.id;
        if (!badgeEl.dataset.boundModal) {
          badgeEl.dataset.boundModal = '1';
          badgeEl.addEventListener('click', () => {
            const c = findCardById(badgeEl.dataset.dailyCardId);
            if (c) openArcanaDetailModal(c, false, NescEngine.FULL_TAROT_DECK);
          });
        }
      } else {
        badgeEl.textContent = (profile.callName[0] || 'N').toUpperCase();
      }
    }
    $('subjectNameDisplay').textContent = profile.fullName;
    $('subjectDetailsDisplay').textContent = `${profile.birthDateIt} • ${todayCalc.age} anni`;

    updateAccountUi();
    renderSavedProfilesUi();

    const badges = [];
    badges.push(`<span class="q-badge ${profile.lifePath.isMaster ? 'master' : ''}">Cammino ${profile.lifePath.label}</span>`);
    badges.push(`<span class="q-badge">Anno ${todayCalc.personalYear.value}</span>`);
    if (NescEngine.getPlanetForNumber) {
      const lpPlanet = NescEngine.getPlanetForNumber(profile.lifePath.single || profile.lifePath.value);
      if (lpPlanet) badges.push(`<span class="q-badge">${lpPlanet.glyph} ${lpPlanet.name}</span>`);
    }
    profile.personalDebts.forEach((d) => {
      badges.push(`<span class="q-badge debt">⚠️ ${d}</span>`);
    });
    if (profile.nameData.missingLessons.length > 0) {
      badges.push(`<span class="q-badge debt">Buchi: ${profile.nameData.missingLessons.join(', ')}</span>`);
    }
    $('subjectQuickBadges').innerHTML = badges.join('');

    // Cruscotto "Oggi in 3 Secondi"
    const dash = $('todayQuickDashboard');
    if (dash && NescEngine) {
      const moon = NescEngine.calculateMoonPhase ? NescEngine.calculateMoonPhase(today) : null;
      const sem = NescEngine.buildMonthlyTrafficLight ? NescEngine.buildMonthlyTrafficLight(profile, Number(today.slice(0, 4)), Number(today.slice(5, 7))) : null;
      const semDay = sem?.days?.find((d) => d.iso === today);
      const semColor = semDay?.level === 'green' ? '#39ff88' : semDay?.level === 'red' ? '#ff3b5c' : '#ffc857';
      const semLabel = semDay?.level === 'green' ? 'Spinta' : semDay?.level === 'red' ? 'Cautela' : 'Neutro';
      const icoGp = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00f0ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13,2 4,14 12,14 11,22 20,10 12,10"/></svg>`;
      const icoSem = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" stroke="${semColor}" stroke-width="1.8" stroke-opacity="0.45"/><circle cx="12" cy="12" r="4.5" fill="${semColor}"/></svg>`;
      const icoMoon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffc857" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.8 6.8 0 0 0 9.8 9.8z"/></svg>`;
      const icoOre = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#b8a4ff" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.2" fill="#b8a4ff"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22" stroke-linecap="round"/></svg>`;
      const ore = NescEngine.buildPlanetaryHours ? NescEngine.buildPlanetaryHours(profile, today) : null;
      const curOre = ore?.currentSlot;
      dash.innerHTML = `
        <button type="button" class="nesc-today-chip" data-dash-jump="cal-giorno">
          <span class="nesc-today-kicker">Giorno Pers.</span>
          <span class="nesc-today-val">${icoGp}<span id="dashGpVal">GP ${escapeHtml(todayCalc.personalDay.value)}</span></span>
        </button>
        <button type="button" class="nesc-today-chip" data-dash-jump="cal-semaforo">
          <span class="nesc-today-kicker">Semaforo</span>
          <span class="nesc-today-val">${icoSem}<span>${semLabel}</span></span>
        </button>
        <button type="button" class="nesc-today-chip" data-dash-jump="cal-luna">
          <span class="nesc-today-kicker">Luna Oggi</span>
          <span class="nesc-today-val">${icoMoon}<span id="dashMoonVal">${moon ? `${moon.illumination}%` : '—'}</span></span>
        </button>
        <button type="button" class="nesc-today-chip" data-dash-jump="cal-ore">
          <span class="nesc-today-kicker">Ora Attuale</span>
          <span class="nesc-today-val">${icoOre}<span>${curOre ? escapeHtml(curOre.planet.name) : '—'}</span></span>
        </button>
      `;
      dash.classList.remove('hidden');
      animateCountUp($('dashGpVal'), todayCalc.personalDay.value, 'GP ');
      if (moon) animateCountUp($('dashMoonVal'), moon.illumination, '', '%');
      if (!dash.dataset.delegated) {
        dash.dataset.delegated = '1';
        dash.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-dash-jump]');
          if (!btn) return;
          const sub = btn.dataset.dashJump;
          switchMainMenu('calendario');
          $('tempoOverviewCharts')?.classList.add('hidden');
          const calEl = $('menu-calendario');
          if (calEl && sub) switchSubTab(calEl, sub, true);
        });
      }
    }

    const guardianCard = getMajorCardForLifePath(profile.lifePath.value, profile.lifePath.single);
    if (window.NescTarotArt && guardianCard) {
      $('personalArcanaArt').innerHTML = NescTarotArt.renderTarotCardSvg(guardianCard, false);
      $('personalArcanaArt').style.cursor = 'pointer';
      $('personalArcanaArt').onclick = () => openArcanaDetailModal(guardianCard, false, NescEngine.FULL_TAROT_DECK);
      $('personalArcanaTitle').textContent = `Cammino ${profile.lifePath.label} • Guardiano: ${guardianCard.displayName}`;
      $('personalArcanaDesc').textContent = NescEngine.getMeaningForNumber(profile.lifePath.value).favor;
    }

    const reduceMaster = (num) => {
      let n = Math.abs(parseInt(num, 10) || 0);
      while (n > 9 && ![11, 22, 33].includes(n)) {
        n = String(n).split('').reduce((a, d) => a + Number(d), 0);
      }
      const s = n > 9 ? String(n).split('').reduce((a, d) => a + Number(d), 0) : n;
      return { value: n, single: s, label: n > 9 ? `${n}/${s}` : String(n) };
    };
    const birthDayNum = reduceMaster(profile.birth?.day || 1);
    const maturityNum = reduceMaster((profile.lifePath?.single || 1) + (profile.nameData?.expression?.single || 1));

    const cards = [
      { label: 'Cammino', obj: profile.lifePath },
      { label: 'Espressione', obj: profile.nameData.expression },
      { label: 'Anima', obj: profile.nameData.soul },
      { label: 'Personalità', obj: profile.nameData.personality },
      { label: 'Talento (Giorno)', obj: birthDayNum },
      { label: 'Maturità (2ª Metà)', obj: maturityNum }
    ];

    const sigilHost = $('registroPilastriSigil');
    if (sigilHost) {
      sigilHost.innerHTML = `
        <div class="m3-surface-box" style="display:flex;align-items:center;gap:0.85rem;flex-wrap:wrap;padding:0.65rem 0.85rem;">
          <svg viewBox="0 0 120 120" width="96" height="96" style="flex-shrink:0;" aria-label="Sigillo 4 Pilastri">
            <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(0,240,255,0.22)" stroke-width="1.2" stroke-dasharray="4 4" class="anim-spin-cw" style="transform-origin:60px 60px;"/>
            <polygon points="60,12 108,60 60,108 12,60" fill="rgba(0,240,255,0.06)" stroke="#00f0ff" stroke-width="1.5"/>
            <line x1="60" y1="12" x2="60" y2="108" stroke="rgba(255,43,214,0.35)" stroke-width="1"/>
            <line x1="12" y1="60" x2="108" y2="60" stroke="rgba(255,43,214,0.35)" stroke-width="1"/>
            <circle cx="60" cy="60" r="15" fill="rgba(57,255,136,0.16)" stroke="#39ff88" stroke-width="1.5" class="anim-pulse-core" style="transform-origin:60px 60px;"/>
            <text x="60" y="64" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800" font-family="Roboto Mono, monospace">${escapeHtml(profile.lifePath.label)}</text>
            <text x="60" y="9" text-anchor="middle" fill="#00f0ff" font-size="7.5" font-weight="700">CAM ${escapeHtml(profile.lifePath.label)}</text>
            <text x="108" y="55" text-anchor="end" fill="#ffc857" font-size="7.5" font-weight="700">ESP ${escapeHtml(profile.nameData.expression.label)}</text>
            <text x="60" y="117" text-anchor="middle" fill="#ff2bd6" font-size="7.5" font-weight="700">ANI ${escapeHtml(profile.nameData.soul.label)}</text>
            <text x="12" y="55" text-anchor="start" fill="#b8a4ff" font-size="7.5" font-weight="700">PER ${escapeHtml(profile.nameData.personality.label)}</text>
          </svg>
          <div class="m3-helper-text" style="flex:1;margin:0;line-height:1.45;">
            <strong>Sigillo dei 4 Pilastri</strong><br/>
            Asse verticale: <strong>Cammino (${escapeHtml(profile.lifePath.label)})</strong> ↔ <strong>Anima (${escapeHtml(profile.nameData.soul.label)})</strong><br/>
            Asse orizzontale: <strong>Espressione (${escapeHtml(profile.nameData.expression.label)})</strong> ↔ <strong>Personalità (${escapeHtml(profile.nameData.personality.label)})</strong>
          </div>
        </div>
      `;
    }

    $('coreNumbersGrid').innerHTML = cards
      .map((c) => {
        const debt = c.obj.karmicDebt;
        const meaning = NescEngine.getMeaningForNumber(c.obj.value);
        const arcana = debt ? NescEngine.MEANINGS.debts[debt].arcana : NescEngine.getArcanaForNumber(c.obj.value);
        return `<article class="num-card ${debt ? 'karmic-debt-card' : ''}">
          <div class="num-card-label">${escapeHtml(c.label)}</div>
          <div class="num-card-value-row">
            <div class="num-card-value">${escapeHtml(c.obj.label)}</div>
            <div class="num-card-arcana">${escapeHtml(arcana)}</div>
          </div>
          ${debt ? `<span class="debt-pill">Debito ${escapeHtml(debt)}</span>` : ''}
          <p class="num-card-desc">${escapeHtml(debt ? NescEngine.MEANINGS.debts[debt].short : meaning.short)}</p>
        </article>`;
      })
      .join('');

    const coreGridEl = $('coreNumbersGrid');
    if (coreGridEl) {
      let alertBox = $('regDebtsAlertBox');
      if (!alertBox) {
        alertBox = document.createElement('div');
        alertBox.id = 'regDebtsAlertBox';
        alertBox.style.marginTop = '0.85rem';
        coreGridEl.parentNode?.insertBefore(alertBox, coreGridEl.nextSibling);
      }
      const activeDebts = [
        { where: 'Cammino', debt: profile.lifePath?.karmicDebt },
        { where: 'Espressione', debt: profile.nameData?.expression?.karmicDebt },
        { where: 'Anima', debt: profile.nameData?.soul?.karmicDebt },
        { where: 'Personalità', debt: profile.nameData?.personality?.karmicDebt }
      ].filter((d) => d.debt);
      const missingNums = [];
      for (let n = 1; n <= 9; n++) {
        if ((profile.nameData?.counts?.[n] || []).length === 0) missingNums.push(n);
      }
      const debtHtml = activeDebts.length
        ? activeDebts.map((d) => {
            const info = NescEngine.MEANINGS?.debts?.[d.debt];
            return `<div style="margin-bottom:0.4rem;"><strong style="color:#ff3b5c;">Debito ${escapeHtml(d.debt)} (${d.where}):</strong> ${escapeHtml(info?.short || '')}</div>`;
          }).join('')
        : '<div style="color:#39ff88;margin-bottom:0.35rem;">✓ Nessun debito karmico primario nei 4 pilastri.</div>';
      const missHtml = missingNums.length
        ? `<div><strong style="color:#ffc857;">Lezioni Mancanti (${missingNums.join(', ')}):</strong> ${missingNums.map((n) => `${n} (${escapeHtml(NescEngine.MEANINGS?.base?.[n]?.name || '')})`).join(' · ')}</div>`
        : '<div style="color:#39ff88;">✓ Tutte le cifre 1–9 presenti nel nome.</div>';
      alertBox.innerHTML = `<div class="m3-surface-box" style="border-color:rgba(255,200,87,0.35);">
        <div class="nesc-v2-overline" style="color:#ffc857;margin-bottom:0.35rem;">Allerta Debiti &amp; Lezioni Mancanti</div>
        <div style="font-size:0.875rem;line-height:1.48;">${debtHtml}${missHtml}</div>
      </div>`;
    }

    const wordsHtml = profile.nameData.wordBreakdown
      .map((w) => {
        const chips = w.letters
          .map((l) => `<span class="letter-chip ${l.isVowel ? 'vowel' : ''}">${l.char}=${l.value}</span>`)
          .join('');
        return `<div><strong>${escapeHtml(w.word)}</strong> (somma ${w.rawSum}): ${chips}</div>`;
      })
      .join('');

    $('mathBreakdownPanel').innerHTML = `
      <div><strong>Nascita ${profile.birthDateIt}</strong> → Giorno ${profile.birth.day} = ${profile.components.dayComp.value} | Mese ${profile.birth.month} = ${profile.components.monthComp.value} | Anno ${profile.birth.year} (${profile.components.yearDigitsSum}) = ${profile.components.yearComp.value} → Cammino: ${profile.lifePath.steps.join(' → ')} (${profile.lifePath.label})</div>
      <hr style="border:none;border-top:1px solid var(--md-outline-variant);margin:0.6rem 0;" />
      ${wordsHtml}
      <div style="margin-top:0.5rem;">
        <strong>Espressione</strong>: ${profile.nameData.expression.steps.join(' → ')} •
        <strong>Anima</strong>: ${profile.nameData.soul.steps.join(' → ')} •
        <strong>Personalità</strong>: ${profile.nameData.personality.steps.join(' → ')}
      </div>
    `;

    const hyperSet = new Set(profile.nameData.hypertrophic.map((h) => h.number));
    let matrixHtml = '';
    const barItems = [];
    for (let n = 1; n <= 9; n++) {
      const arr = profile.nameData.counts[n];
      const isMissing = arr.length === 0;
      const isHyper = hyperSet.has(n);
      const cls = isMissing ? 'missing' : isHyper ? 'hyper' : '';
      const statusText = isMissing ? '0× • Vuoto' : isHyper ? `×${arr.length} Over` : `×${arr.length}`;
      matrixHtml += `
        <button type="button" class="matrix-cell ${cls}" data-reg-matrix-digit="${n}">
          <div class="matrix-cell-top">
            <span class="matrix-num">${n}</span>
            <span class="matrix-count">${statusText}</span>
          </div>
          <div class="matrix-letters">${isMissing ? 'Mancante' : arr.join(' ')}</div>
        </button>`;
      barItems.push({
        label: String(n),
        value: arr.length,
        tone: isMissing ? 'bad' : isHyper ? 'hot' : 'normal'
      });
    }
    const mgEl = $('matrixGrid');
    if (mgEl) {
      mgEl.innerHTML = matrixHtml;
      if (!mgEl.dataset.delegated) {
        mgEl.dataset.delegated = '1';
        mgEl.addEventListener('click', (e) => {
          const cell = e.target.closest('[data-reg-matrix-digit]');
          if (!cell || !currentProfile) return;
          const digit = Number(cell.dataset.regMatrixDigit);
          mgEl.querySelectorAll('.matrix-cell').forEach((c) => c.classList.toggle('active-prof', c === cell));
          const detailBox = $('matrixCellDetailBox');
          const baseM = NescEngine.MEANINGS?.base?.[digit];
          if (!detailBox || !baseM) return;
          const letters = currentProfile.nameData.counts[digit] || [];
          const isMiss = letters.length === 0;
          const isHyp = currentProfile.nameData.hypertrophic.some((h) => h.number === digit);
          const tag = isMiss ? 'Lezione Mancante (0 lettere)' : isHyp ? `Ipertrofico (${letters.length}×: ${letters.join(', ')})` : `Presente (${letters.length}×: ${letters.join(', ')})`;
          const bodyTxt = isMiss ? baseM.missing : isHyp ? baseM.hyper : baseM.favor;
          detailBox.innerHTML = `
            <div class="card-header-row" style="margin-bottom:0.25rem;">
              <strong style="font-size:0.86rem;">Nodo ${digit} — ${escapeHtml(baseM.name)}</strong>
              <span class="q-badge ${isMiss ? 'debt' : isHyp ? 'master' : ''}">${escapeHtml(tag)}</span>
            </div>
            <p class="m3-helper-text" style="margin:0;">${escapeHtml(bodyTxt)}</p>
          `;
          detailBox.classList.remove('hidden');
        });
      }
    }

    if (window.NescCharts) {
      NescCharts.radar(
        $('inlineRegRadar'),
        [
          { label: 'Cammino', value: profile.lifePath.single, display: profile.lifePath.label, debt: Boolean(profile.lifePath.karmicDebt) },
          { label: 'Espress.', value: profile.nameData.expression.single, display: profile.nameData.expression.label, debt: Boolean(profile.nameData.expression.karmicDebt) },
          { label: 'Anima', value: profile.nameData.soul.single, display: profile.nameData.soul.label, debt: Boolean(profile.nameData.soul.karmicDebt) },
          { label: 'Persona', value: profile.nameData.personality.single, display: profile.nameData.personality.label, debt: Boolean(profile.nameData.personality.karmicDebt) },
          { label: 'Anno P.', value: todayCalc.personalYear.single, display: todayCalc.personalYear.value, debt: Boolean(todayCalc.personalYear.karmicDebt) }
        ],
        'Radar Firma Numerica'
      );

      NescCharts.bars($('inlineRegBars'), barItems, {
        title: 'Spettro Matrice 1–9',
        legend: '<span><i style="background:#00f0ff"></i>Presente</span><span><i style="background:#ffc857"></i>Ipertrofico</span><span><i style="background:#ff3b5c"></i>Buco ∅</span>'
      });
    }
    renderRegistroOverviewTiles();

    const curAge = todayCalc.age;
    const isCurrentRange = (from, to, isLast) => (isLast ? curAge >= from : curAge >= from && curAge < to);

    const makePhaseRows = (items, labelFn, valFn) =>
      items
        .map((it, idx, arr) => {
          const cur = isCurrentRange(it.from, it.to, idx === arr.length - 1);
          return `<div class="phase-row ${cur ? 'current' : ''}">
            <span>${labelFn(it)} <span class="phase-age">(${it.from}–${it.to === 100 ? '100+' : it.to} anni)</span></span>
            <span class="phase-val">${valFn(it)}</span>
          </div>`;
        })
        .join('');

    $('lifePhasesVisual').innerHTML = `
      <div><div class="phase-group-title">I 3 Cicli</div>${makePhaseRows(profile.phases.cycles, (c) => 'Ciclo ' + c.name, (c) => (c.num.isMaster ? c.num.value + '/' + c.num.single : c.num.single))}</div>
      <div><div class="phase-group-title">I 4 Picchi</div>${makePhaseRows(profile.phases.pinnacles, (p) => p.index + '° Picco', (p) => p.num.value)}</div>
      <div><div class="phase-group-title">Le Sfide</div>${makePhaseRows(profile.phases.challenges, () => 'Sfida', (ch) => ch.value)}</div>
    `;

    renderNescBlocks($('registroNarrative'), NescEngine.buildRegistroNarrative(profile, today));

    $('inputDayDate').value = today;
    if (!$('inputOracleDate').value) $('inputOracleDate').value = today;
    $('inputTargetYear').value = todayCalc.refYear;
    $('inputTargetAge').value = todayCalc.age;
    $('inputTacticStart').value = today;
    $('inputTacticEnd').value = addDaysIso(today, 21);

    runDayMode();
    runYearMode('age');
    runMapMode(0, 100);
    runTacticMode();
    renderTodayOraclePanel();
    refreshAllContextualTarots();
    window.NescPitagoricaMap?.refresh?.();
    renderMoonPhaseView();
    renderSemaforoView();
    renderPlanetaryHoursView();
    renderBiorhythmsView();
    renderAnno12View();
    renderRadar5View();
    renderPicchiView();
  }


  function renderMonthSemaphoreGrid(selectedIso) {
    const grid = $('monthSemaphoreGrid');
    if (!grid || !currentProfile) return;
    const todayStr = todayIso();
    const targetIso = selectedIso || $('inputDayDate')?.value || todayStr;
    const todayParts = parseDateParts(todayStr);
    const targetParts = parseDateParts(targetIso) || todayParts;

    const todayDt = new Date(todayParts.year, todayParts.month - 1, todayParts.day);
    const targetDt = new Date(targetParts.year, targetParts.month - 1, targetParts.day);
    const diffDays = Math.round((targetDt - todayDt) / 86400000);
    const startDt = diffDays >= 0 && diffDays < 30 ? todayDt : targetDt;

    const missingSet = new Set(currentProfile.nameData.missingLessons || []);
    const homeVal = currentProfile.lifePath.single;

    const cells = [];
    for (let i = 0; i < 30; i++) {
      const d = new Date(startDt);
      d.setDate(startDt.getDate() + i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const calc = NescEngine.calculateDateNumbers(currentProfile, iso);
      const pdVal = calc.personalDay.value;
      const pdSingle = calc.personalDay.single;
      const hasDebt = Boolean(calc.personalDay.karmicDebt || calc.personalMonth.karmicDebt);
      const isMissing = missingSet.has(pdSingle);
      const isGood = !hasDebt && !isMissing && (pdSingle === homeVal || [1, 3, 4, 8].includes(pdSingle));
      const tone = hasDebt || isMissing ? 'is-red' : isGood ? 'is-green' : 'is-cyan';
      const isSelected = iso === targetIso;
      const isToday = iso === todayStr;

      cells.push(`
        <button type="button" class="sem-day-cell ${tone} ${isSelected ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}" data-sem-iso="${iso}" aria-pressed="${isSelected ? 'true' : 'false'}" title="${calc.dateIt} • Giorno Personale ${pdVal}">
          <span class="sem-day-date">${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}</span>
          <span class="sem-day-num">${pdVal}</span>
        </button>
      `);
    }
    grid.innerHTML = cells.join('');

    const badge = $('semaphoreSelectedBadge');
    if (badge) {
      const dd = String(targetParts.day).padStart(2, '0');
      const mm = String(targetParts.month).padStart(2, '0');
      badge.textContent = targetIso === todayStr ? `Oggi • ${dd}/${mm}/${targetParts.year}` : `Selezionato • ${dd}/${mm}/${targetParts.year}`;
    }

    if (!grid.dataset.delegated) {
      grid.dataset.delegated = '1';
      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-sem-iso]');
        if (!btn) return;
        const picked = btn.dataset.semIso;
        if ($('inputDayDate')) $('inputDayDate').value = picked;
        renderMonthSemaphoreGrid(picked);
        if (isAiModeActive()) triggerDirectAi('btnAiRunDay');
        else runDayMode();
      });
    }
  }

  function runDayMode() {
    if (!currentProfile) return;
    const dateStr = $('inputDayDate').value || todayIso();
    renderMonthSemaphoreGrid(dateStr);
    const quickIds = getDayQuickCardIds();
    renderDayTriadVisualCards();

    const res = NescEngine.buildDayReading(currentProfile, dateStr, '');
    lastDayReading = { dateStr, quickIds, ...res };
    const c = res.calc;

    const ringHost = $('dayEnergyRingHost');
    if (ringHost) {
      const ax = NescEngine.scoreDateAxes ? NescEngine.scoreDateAxes(currentProfile, dateStr) : null;
      const pct = ax ? Math.round(ax.axes.reduce((a, b) => a + b, 0) / 5) : 60;
      const moon = NescEngine.calculateMoonPhase ? NescEngine.calculateMoonPhase(dateStr) : null;
      const col = c.personalDay.karmicDebt ? '#ff4d6d' : pct >= 66 ? '#39ff88' : pct < 48 ? '#ff4d6d' : '#00f0ff';
      const circ = 2 * Math.PI * 36;
      const offset = circ * (1 - pct / 100);
      ringHost.innerHTML = `
        <div class="m3-surface-box" style="display:flex;align-items:center;gap:0.9rem;flex-wrap:wrap;border-left:3px solid ${col};">
          <svg viewBox="0 0 92 92" width="84" height="84" style="flex-shrink:0;" aria-label="Energia del giorno">
            <circle cx="46" cy="46" r="42" fill="none" stroke="${col}44" stroke-width="1" stroke-dasharray="4 4" class="anim-spin-cw"/>
            <circle cx="46" cy="46" r="36" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="6"/>
            <circle cx="46" cy="46" r="36" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 46 46)"/>
            <text x="46" y="49" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="800" font-family="Roboto Mono, monospace">${pct}%</text>
            <text x="46" y="62" text-anchor="middle" fill="${col}" font-size="7.5" font-weight="700">ENERGIA</text>
          </svg>
          <div class="m3-helper-text" style="flex:1;margin:0;line-height:1.5;">
            <strong style="font-size:0.92rem;color:${col};">${escapeHtml(c.dateIt)} • Giorno Personale ${c.personalDay.value}</strong>${c.personalDay.karmicDebt ? ` <span style="color:#ff4d6d;">(⚠️ Debito ${c.personalDay.karmicDebt})</span>` : ''}<br/>
            Universale: <strong>${c.universalDay.value}</strong> • Mese Pers.: <strong>${c.personalMonth.value}</strong>${moon ? ` • 🌙 ${escapeHtml(moon.phaseName)} (${moon.illumination}%)` : ''}
          </div>
        </div>
      `;
    }

    if (window.NescCharts) {
      NescCharts.gauges($('dayNumbersStrip'), buildDayGaugeItems(c, currentProfile), `Telemetria Vibrazioni (${c.dateIt})`);
    }
    renderMonthSemaphoreGrid(dateStr);

    $('dayMathBox').innerHTML = `
      <div><strong>Giorno Universale</strong> (${c.dateIt}): ${c.parts.day} + ${c.parts.month} + ${c.parts.year} = ${c.universalDay.steps.join(' → ')}</div>
      <div><strong>Anno Personale</strong> (rif. ${c.refYear}, età ${c.age}): ((${currentProfile.lifePath.single} - 1 + ${c.age}) mod 9) + 1 = <strong>${c.personalYear.value}</strong></div>
      <div><strong>Mese Personale</strong>: ${c.personalYear.value} + ${c.parts.month} = ${c.personalMonth.steps.join(' → ')}</div>
      <div><strong>Giorno Personale</strong>: ${c.personalMonth.raw} + ${c.parts.day} = ${c.personalDay.steps.join(' → ')}</div>
    `;

    renderNescBlocks($('dayNarrative'), res.blocks);
    if (!quickIds.length) {
      $('dayBallisticCardPanel')?.classList.add('hidden');
    }
    refreshContextualTarot('calendario');
  }

  function runYearMode(source) {
    if (!currentProfile) return;
    let age = parseInt($('inputTargetAge').value, 10);
    let year = parseInt($('inputTargetYear').value, 10);

    if (source === 'year' && !Number.isNaN(year)) {
      age = Math.max(0, year - currentProfile.birth.year);
      $('inputTargetAge').value = age;
    } else {
      if (Number.isNaN(age)) age = 0;
      year = currentProfile.birth.year + age;
      $('inputTargetYear').value = year;
    }

    const res = NescEngine.buildYearReading(currentProfile, age, year);
    lastYearReading = { age, year, ...res };
    renderNescBlocks($('yearNarrative'), res.blocks);

    const stripHost = $('yearSummaryStrip');
    if (stripHost) {
      const bdayIso = `${year}-${String(currentProfile.birth.month).padStart(2, '0')}-${String(currentProfile.birth.day).padStart(2, '0')}`;
      const c = NescEngine.calculateDateNumbers(currentProfile, bdayIso);
      const pyVal = c.personalYear.value;
      const pyArcana = NescEngine.getArcanaForNumber ? NescEngine.getArcanaForNumber(pyVal) : '';
      const cycVal = c.activePhase?.cycle?.num?.value ?? '—';
      const pikVal = c.activePhase?.pinnacle?.num?.value ?? '—';
      const sfVal = c.activePhase?.challenge?.value ?? '—';
      const now = new Date();
      let bdayPct = 100;
      let bdayBarHtml = '';
      if (year === now.getFullYear()) {
        const prevBday = new Date(now.getFullYear(), currentProfile.birth.month - 1, currentProfile.birth.day);
        if (prevBday > now) prevBday.setFullYear(now.getFullYear() - 1);
        const nextBday = new Date(prevBday.getFullYear() + 1, prevBday.getMonth(), prevBday.getDate());
        const totalMs = Math.max(1, nextBday - prevBday);
        const elapsedMs = Math.max(0, now - prevBday);
        bdayPct = Math.min(100, Math.max(1, Math.round((elapsedMs / totalMs) * 100)));
        const daysLeft = Math.max(0, Math.ceil((nextBday - now) / 86400000));
        bdayBarHtml = `
          <div style="margin-top:0.55rem;padding-top:0.5rem;border-top:1px solid var(--md-outline-variant);">
            <div style="display:flex;justify-content:space-between;font-size:0.75rem;margin-bottom:0.25rem;">
              <span>⏳ Progresso Anno Personale</span>
              <span>Mancano <strong>${daysLeft} giorni</strong> al cambio</span>
            </div>
            <div style="height:5px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;">
              <div style="height:100%;width:${bdayPct}%;background:var(--glitch-cyan);"></div>
            </div>
          </div>
        `;
      }
      const circY = 2 * Math.PI * 34;
      const offY = circY * (1 - bdayPct / 100);
      stripHost.innerHTML = `
        <div class="m3-surface-box">
          <div style="display:flex;align-items:center;gap:0.85rem;flex-wrap:wrap;margin-bottom:0.55rem;">
            <svg viewBox="0 0 92 92" width="84" height="84" style="flex-shrink:0;" aria-label="Anello Anno Personale">
              <circle cx="46" cy="46" r="41" fill="none" stroke="rgba(0,240,255,0.22)" stroke-width="1" stroke-dasharray="4 4" class="anim-spin-cw" style="transform-origin:46px 46px;"/>
              <circle cx="46" cy="46" r="34" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="6"/>
              <circle cx="46" cy="46" r="34" fill="none" stroke="#00f0ff" stroke-width="6" stroke-linecap="round" stroke-dasharray="${circY.toFixed(1)}" stroke-dashoffset="${offY.toFixed(1)}" transform="rotate(-90 46 46)"/>
              <text x="46" y="49" text-anchor="middle" fill="#ffffff" font-size="18" font-weight="800" font-family="Roboto Mono, monospace">${pyVal}</text>
              <text x="46" y="61" text-anchor="middle" fill="#00f0ff" font-size="7.5" font-weight="700">AP</text>
            </svg>
            <div style="flex:1;">
              <div class="bar-btns" style="gap:0.4rem;flex-wrap:wrap;margin-bottom:0.45rem;">
                ${pyArcana ? `<button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnYearArcanaCard">🃏 ${escapeHtml(pyArcana)}</button>` : ''}
                <span class="m3-badge-tonal">Ciclo: ${cycVal}</span>
                <span class="m3-badge-tonal">Picco: ${pikVal}</span>
                <span class="m3-badge-tonal">Sfida: ${sfVal}</span>
              </div>
              <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnYearToAnno12">📅 Vedi i 12 Mesi del ${year}</button>
            </div>
          </div>
          ${bdayBarHtml}
        </div>
      `;
      stripHost.querySelector('#btnYearArcanaCard')?.addEventListener('click', () => {
        const cardNum = pyVal === 22 ? 0 : pyVal === 11 ? 8 : c.personalYear.single;
        const card = findMajorByNum(cardNum);
        if (card) openArcanaDetailModal(card, false, NescEngine.FULL_TAROT_DECK);
      });
      stripHost.querySelector('#btnYearToAnno12')?.addEventListener('click', () => {
        if ($('inputAnno12Year')) $('inputAnno12Year').value = String(year);
        anno12SelectedMonth = null;
        switchSubTab($('menu-calendario'), 'cal-anno12', true);
        renderAnno12View(year);
      });
    }
  }

  let lastLifeMapRows = [];
  let lastLifeMapCurrentAge = 0;
  let lifeMapFilter = 'all';

  function renderLifeMapRowsFiltered() {
    const q = ($('inputMapSearch')?.value || '').trim().toLowerCase();
    const filtered = lastLifeMapRows.filter((r) => {
      if (lifeMapFilter === 'shift' && !r.isShift) return false;
      if (lifeMapFilter === 'friction' && !r.isMissing) return false;
      if (lifeMapFilter === 'reset' && ![1, 9].includes(r.personalYear)) return false;
      if (!q) return true;
      return `eta ${r.age} ${r.period} ap ${r.personalYear} ${r.summary} ${(r.markers || []).join(' ')}`.toLowerCase().includes(q);
    });
    const listEl = $('lifeMapList');
    if (!listEl) return;
    if (!filtered.length) {
      listEl.innerHTML = '<div class="m3-helper-text" style="padding:0.5rem 0;">Nessuna età corrisponde al filtro selezionato.</div>';
      return;
    }
    listEl.innerHTML = filtered
      .map((r) => {
        const isNow = r.age === lastLifeMapCurrentAge;
        const classes = ['map-row', isNow ? 'current-age' : '', r.isMissing ? 'friction-age' : '', r.isShift ? 'shift-age' : ''].filter(Boolean).join(' ');
        const badgeStr = r.markers.length ? ` <strong>[${escapeHtml(r.markers.join(' | '))}]</strong>` : '';
        return `<div class="${classes}" data-map-age="${r.age}" style="cursor:pointer;" title="Tocca per vedere l'onda">
          <span class="map-age">Età ${r.age}${isNow ? ' ★' : ''}</span>
          <span class="map-period">${escapeHtml(r.period)}</span>
          <span class="map-py">AP ${r.personalYear}</span>
          <span class="map-desc">${escapeHtml(r.summary)}${badgeStr}</span>
        </div>`;
      })
      .join('');

    if (!listEl.dataset.delegatedMapJump) {
      listEl.dataset.delegatedMapJump = '1';
      listEl.addEventListener('click', (e) => {
        const row = e.target.closest('[data-map-age]');
        if (!row) return;
        const chart = $('inlineLifeLineChart');
        if (chart) scrollToOpenedPane(chart);
      });
    }
  }

  function runMapMode(fromAge, toAge) {
    if (!currentProfile) return;
    const todayCalc = NescEngine.calculateDateNumbers(currentProfile, todayIso());
    const res = NescEngine.buildLifeMap(currentProfile, fromAge, toAge);
    lastLifeMapRows = res.rows || [];
    lastLifeMapCurrentAge = todayCalc.age;

    if (window.NescCharts && $('inlineLifeLineChart')) {
      NescCharts.lifeLine($('inlineLifeLineChart'), res.rows, {
        currentAge: todayCalc.age,
        title: `Onda Anni Personali (${res.rows[0]?.age ?? 0}–${res.rows[res.rows.length - 1]?.age ?? 100} anni)`
      });
    }

    const curRow = res.rows.find((r) => r.age === todayCalc.age) || res.rows[0];
    const nextRow = res.rows.find((r) => r.age === todayCalc.age + 1);
    const curM = curRow && NescEngine.getMeaningForNumber ? NescEngine.getMeaningForNumber(curRow.personalYear) : null;
    const nextM = nextRow && NescEngine.getMeaningForNumber ? NescEngine.getMeaningForNumber(nextRow.personalYear) : null;
    const transCard = curRow
      ? `<div class="m3-surface-box" style="margin-bottom:0.8rem;border-color:rgba(0,240,255,0.35);">
          <div class="nesc-v2-overline" style="color:#00f0ff;margin-bottom:0.3rem;">Transizione Anno Attuale → Prossimo</div>
          <div style="font-size:0.88rem;line-height:1.48;">
            ★ <strong>Ora (Età ${curRow.age} • AP ${curRow.personalYear}):</strong> ${escapeHtml(curM?.favor || curRow.summary)}<br/>
            ${nextRow ? `⏭️ <strong>Prossimo (Età ${nextRow.age} • AP ${nextRow.personalYear}):</strong> ${escapeHtml(nextM?.short || nextRow.summary)}` : ''}
          </div>
        </div>`
      : '';

    $('mapSummaryTurnings').innerHTML =
      transCard +
      `<div class="nesc-section-title">⚡ I tre punti di svolta più pesanti</div>` +
      res.turningPoints.map((t) => `<p class="nesc-list-line">${escapeHtml(t)}</p>`).join('');

    const presetsHost = $('mapRangePresets');
    if (presetsHost && !presetsHost.dataset.boundMapPresets) {
      presetsHost.dataset.boundMapPresets = '1';
      presetsHost.querySelectorAll('[data-map-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!currentProfile) return;
          const p = btn.getAttribute('data-map-preset');
          const c = NescEngine.calculateDateNumbers(currentProfile, todayIso());
          let f = 0, t = 100;
          if (p === 'next10') { f = c.age; t = Math.min(100, c.age + 10); }
          else if (p === 'next25') { f = c.age; t = Math.min(100, c.age + 25); }
          if ($('inputMapFrom')) $('inputMapFrom').value = f;
          if ($('inputMapTo')) $('inputMapTo').value = t;
          runMapMode(f, t);
        });
      });
    }
    const mapSearch = $('inputMapSearch');
    if (mapSearch && !mapSearch.dataset.boundMapSearch) {
      mapSearch.dataset.boundMapSearch = '1';
      mapSearch.addEventListener('input', renderLifeMapRowsFiltered);
    }
    const mapChips = $('mapFilterChips');
    if (mapChips && !mapChips.dataset.boundMapChips) {
      mapChips.dataset.boundMapChips = '1';
      mapChips.querySelectorAll('[data-map-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          lifeMapFilter = btn.getAttribute('data-map-filter') || 'all';
          mapChips.querySelectorAll('[data-map-filter]').forEach((b) => {
            b.classList.toggle('m3-btn-tonal', b === btn);
            b.classList.toggle('m3-btn-outlined', b !== btn);
          });
          renderLifeMapRowsFiltered();
        });
      });
    }

    renderLifeMapRowsFiltered();
  }

  let selectedTacticWaveIso = null;

  function renderTacticWaveAndPodium(res) {
    const card = $('tacticWaveCard');
    const podiumHost = $('tacticPodiumHost');
    const chartHost = $('tacticWaveChartHost');
    const detailHost = $('tacticWaveDayDetail');
    const countBadge = $('tacticWaveCountBadge');
    const timeline = res?.timeline || [];
    if (!card || !timeline.length) {
      card?.classList.add('hidden');
      return;
    }

    card.classList.remove('hidden');
    if (countBadge) countBadge.textContent = `${timeline.length} giorni`;

    const toPct = (s) => Math.max(8, Math.min(98, Math.round(((s + 60) / 122) * 100)));
    const sortedBest = [...timeline].sort((a, b) => b.score - a.score);
    const top3 = sortedBest.slice(0, 3);
    const avoidList = sortedBest.filter((x) => x.score < 0 || x.calc?.personalDay?.karmicDebt).slice(-2).reverse();

    if (!selectedTacticWaveIso || !timeline.some((d) => d.iso === selectedTacticWaveIso)) {
      selectedTacticWaveIso = top3[0]?.iso || timeline[0].iso;
    }

    if (podiumHost) {
      const medals = ['🥇', '🥈', '🥉'];
      const topHtml = top3.map((d, i) => `
        <button type="button" class="m3-btn ${d.iso === selectedTacticWaveIso ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-wave-day="${d.iso}" style="border-color:rgba(57,255,136,0.45);">
          ${medals[i]} ${escapeHtml(d.dateIt.slice(0, 5))} • ${toPct(d.score)}%
        </button>
      `).join('');
      const avoidHtml = avoidList.map((d) => `
        <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-wave-day="${d.iso}" style="border-color:rgba(244,63,94,0.45);color:var(--md-error);">
          ⛔ Evita ${escapeHtml(d.dateIt.slice(0, 5))} (${toPct(d.score)}%)
        </button>
      `).join('');
      podiumHost.innerHTML = `<div class="bar-btns" style="gap:0.4rem;flex-wrap:wrap;">${topHtml}${avoidHtml}</div>`;
    }

    if (chartHost) {
      const barsHtml = timeline.map((d) => {
        const pct = toPct(d.score);
        const isSel = d.iso === selectedTacticWaveIso;
        const isRed = d.score < 0 || Boolean(d.calc?.personalDay?.karmicDebt);
        const isGreen = !isRed && d.score >= 30;
        const col = isRed ? '#ff4d6d' : isGreen ? '#39ff88' : '#00f0ff';
        const dayNum = d.dateIt.slice(0, 2);
        return `
          <button type="button" data-wave-day="${d.iso}" title="${escapeHtml(d.dateIt)} • ${pct}%" style="flex:1 0 22px;max-width:34px;display:flex;flex-direction:column;align-items:center;gap:0.22rem;background:transparent;border:none;padding:0.2rem 0.1rem;cursor:pointer;">
            <span style="font-size:0.62rem;font-family:'Roboto Mono',monospace;color:${isSel ? '#fff' : 'var(--md-on-surface-variant)'};">${pct}</span>
            <div style="width:14px;height:68px;border-radius:999px;background:rgba(255,255,255,0.06);display:flex;align-items:flex-end;overflow:hidden;border:${isSel ? '1.5px solid #fff' : '1px solid transparent'};">
              <div style="width:100%;height:${pct}%;background:${col};border-radius:999px;opacity:${isSel ? 1 : 0.78};"></div>
            </div>
            <span style="font-size:0.66rem;font-family:'Roboto Mono',monospace;color:${isSel ? 'var(--glitch-cyan)' : 'var(--md-on-surface-variant)'};font-weight:${isSel ? '700' : '400'};">${dayNum}</span>
          </button>
        `;
      }).join('');
      chartHost.innerHTML = `<div style="display:flex;align-items:flex-end;gap:0.2rem;min-width:${Math.max(260, timeline.length * 26)}px;padding:0.25rem 0.15rem;">${barsHtml}</div>`;
    }

    if (detailHost) {
      const sel = timeline.find((d) => d.iso === selectedTacticWaveIso) || top3[0] || timeline[0];
      const pct = toPct(sel.score);
      const pd = sel.calc.personalDay.value;
      const ud = sel.calc.universalDay.value;
      const debtNote = sel.calc.personalDay.karmicDebt ? ` • ⚠️ Debito ${sel.calc.personalDay.karmicDebt}` : '';
      const isGood = sel.score >= 30 && !sel.calc.personalDay.karmicDebt;
      const isBad = sel.score < 0 || Boolean(sel.calc.personalDay.karmicDebt);
      const statusBadge = isBad ? '🔴 Giornata di attrito / cautela' : isGood ? '🟢 Picco favorevole' : '🟡 Terreno neutro';
      detailHost.innerHTML = `
        <div class="m3-helper-text">
          <strong>${escapeHtml(sel.dateIt)}</strong> • <strong>${pct}%</strong> • ${statusBadge}<br/>
          Giorno Personale <strong>${pd}</strong>${debtNote} • Universale <strong>${ud}</strong> • Arcano: <strong>${escapeHtml(sel.arcana)}</strong>
        </div>
      `;
    }

    card.querySelectorAll('[data-wave-day]').forEach((el) => {
      el.addEventListener('click', () => {
        selectedTacticWaveIso = el.getAttribute('data-wave-day');
        renderTacticWaveAndPodium(res);
      });
    });
  }

  function runTacticMode(forceRitual = false) {
    if (!currentProfile) return;
    const cat = $('inputTacticCategory').value;
    const rawGoal = $('inputTacticGoal').value;
    const goal = forceRitual ? 'rituale' : rawGoal;
    if (NescEngine.isPromptLeakAttempt(rawGoal)) {
      renderPlainAiText($('tacticNarrative'), NescEngine.getPromptRefusalReply(currentProfile.callName));
      return;
    }

    const start = $('inputTacticStart').value;
    const end = $('inputTacticEnd').value;
    const triad = [$('card1Select')?.value || '', $('card2Select')?.value || '', $('card3Select')?.value || ''];
    renderTriadVisualCards();
    refreshContextualTarot('calendario');

    try {
      const res = NescEngine.scanTacticalWindow(currentProfile, cat, goal, start, end, triad);
      lastTacticReading = { cat, goal: rawGoal, start, end, triad, ...res };
      renderTacticWaveAndPodium(res);
      renderNescBlocks($('tacticNarrative'), res.blocks);
      const activeTriad = triad.filter(Boolean);
      if (activeTriad.length) {
        const expectedTactic = activeTriad.map((id, idx) => ({ pos: idx + 1, card: findCardById(id), reversed: false })).filter((x) => x.card);
        renderLockedCardsBanner($('tacticNarrative'), expectedTactic, 'Lame Finestra Tattica');
      }
      const plain = res.blocks.map((b) => `${b.title}\n${b.lines.join('\n')}`).join('\n\n');
      setActiveCase('Finestra Tattica', rawGoal || cat, plain);
      if (activeTriad.length && window.NescAuthSync?.addHistoryEntry) {
        NescAuthSync.addHistoryEntry({
          type: 'tarocchi',
          title: `[Finestra Tattica] ${rawGoal || cat}`,
          question: rawGoal || cat,
          slots: activeTriad.map((id) => ({ id, reversed: false })),
          plainText: plain,
          outputText: plain
        });
        renderHistoryList();
      }
    } catch (err) {
      $('tacticNarrative').innerHTML = `<div class="m3-error-box">${escapeHtml(err.message)}</div>`;
    }
  }

  function localChatFallback(msg) {
    const text = msg.trim();
    if (NescEngine.isPromptLeakAttempt(text)) {
      return NescEngine.getPromptRefusalReply(currentProfile?.callName);
    }

    if (/\b(casi\s*attivi|caso\s*attivo|dossier|situazioni\s*aperte|cosa\s*abbiamo\s*sul\s*tavolo)\b/i.test(text)) {
      const digest = buildActiveCasesContextDigest();
      if (!digest) {
        return 'Al momento non risultano casi attivi o dossier aperti sul tavolo. Esegui una lettura in qualsiasi modulo e la troverò subito qui.';
      }
      return `📌 Casi attivi e dossier aperti sul tavolo:\n\n${digest}\n\nDimmi su quale vuoi intervenire oppure chiedimi un incrocio su una data.`;
    }

    if (!currentProfile) {
      return 'Prima inserisci nome completo di nascita e data in Identità: senza il tuo registro non calcolo i giorni personali.';
    }

    const itMatch = /\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\b/.exec(text);
    const isoMatch = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(text);

    if (itMatch) {
      const iso = `${itMatch[3]}-${itMatch[2].padStart(2, '0')}-${itMatch[1].padStart(2, '0')}`;
      const r = NescEngine.buildDayReading(currentProfile, iso, '');
      return r.blocks.map((b) => `${b.title}\n${b.lines.join('\n')}`).join('\n\n');
    }
    if (isoMatch) {
      const r = NescEngine.buildDayReading(currentProfile, isoMatch[0], '');
      return r.blocks.map((b) => `${b.title}\n${b.lines.join('\n')}`).join('\n\n');
    }
    if (/\boggi\b/i.test(text)) {
      const r = NescEngine.buildDayReading(currentProfile, todayIso(), '');
      return r.blocks.map((b) => `${b.title}\n${b.lines.join('\n')}`).join('\n\n');
    }
    if (/\bdomani\b/i.test(text)) {
      const r = NescEngine.buildDayReading(currentProfile, addDaysIso(todayIso(), 1), '');
      return r.blocks.map((b) => `${b.title}\n${b.lines.join('\n')}`).join('\n\n');
    }
    if (text.length > 140) {
      const o = NescEngine.buildOracleReading(currentProfile, text, todayIso(), 14);
      return o.blocks.map((b) => `${b.title}\n${b.lines.join('\n')}`).join('\n\n');
    }

    // Risposta conversazionale offline basata sulla conoscenza profonda del profilo
    const todayC = NescEngine.calculateDateNumbers(currentProfile, todayIso());
    const lp = currentProfile.lifePath.label;
    const ex = currentProfile.nameData.expression.label;
    const so = currentProfile.nameData.soul.label;
    const pe = currentProfile.nameData.personality.label;
    const debts = currentProfile.personalDebts.length ? currentProfile.personalDebts.join(', ') : 'nessuno';
    const missing = currentProfile.nameData.missingLessons.length ? currentProfile.nameData.missingLessons.join(', ') : 'nessuna';
    const digest = buildActiveCasesContextDigest();

    if (/\b(ciao|salve|buongiorno|buonasera|ehi|hey|hello|hi)\b/i.test(text)) {
      return `${currentProfile.callName}, ti leggo forte e chiaro. Oggi sei in Giorno Personale ${todayC.personalDay.value} (Mese ${todayC.personalMonth.value}, Anno ${todayC.personalYear.value}) sul tuo Cammino ${lp}.\n${digest ? `Ho già sul tavolo i tuoi dossier aperti — dimmi se vuoi riprenderne uno o chiedimi di oggi.` : `Dimmi cosa hai per le mani oggi: una scelta, una data o una persona.`}`;
    }

    if (/\b(chi\s*sono|cosa\s*sai|miei\s*numeri|profilo|conosci|nome|cognome|debito|cammino|anima)\b/i.test(text)) {
      return `Ti conosco dal registro di ${currentProfile.fullName} (${currentProfile.birthDateIt}):\n• Cammino di Vita: ${lp} | Espressione: ${ex}\n• Anima: ${so} | Personalità esterna: ${pe}\n• Debiti Karmici: ${debts} | Lezioni mancanti: ${missing}\n• Oggi (${todayC.dateIt}): Anno ${todayC.personalYear.value}, Mese ${todayC.personalMonth.value}, Giorno ${todayC.personalDay.value}.\n${digest ? `\nDossier aperti che sto tenendo d'occhio:\n${digest}` : ''}`;
    }

    return `${currentProfile.callName} (${currentProfile.fullName}), sul tuo Cammino ${lp} con Espressione ${ex} e Anima ${so}, oggi sei in Giorno Personale ${todayC.personalDay.value} (Mese ${todayC.personalMonth.value}).${debts !== 'nessuno' ? ` Occhio ai tuoi debiti (${debts}): non farti fregare dalla fretta.` : ''}\n${digest ? `Tengo presente anche i tuoi dossier aperti.\n` : ''}Per un'analisi libera ancora più profonda attiva una chiave AI in Sistema, oppure scrivimi una data ("oggi", "domani"), "/casi", "/taglio [domanda]" o "/rispondi [messaggio]".`;
  }

  function appendChatMessage(role, text, chatMeta = null) {
    const box = $('chatMessages');
    if (!box) return;
    chatConversationHistory.push({ role, text: String(text || '').slice(0, 600) });
    if (chatConversationHistory.length > 10) chatConversationHistory.shift();

    const div = document.createElement('div');
    div.className = `chat-msg ${role}`;
    const ttsHtml =
      role === 'nesc'
        ? `<button type="button" class="m3-btn m3-btn-outlined m3-btn-sm chat-tts-btn" title="Ascolta risposta">🔊 Ascolta</button>`
        : '';
    const saveBtnLabel = '💾 Salva in Dossier';
    const saveHtml =
      role === 'nesc' && window.NescAuthSync?.addHistoryEntry
        ? `<button type="button" class="m3-btn m3-btn-tonal m3-btn-sm chat-save-dossier-btn" title="Salva risposta nei Dossier">${escapeHtml(saveBtnLabel)}</button>`
        : '';
    div.innerHTML = `<div class="chat-msg-head"><span class="chat-sender">${role === 'user' ? escapeHtml(currentProfile?.callName || 'Tu') : 'Nesc'}</span><div class="bar-btns" style="gap:0.35rem;">${saveHtml}${ttsHtml}</div></div><div class="chat-body">${escapeHtml(text)}</div>`;
    if (role === 'nesc') {
      div.querySelector('.chat-tts-btn')?.addEventListener('click', (e) => {
        speakItalianText(text, e.currentTarget);
      });
      div.querySelector('.chat-save-dossier-btn')?.addEventListener('click', (e) => {
        const btn = e.currentTarget;
        if (btn.dataset.saved === '1') return;
        const q = chatMeta?.question || 'Conversazione Chat Nesc';
        NescAuthSync.addHistoryEntry({
          type: chatMeta?.type || 'oracolo',
          title: `[Chat Nesc] ${String(q).slice(0, 56)}`,
          question: q,
          plainText: text,
          outputText: text
        });
        renderHistoryList();
        btn.dataset.saved = '1';
        btn.textContent = '✓ Salvato in Dossier';
        btn.disabled = true;
        showToast('Risposta salvata nei Dossier.', 'ok');
      });
    }
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function runDecodingSequence(profile) {
    $('workspaceSection').classList.add('hidden');
    $('decodingOverlay').classList.remove('hidden');

    const steps = [
      { pct: 35, cipher: profile.nameData.cleanFullName.slice(0, 20), log: 'Conversione lettere in frequenze pitagoriche 1–9...' },
      { pct: 72, cipher: `CAMMINO ${profile.lifePath.label} // ANIMA ${profile.nameData.soul.label}`, log: 'Controllo debiti karmici e Arcano Guardiano...' },
      { pct: 100, cipher: 'REGISTRO SBLOCCATO', log: 'Salvataggio automatico e telemetria completati.' }
    ];

    let idx = 0;
    const tick = () => {
      if (idx < steps.length) {
        const s = steps[idx++];
        $('decodingBarFill').style.width = `${s.pct}%`;
        $('decodingCipher').textContent = s.cipher;
        $('decodingCipher').setAttribute('data-text', s.cipher);
        $('decodingLog').textContent = s.log;
        setTimeout(tick, 240);
      } else {
        showWorkspaceWithProfile(profile);
        switchMainMenu('registro', false, false);
      }
    };
    tick();
  }

  function setupPwaAndServiceWorker() {
    const isNativeOrWv = isCapacitorNative() || Boolean(window.NescAuthSync?.isCapacitorOrWebView?.());
    if (isNativeOrWv) {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => regs.forEach((r) => r.unregister().catch(() => {})))
          .catch(() => {});
      }
    } else if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      navigator.serviceWorker
        .register('./sw.js?v=80')
        .then((reg) => {
          reg.addEventListener('updatefound', () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener('statechange', () => {
              if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                if (!$('nescUpdateBanner')) {
                  const b = document.createElement('div');
                  b.id = 'nescUpdateBanner';
                  b.className = 'nesc-update-banner';
                  b.innerHTML = '<span>✨ Nuova versione disponibile</span><button type="button" class="nesc-toast-action" id="btnNescReloadApp">Aggiorna</button>';
                  document.body.appendChild(b);
                  $('btnNescReloadApp')?.addEventListener('click', () => window.location.reload());
                }
              }
            });
          });
          reg.update().catch(() => {});
        })
        .catch(() => {});
    }

    if ('caches' in window) {
      caches
        .keys()
        .then((keys) => {
          keys.forEach((k) => {
            if (k !== CACHE_VERSION) caches.delete(k).catch(() => {});
          });
        })
        .catch(() => {});
    }

    if (!isNativeOrWv && $('btnInstallPwa')) {
      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredInstallPrompt = e;
        $('btnInstallPwa').classList.remove('hidden');
      });

      $('btnInstallPwa').addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        $('btnInstallPwa').classList.add('hidden');
      });
    }
  }

  function tryBootSavedProfile() {
    let parsed = null;
    try {
      if (window.NescAuthSync && NescAuthSync.loadActiveProfileData) {
        parsed = NescAuthSync.loadActiveProfileData();
      } else {
        const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
        parsed = raw ? JSON.parse(raw) : null;
      }
    } catch (_) {
      parsed = null;
    }

    if (parsed && parsed.fullName && parsed.birthDateStr) {
      let rebuilt = null;
      try {
        rebuilt = NescEngine.buildProfile(parsed.fullName, parsed.birthDateStr, parsed.callName, parsed.gender);
      } catch (err) {
        rebuilt = null;
      }

      if (rebuilt) {
        currentProfile = rebuilt;
        updateProfileDependentViews();
        try {
          showWorkspaceWithProfile(rebuilt);
        } catch (renderErr) {
          if ($('subjectNameDisplay')) $('subjectNameDisplay').textContent = rebuilt.fullName;
          if ($('subjectDetailsDisplay')) $('subjectDetailsDisplay').textContent = rebuilt.birthDateIt;
          updateAccountUi();
        }
        return true;
      }
    }

    currentProfile = null;
    updateProfileDependentViews();
    renderSavedProfilesUi();
    renderTodayOraclePanel();
    return false;
  }

  function refreshBackupReminderUi() {
    if (!window.NescAuthSync || !NescAuthSync.getLastBackupInfo) return;
    const info = NescAuthSync.getLastBackupInfo();
    const el = $('driveBackupReminderLine');
    if (!el) return;
    el.textContent = info.isStale ? `⚠️ ${info.label}` : `✓ ${info.label}`;
    el.classList.toggle('is-stale', Boolean(info.isStale));
  }

  function loadMorningReminderPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_MORNING_REMINDER);
      return raw ? JSON.parse(raw) : { enabled: false, time: '08:30' };
    } catch (_) {
      return { enabled: false, time: '08:30' };
    }
  }

  function saveMorningReminderPrefs(prefs) {
    try { localStorage.setItem(STORAGE_MORNING_REMINDER, JSON.stringify(prefs)); } catch (_) {}
  }


  /* ==========================================================================
     MODERNIZZAZIONE CAMPI DI SCRITTURA (HUD INPUT • INCOLLA • SVUOTA)
     ========================================================================== */
  function enhanceModernWritingFields() {
    const textareas = document.querySelectorAll('textarea.m3-textarea');
    textareas.forEach((ta) => {
      if (ta.dataset.nescEnhanced === '1') return;
      ta.dataset.nescEnhanced = '1';

      const shell = document.createElement('div');
      shell.className = 'nesc-editor-shell';
      ta.parentNode.insertBefore(shell, ta);
      shell.appendChild(ta);

      const toolbar = document.createElement('div');
      toolbar.className = 'nesc-editor-bar';
      toolbar.innerHTML = `
        <div class="nesc-editor-actions">
          <button type="button" class="nesc-ed-chip" data-ed-paste="1" title="Incolla dagli appunti">📋 Incolla</button>
          <button type="button" class="nesc-ed-chip" data-ed-clear="1" title="Svuota campo">✕ Svuota</button>
        </div>
        <span class="nesc-ed-counter">0 car • 0 parole</span>
      `;
      shell.appendChild(toolbar);

      const counterEl = toolbar.querySelector('.nesc-ed-counter');
      let resizeRaf = null;
      const updateMetaAndHeight = () => {
        const val = ta.value || '';
        const chars = val.length;
        const words = val.trim() ? val.trim().split(/\s+/).length : 0;
        if (counterEl) counterEl.textContent = `${chars} car • ${words} parole`;
        shell.classList.toggle('has-content', chars > 0);
        if (resizeRaf) return;
        resizeRaf = requestAnimationFrame(() => {
          resizeRaf = null;
          ta.style.height = 'auto';
          const nextH = Math.min(260, Math.max(76, ta.scrollHeight));
          ta.style.height = `${nextH}px`;
        });
      };

      ta.addEventListener('input', updateMetaAndHeight);
      ta.addEventListener('focus', () => shell.classList.add('is-focused'));
      ta.addEventListener('blur', () => shell.classList.remove('is-focused'));

      toolbar.querySelector('[data-ed-paste]')?.addEventListener('click', async () => {
        try {
          const clip = await navigator.clipboard.readText();
          if (clip) {
            ta.value = ta.value.trim() ? `${ta.value.trim()}\n${clip}` : clip;
            ta.dispatchEvent(new Event('input', { bubbles: true }));
            ta.focus();
            showToast('Testo incollato nel campo.', 'ok');
          } else {
            showToast('Appunti vuoti.', 'err');
          }
        } catch (_) {
          ta.focus();
          showToast('Tocca "Incolla" dalla tastiera per inserire.', 'info');
        }
      });

      toolbar.querySelector('[data-ed-clear]')?.addEventListener('click', () => {
        ta.value = '';
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.focus();
      });

      updateMetaAndHeight();
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    window.NescViewLoader?.mountAll?.();
    setLameDeckMode('none');
    // Aggiorna automaticamente la Carta del Giorno se cambia la data mentre l'app resta aperta
    const syncDailyCardIfDateChanged = () => {
      if (!currentProfile) return;
      const badgeEl = $('subjectInitialBadge');
      if (badgeEl && badgeEl.dataset.dailyDate !== todayIso()) {
        renderProfileWorkspace(currentProfile);
        refreshAllContextualTarots();
      }
    };
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) syncDailyCardIfDateChanged();
    });
    window.addEventListener('focus', syncDailyCardIfDateChanged);

    // 1) Aggancia SUBITO tutta la navigazione principale e i sottomenu tramite event delegation su document
    if (!document.documentElement.dataset.nescNavDelegated) {
      document.documentElement.dataset.nescNavDelegated = '1';
      document.addEventListener('click', (e) => {
        const copyTargetBtn = e.target.closest('[data-copy-target]');
        if (copyTargetBtn) {
          const targetId = copyTargetBtn.getAttribute('data-copy-target');
          const txt = targetId ? ($(targetId)?.innerText || '').trim() : '';
          if (!txt) {
            showToast('Nessun testo disponibile da copiare.', 'err');
            return;
          }
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(txt).then(() => showToast('Responso copiato negli appunti.', 'ok')).catch(() => showToast('Copia non riuscita.', 'err'));
          } else {
            showToast('Appunti non disponibili su questo dispositivo.', 'err');
          }
          return;
        }
        const gotoReg = e.target.closest('[data-goto-registro]');
        if (gotoReg) {
          switchMainMenu('registro');
          return;
        }
        const ctxBtn = e.target.closest('[data-ctx-tarot]');
        if (ctxBtn) {
          const menuId = ctxBtn.getAttribute('data-ctx-tarot');
          const st = activeContextualCard[menuId] || { id: 'M00', reversed: false };
          openArcanaDetailModal(findCardById(st.id), st.reversed, NescEngine.FULL_TAROT_DECK);
          return;
        }
        const deckBtn = e.target.closest('#lameDeckSwitcher [data-lame-deck]');
        if (deckBtn) {
          const requested = deckBtn.dataset.lameDeck === 'sibilla' ? 'sibilla' : 'tarocchi';
          const mode = activeLameDeck === requested ? 'none' : requested;
          setLameDeckMode(mode);
          const menuTar = $('menu-tarocchi');
          if (menuTar) {
            menuTar.querySelectorAll('.sub-pane').forEach((pane) => {
              pane.classList.add('hidden');
              pane.classList.remove('active');
            });
            menuTar.querySelectorAll('.m3-seg-btn[data-subtab], .m3-seg-btn[data-sibilla-nav]').forEach((btn) => {
              btn.classList.remove('active');
            });
          }
          try { resetCardBoardsOnNavigation(''); } catch (_) {}
          triggerGlitchBurst(deckBtn);
          triggerHapticTap(24);
          pushAndroidHistoryGuard(`deck-${mode}`);
          return;
        }
        const quickBtn = e.target.closest('[data-quick-action]');
        if (quickBtn) {
          e.stopPropagation();
          e.preventDefault();
          triggerHapticTap(20);
          const act = quickBtn.getAttribute('data-quick-action');
          if (act === 'open-celtica-draw') {
            switchSubTab($('menu-tarocchi'), 'tar-celtica', true);
            setTimeout(() => $('btnDrawCeltic10')?.click(), 80);
          } else if (act === 'quick-cut-1') {
            switchSubTab($('menu-tarocchi'), 'tar-taglio', true);
            setTimeout(() => $('btnDrawQuickCut1')?.click(), 60);
          } else if (act === 'toggle-432') {
            if ($('selectFocusFreqMode')) $('selectFocusFreqMode').value = '432';
            $('btnToggleFocusAudio')?.click();
          } else if (act === 'focus-chat') {
            switchSubTab($('menu-tavolo'), 'tav-dossier', true);
            setTimeout(() => $('chatInput')?.focus(), 120);
          } else if (act === 'open-pitagorica') {
            switchSubTab($('menu-registro'), 'reg-mappa-pitagorica', true);
          } else if (act.startsWith('sibilla-draw-')) {
            const sibMap = { 'sibilla-draw-p10': 'piramide10', 'sibilla-draw-p15': 'piramide15', 'sibilla-draw-q9': 'quadrato9' };
            const mode = sibMap[act] || 'piramide10';
            setLameDeckMode('sibilla');
            document.querySelector(`#sibillaMainTabs [data-sibilla-nav="${mode}"]`)?.click();
            renderSibillaDetailBar(mode);
            setTimeout(() => $('btnDrawSibilla')?.click(), 90);
          }
          return;
        }
        const v2Tile = e.target.closest('.nesc-v2-tile, .nesc-v2-back-btn');
        if (v2Tile) triggerHapticTap(18);
        const sibNavBtn = e.target.closest('[data-sibilla-nav]');
        const sibTileBtn = e.target.closest('[data-sibilla-tile]');
        if (sibNavBtn || sibTileBtn) {
          const mode = (sibNavBtn || sibTileBtn).getAttribute(sibNavBtn ? 'data-sibilla-nav' : 'data-sibilla-tile') || 'piramide10';
          window.NescSibillaAndOlistica?.activateSpread?.(mode);
          $('sibillaMainTabs')?.classList.add('hidden');
          renderSibillaDetailBar(mode);
          triggerHapticTap(28);
          window.scrollTo({ top: 0, behavior: 'auto' });
          return;
        }
        const subBtn = e.target.closest('[data-subtab]');
        if (subBtn && subBtn.dataset.subtab) {
          const subKey = subBtn.dataset.subtab;
          window.NescViewLoader?.mountAll?.();
          const targetPane = document.getElementById(`sub-${subKey}`);
          const explicitMenuId = subBtn.dataset.targetMenu ? `menu-${subBtn.dataset.targetMenu}` : '';
          const targetMenu =
            (explicitMenuId ? document.getElementById(explicitMenuId) : null) ||
            targetPane?.closest('.menu-screen') ||
            (subKey.startsWith('sys-') ? $('menu-impostazioni') : null) ||
            subBtn.closest('.menu-screen');
          if (targetMenu) {
            const targetMenuName = targetMenu.id.replace('menu-', '');
            if (activeMainMenu !== targetMenuName) {
              switchMainMenu(targetMenuName, true, true);
            }
            if (targetMenu.id === 'menu-calendario') {
              $('tempoOverviewCharts')?.classList.add('hidden');
            }
            switchSubTab(targetMenu, subKey, true);
            pushAndroidHistoryGuard(subKey);
          }
          return;
        }
        const modBtn = e.target.closest('.m3-btn');
        if (modBtn) {
          const card = modBtn.closest('.m3-card');
          if (card) triggerGlitchBurst(card);
        }
        const menuBtn = e.target.closest('[data-menu]');
        if (menuBtn && menuBtn.dataset.menu) {
          switchMainMenu(menuBtn.dataset.menu);
        }
      });

      document.addEventListener('pointerdown', (e) => {
        if (appPrefs && appPrefs.glitchEnabled === false) return;
        const target = e.target.closest('.nesc-nav-tile, .m3-btn, .pixel-dock-item');
        if (!target) return;
        const rect = target.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height, 44);
        const wave = document.createElement('span');
        wave.className = 'nesc-ripple-wave';
        wave.style.width = `${size}px`;
        wave.style.height = `${size}px`;
        wave.style.left = `${(e.clientX - rect.left) - size / 2}px`;
        wave.style.top = `${(e.clientY - rect.top) - size / 2}px`;
        target.appendChild(wave);
        setTimeout(() => wave.remove(), 500);
      }, { passive: true });
    }

    function initOnboardingSteps() {
      const form = $('onboardingForm');
      if (!form || form.dataset.stepsInit) return;
      const step1El = form.querySelector('.field-group');
      const step2El = form.querySelector('.field-row');
      const btnDecode = $('btnDecode');
      if (!step1El || !step2El || !btnDecode) return;
      form.dataset.stepsInit = '1';

      const stepsBar = document.createElement('div');
      stepsBar.className = 'nesc-v2-onboard-steps';
      stepsBar.innerHTML = [
        '<button type="button" class="nesc-v2-step-pill is-current" data-ob-step="1">1. Nome</button>',
        '<button type="button" class="nesc-v2-step-pill" data-ob-step="2">2. Nascita</button>',
        '<button type="button" class="nesc-v2-step-pill" data-ob-step="3">3. Decodifica</button>'
      ].join('');
      form.insertBefore(stepsBar, step1El);

      const summaryEl = document.createElement('div');
      summaryEl.className = 'm3-surface-box hidden';
      summaryEl.id = 'obStepSummary';
      form.insertBefore(summaryEl, btnDecode);

      const navEl = document.createElement('div');
      navEl.className = 'nesc-v2-onboard-nav';
      navEl.innerHTML = `
        <button type="button" class="m3-btn m3-btn-outlined hidden" id="btnObPrev">← Indietro</button>
        <button type="button" class="m3-btn m3-btn-filled" id="btnObNext" style="margin-left:auto;">Avanti →</button>
      `;
      form.insertBefore(navEl, btnDecode);

      let curStep = 1;
      const showStep = (s) => {
        curStep = Math.max(1, Math.min(3, s));
        stepsBar.querySelectorAll('[data-ob-step]').forEach((b) => {
          b.classList.toggle('is-current', Number(b.dataset.obStep) === curStep);
        });
        step1El.classList.toggle('hidden', curStep !== 1);
        step2El.classList.toggle('hidden', curStep !== 2);
        summaryEl.classList.toggle('hidden', curStep !== 3);
        const activeStepNode = curStep === 1 ? step1El : curStep === 2 ? step2El : summaryEl;
        replayAnimClass(activeStepNode, 'nesc-ob-step-enter');
        btnDecode.classList.toggle('hidden', curStep !== 3);
        $('btnObPrev')?.classList.toggle('hidden', curStep === 1);
        $('btnObNext')?.classList.toggle('hidden', curStep === 3);
        if (curStep === 3) {
          const fn = $('inputFullName')?.value.trim() || '—';
          const bd = $('inputBirthDate')?.value || '—';
          const cn = $('inputCallName')?.value.trim();
          summaryEl.innerHTML = `<div style="font-size:0.9rem;line-height:1.45;">
            <strong>Soggetto:</strong> ${escapeHtml(fn)}${cn ? ` (${escapeHtml(cn)})` : ''}<br/>
            <strong>Data di nascita:</strong> ${escapeHtml(bd)}
          </div>`;
        }
      };

      $('btnObNext')?.addEventListener('click', () => {
        if (curStep === 1 && ($('inputFullName')?.value.trim().length || 0) < 2) {
          showToast('Inserisci nome e cognome completi.', 'err');
          $('inputFullName')?.focus();
          return;
        }
        if (curStep === 2 && !$('inputBirthDate')?.value) {
          showToast('Seleziona la data di nascita.', 'err');
          $('inputBirthDate')?.focus();
          return;
        }
        showStep(curStep + 1);
      });
      $('btnObPrev')?.addEventListener('click', () => showStep(curStep - 1));
      stepsBar.addEventListener('click', (e) => {
        const b = e.target.closest('[data-ob-step]');
        if (b) showStep(Number(b.dataset.obStep));
      });
      showStep(1);
    }

    try {
      setupAndroidBackHandler();
      loadAppPrefs();
      applyAppPrefs();
      initTheme();
      loadActiveCase();
      loadSavedPanelAdvisors();
      renderAdvisorsCustomizerUi();
      initArcanaShowcaseAndGallery();
      populateTarotTriadSelects();
      buildCelticCrossUi();
      initOnboardingSteps();

      function openDailyBriefingModal() {
        const modal = $('briefingModal');
        const body = $('briefingModalBody');
        if (!modal || !body || !window.NescEngine) return;
        const today = todayIso();
        const sem = NescEngine.buildMonthlyTrafficLight(currentProfile, Number(today.slice(0, 4)), Number(today.slice(5, 7)));
        const semToday = sem?.days?.find((d) => d.iso === today);
        const moon = NescEngine.calculateMoonPhase(today);
        const bio = currentProfile ? NescEngine.buildBiorhythms(currentProfile, today, 3) : null;
        const ore = NescEngine.buildPlanetaryHours(currentProfile, today);
        const todayC = currentProfile ? NescEngine.calculateDateNumbers(currentProfile, today) : null;
        let score = 58;
        if (semToday?.level === 'green') score += 22;
        else if (semToday?.level === 'red') score -= 22;
        if (bio?.today) score += Math.round(((bio.today.phys + bio.today.emot + bio.today.ment) / 3) * 0.18);
        score = Math.max(12, Math.min(98, score));
        const col = score >= 68 ? '#39ff88' : score < 45 ? '#ff3b5c' : '#00f0ff';
        const status = score >= 68 ? 'SPINTA' : score < 45 ? 'CAUTELA' : 'REGIME';
        const slot = ore?.currentSlot;
        const deck = NescEngine.FULL_TAROT_DECK || [];
        const daySeed = Number(today.replace(/-/g, '')) + (currentProfile?.lifePath?.single || 0);
        const dailyCard = deck.length ? deck[daySeed % deck.length] : null;
        const memItems = window.NescMemory?.loadState?.()?.items || [];
        const lastMem = memItems[0];
        const openDossiers = (window.NescAuthSync?.loadLocalHistory?.() || []).filter((d) => !d.outcome);

        const pVal = bio?.today ? Math.round((bio.today.phys + 100) / 2) : 50;
        const eVal = bio?.today ? Math.round((bio.today.emot + 100) / 2) : 50;
        const mVal = bio?.today ? Math.round((bio.today.ment + 100) / 2) : 50;
        const bioBarsHtml = window.NescTiles ? window.NescTiles.renderBarsHtml([
          { label: 'Fisico', valueText: bio?.today ? `${bio.today.phys}%` : '—', pct: pVal, color: '#00f0ff' },
          { label: 'Emotivo', valueText: bio?.today ? `${bio.today.emot}%` : '—', pct: eVal, color: '#ff2bd6' },
          { label: 'Mentale', valueText: bio?.today ? `${bio.today.ment}%` : '—', pct: mVal, color: '#ffc857' }
        ]) : '';

        const hasDebtToday = Boolean(todayC?.personalDay?.karmicDebt || semToday?.level === 'red');
        const karmicAlertHtml = hasDebtToday
          ? `<div class="m3-surface-box" style="border-color:rgba(255,59,92,0.45);color:#ff8fa3;font-size:0.85rem;">
              ⚠️ <strong>Attenzione oggi:</strong> ${todayC?.personalDay?.karmicDebt ? `Debito Karmico ${escapeHtml(todayC.personalDay.karmicDebt)} attivo` : 'Giornata di cautela nel Semaforo'} — evita firme o forzature.
            </div>`
          : '';

        body.innerHTML = `
          <div class="m3-surface-box" style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;border-color:${col}55;">
            <div>
              <div class="nesc-v2-overline">Indice Operativo • ${escapeHtml(today)}</div>
              <div style="font-size:1.35rem;font-weight:800;color:${col};">${score}% • ${status}</div>
              <div style="font-size:0.84rem;color:var(--md-on-surface-variant);">
                GP <strong>${escapeHtml(todayC?.personalDay?.label || '—')}</strong> · MP <strong>${escapeHtml(todayC?.personalMonth?.label || '—')}</strong> · AP <strong>${escapeHtml(todayC?.personalYear?.label || '—')}</strong>
              </div>
              <div style="font-size:0.82rem;color:var(--md-on-surface-variant);margin-top:0.15rem;">🌙 Luna ${moon?.illumination ?? '—'}% (${escapeHtml(moon?.phaseName || '—')})</div>
            </div>
            ${window.NescTiles ? window.NescTiles.miniRing(score, col) : ''}
          </div>
          ${karmicAlertHtml}
          ${bioBarsHtml ? `<div class="m3-surface-box">
            <div class="nesc-v2-overline" style="margin-bottom:0.35rem;">Bioritmi di Oggi</div>
            <div style="display:flex;flex-direction:column;gap:0.4rem;">${bioBarsHtml}</div>
          </div>` : ''}
          ${slot ? `<div class="m3-surface-box">
            <div class="nesc-v2-overline">${slot.planet.icon} Ora Planetaria (${escapeHtml(slot.label)})</div>
            <div style="font-size:0.88rem;line-height:1.45;">
              ✅ ${escapeHtml(slot.planet.role)}<br/>
              ⛔ ${escapeHtml(slot.planet.avoid)}
            </div>
          </div>` : ''}
          ${dailyCard ? `<div class="m3-surface-box" id="briefingDailyCardBtn" style="cursor:pointer;">
            <div class="nesc-v2-overline">Carta del Giorno (tocca per dettagli)</div>
            <div style="font-size:0.9rem;font-weight:700;">🃏 ${escapeHtml(dailyCard.displayName || dailyCard.name)}</div>
            <div style="font-size:0.84rem;color:var(--md-on-surface-variant);">${escapeHtml(dailyCard.upright || dailyCard.keywords || '')}</div>
          </div>` : ''}
          ${(lastMem || openDossiers.length) ? `<div class="m3-surface-box" style="border-color:rgba(0,240,255,0.3);">
            <div class="nesc-v2-overline" style="color:#00f0ff;">Memoria &amp; Dossier</div>
            ${lastMem ? `<div style="font-size:0.86rem;margin-bottom:0.25rem;">📌 [${escapeHtml(lastMem.category)}] ${escapeHtml(lastMem.text)}</div>` : ''}
            ${openDossiers.length ? `<div style="font-size:0.84rem;color:var(--md-on-surface-variant);">🗂️ <strong>${openDossiers.length}</strong> dossier aperti in attesa di esito.</div>` : ''}
          </div>` : ''}
        `;
        $('briefingDailyCardBtn')?.addEventListener('click', () => {
          if (dailyCard) openArcanaDetailModal(dailyCard, false, deck);
        });
        $('briefingOverviewPlayer')?.classList.add('hidden');
        if ($('briefingOverviewPlayer')) $('briefingOverviewPlayer').innerHTML = '';
        modal.classList.remove('hidden');
      }

      $('btnOpenBriefing')?.addEventListener('click', openDailyBriefingModal);
      $('btnCloseBriefing')?.addEventListener('click', () => $('briefingModal')?.classList.add('hidden'));
      $('btnBriefingOk')?.addEventListener('click', () => $('briefingModal')?.classList.add('hidden'));
      $('btnBriefingGoTempo')?.addEventListener('click', () => {
        $('briefingModal')?.classList.add('hidden');
        switchMainMenu('calendario');
      });

      const lnPlugin = window.Capacitor?.Plugins?.LocalNotifications;
      if (lnPlugin && typeof lnPlugin.addListener === 'function') {
        try {
          lnPlugin.addListener('localNotificationActionPerformed', (ev) => {
            const nid = ev?.notification?.id;
            const flag = ev?.notification?.extra?.openBriefing;
            if (nid === 137 || flag) openDailyBriefingModal();
          });
        } catch (_) {}
      }
      try {
        if (new URLSearchParams(window.location.search).get('briefing') === '1') {
          setTimeout(openDailyBriefingModal, 180);
        }
      } catch (_) {}
      loadAiSettings();
      setupPwaAndServiceWorker();

      const today = todayIso();
      if ($('inputDayDate') && !$('inputDayDate').value) $('inputDayDate').value = today;
      if ($('inputOracleDate') && !$('inputOracleDate').value) $('inputOracleDate').value = today;
      if ($('inputTacticStart') && !$('inputTacticStart').value) $('inputTacticStart').value = today;
      if ($('inputTacticEnd') && !$('inputTacticEnd').value) $('inputTacticEnd').value = addDaysIso(today, Number(appPrefs.defaultTacticDays) || 21);

      tryBootSavedProfile();

      if (window.NescAuthSync && NescAuthSync.hydrateFromNativePreferences) {
        try {
          const hydRes = await NescAuthSync.hydrateFromNativePreferences();
          if (hydRes && hydRes.restoredCount > 0) {
            loadAppPrefs();
            applyAppPrefs();
            initTheme();
            loadSavedPanelAdvisors();
            renderAdvisorsCustomizerUi();
            loadAiSettings();
            populateTtsVoicesUi();
          }
          if (!currentProfile) tryBootSavedProfile();
        } catch (_) {}
      }
    } catch (bootErr) {
      console.error('NESC boot warning:', bootErr);
    }
    try { restoreWorkspaceDraft(); } catch (e) { console.error('Draft restore warning:', e); }
    try {
      const prefStart = appPrefs.startMenu || 'registro';
      let bootMenu = prefStart === 'last' ? (localStorage.getItem('nesc_last_menu_v1') || 'registro') : prefStart;
      if (!['registro', 'calendario', 'tarocchi', 'tavolo'].includes(bootMenu)) bootMenu = 'registro';
      if (bootMenu !== 'registro') {
        switchMainMenu(bootMenu, false, false);
      }
    } catch (_) {}
    try { updateAccountUi(); } catch (e) { console.error('Account UI warning:', e); }
    try { refreshAllContextualTarots(); } catch (e) { console.error('Contextual tarot warning:', e); }

    if ($('settingsMetaInfo') && window.NescLexicon?.getPhraseStats) {
      const st = NescLexicon.getPhraseStats();
      const bNum = CACHE_VERSION.match(/v(\d+)/)?.[1] || '118';
      $('settingsMetaInfo').textContent = `NESC V ${APP_DISPLAY_VERSION} (Build ${bNum}) • ${st.total} varianti offline (${NescLexicon.version})`;
      if ($('settingsBuildBadge')) $('settingsBuildBadge').textContent = `V ${APP_DISPLAY_VERSION} • Build ${bNum}`;
    }

    try { switchMainMenu('registro', false, false); } catch (e) { console.error('Initial menu warning:', e); }

    if (window.NescLexicon && NescLexicon.syncRemoteLexicon && navigator.onLine) {
      NescLexicon.syncRemoteLexicon().catch(() => {});
    }

    try { refreshBackupReminderUi(); } catch (_) {}
    const mrPrefs = loadMorningReminderPrefs();
    if ($('chkMorningReminder')) $('chkMorningReminder').checked = Boolean(mrPrefs.enabled);
    if ($('inputMorningTime')) $('inputMorningTime').value = mrPrefs.time || '08:30';

    $('prefGlitchEnabled')?.addEventListener('change', (e) => {
      saveAppPrefs({ glitchEnabled: Boolean(e.target.checked) });
      showToast(e.target.checked ? 'Effetti Glitch attivati.' : 'Effetti Glitch disattivati.', 'ok');
    });
    if ($('prefGlitchStyle')) {
      $('prefGlitchStyle').innerHTML = GLITCH_STYLES.map((g) => `<option value="${g.id}">${g.label}</option>`).join('');
      $('prefGlitchStyle').value = appPrefs.glitchStyle || 'default';
      $('prefGlitchStyle').addEventListener('change', (e) => {
        const val = e.target.value || 'default';
        saveAppPrefs({ glitchStyle: val });
        const header = $('menu-impostazioni')?.querySelector('.section-esoteric-header');
        if (header) triggerGlitchBurst(header);
        if ($('glitchLivePreviewBox')) triggerGlitchBurst($('glitchLivePreviewBox'));
        showToast('Stile Glitch aggiornato su tutte le sezioni.', 'ok');
      });
    }
    $('btnTestGlitchStyle')?.addEventListener('click', (e) => {
      const card = e.currentTarget.closest('.m3-card');
      const header = $('menu-impostazioni')?.querySelector('.section-esoteric-header');
      if ($('glitchLivePreviewBox')) triggerGlitchBurst($('glitchLivePreviewBox'));
      if (card) triggerGlitchBurst(card);
      if (header) triggerGlitchBurst(header);
    });
    $('prefHapticEnabled')?.addEventListener('change', (e) => {
      saveAppPrefs({ hapticEnabled: Boolean(e.target.checked) });
      if (e.target.checked) triggerHapticTap();
    });
    $('prefUiDensity')?.addEventListener('change', (e) => {
      const val = e.target.value === 'compact' ? 'compact' : 'standard';
      saveAppPrefs({ uiDensity: val });
      showToast(val === 'compact' ? 'Densità Compatta attivata.' : 'Densità Standard attivata.', 'ok');
    });
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.nesc-scale-pill[data-text-scale]');
      if (!btn) return;
      const nextScale = Number(btn.dataset.textScale) || 1;
      saveAppPrefs({ textScale: nextScale });
      const pct = Math.round(nextScale * 100);
      showToast(nextScale === 1 ? 'Dimensione testo ripristinata (100%).' : `Dimensione testo impostata al ${pct}%.`, 'ok');
    });
    window.NescViewLoader?.onMount?.('impostazioni', applyAppPrefs);

    function ensureReadingModeModal() {
      let backdrop = $('nescReaderBackdrop');
      if (backdrop) return backdrop;
      backdrop = document.createElement('section');
      backdrop.id = 'nescReaderBackdrop';
      backdrop.className = 'nesc-reader-backdrop hidden';
      backdrop.setAttribute('aria-label', 'Modalità Lettura');
      backdrop.innerHTML = `
        <div class="nesc-reader-sheet">
          <div class="nesc-reader-head">
            <h3 class="nesc-reader-title" id="nescReaderTitle">Lettura Responso</h3>
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnReaderClose">✕ Chiudi</button>
          </div>
          <div class="nesc-reader-body" id="nescReaderBody"></div>
          <div class="nesc-reader-toolbar">
            <div class="bar-btns" style="gap:0.35rem;">
              <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-reader-scale="0.9">A-</button>
              <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-reader-scale="1">100%</button>
              <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-reader-scale="1.12">A+</button>
              <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-reader-scale="1.25">A++</button>
            </div>
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnReaderTts">🔊 Ascolta</button>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);
      const closeReader = () => backdrop.classList.add('hidden');
      backdrop.querySelector('#btnReaderClose')?.addEventListener('click', closeReader);
      backdrop.addEventListener('click', (ev) => { if (ev.target === backdrop) closeReader(); });
      backdrop.querySelectorAll('[data-reader-scale]').forEach((b) => {
        b.addEventListener('click', () => {
          const s = Number(b.dataset.readerScale) || 1;
          saveAppPrefs({ textScale: s });
        });
      });
      backdrop.querySelector('#btnReaderTts')?.addEventListener('click', (ev) => {
        const txt = ($('nescReaderBody')?.innerText || '').trim();
        if (txt) speakItalianText(txt, ev.currentTarget);
      });
      return backdrop;
    }

    function openReadingMode(title, sourceEl) {
      if (!sourceEl) return;
      const backdrop = ensureReadingModeModal();
      const titleEl = $('nescReaderTitle');
      const bodyEl = $('nescReaderBody');
      if (titleEl) titleEl.textContent = title || 'Lettura Responso';
      if (bodyEl) {
        bodyEl.innerHTML = sourceEl.innerHTML;
        bodyEl.scrollTop = 0;
      }
      backdrop.classList.remove('hidden');
    }

    function injectReadingModeButtons() {
      document.querySelectorAll('[data-copy-target]').forEach((copyBtn) => {
        const bar = copyBtn.closest('.bar-btns');
        const targetId = copyBtn.getAttribute('data-copy-target');
        if (!bar || !targetId || bar.querySelector(`[data-read-target="${targetId}"]`)) return;
        const readBtn = document.createElement('button');
        readBtn.type = 'button';
        readBtn.className = 'm3-btn m3-btn-outlined m3-btn-sm';
        readBtn.setAttribute('data-read-target', targetId);
        readBtn.title = 'Apri in modalità lettura ad alto contrasto';
        readBtn.textContent = '📖 Lettura';
        const panel = copyBtn.closest('.m3-card');
        readBtn.addEventListener('click', () => {
          const heading = panel?.querySelector('.m3-overline, h2, h3')?.textContent?.trim() || 'Lettura Responso';
          openReadingMode(heading, $(targetId));
        });
        bar.insertBefore(readBtn, copyBtn);

        if (panel && !panel.querySelector('.nesc-next-steps-bar')) {
          const footerBar = document.createElement('div');
          footerBar.className = 'nesc-next-steps-bar';
          footerBar.innerHTML = `
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-footer-read="${targetId}">📖 Lettura</button>
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" data-footer-chat="1">💬 Chiedi in Chat</button>
          `;
          footerBar.querySelector(`[data-footer-read="${targetId}"]`)?.addEventListener('click', () => {
            const h = panel.querySelector('.m3-overline, h2, h3')?.textContent?.trim() || 'Lettura Responso';
            openReadingMode(h, $(targetId));
          });
          footerBar.querySelector('[data-footer-chat]')?.addEventListener('click', () => {
            const h = panel.querySelector('.m3-overline, h2, h3')?.textContent?.trim() || 'Responso';
            const txt = ($(targetId)?.innerText || '').trim();
            if (txt) setActiveCase(h, h, txt);
            switchMainMenu('tavolo');
            switchSubTab($('menu-tavolo'), 'tav-dossier', true);
            setTimeout(() => {
              const inp = $('chatInput');
              if (inp) {
                inp.value = `Approfondiamo "${h.slice(0, 42)}": `;
                inp.focus();
                inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
              if (txt) showToast('Responso caricato nella Chat Nesc.', 'ok');
            }, 120);
          });
          panel.appendChild(footerBar);
        }
      });
    }
    injectReadingModeButtons();
    if (window.NescViewLoader?.onMount) {
      ['registro', 'calendario', 'tarocchi', 'tavolo'].forEach((v) => {
        window.NescViewLoader.onMount(v, injectReadingModeButtons);
      });
    }

    // Swipe orizzontale su #arcanaModalArt per sfogliare gli arcani su smartphone
    const modalArtEl = $('arcanaModalArt');
    if (modalArtEl && !modalArtEl.dataset.swipeBound) {
      modalArtEl.dataset.swipeBound = '1';
      let swX = 0;
      modalArtEl.addEventListener('touchstart', (ev) => { swX = ev.changedTouches?.[0]?.clientX || 0; }, { passive: true });
      modalArtEl.addEventListener('touchend', (ev) => {
        const dx = (ev.changedTouches?.[0]?.clientX || 0) - swX;
        if (Math.abs(dx) > 48) stepArcanaModal(dx < 0 ? 1 : -1);
      }, { passive: true });
    }

    // Tap su brand topbar -> scroll dolce in cima
    document.querySelector('.brand-text-col')?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Nascondi bottom dock quando la tastiera virtuale è aperta su mobile
    if (window.visualViewport) {
      const baseH = window.visualViewport.height;
      const syncKbd = () => {
        const activeTag = document.activeElement?.tagName;
        const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA';
        const shrunk = baseH - window.visualViewport.height > 140;
        document.body.classList.toggle('nesc-kbd-open', Boolean(isTyping && shrunk));
      };
      window.visualViewport.addEventListener('resize', syncKbd);
      document.addEventListener('focusout', () => setTimeout(() => document.body.classList.remove('nesc-kbd-open'), 120));
    }

    // Auto-salvataggio bozze sui campi lunghi + micro-tasto Pulisci (escluse le domande alle carte, che restano sempre pulite)
    const DRAFT_FIELD_IDS = ['inputDreamText', 'inputMsgTriage', 'inputOracleReadingText', 'inputPanelDecision', 'inputTacticGoal'];
    const STORAGE_TEXT_DRAFTS = 'nesc_text_drafts_v1';
    function wireTextDrafts() {
      let saved = {};
      try {
        saved = JSON.parse(localStorage.getItem(STORAGE_TEXT_DRAFTS) || '{}') || {};
        if ('inputCelticQuestion' in saved) {
          delete saved.inputCelticQuestion;
          localStorage.setItem(STORAGE_TEXT_DRAFTS, JSON.stringify(saved));
        }
      } catch (_) {}
      DRAFT_FIELD_IDS.forEach((id) => {
        const el = $(id);
        if (!el || el.dataset.draftWired) return;
        el.dataset.draftWired = '1';
        if (!el.value && saved[id]) el.value = saved[id];

        const clrBtn = document.createElement('button');
        clrBtn.type = 'button';
        clrBtn.className = `nesc-draft-clear-btn${el.value.trim() ? '' : ' hidden'}`;
        clrBtn.textContent = '✕ Pulisci';
        el.insertAdjacentElement('afterend', clrBtn);

        const syncDraft = () => {
          clrBtn.classList.toggle('hidden', !el.value.trim());
          try {
            const cur = JSON.parse(localStorage.getItem(STORAGE_TEXT_DRAFTS) || '{}') || {};
            cur[id] = el.value;
            localStorage.setItem(STORAGE_TEXT_DRAFTS, JSON.stringify(cur));
          } catch (_) {}
        };
        clrBtn.addEventListener('click', () => {
          el.value = '';
          syncDraft();
          el.focus();
        });
        el.addEventListener('input', syncDraft);
      });
    }
    wireTextDrafts();

    // Scroll automatico al pannello di output quando viene mostrato su smartphone
    const OUTPUT_SCROLL_IDS = [
      'oracleOutputPanel', 'celticOutputPanel', 'panelOutputCard', 'dayBallisticCardPanel',
      'pipelineResultsHost', 'karmicRadarOutputPanel', 'dreamOutputPanel', 'msgTriageOutputPanel',
      'sibillaOutputPanel', 'synastryOutputPanel', 'tacticOutputPanel'
    ];
    function watchOutputPanelsAutoScroll() {
      OUTPUT_SCROLL_IDS.forEach((id) => {
        const el = $(id);
        if (!el || el.dataset.autoScrollWatched) return;
        el.dataset.autoScrollWatched = '1';
        let wasHidden = el.classList.contains('hidden');
        const obs = new MutationObserver(() => {
          const isHidden = el.classList.contains('hidden');
          if (wasHidden && !isHidden) {
            const screen = el.closest('.menu-screen');
            if (!screen || !screen.classList.contains('hidden')) {
              setTimeout(() => scrollToOpenedPane(el), 90);
            }
          }
          wasHidden = isHidden;
        });
        obs.observe(el, { attributes: true, attributeFilter: ['class'] });
      });
    }
    watchOutputPanelsAutoScroll();

    if (window.NescViewLoader?.onMount) {
      ['registro', 'calendario', 'tarocchi', 'tavolo'].forEach((v) => {
        window.NescViewLoader.onMount(v, () => {
          wireTextDrafts();
          watchOutputPanelsAutoScroll();
          if (typeof syncAiUi === 'function') syncAiUi();
          if (v === 'calendario') {
            const md = $('inputMoonDate');
            if (md && !md.dataset.moonBound) {
              md.dataset.moonBound = '1';
              if (!md.value) md.value = todayIso();
              md.addEventListener('change', () => renderMoonPhaseView());
            }
          }
        });
      });
    }
    $('prefStartMenu')?.addEventListener('change', (e) => {
      const val = ['registro', 'last', 'calendario', 'tarocchi', 'tavolo'].includes(e.target.value) ? e.target.value : 'registro';
      saveAppPrefs({ startMenu: val });
      showToast('Schermata di avvio aggiornata.', 'ok');
    });
    $('prefDefaultSpreadView')?.addEventListener('change', (e) => {
      const val = e.target.value === 'list' ? 'list' : 'table';
      saveAppPrefs({ defaultSpreadView: val });
      renderCelticRealTableAndHud();
      renderDayTriadVisualCards();
      renderTriadVisualCards();
      renderQuickCutRealTable();
      showToast(val === 'table' ? 'Vista Tavolo Reale impostata come predefinita.' : 'Vista Lista Slot impostata come predefinita.', 'ok');
    });
    $('prefDefaultReversed')?.addEventListener('change', (e) => {
      saveAppPrefs({ defaultReversed: Boolean(e.target.checked) });
      showToast(e.target.checked ? 'Carte rovesciate attive di default.' : 'Solo carte al dritto di default.', 'ok');
    });
    $('prefAutoResetBoards')?.addEventListener('change', (e) => {
      saveAppPrefs({ autoResetBoards: Boolean(e.target.checked) });
    });
    $('prefDefaultTacticDays')?.addEventListener('change', (e) => {
      const days = parseInt(e.target.value, 10) || 21;
      saveAppPrefs({ defaultTacticDays: days });
      const baseStart = $('inputTacticStart')?.value || todayIso();
      if ($('inputTacticEnd')) $('inputTacticEnd').value = addDaysIso(baseStart, days);
      showToast(`Finestra Tattica predefinita: ${days} giorni.`, 'ok');
    });
    $('prefReadingTone')?.addEventListener('change', (e) => {
      saveAppPrefs({ readingTone: e.target.value || 'balanced' });
      showToast('Stile risposta Nesc aggiornato.', 'ok');
    });
    $('prefStarMapMode')?.addEventListener('change', (e) => {
      saveAppPrefs({ starMapMode: e.target.value || 'cross' });
      showToast('Modalità Mappa Stellare aggiornata.', 'ok');
    });
    $('prefStarMapLabels')?.addEventListener('change', (e) => {
      saveAppPrefs({ starMapLabels: Boolean(e.target.checked) });
      showToast(e.target.checked ? 'Nomi stelle e costellazioni attivi.' : 'Etichette mappa nascoste.', 'ok');
    });
    $('prefStarMapPillars')?.addEventListener('change', (e) => {
      saveAppPrefs({ starMapPillars: Boolean(e.target.checked) });
      showToast(e.target.checked ? 'Costellazione 5 Pilastri attiva.' : 'Costellazione 5 Pilastri nascosta.', 'ok');
    });
    $('prefStarMapNight')?.addEventListener('change', (e) => {
      saveAppPrefs({ starMapNight: Boolean(e.target.checked) });
      showToast(e.target.checked ? 'Visione notturna mappa attiva di default.' : 'Visione notturna default disattivata.', 'ok');
    });

    $('sistemaQuickSearch')?.addEventListener('input', (e) => {
      filterSistemaTilesByQuery(e.target.value);
    });

    $('btnTestMorningNotification')?.addEventListener('click', async () => {
      const ln = window.Capacitor?.Plugins?.LocalNotifications;
      if (ln && typeof ln.schedule === 'function') {
        try {
          if (typeof ln.requestPermissions === 'function') {
            const perm = await ln.requestPermissions();
            if (perm && perm.display && perm.display !== 'granted') {
              showToast('Permesso notifiche negato su Android.', 'err');
              return;
            }
          }
          await ln.schedule({
            notifications: [
              {
                id: 138,
                title: 'NESC • Test Notifica',
                body: 'Le notifiche del Briefing del Giorno sono attive su questo dispositivo.',
                extra: { openBriefing: true },
                schedule: { at: new Date(Date.now() + 1200) }
              }
            ]
          });
          showToast('Notifica di prova inviata (arriva tra 1 secondo).', 'ok');
        } catch (_) {
          showToast('Impossibile inviare la notifica di prova.', 'err');
        }
        return;
      }
      if (typeof Notification !== 'undefined') {
        let perm = Notification.permission;
        if (perm === 'default') perm = await Notification.requestPermission().catch(() => 'denied');
        if (perm === 'granted') {
          new Notification('NESC • Test Notifica', { body: 'Le notifiche browser sono attive.' });
          showToast('Notifica di prova inviata.', 'ok');
          return;
        }
      }
      showToast('Notifiche non supportate o bloccate dal browser.', 'err');
    });

    $('btnRunNerdBenchmark')?.addEventListener('click', () => {
      const out = $('nerdBenchmarkResult');
      if (!window.NescEngine || !out) return;
      const t0 = performance.now();
      const runs = 500;
      for (let i = 0; i < runs; i++) {
        const p = NescEngine.buildProfile('Mario Rossi', '1990-05-14', 'Uomo');
        NescEngine.buildTodayOracleForecast(p, '2026-12-30');
      }
      const elapsed = Math.max(1, performance.now() - t0);
      const opsPerSec = Math.round((runs / elapsed) * 1000);
      out.innerHTML = `<strong>⚡ ${elapsed.toFixed(1)} ms</strong> per ${runs} cicli completi (<strong>${opsPerSec.toLocaleString('it-IT')} calcoli/sec</strong>).`;
      showToast(`Benchmark completato in ${elapsed.toFixed(1)} ms`, 'ok');
    });

    $('btnCheckOtaUpdate')?.addEventListener('click', async () => {
      if (!navigator.onLine) {
        showToast('Sei offline: connettiti per verificare aggiornamenti OTA.', 'err');
        return;
      }
      showToast('Verifica aggiornamento OTA in corso...');
      try {
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((r) => r.update().catch(() => {})));
        }
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.filter((k) => k.startsWith('nesc-')).map((k) => caches.delete(k).catch(() => {})));
        }
      } catch (_) {}
      setTimeout(() => window.location.reload(), 350);
    });

    $('chkMorningReminder')?.addEventListener('change', async (e) => {
      const enabled = Boolean(e.target.checked);
      const time = $('inputMorningTime')?.value || '08:30';
      const ok = await syncMorningNotificationSchedule(enabled, time);
      if (enabled && !ok) {
        e.target.checked = false;
        saveMorningReminderPrefs({ ...loadMorningReminderPrefs(), enabled: false, time });
        showToast('Permesso notifiche negato su Android.', 'err');
        return;
      }
      saveMorningReminderPrefs({ ...loadMorningReminderPrefs(), enabled, time });
      showToast(enabled ? `Promemoria attivato (${time}).` : 'Promemoria disattivato.', 'ok');
    });
    $('inputMorningTime')?.addEventListener('change', async (e) => {
      const time = e.target.value || '08:30';
      const cur = loadMorningReminderPrefs();
      saveMorningReminderPrefs({ ...cur, time });
      if (cur.enabled) {
        await syncMorningNotificationSchedule(true, time);
        showToast(`Orario promemoria aggiornato (${time}).`, 'ok');
      }
    });

    $('btnTtsRegistro')?.addEventListener('click', (e) => speakItalianText($('registroNarrative')?.innerText || '', e.currentTarget));
    $('btnTtsDay')?.addEventListener('click', (e) => speakItalianText($('dayNarrative')?.innerText || '', e.currentTarget));
    $('btnTtsDayCards')?.addEventListener('click', (e) => speakItalianText($('dayBallisticOutput')?.innerText || '', e.currentTarget));
    $('btnTtsTactic')?.addEventListener('click', (e) => speakItalianText($('tacticNarrative')?.innerText || '', e.currentTarget));
    $('btnTtsYear')?.addEventListener('click', (e) => speakItalianText($('yearNarrative')?.innerText || '', e.currentTarget));
    $('btnTtsCeltic')?.addEventListener('click', (e) => speakItalianText($('celticNarrative')?.innerText || '', e.currentTarget));
    $('btnTtsOracleToday')?.addEventListener('click', (e) => speakItalianText($('oracleTodayNarrative')?.innerText || '', e.currentTarget));
    $('btnTtsOracle')?.addEventListener('click', (e) => speakItalianText($('oracleNarrative')?.innerText || '', e.currentTarget));
    $('btnTtsPanel')?.addEventListener('click', (e) => speakItalianText($('panelReviewOutput')?.innerText || '', e.currentTarget));
    document.addEventListener('click', (e) => {
      const moonTts = e.target.closest('#btnTtsMoon');
      if (moonTts) {
        const aiBox = $('moonAiOutputBox');
        const aiTxt = (aiBox && !aiBox.classList.contains('hidden')) ? ($('moonAiNarrative')?.innerText || '').trim() : '';
        const baseTxt = ($('moonAudioSource')?.innerText || '').trim();
        speakItalianText(aiTxt ? `${aiTxt}\n\n${baseTxt}` : baseTxt, moonTts);
      }
      const moonAiBtn = e.target.closest('#btnAiRunMoon');
      if (moonAiBtn) {
        if (!currentProfile) {
          showToast('Compila prima Identità per l’analisi planetaria.', 'err');
          return;
        }
        if (!isAiModeActive()) {
          $('moonAiOutputBox')?.classList.add('hidden');
          renderMoonPhaseView($('inputMoonDate')?.value || todayIso());
          return;
        }
        const targetIso = $('inputMoonDate')?.value || todayIso();
        const pm = NescEngine.buildPlanetMoonSynthesis ? NescEngine.buildPlanetMoonSynthesis(currentProfile, targetIso) : null;
        const uScan = NescEngine.calculateDateNumbers ? NescEngine.calculateDateNumbers(currentProfile, targetIso) : null;
        const dParts = targetIso.split('-').map(Number);
        const univRaw = dParts.reduce((a, b) => a + b, 0);
        const univRed = uScan?.universalDay?.value || (univRaw % 9 || 9);
        const cardsLine = lastCelticResult?.cards?.length
          ? `Carte recenti sul tavolo: ${lastCelticResult.cards.map((c) => c.displayName).join(', ')}`
          : 'Nessuna carta fornita.';
        const promptBody = [
          `Data bersaglio: ${pm?.moon?.dateIt || targetIso}`,
          `Fase Lunare: ${pm?.moon?.phaseName || '—'} (${pm?.moon?.illumination ?? 0}%, ${pm?.moon?.isWaxing ? 'Crescente' : 'Calante'})`,
          `Giorno Universale: ${univRed} (${NescEngine.getPlanetForNumber?.(univRed)?.name || '—'})`,
          `Anno Personale: ${uScan?.personalYear?.value || '—'} (${pm?.yearPersonalPlanet?.name || '—'})`,
          `Mese Personale: ${uScan?.personalMonth?.value || '—'} (${pm?.monthPersonalPlanet?.name || '—'})`,
          `Giorno Personale: ${uScan?.personalDay?.value || '—'} (${pm?.dayPersonalPlanet?.name || '—'})`,
          `Reggente Caldeo del Giorno: ${pm?.dayRuler?.name || '—'} | Ora d'Oro: ${pm?.goldenHour?.label || '—'} (${pm?.goldenHour?.planet?.name || '—'})`,
          `Risonanza calcolata: ${pm?.resonance?.label || '—'}`,
          cardsLine
        ].join('\n');

        const boxEl = $('moonAiOutputBox');
        if (boxEl) {
          boxEl.classList.remove('hidden');
          boxEl.dataset.autoRunning = targetIso;
        }
        triggerAiPanel(
          moonAiBtn,
          $('moonAiNarrative'),
          'luna_pianeti',
          () => promptBody,
          () => {
            if (boxEl) {
              boxEl.dataset.autoRanFor = targetIso;
              delete boxEl.dataset.autoRunning;
            }
          }
        ).finally(() => {
          if (boxEl && boxEl.dataset.autoRunning === targetIso) delete boxEl.dataset.autoRunning;
        });
      }
    });
    $('btnTtsPipe1')?.addEventListener('click', (e) => speakItalianText($('pipelineLevel1Out')?.innerText || '', e.currentTarget));
    $('btnTtsPipe2')?.addEventListener('click', (e) => speakItalianText($('pipelineLevel2Out')?.innerText || '', e.currentTarget));
    $('btnTtsPipe3')?.addEventListener('click', (e) => speakItalianText($('pipelineLevel3Out')?.innerText || '', e.currentTarget));



    $('btnLoadActiveCaseToOracle')?.addEventListener('click', () => {
      if (!activeSessionCase) {
        showToast('Nessun caso attivo in memoria.', 'err');
        return;
      }
      autoFillOracleFromActiveCase(true);
      showToast(`Caso "${activeSessionCase.source}" caricato nell'Oracolo.`, 'ok');
    });
    $('btnLoadActiveCaseToPanel')?.addEventListener('click', () => {
      if (!activeSessionCase && !lastOraclePlainText) {
        showToast('Nessun caso attivo in memoria.', 'err');
        return;
      }
      autoFillPanelFromActiveCase(true);
      showToast('Dati caricati nel Consiglio.', 'ok');
    });

    $('btnRunFullPipeline')?.addEventListener('click', () => runFullThreeLevelPipeline(false));
    $('btnAiRunPipeline')?.addEventListener('click', () => {
      if (!isAiModeActive()) {
        switchMainMenu('aikeys');
        showAiTestFeedback('Inserisci la tua chiave AI per attivare Nesc AI.', false);
        return;
      }
      runFullThreeLevelPipeline(true);
    });

    $('btnTogglePanelCustomizer')?.addEventListener('click', () => {
      $('panelCustomizerDrawer')?.classList.toggle('hidden');
    });

    const flipModalCard = () => {
      if (!modalCardList.length) return;
      modalCardReversed = !modalCardReversed;
      renderModalCardAtCurrentIndex();
      const artEl = $('arcanaModalArt');
      if (artEl) {
        replayAnimClass(artEl, 'nesc-card-flip');
      }
    };
    $('btnFlipArcanaModal')?.addEventListener('click', flipModalCard);
    $('arcanaModalArt')?.addEventListener('click', flipModalCard);
    $('btnPrevArcanaModal')?.addEventListener('click', () => stepArcanaModal(-1));
    $('btnNextArcanaModal')?.addEventListener('click', () => stepArcanaModal(1));
    $('btnCloseArcanaModal')?.addEventListener('click', () => $('arcanaModal').classList.add('hidden'));

    function bindBottomSheetSwipeDismiss(backdropId, dialogId, allowHorizontalStep = false) {
      const backdrop = $(backdropId);
      const dialog = $(dialogId);
      if (!backdrop || !dialog) return;
      let startX = 0;
      let startY = 0;
      let curDy = 0;
      let trackingVertical = false;

      dialog.addEventListener(
        'touchstart',
        (e) => {
          if (!e.touches.length) return;
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
          curDy = 0;
          trackingVertical = dialog.scrollTop <= 2;
        },
        { passive: true }
      );

      dialog.addEventListener(
        'touchmove',
        (e) => {
          if (!trackingVertical || !e.touches.length) return;
          const dx = e.touches[0].clientX - startX;
          const dy = e.touches[0].clientY - startY;
          if (dy > 10 && Math.abs(dy) > Math.abs(dx) * 1.2) {
            curDy = dy;
            dialog.style.transition = 'none';
            dialog.style.transform = `translate3d(0, ${Math.min(260, dy)}px, 0)`;
          }
        },
        { passive: true }
      );

      dialog.addEventListener(
        'touchend',
        (e) => {
          if (!e.changedTouches.length) return;
          const dx = e.changedTouches[0].clientX - startX;
          const dy = e.changedTouches[0].clientY - startY;
          dialog.style.transition = 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)';
          if (trackingVertical && curDy > 78) {
            dialog.style.transform = 'translate3d(0, 100%, 0)';
            setTimeout(() => {
              backdrop.classList.add('hidden');
              dialog.style.transform = '';
              dialog.style.transition = '';
            }, 180);
            curDy = 0;
            return;
          }
          dialog.style.transform = '';
          if (allowHorizontalStep && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
            stepArcanaModal(dx < 0 ? 1 : -1);
          }
          curDy = 0;
        },
        { passive: true }
      );
    }

    bindBottomSheetSwipeDismiss('arcanaModal', 'arcanaModalDialog', true);
    bindBottomSheetSwipeDismiss('accountDrawer', 'accountDrawerDialog', false);

    // Scroll progress bar (GPU scaleX, senza compattazione header per zero rimbalzi)
    let scrollHeaderTicking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (scrollHeaderTicking) return;
        scrollHeaderTicking = true;
        requestAnimationFrame(() => {
          scrollHeaderTicking = false;
          const y = window.scrollY || window.pageYOffset || 0;
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          const progEl = $('topbarScrollProgress');
          if (progEl) {
            const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
            progEl.style.transform = `scaleX(${ratio.toFixed(3)})`;
          }
        });
      },
      { passive: true }
    );

    document.addEventListener('keydown', (e) => {
      if ($('arcanaModal') && !$('arcanaModal').classList.contains('hidden')) {
        if (e.key === 'ArrowLeft') stepArcanaModal(-1);
        if (e.key === 'ArrowRight') stepArcanaModal(1);
      }
      if (e.key === 'Escape') {
        $('accountDrawer')?.classList.add('hidden');
        $('arcanaModal')?.classList.add('hidden');
      }
    });

    ['accountDrawer', 'arcanaModal'].forEach((id) => {
      $(id)?.addEventListener('click', (e) => {
        if (e.target.id === id) $(id).classList.add('hidden');
      });
    });

    const openProfilesDialog = () => {
      renderSavedProfilesUi();
      $('accountDrawer')?.classList.remove('hidden');
      pushAndroidHistoryGuard('account-drawer');
    };
    $('btnToggleAccount')?.addEventListener('click', openProfilesDialog);
    $('btnEditOrSwitchProfile')?.addEventListener('click', openProfilesDialog);
    $('btnSettingsOpenProfiles')?.addEventListener('click', openProfilesDialog);
    $('btnCloseAccount')?.addEventListener('click', () => $('accountDrawer').classList.add('hidden'));
    $('btnGoSettingsFromModal')?.addEventListener('click', () => {
      $('accountDrawer')?.classList.add('hidden');
      switchMainMenu('impostazioni');
    });

    let genderManuallyPicked = false;
    $('inputGender')?.addEventListener('change', () => {
      genderManuallyPicked = true;
    });
    $('inputFullName')?.addEventListener('input', (e) => {
      if (genderManuallyPicked || !$('inputGender')) return;
      $('inputGender').value = NescEngine.inferGenderFromName(e.target.value);
    });

    $('onboardingForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      $('onboardingError').classList.add('hidden');
      try {
        const fullName = $('inputFullName').value;
        const birthDate = $('inputBirthDate').value;
        const callName = $('inputCallName').value;
        const gender = $('inputGender')?.value || NescEngine.inferGenderFromName(fullName);
        const profile = NescEngine.buildProfile(fullName, birthDate, callName, gender);
        const profPayload = { fullName, birthDateStr: birthDate, callName: profile.callName, gender: profile.gender };
        if (window.NescAuthSync && NescAuthSync.saveActiveProfileData) {
          NescAuthSync.saveActiveProfileData(profPayload);
        } else {
          localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profPayload));
        }
        flashAutosavePill();
        showToast(`Profilo "${profile.callName}" salvato.`, 'ok');
        runDecodingSequence(profile);
        if (isAiModeActive()) {
          setTimeout(() => triggerDirectAi('btnAiEnrichRegistro'), 900);
        }
      } catch (err) {
        $('onboardingError').textContent = err.message;
        $('onboardingError').classList.remove('hidden');
      }
    });

    $('btnBackToSavedProfiles')?.addEventListener('click', openProfilesDialog);
    $('btnNewLocalProfile')?.addEventListener('click', () => {
      $('accountDrawer').classList.add('hidden');
      currentProfile = null;
      if (window.NescAuthSync && NescAuthSync.clearActiveProfileData) NescAuthSync.clearActiveProfileData();
      else localStorage.removeItem(STORAGE_PROFILE_KEY);
      $('inputFullName').value = '';
      $('inputBirthDate').value = '';
      $('inputCallName').value = '';
      if ($('inputGender')) $('inputGender').value = 'm';
      genderManuallyPicked = false;
      updateProfileDependentViews();
      updateAccountUi();
      renderSavedProfilesUi();
      renderTodayOraclePanel();
      refreshAllContextualTarots();
      switchMainMenu('registro');
    });
    $('btnSettingsNewProfile')?.addEventListener('click', () => $('btnNewLocalProfile')?.click());

    populateTtsVoicesUi();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => populateTtsVoicesUi();
    }
    $('selectTtsVoice')?.addEventListener('change', (e) => {
      ttsPrefs.voiceUri = e.target.value || 'auto';
      saveTtsPrefs();
    });
    $('selectTtsRate')?.addEventListener('change', (e) => {
      const nextRate = parseFloat(e.target.value) || 1.0;
      changeSpeechRate(nextRate);
    });
    $('selectTtsPitch')?.addEventListener('change', (e) => {
      ttsPrefs.pitch = parseFloat(e.target.value) || 1.0;
      saveTtsPrefs();
    });
    $('btnRefreshTtsVoices')?.addEventListener('click', async () => {
      await populateTtsVoicesUi();
      showToast(`Rilevate ${cachedItalianVoices.length} voci italiane sul dispositivo.`, 'ok');
    });
    $('btnAudioPlayerPlay')?.addEventListener('click', () => resumeSpeech());
    $('btnAudioPlayerPause')?.addEventListener('click', () => pauseSpeech());
    $('btnAudioPlayerStop')?.addEventListener('click', () => stopSpeech());
    $('btnAudioPlayerRate')?.addEventListener('click', () => {
      const curIdx = TTS_RATE_STEPS.findIndex((x) => Math.abs(x - (Number(ttsPrefs.rate) || 1.0)) < 0.03);
      const nextRate = TTS_RATE_STEPS[(curIdx + 1) % TTS_RATE_STEPS.length];
      changeSpeechRate(nextRate);
    });
    $('btnSettingsTestVoice')?.addEventListener('click', (e) => {
      speakItalianText('Registro sincronizzato. Qui Nesc: dimmi la data o metti le lame sul tavolo e tagliamo corto.', e.currentTarget);
    });

    $('btnSyncRemoteLexicon')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = 'Aggiornamento...';
      try {
        if (!window.NescLexicon || typeof NescLexicon.syncRemoteLexicon !== 'function') {
          showToast('Modulo dizionario non ancora inizializzato.', 'err');
          return;
        }
        const res = await NescLexicon.syncRemoteLexicon();
        const st = NescLexicon.getPhraseStats();
        if (res.updated) {
          const msg = `NESC v${APP_DISPLAY_VERSION} • ${st.total} varianti (${res.source || 'Sync'}: ${res.version})`;
          if ($('settingsMetaInfo')) $('settingsMetaInfo').textContent = msg;
          showToast(`Dizionario sincronizzato (${st.total} varianti attive).`, 'ok');
        } else {
          const msg = `NESC v${APP_DISPLAY_VERSION} • ${st.total} varianti locali (${res.reason || 'offline'})`;
          if ($('settingsMetaInfo')) $('settingsMetaInfo').textContent = msg;
          showToast(`Dizionario locale attivo (${st.total} varianti). ${res.reason || ''}`, 'info');
        }
      } catch (err) {
        showToast(`Errore dizionario: ${err?.message || 'sconosciuto'}`, 'err');
      } finally {
        btn.disabled = false;
        btn.textContent = '↻ Aggiorna dizionario';
      }
    });

    $('btnResetAllModules')?.addEventListener('click', async () => {
      const ok = await showConfirmSheet({
        title: 'Azzera tutti i moduli',
        message: 'Vuoi azzerare TUTTI i campi scritti nei moduli?',
        confirmLabel: 'Azzera tutto'
      });
      if (!ok) return;
      if (window.NescAuthSync && NescAuthSync.resetAllModulesData) NescAuthSync.resetAllModulesData();
      celticSlotsState = Array.from({ length: 10 }, () => ({ id: '', reversed: false }));
      syncCelticSlotsToDom();
      ['inputCelticQuestion', 'inputOracleReadingText', 'inputPanelDecision', 'inputPanelOracleData', 'inputTacticGoal', 'dayCardsQuestion', 'inputPipelineQuestion'].forEach((id) => {
        if ($(id)) $(id).value = '';
      });
      ['dayCard1Select', 'dayCard2Select', 'dayCard3Select', 'card1Select', 'card2Select', 'card3Select'].forEach((id) => {
        if ($(id)) $(id).value = '';
      });
      renderDayTriadVisualCards();
      renderTriadVisualCards();
      ['celticOutputPanel', 'oracleOutputPanel', 'panelOutputCard', 'dayBallisticCardPanel', 'pipelineResultsHost'].forEach((id) => {
        $(id)?.classList.add('hidden');
      });
      activeSessionCase = null;
      localStorage.removeItem(STORAGE_ACTIVE_CASE_KEY);
      renderActiveCaseBanner();
      saveCurrentDraftState();
      showToast('Tutti i moduli scritti sono stati azzerati.', 'ok');
    });

    $('btnResetHistoryOnly')?.addEventListener('click', async () => {
      const ok = await showConfirmSheet({
        title: 'Svuota cronologia Dossier',
        message: 'Vuoi eliminare definitivamente tutta la cronologia dei Dossier salvati?',
        confirmLabel: 'Elimina tutto'
      });
      if (!ok) return;
      if (window.NescAuthSync && NescAuthSync.clearAllHistory) NescAuthSync.clearAllHistory();
      renderHistoryList();
      showToast('Cronologia dossier svuotata.', 'ok');
    });

    const handleResetAppPrefs = async () => {
      const ok = await showConfirmSheet({
        title: 'Ripristina preferenze',
        message: 'Vuoi ripristinare tutte le preferenze grafiche e vocali ai valori predefiniti?',
        confirmLabel: 'Ripristina',
        danger: false
      });
      if (!ok) return;
      appPrefs = { ...DEFAULT_APP_PREFS };
      saveAppPrefs(appPrefs);
      showToast('Preferenze ripristinate ai valori predefiniti.', 'ok');
    };
    $('btnResetPrefsOnly')?.addEventListener('click', handleResetAppPrefs);
    $('btnResetPrefsInPref')?.addEventListener('click', handleResetAppPrefs);

    [
      'inputCelticQuestion',
      'inputOracleReadingText',
      'inputOracleDate',
      'inputOracleHorizon',
      'inputPanelDecision',
      'inputPanelOracleData',
      'selectPanelStance',
      'inputTacticGoal',
      'inputTacticCategory',
      'dayCardsDomain',
      'dayCardsQuestion',
      'inputPipelineQuestion'
    ].forEach((id) => {
      $(id)?.addEventListener('input', () => {
        saveCurrentDraftState();
        if (id === 'inputCelticQuestion') refreshContextualTarot('tarocchi');
        if (id === 'dayCardsQuestion' || id === 'inputTacticGoal') refreshContextualTarot('calendario');
        if (id === 'inputOracleReadingText') refreshContextualTarot('registro');
        if (id === 'inputPanelDecision' || id === 'inputPipelineQuestion') refreshContextualTarot('tavolo');
      });
      $(id)?.addEventListener('change', () => {
        saveCurrentDraftState();
        if (id === 'dayCardsDomain' && getDayQuickCardIds().length > 0 && !isAiModeActive()) {
          runDayBallisticCardsLocal(false);
        }
      });
    });

    $('btnShareGoogleDrive')?.addEventListener('click', async () => {
      if (!window.NescAuthSync) return;
      try {
        const res = await NescAuthSync.shareOrDownloadBackupFile();
        if (res?.method === 'cancelled') return;
        refreshBackupReminderUi();
        const where = res?.location ? ` (${res.location})` : '';
        showToast(`Backup pronto${where}.`, 'ok');
      } catch (err) {
        showToast(`Errore condivisione backup: ${err?.message || 'riprova'}`, 'err');
      }
    });

    $('btnExportBackup')?.addEventListener('click', async () => {
      if (!window.NescAuthSync) return;
      try {
        const res = await NescAuthSync.saveBackupToDevice();
        if (res?.method === 'cancelled') return;
        refreshBackupReminderUi();
        if (res?.method === 'android_download') {
          showToast(`Salvato in Download: ${res.fileName}`, 'ok');
        } else if (res?.method === 'android_documents') {
          showToast(`Salvato in Documenti/NESC: ${res.fileName}`, 'ok');
        } else {
          showToast(`Backup scaricato: ${res?.fileName || 'nesc-backup.json'}`, 'ok');
        }
      } catch (err) {
        showToast(`Salvataggio fallito: ${err?.message || 'usa Condividi'}`, 'err');
      }
    });

    $('inputImportBackup')?.addEventListener('change', (e) => {
      const inputEl = e.target;
      const file = inputEl.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          NescAuthSync.importFullBackupJson(reader.result);
          tryBootSavedProfile();
          restoreWorkspaceDraft();
          refreshBackupReminderUi();
          showToast(`Backup "${file.name}" ripristinato!`, 'ok');
        } catch (err) {
          showToast(`File backup non valido: ${err.message}`, 'err');
        } finally {
          inputEl.value = '';
        }
      };
      reader.onerror = () => {
        inputEl.value = '';
        showToast('Impossibile leggere il file selezionato.', 'err');
      };
      reader.readAsText(file);
    });

    $('btnToggleMath')?.addEventListener('click', () => $('mathBreakdownPanel').classList.toggle('hidden'));
    $('btnToggleDayMath')?.addEventListener('click', () => $('dayMathBox').classList.toggle('hidden'));

    if ($('inputMoonDate') && !$('inputMoonDate').value) $('inputMoonDate').value = todayIso();
    $('inputMoonDate')?.addEventListener('change', () => renderMoonPhaseView());
    renderMoonPhaseView();

    $('btnSemPrevMonth')?.addEventListener('click', () => {
      semaforoState.month -= 1;
      if (semaforoState.month < 1) { semaforoState.month = 12; semaforoState.year -= 1; }
      renderSemaforoView();
    });
    $('btnSemNextMonth')?.addEventListener('click', () => {
      semaforoState.month += 1;
      if (semaforoState.month > 12) { semaforoState.month = 1; semaforoState.year += 1; }
      renderSemaforoView();
    });
    renderSemaforoView();

    if ($('inputOreDate') && !$('inputOreDate').value) $('inputOreDate').value = todayIso();
    $('inputOreDate')?.addEventListener('change', () => renderPlanetaryHoursView());
    $('btnOreToday')?.addEventListener('click', () => {
      const t = todayIso();
      if ($('inputOreDate')) $('inputOreDate').value = t;
      renderPlanetaryHoursView(t);
    });
    renderPlanetaryHoursView();

    document.querySelectorAll('[data-bio-days]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bioDaysCount = Number(btn.dataset.bioDays) || 14;
        document.querySelectorAll('[data-bio-days]').forEach((b) => {
          const act = b === btn;
          b.classList.toggle('active', act);
          b.classList.toggle('m3-btn-tonal', act);
          b.classList.toggle('m3-btn-outlined', !act);
        });
        renderBiorhythmsView();
      });
    });
    renderBiorhythmsView();

    if ($('inputAnno12Year') && !$('inputAnno12Year').value) $('inputAnno12Year').value = new Date().getFullYear();
    $('btnAnno12Prev')?.addEventListener('click', () => {
      const y = (Number($('inputAnno12Year')?.value) || new Date().getFullYear()) - 1;
      renderAnno12View(y);
    });
    $('btnAnno12Next')?.addEventListener('click', () => {
      const y = (Number($('inputAnno12Year')?.value) || new Date().getFullYear()) + 1;
      renderAnno12View(y);
    });
    $('inputAnno12Year')?.addEventListener('change', () => renderAnno12View());
    renderAnno12View();

    if ($('inputRadarDateA') && !$('inputRadarDateA').value) $('inputRadarDateA').value = todayIso();
    if ($('inputRadarDateB') && !$('inputRadarDateB').value) $('inputRadarDateB').value = addDaysIso(todayIso(), 7);
    $('inputRadarDateA')?.addEventListener('change', () => renderRadar5View());
    $('inputRadarDateB')?.addEventListener('change', () => renderRadar5View());
    renderRadar5View();

    if ($('inputPicchiDate') && !$('inputPicchiDate').value) $('inputPicchiDate').value = todayIso();
    $('inputPicchiDate')?.addEventListener('change', () => renderPicchiView());
    $('btnPicchiToday')?.addEventListener('click', () => {
      const t = todayIso();
      if ($('inputPicchiDate')) $('inputPicchiDate').value = t;
      renderPicchiView(t);
    });
    renderPicchiView();

    $('btnRunDay')?.addEventListener('click', () => {
      if (isAiModeActive()) {
        triggerDirectAi('btnAiRunDay');
      } else {
        runDayMode();
      }
    });

    const daySlotSelects = ['dayCard1Select', 'dayCard2Select', 'dayCard3Select'];
    const triggerDayCardsAfterPick = () => {
      renderDayTriadVisualCards();
      refreshContextualTarot('calendario');
      $('dayBallisticCardPanel')?.classList.add('hidden');
      lastDayBallisticReading = null;
      saveCurrentDraftState();
    };

    daySlotSelects.forEach((id) => $(id)?.addEventListener('change', triggerDayCardsAfterPick));
    $('btnDrawOneDayCard')?.addEventListener('click', () => {
      drawOneCardIntoSlotGroup(daySlotSelects);
      triggerDayCardsAfterPick();
      triggerBoardVisualEffects($('dayRealTableView'), '.sib-table-cell .cc-slot-art');
      triggerBoardVisualEffects($('dayTriadVisualRow'), '.glitch-card-hover');
    });
    $('btnDrawThreeDayCards')?.addEventListener('click', () => {
      drawThreeCardsIntoSlotGroup(daySlotSelects);
      triggerDayCardsAfterPick();
      triggerBoardVisualEffects($('dayRealTableView'), '.sib-table-cell .cc-slot-art');
      triggerBoardVisualEffects($('dayTriadVisualRow'), '.glitch-card-hover');
    });
    $('btnToggleDayView')?.addEventListener('click', (e) => {
      isDayRealView = !isDayRealView;
      e.currentTarget.textContent = isDayRealView ? '☰ Vista Lista Slot' : '⟁ Vista Tavolo Reale';
      $('daySlotSelectRow')?.classList.toggle('hidden', isDayRealView);
      renderDayTriadVisualCards();
    });

    $('btnClearDayCards')?.addEventListener('click', () => {
      clearSlotGroup(daySlotSelects);
      renderDayTriadVisualCards();
      $('dayBallisticCardPanel')?.classList.add('hidden');
      lastDayBallisticReading = null;
      refreshContextualTarot('calendario');
      saveCurrentDraftState();
    });

    $('btnRunDayBallisticCards')?.addEventListener('click', () => {
      if (isAiModeActive()) triggerDirectAi('btnAiDayBallisticCards');
      else runDayBallisticCardsLocal(false);
    });
    $('btnDayCardsRitual')?.addEventListener('click', () => {
      if (isAiModeActive()) {
        if ($('dayCardsQuestion')) $('dayCardsQuestion').value = 'rituale';
        triggerDirectAi('btnAiDayBallisticCards');
      } else {
        runDayBallisticCardsLocal(true);
      }
    });

    $('btnRunYear')?.addEventListener('click', () => {
      if (isAiModeActive()) triggerDirectAi('btnAiRunYear');
      else runYearMode('age');
    });
    $('btnYearNow')?.addEventListener('click', () => {
      if ($('inputTargetYear')) $('inputTargetYear').value = String(new Date().getFullYear());
      runYearMode('year');
    });
    const stepTargetYear = (delta) => {
      const cur = parseInt($('inputTargetYear')?.value, 10) || new Date().getFullYear();
      if ($('inputTargetYear')) $('inputTargetYear').value = String(Math.min(2150, Math.max(1900, cur + delta)));
      runYearMode('year');
    };
    $('btnYearPrev')?.addEventListener('click', () => stepTargetYear(-1));
    $('btnYearNext')?.addEventListener('click', () => stepTargetYear(1));
    $('btnYearPlus5')?.addEventListener('click', () => stepTargetYear(5));
    $('btnAnno12Now')?.addEventListener('click', () => {
      if ($('inputAnno12Year')) $('inputAnno12Year').value = String(new Date().getFullYear());
      renderAnno12View();
    });
    $('inputTargetYear')?.addEventListener('change', () => runYearMode('year'));
    $('inputTargetAge')?.addEventListener('change', () => runYearMode('age'));

    $('btnRunMap')?.addEventListener('click', () => runMapMode($('inputMapFrom').value, $('inputMapTo').value));
    $('btnMapFocusNow')?.addEventListener('click', () => {
      if (!currentProfile) return;
      const c = NescEngine.calculateDateNumbers(currentProfile, todayIso());
      const from = Math.max(0, c.age - 5);
      const to = Math.min(100, c.age + 10);
      $('inputMapFrom').value = from;
      $('inputMapTo').value = to;
      runMapMode(from, to);
    });

    const tacticSlotSelects = ['card1Select', 'card2Select', 'card3Select'];
    const triggerTacticCardsAfterPick = () => {
      renderTriadVisualCards();
      refreshContextualTarot('calendario');
      saveCurrentDraftState();
    };
    document.querySelectorAll('[data-tactic-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-tactic-preset');
        const startIso = todayIso();
        let endIso = addDaysIso(startIso, 6);
        if (mode === '14') endIso = addDaysIso(startIso, 13);
        else if (mode === '30') endIso = addDaysIso(startIso, 29);
        else if (mode === 'month') {
          const d = new Date();
          const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
          endIso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
        }
        if ($('inputTacticStart')) $('inputTacticStart').value = startIso;
        if ($('inputTacticEnd')) $('inputTacticEnd').value = endIso;
        document.querySelectorAll('[data-tactic-preset]').forEach((b) => {
          b.classList.toggle('m3-btn-tonal', b === btn);
          b.classList.toggle('m3-btn-outlined', b !== btn);
        });
        runTacticMode(false);
      });
    });
    $('inputTacticCategory')?.addEventListener('change', () => {
      if (currentProfile && $('inputTacticStart')?.value && $('inputTacticEnd')?.value) {
        runTacticMode(false);
      }
    });
    $('btnScanTactic')?.addEventListener('click', () => {
      if (isAiModeActive()) {
        if (getTacticCardIds().length > 0) triggerDirectAi('btnAiTacticCards');
        else triggerDirectAi('btnAiRunTactic');
      } else {
        runTacticMode(false);
      }
    });
    tacticSlotSelects.forEach((id) => $(id)?.addEventListener('change', triggerTacticCardsAfterPick));
    $('btnDrawOneTacticCard')?.addEventListener('click', () => {
      drawOneCardIntoSlotGroup(tacticSlotSelects);
      triggerTacticCardsAfterPick();
      triggerBoardVisualEffects($('tacticRealTableView'), '.sib-table-cell .cc-slot-art');
      triggerBoardVisualEffects($('triadVisualRow'), '.glitch-card-hover');
    });
    $('btnDrawTriad')?.addEventListener('click', () => {
      drawThreeCardsIntoSlotGroup(tacticSlotSelects);
      triggerTacticCardsAfterPick();
      triggerBoardVisualEffects($('tacticRealTableView'), '.sib-table-cell .cc-slot-art');
      triggerBoardVisualEffects($('triadVisualRow'), '.glitch-card-hover');
    });
    $('btnToggleTacticView')?.addEventListener('click', (e) => {
      isTacticRealView = !isTacticRealView;
      e.currentTarget.textContent = isTacticRealView ? '☰ Vista Lista Slot' : '⟁ Vista Tavolo Reale';
      $('tacticSlotSelectRow')?.classList.toggle('hidden', isTacticRealView);
      renderTriadVisualCards();
    });

    $('btnClearTacticCards')?.addEventListener('click', () => {
      clearSlotGroup(tacticSlotSelects);
      renderTriadVisualCards();
      refreshContextualTarot('calendario');
      saveCurrentDraftState();
    });
    $('btnTacticCardsRitual')?.addEventListener('click', () => {
      if (isAiModeActive()) {
        if ($('inputTacticGoal')) $('inputTacticGoal').value = 'rituale';
        triggerDirectAi('btnAiTacticCards');
      } else {
        runTacticMode(true);
      }
    });

    $('btnDrawCeltic10')?.addEventListener('click', drawRandomCeltic10);
    $('btnClearCeltic10')?.addEventListener('click', () => {
      celticSlotsState = Array.from({ length: 10 }, () => ({ id: '', reversed: false }));
      syncCelticSlotsToDom();
      $('celticOutputPanel').classList.add('hidden');
      $('celticError')?.classList.add('hidden');
      refreshContextualTarot('tarocchi');
      saveCurrentDraftState();
    });
    $('btnRunCeltic')?.addEventListener('click', () => {
      if (isAiModeActive()) triggerDirectAi('btnAiRunCeltic');
      else runCelticCrossLocal();
    });
    $('btnSendToOracle')?.addEventListener('click', () => sendReadingTextToOracle(lastCelticResult?.plainText || ''));
    $('btnSendCelticToPanel')?.addEventListener('click', () => sendOracleTextToPanel(lastCelticResult?.plainText || ''));

    $('btnSendTodayOracleToPanel')?.addEventListener('click', () => {
      if (!lastTodayOracleForecast) renderTodayOraclePanel();
      sendOracleTextToPanel(lastTodayOracleForecast?.plainText || '');
    });

    document.querySelectorAll('[data-today-checkin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rate = btn.dataset.todayCheckin;
        if (!window.NescAuthSync?.addHistoryEntry) return;
        if (!lastTodayOracleForecast) renderTodayOraclePanel();
        const title = `Oracolo Oggi (${lastTodayOracleForecast?.dateIt || todayIso()})`;
        const outText = $('oracleTodayNarrative')?.innerText || lastTodayOracleForecast?.plainText || '';
        const list = NescAuthSync.addHistoryEntry({
          type: 'oracolo',
          title,
          readingDate: todayIso(),
          outputText: outText
        });
        if (list?.[0]?.id && NescAuthSync.updateHistoryOutcome) {
          NescAuthSync.updateHistoryOutcome(list[0].id, rate);
        }
        document.querySelectorAll('[data-today-checkin]').forEach((b) => {
          b.classList.remove('active-hit', 'active-partial', 'active-miss');
          if (b === btn) b.classList.add(`active-${rate}`);
        });
        renderHistoryList();
        showToast('Check-in di oggi registrato nei Dossier e nei Grafici.', 'ok');
      });
    });

    $('btnPullLastCeltic')?.addEventListener('click', () => {
      if (lastCelticResult?.plainText) {
        $('inputOracleReadingText').value = lastCelticResult.plainText;
        refreshContextualTarot('registro');
        saveCurrentDraftState();
      } else if (activeSessionCase?.text) {
        $('inputOracleReadingText').value = activeSessionCase.text;
        refreshContextualTarot('registro');
        saveCurrentDraftState();
      } else {
        const latestSpread = NescAuthSync.loadLocalHistory().find((x) => ['tarocchi', 'sibilla', 'albero'].includes(x.type));
        if (latestSpread) {
          $('inputOracleReadingText').value = latestSpread.plainText || latestSpread.outputText || '';
          refreshContextualTarot('registro');
          saveCurrentDraftState();
        } else {
          showToast('Nessuna stesa Tarocchi/Sibilla o dossier attivo trovato.', 'err');
        }
      }
    });
    $('btnRunOracle')?.addEventListener('click', () => {
      if (isAiModeActive()) triggerDirectAi('btnAiRunOracle');
      else runOracleLocal();
    });
    $('btnSendOracleToPanel')?.addEventListener('click', () => {
      sendOracleTextToPanel(lastOraclePlainText || $('inputOracleReadingText').value || lastTodayOracleForecast?.plainText || '');
    });

    $('btnRunPanel')?.addEventListener('click', () => {
      if (isAiModeActive()) triggerDirectAi('btnAiRunPanel');
      else runAdvisoryPanelLocal();
    });

    $('btnAddCustomAdvisor')?.addEventListener('click', () => {
      const icon = ($('inputCustomAdvIcon').value || '⟁').trim();
      const name = $('inputCustomAdvName').value.trim();
      const role = $('inputCustomAdvRole').value.trim();
      if (!name || !role) {
        showToast('Inserisci sia il titolo del Consigliere sia la sua priorità.', 'err');
        return;
      }
      activeAdvisorsList.push({ id: `custom_${Date.now()}`, icon, name, role });
      $('inputCustomAdvName').value = '';
      $('inputCustomAdvRole').value = '';
      persistPanelAdvisors();
    });
    $('btnResetDefaultPanel')?.addEventListener('click', () => {
      activeAdvisorsList = JSON.parse(JSON.stringify(NescEngine.DEFAULT_ADVISORS));
      persistPanelAdvisors();
    });

    $('btnSyncAllSectionsCharts')?.addEventListener('click', () => syncAllSectionsToCharts(false));
    $('btnGenerateAnimatedCharts')?.addEventListener('click', () => {
      renderAllGraficiDashboard($('inputChartsPasteData')?.value || '');
      if ($('chartsStatusLabel')) $('chartsStatusLabel').textContent = 'Grafici aggiornati.';
    });
    $('btnClearChartsData')?.addEventListener('click', () => {
      if ($('inputChartsPasteData')) $('inputChartsPasteData').value = '';
      renderAllGraficiDashboard('');
    });
    $('btnPasteClipboardCharts')?.addEventListener('click', async () => {
      const area = $('inputChartsPasteData');
      if (!area) return;
      try {
        const clip = await navigator.clipboard.readText();
        if (clip) {
          area.value = area.value ? `${area.value}\n\n${clip}` : clip;
          renderAllGraficiDashboard(area.value);
        }
      } catch (_) {
        area.focus();
      }
    });

    document.querySelectorAll('input[name="aiModePage"]').forEach((r) => {
      r.addEventListener('change', () => {
        if (r.checked) updateAiModeEditorsVisibility(r.value);
      });
    });
    $('aiProviderPage')?.addEventListener('change', (e) => {
      populateModelSelectForProvider(e.target.value, DEFAULT_MODELS[e.target.value]);
    });
    $('aiModelSelectPage')?.addEventListener('change', (e) => {
      const val = e.target.value;
      if (val === '__custom__') {
        $('aiCustomModelWrap')?.classList.remove('hidden');
        $('aiCustomModelPage')?.focus();
      } else {
        $('aiCustomModelWrap')?.classList.add('hidden');
        if ($('aiCustomModelPage')) $('aiCustomModelPage').value = val;
      }
    });
    $('aiApiKeyPage')?.addEventListener('input', (e) => {
      const val = cleanApiKeyString(e.target.value);
      if (e.target.value !== val) e.target.value = val;
      const detected = detectProviderFromKey(val);
      if (detected && $('aiProviderPage').value !== detected) {
        $('aiProviderPage').value = detected;
        populateModelSelectForProvider(detected, DEFAULT_MODELS[detected]);
      }
      if (val.length > 8) {
        const byokRadio = document.querySelector('input[name="aiModePage"][value="byok"]');
        if (byokRadio) {
          byokRadio.checked = true;
          updateAiModeEditorsVisibility('byok');
        }
      }
    });
    $('btnFetchModelsPage')?.addEventListener('click', async () => {
      const key = cleanApiKeyString($('aiApiKeyPage')?.value || '');
      if ($('aiApiKeyPage')) $('aiApiKeyPage').value = key;
      const prov = detectProviderFromKey(key) || $('aiProviderPage')?.value || 'gemini';
      if ($('aiProviderPage')) $('aiProviderPage').value = prov;
      const btn = $('btnFetchModelsPage');
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Ricerca modelli...';
      try {
        const liveIds = await fetchLiveModelsForProvider(prov, key);
        discoveredModelsByProvider[prov] = liveIds;
        try {
          const strModels = JSON.stringify(discoveredModelsByProvider);
          if (window.NescAuthSync?.persistSet) NescAuthSync.persistSet(STORAGE_AI_LIVE_MODELS_KEY, strModels);
          else localStorage.setItem(STORAGE_AI_LIVE_MODELS_KEY, strModels);
        } catch (_) {}
        const preferred = liveIds.includes('gemini-3.1-flash-lite')
          ? 'gemini-3.1-flash-lite'
          : liveIds.includes('gemini-3.1-flash-lite-preview')
            ? 'gemini-3.1-flash-lite-preview'
            : liveIds.includes('gemini-2.5-flash')
              ? 'gemini-2.5-flash'
              : liveIds[0] || DEFAULT_MODELS[prov];
        populateModelSelectForProvider(prov, preferred);
        showAiTestFeedback(`Caricati ${liveIds.length} modelli disponibili! Selezionato: ${preferred}.`, true);
      } catch (err) {
        showAiTestFeedback(`Errore lettura modelli: ${err.message}`, false);
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    });
    $('btnToggleKeyVisibility')?.addEventListener('click', () => {
      const inp = $('aiApiKeyPage');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });
    $('btnScrollToGuides')?.addEventListener('click', () => {
      const guides = $('aiGuidesSection');
      if (guides) {
        if ('open' in guides) guides.open = true;
        guides.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    document.querySelectorAll('[data-pick-provider]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prov = btn.dataset.pickProvider;
        if ($('aiProviderPage')) $('aiProviderPage').value = prov;
        populateModelSelectForProvider(prov, DEFAULT_MODELS[prov]);
        const byokRadio = document.querySelector('input[name="aiModePage"][value="byok"]');
        if (byokRadio) {
          byokRadio.checked = true;
          updateAiModeEditorsVisibility('byok');
        }
        $('aiKeyTopSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => $('aiApiKeyPage')?.focus(), 300);
      });
    });

    $('btnTestKeyPage')?.addEventListener('click', async () => {
      const key = cleanApiKeyString($('aiApiKeyPage').value);
      $('aiApiKeyPage').value = key;
      const prov = detectProviderFromKey(key) || $('aiProviderPage').value;
      $('aiProviderPage').value = prov;
      const mod = getSelectedModelFromUi(prov);
      if (!key) {
        showAiTestFeedback('Incolla prima una chiave API nel campo qui sopra.', false);
        return;
      }
      const btn = $('btnTestKeyPage');
      btn.disabled = true;
      btn.textContent = 'Test in corso...';
      try {
        aiSettings.provider = prov;
        await executeDirectProviderCall(prov, key, mod, 'Rispondi solo con la parola OK.', 'Ping', 512, 0.2);
        const activeMod = aiSettings.provider === prov && aiSettings.customModel ? aiSettings.customModel : mod;
        aiSettings.mode = 'byok';
        aiSettings.provider = prov;
        aiSettings.apiKey = key;
        aiSettings.customModel = activeMod;
        persistAiSettingsToStorage();
        syncAiUi();
        showAiTestFeedback(`Connessione riuscita e salvata! (${PROVIDER_LABELS[prov]} • ${activeMod})`, true);
        showToast('Nesc Ai attiva e verificata!', 'ok');
      } catch (err) {
        showAiTestFeedback(`Test fallito: ${err.message}`, false);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Testa chiave';
      }
    });

    $('btnSaveKeyPage')?.addEventListener('click', async () => {
      const modeRadio = document.querySelector('input[name="aiModePage"]:checked');
      let chosenMode = modeRadio ? modeRadio.value : 'offline';
      const key = cleanApiKeyString($('aiApiKeyPage').value);
      $('aiApiKeyPage').value = key;
      const cloudUrl = $('aiCloudUrlPage')?.value.trim() || '';
      const cloudToken = $('aiCloudTokenPage')?.value.trim() || '';

      if (key && chosenMode === 'offline') {
        chosenMode = 'byok';
        const byokRadio = document.querySelector('input[name="aiModePage"][value="byok"]');
        if (byokRadio) byokRadio.checked = true;
        updateAiModeEditorsVisibility('byok');
      }

      if (chosenMode === 'byok' && !key) {
        showAiTestFeedback('Incolla una API Key valida oppure scegli Motore Interno.', false);
        return;
      }
      const autoProv = detectProviderFromKey(key);
      const prov = autoProv || $('aiProviderPage').value;
      const chosenModel = getSelectedModelFromUi(prov);

      aiSettings.mode = chosenMode;
      aiSettings.provider = prov;
      aiSettings.apiKey = key;
      aiSettings.customModel = chosenModel;
      aiSettings.cloudUrl = cloudUrl;
      aiSettings.cloudToken = cloudToken;

      persistAiSettingsToStorage();
      syncAiUi();

      if (chosenMode === 'byok' && key) {
        const btn = $('btnSaveKeyPage');
        const origLabel = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Verifica AI...';
        try {
          await executeDirectProviderCall(prov, key, chosenModel, 'Rispondi solo con OK.', 'Ping', 512, 0.2);
          showAiTestFeedback(`Nesc Ai attiva e verificata! (${PROVIDER_LABELS[prov]} • ${aiSettings.customModel})`, true);
          showToast('Nesc Ai salvata e attiva!', 'ok');
        } catch (err) {
          showAiTestFeedback(`Chiave salvata, ma il provider ha risposto con errore: ${err.message}`, false);
          showToast(`Errore verifica chiave: ${err.message}`, 'err');
        } finally {
          btn.disabled = false;
          btn.textContent = origLabel;
        }
      } else {
        showAiTestFeedback(chosenMode === 'offline' ? 'Motore Interno (Nesc Demo) attivato.' : 'Server Cloud salvato e attivo!', true);
      }
    });

    $('btnRemoveKeyPage')?.addEventListener('click', () => {
      aiSettings.apiKey = '';
      aiSettings.customModel = 'gemini-3.1-flash-lite';
      aiSettings.cloudUrl = '';
      aiSettings.cloudToken = '';
      aiSettings.mode = 'offline';
      clearAiSettingsFromStorage();
      syncAiUi();
      showAiTestFeedback('Chiave rimossa. Modalità Nesc Demo attiva.', true);
    });

    async function triggerAiPanel(buttonEl, targetContainer, kind, getUserPromptFn, onSuccessText, extraOptions) {
      const origText = buttonEl.textContent;
      try {
        buttonEl.textContent = 'Nesc AI...';
        buttonEl.disabled = true;
        if (targetContainer) renderAiLoadingState(targetContainer);
        const basePrompt = getUserPromptFn();
        let reply = await callSealedAi(kind, basePrompt, extraOptions);
        const expectedCards = extraOptions?.expectedCards;
        if (Array.isArray(expectedCards) && expectedCards.length) {
          reply = await verifyAndRepairAiCards(reply, expectedCards, (repairNote) =>
            callSealedAi(kind, `${basePrompt}${repairNote}`, extraOptions)
          );
        }
        if (targetContainer) {
          renderPlainAiText(targetContainer, reply);
          if (Array.isArray(expectedCards) && expectedCards.length) {
            renderLockedCardsBanner(targetContainer, expectedCards);
          }
        }
        if (onSuccessText) onSuccessText(reply);
      } catch (err) {
        if (err.message !== 'OUT_OF_BAND_OFFLINE') {
          showToast(`Avviso Nesc AI: ${err.message}`, 'err');
          if (targetContainer && targetContainer.querySelector('.nesc-ai-terminal-loader')) {
            targetContainer.innerHTML = `<div class="m3-surface-box" style="border-left:3px solid #ff4d6d;"><strong>Errore Nesc AI:</strong> ${escapeHtml(err.message || 'Risposta non ricevuta')}<div style="margin-top:0.5rem;"><button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" data-ai-retry="${escapeHtml(buttonEl?.id || '')}">↻ Riprova</button></div></div>`;
            targetContainer.querySelector('[data-ai-retry]')?.addEventListener('click', (ev) => {
              const bid = ev.currentTarget.getAttribute('data-ai-retry');
              if (bid) triggerDirectAi(bid);
            });
          }
        }
      } finally {
        const isLive = isAiModeActive();
        buttonEl.textContent = isLive ? 'Nesc AI ✓' : origText;
        buttonEl.disabled = isLive && AI_BUTTON_IDS.includes(buttonEl.id);
      }
    }

    $('btnAiEnrichRegistro')?.addEventListener('click', (e) => {
      if (!currentProfile) {
        switchMainMenu('registro');
        return;
      }
      triggerAiPanel(
        e.currentTarget,
        $('registroNarrative'),
        'nesc',
        () =>
          'Presentami la scheda completa del mio Registro Karmico di nascita in 3 sezioni secche (🪪 Il tuo registro di base, 🧬 Pesi e buchi nel nome, ⏳ Fasi di vita) senza mai esporre i conti.',
        () => refreshContextualTarot('registro')
      );
    });

    $('btnAiRunDay')?.addEventListener('click', (e) => {
      if (!currentProfile) {
        switchMainMenu('registro');
        return;
      }
      const dateStr = $('inputDayDate').value || todayIso();
      const c = NescEngine.calculateDateNumbers(currentProfile, dateStr);
      lastDayReading = { dateStr, calc: c };
      if (window.NescCharts) NescCharts.gauges($('dayNumbersStrip'), buildDayGaugeItems(c, currentProfile), `Telemetria Vibrazioni (${c.dateIt})`);
      const quickIds = getDayQuickCardIds();
      const quickNames = quickIds.map((id) => findCardById(id).name);
      const expectedDayRun = quickIds.map((id, idx) => ({ pos: idx + 1, card: findCardById(id), reversed: false })).filter((x) => x.card);
      triggerAiPanel(
        e.currentTarget,
        $('dayNarrative'),
        'nesc',
        () =>
          `MODALITÀ GIORNO per ${c.dateIt} (età ${c.age}). Numeri finali già verificati (NON esporre aritmetica, scrivi solo numero finale e significato; spiega eventuali debiti sulla stessa riga): Giorno universale=${c.universalDay.value}${c.universalDay.karmicDebt ? ' debito ' + c.universalDay.karmicDebt : ''}, Anno personale=${c.personalYear.value}${c.personalYear.karmicDebt ? ' debito ' + c.personalYear.karmicDebt : ''}, Mese personale=${c.personalMonth.value}${c.personalMonth.karmicDebt ? ' debito ' + c.personalMonth.karmicDebt : ''}, Giorno personale=${c.personalDay.value}${c.personalDay.karmicDebt ? ' debito ' + c.personalDay.karmicDebt : ''}. ${quickNames.length ? 'Carte Tarocchi estratte (USA SOLO QUESTE): ' + quickNames.join(', ') : ''}`,
        () => refreshContextualTarot('calendario'),
        expectedDayRun.length ? { expectedCards: expectedDayRun } : undefined
      );
    });

    $('btnAiDayBallisticCards')?.addEventListener('click', (e) => {
      const ids = getDayQuickCardIds();
      const rawQ = $('dayCardsQuestion')?.value || '';
      const domain = $('dayCardsDomain')?.value || 'lavoro';
      const dateStr = $('inputDayDate')?.value || todayIso();
      if (!ids.length && !/^\s*rituale\b/i.test(rawQ)) {
        showToast('Pesca o seleziona prima da 1 a 3 carte.', 'err');
        return;
      }
      $('dayBallisticCardPanel')?.classList.remove('hidden');
      const expectedDayAi = ids.map((id, idx) => ({ pos: idx + 1, card: findCardById(id), reversed: false })).filter((x) => x.card);
      triggerAiPanel(
        e.currentTarget,
        $('dayBallisticOutput'),
        'tarocchi_balistici',
        () => formatBallisticAiUserPrompt(ids, domain, rawQ, dateStr),
        (reply) => {
          refreshContextualTarot('calendario');
          setActiveCase('Carte del Giorno AI', rawQ || domain, reply);
          if (window.NescAuthSync?.addHistoryEntry) {
            NescAuthSync.addHistoryEntry({
              type: 'tarocchi',
              title: `[Oggi/Data AI] ${rawQ || domain}`,
              question: rawQ || domain,
              slots: ids.map((id) => ({ id, reversed: false })),
              plainText: reply,
              outputText: reply
            });
            renderHistoryList();
          }
        },
        { expectedCards: expectedDayAi }
      );
    });

    $('btnAiTacticCards')?.addEventListener('click', (e) => {
      const ids = getTacticCardIds();
      const rawGoal = $('inputTacticGoal')?.value || '';
      const cat = $('inputTacticCategory')?.value || 'lavoro';
      const startStr = $('inputTacticStart')?.value || todayIso();
      if (!ids.length && !/^\s*rituale\b/i.test(rawGoal)) {
        showToast('Pesca o seleziona prima da 1 a 3 carte nella Finestra Tattica.', 'err');
        return;
      }
      const expectedTacticAi = ids.map((id, idx) => ({ pos: idx + 1, card: findCardById(id), reversed: false })).filter((x) => x.card);
      triggerAiPanel(
        e.currentTarget,
        $('tacticNarrative'),
        'tarocchi_balistici',
        () => formatBallisticAiUserPrompt(ids, cat, rawGoal, startStr),
        (reply) => {
          refreshContextualTarot('calendario');
          setActiveCase('Finestra Tattica AI', rawGoal || cat, reply);
          if (window.NescAuthSync?.addHistoryEntry) {
            NescAuthSync.addHistoryEntry({
              type: 'tarocchi',
              title: `[Finestra Tattica AI] ${rawGoal || cat}`,
              question: rawGoal || cat,
              slots: ids.map((id) => ({ id, reversed: false })),
              plainText: reply,
              outputText: reply
            });
            renderHistoryList();
          }
        },
        { expectedCards: expectedTacticAi }
      );
    });

    $('btnAiOracleToday')?.addEventListener('click', (e) => {
      if (!lastTodayOracleForecast) renderTodayOraclePanel();
      if (!currentProfile) {
        switchMainMenu('registro');
        return;
      }
      const c = lastTodayOracleForecast.calc;
      triggerAiPanel(
        e.currentTarget,
        $('oracleTodayNarrative'),
        'oracolo',
        () =>
          `MODALITÀ GIORNO DELL'ORACOLO per oggi ${c.dateIt} (età ${c.age}). Numeri finali già verificati (NON esporre aritmetica): Giorno universale=${c.universalDay.value}${c.universalDay.karmicDebt ? ' debito ' + c.universalDay.karmicDebt : ''}, Anno personale=${c.personalYear.value}, Mese personale=${c.personalMonth.value}${c.personalMonth.karmicDebt ? ' debito ' + c.personalMonth.karmicDebt : ''}, Giorno personale=${c.personalDay.value}${c.personalDay.karmicDebt ? ' debito ' + c.personalDay.karmicDebt : ''}. Arcano Guardiano: ${lastTodayOracleForecast.guardianCard?.name || ''}. Dammi la previsione netta dell'Oracolo per oggi.`,
        (reply) => {
          if (lastTodayOracleForecast) lastTodayOracleForecast.plainText = reply;
          refreshContextualTarot('registro');
        }
      );
    });

    $('btnAiRunCeltic')?.addEventListener('click', (e) => {
      syncCelticSlotsFromDom();
      const q = $('inputCelticQuestion').value.trim();
      if (q.length < 2) {
        const msg = 'Scrivi prima la Domanda o il contesto della situazione.';
        $('celticError').textContent = msg;
        $('celticError').classList.remove('hidden');
        showToast(msg, 'err');
        return;
      }
      if (celticSlotsState.some((s) => !s.id)) {
        const missingCount = celticSlotsState.filter((s) => !s.id).length;
        const msg = `Seleziona o estrai tutte le 10 carte della Croce Celtica (ne mancano ${missingCount}).`;
        $('celticError').textContent = msg;
        $('celticError').classList.remove('hidden');
        showToast(msg, 'err');
        return;
      }
      $('celticError').classList.add('hidden');
      $('celticOutputPanel').classList.remove('hidden');
      scrollToOpenedPane($('celticOutputPanel'));

      const cardsListText = celticSlotsState
        .map((s, idx) => {
          const card = findCardById(s.id);
          const pos = NescEngine.CELTIC_POSITIONS[idx];
          return `Carta ${pos.pos} (${pos.name}): ${card.name} (${card.element}, ${s.reversed ? 'Rovesciata' : 'Dritta'})`;
        })
        .join('\n');

      const expectedCeltic = celticSlotsState.map((s, idx) => ({
        pos: idx + 1,
        role: NescEngine.CELTIC_POSITIONS[idx]?.name,
        card: findCardById(s.id),
        reversed: Boolean(s.reversed)
      }));
      triggerAiPanel(
        e.currentTarget,
        $('celticNarrative'),
        'tarocchi',
        () => `Domanda / Contesto: ${q}\nConteggio esatto lame sul tavolo: 10\n\nSTESA ESATTA CROCE CELTICA (USA SOLO QUESTE 10 CARTE NELL'ORDINE INDICATO, VIETATO CITARNE O SOSTITUIRNE ALTRE):\n${cardsListText}`,
        (reply) => {
          const fullPlain = `Domanda / Contesto: ${q}\n${cardsListText}\n\n${reply}`;
          lastCelticResult = { plainText: fullPlain };
          refreshContextualTarot('tarocchi');
          setActiveCase('Croce Celtica AI', q, fullPlain);
          NescAuthSync.addHistoryEntry({
            type: 'tarocchi',
            title: q,
            question: q,
            slots: JSON.parse(JSON.stringify(celticSlotsState)),
            plainText: fullPlain,
            outputText: reply
          });
          renderHistoryList();
          saveCurrentDraftState();
        },
        { expectedCards: expectedCeltic }
      );
    });

    $('btnAiRunOracle')?.addEventListener('click', (e) => {
      const txt = $('inputOracleReadingText').value.trim();
      if (!currentProfile) {
        $('oracleError').textContent = "Compila prima Nome e Data in 'Identità'.";
        $('oracleError').classList.remove('hidden');
        return;
      }
      if (txt.length < 15) {
        $('oracleError').textContent = 'Incolla prima una lettura delle carte da incrociare.';
        $('oracleError').classList.remove('hidden');
        return;
      }
      $('oracleError').classList.add('hidden');
      const dStr = $('inputOracleDate').value || todayIso();
      const hor = parseInt($('inputOracleHorizon').value, 10) || 0;
      const precalc = NescEngine.buildOracleReading(currentProfile, txt, dStr, hor);
      lastOracleResult = precalc;
      if (window.NescCharts && $('inlineOracleTimeline')) {
        NescCharts.timeline($('inlineOracleTimeline'), buildOracleTimelineItems(precalc.timeline, currentProfile), `Calendario della Finestra (${precalc.horizonDays} giorni)`);
      }
      $('oracleOutputPanel').classList.remove('hidden');

      const calDigest = precalc.timeline
        .map((c) => `${c.dateIt}: GU=${c.universalDay.value}, AP=${c.personalYear.value}, MP=${c.personalMonth.value}, GP=${c.personalDay.value}${c.personalDay.karmicDebt ? '[' + c.personalDay.karmicDebt + ']' : ''}`)
        .join(' | ');

      triggerAiPanel(
        e.currentTarget,
        $('oracleNarrative'),
        'oracolo',
        () =>
          `MODALITÀ CON_LETTURA (ORACOLO). Data della lettura: ${precalc.anchorCalc.dateIt} (età ${precalc.anchorCalc.age}).\nCalendario pitagorico verificato per ${precalc.horizonDays} giorni (NON mostrare conti):\n${calDigest}\n\n--- INIZIO LETTURA ---\n${txt}\n--- FINE LETTURA ---`,
        (reply) => {
          lastOraclePlainText = reply;
          const cleanTitle = txt.split('\n')[0].slice(0, 75);
          setActiveCase('Oracolo AI', cleanTitle, reply);
          refreshContextualTarot('registro');
          NescAuthSync.addHistoryEntry({
            type: 'oracolo',
            title: cleanTitle,
            sourceReading: txt,
            readingDate: dStr,
            outputText: reply
          });
          renderHistoryList();
          saveCurrentDraftState();
        }
      );
    });

    $('btnAiRunPanel')?.addEventListener('click', (e) => {
      const dec = $('inputPanelDecision').value.trim();
      const ora = $('inputPanelOracleData').value.trim();
      const stance = $('selectPanelStance').value || 'balanced';
      if (ora.length < 10 && dec.length < 8) {
        $('panelError').textContent = "Carica prima il Caso Attivo oppure scrivi la decisione da sottoporre.";
        $('panelError').classList.remove('hidden');
        return;
      }
      $('panelError').classList.add('hidden');
      let basePanel = null;
      try {
        basePanel = NescEngine.buildAdvisoryPanelReview(currentProfile, ora, dec, activeAdvisorsList, stance);
      } catch (_) {}

      $('panelOutputCard').classList.remove('hidden');
      renderAiLoadingState($('panelReviewOutput'), 'Nesc AI sta convocando il Consiglio...');

      triggerAiPanel(
        e.currentTarget,
        null,
        'consiglio',
        () =>
          `Decisione / Dilemma: ${dec || 'Valutare la migliore azione concreta sulla base del responso dell’Oracolo qui sotto.'}\n\n--- DATI FORNITI DALL'ORACOLO ---\n${ora}\n--- FINE DATI ORACOLO ---`,
        (reply) => {
          const parsedVisual = parseAiPanelReplyToVisual(reply, activeAdvisorsList, basePanel);
          lastPanelResult = parsedVisual;
          renderPanelReviewVisual(parsedVisual, true);
          refreshContextualTarot('tavolo');
          setActiveCase('Consiglio AI', parsedVisual.decisionLine, reply);
          NescAuthSync.addHistoryEntry({
            type: 'consiglio',
            title: parsedVisual.decisionLine.slice(0, 80),
            decisionLine: dec || parsedVisual.decisionLine,
            sourceOracle: ora,
            outputText: reply
          });
          renderHistoryList();
          saveCurrentDraftState();
        },
        { advisors: activeAdvisorsList, stance }
      );
    });

    $('btnAiRunYear')?.addEventListener('click', (e) => {
      if (!currentProfile) {
        switchMainMenu('registro');
        return;
      }
      const age = Math.max(0, parseInt($('inputTargetAge').value, 10) || 0);
      const year = parseInt($('inputTargetYear').value, 10) || currentProfile.birth.year + age;
      const calc = NescEngine.calculateDateNumbers(currentProfile, `${year}-${String(currentProfile.birth.month).padStart(2, '0')}-${String(currentProfile.birth.day).padStart(2, '0')}`);
      triggerAiPanel(
        e.currentTarget,
        $('yearNarrative'),
        'nesc',
        () =>
          `MODALITÀ ANNO per età ${age}. Anno personale=${calc.personalYear.value}, Ciclo=${calc.activePhase.cycle.num.value}, Picco=${calc.activePhase.pinnacle.num.value}, Sfida=${calc.activePhase.challenge.value}. Niente aritmetica.`
      );
    });

    $('btnAiRunTactic')?.addEventListener('click', (e) => {
      if (!currentProfile) {
        switchMainMenu('registro');
        return;
      }
      const cat = $('inputTacticCategory').value;
      const goal = $('inputTacticGoal').value;
      const start = $('inputTacticStart').value;
      const end = $('inputTacticEnd').value;
      const triad = [$('card1Select')?.value || '', $('card2Select')?.value || '', $('card3Select')?.value || ''];
      const r = NescEngine.scanTacticalWindow(currentProfile, cat, goal, start, end, triad);
      renderTacticWaveAndPodium(r);
      const topInfo = r.topDates
        .map((d, i) => `Scelta ${i + 1}: ${d.dateIt} (Giorno personale ${d.calc.personalDay.value}, Universale ${d.calc.universalDay.value}, Arcano Guida ${d.arcana})`)
        .join('; ');
      const activeIds = triad.filter(Boolean);
      const expectedTactic = activeIds.map((id, idx) => ({ pos: idx + 1, card: findCardById(id), reversed: false })).filter((x) => x.card);
      const cardsPromptPart = activeIds.length ? `\n${formatBallisticAiUserPrompt(activeIds, cat, goal, start)}` : '';
      triggerAiPanel(
        e.currentTarget,
        $('tacticNarrative'),
        'nesc',
        () => `MODALITÀ FINESTRA TATTICA. Obiettivo: "${goal || cat}". Date migliori: ${topInfo}.${cardsPromptPart} Niente conti.`,
        (reply) => {
          if (activeIds.length && window.NescAuthSync?.addHistoryEntry) {
            NescAuthSync.addHistoryEntry({
              type: 'tarocchi',
              title: `[Finestra Tattica AI] ${goal || cat}`,
              question: goal || cat,
              slots: activeIds.map((id) => ({ id, reversed: false })),
              plainText: reply,
              outputText: reply
            });
            renderHistoryList();
          }
        },
        expectedTactic.length ? { expectedCards: expectedTactic } : {}
      );
    });


  /* ==========================================================================
     SINASTRIA A DUE, TAGLIO SECCO (1-2 LAME) & SLASH COMMANDS IN CHAT
     ========================================================================== */

  function populateSynastryProfilesSelect() {
    const sel = $('selectSynastrySavedProfile');
    if (!sel || !window.NescAuthSync) return;
    const list = NescAuthSync.loadSavedProfiles();
    sel.innerHTML =
      '<option value="">— Oppure inserisci dati a mano qui sotto —</option>' +
      list.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.fullName)} (${escapeHtml(p.birthDateStr.split('-').reverse().join('/'))})</option>`).join('');
  }
  window._nescPopulateSynastryProfilesSelect = populateSynastryProfilesSelect;

  function renderSynastryOrbitViz(profA, profB, res) {
    const host = $('synastryOrbitViz');
    if (!host || !profA || !profB || !res) return;
    const score = Number(res.score) || 55;
    const col = score >= 68 ? '#39ff88' : score < 48 ? '#ff4d6d' : '#ffc857';
    const sep = Math.round(((100 - score) / 100) * 34) + 12;
    const cxA = 120 - sep;
    const cxB = 120 + sep;
    host.innerHTML = `
      <div class="m3-surface-box" style="width:100%;display:flex;flex-direction:column;align-items:center;gap:0.35rem;border-color:${col}55;">
        <svg viewBox="0 0 240 120" width="236" height="118" style="max-width:100%;" aria-label="Sigillo Sinastria">
          <circle cx="${cxA}" cy="60" r="42" fill="rgba(0,240,255,0.10)" stroke="#00f0ff" stroke-width="1.6" stroke-dasharray="5 3" class="anim-spin-cw" style="transform-origin:${cxA}px 60px;"/>
          <circle cx="${cxB}" cy="60" r="42" fill="rgba(255,43,214,0.10)" stroke="#ff2bd6" stroke-width="1.6" stroke-dasharray="5 3" class="anim-spin-ccw" style="transform-origin:${cxB}px 60px;"/>
          <circle cx="120" cy="60" r="19" fill="${col}28" stroke="${col}" stroke-width="1.8" class="anim-pulse-core"/>
          <text x="120" y="64" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800" font-family="Roboto Mono, monospace">${score}%</text>
          <text x="${cxA}" y="114" text-anchor="middle" fill="#00f0ff" font-size="9" font-weight="700">${escapeHtml(profA.callName.slice(0, 12))}</text>
          <text x="${cxB}" y="114" text-anchor="middle" fill="#ff2bd6" font-size="9" font-weight="700">${escapeHtml(profB.callName.slice(0, 12))}</text>
        </svg>
      </div>
    `;
  }

  function runSynastryLocal() {
    const errEl = $('synastryError');
    if (errEl) errEl.classList.add('hidden');
    if (!currentProfile) {
      if (errEl) {
        errEl.textContent = 'Compila prima il tuo profilo principale in Pilastri & Verdetto.';
        errEl.classList.remove('hidden');
      }
      return;
    }
    const nameB = $('inputSynastryNameB')?.value.trim() || '';
    const dateB = $('inputSynastryDateB')?.value || '';
    try {
      const profB = NescEngine.buildProfile(nameB, dateB, '');
      const res = NescEngine.buildSynastryAnalysis(currentProfile, profB, todayIso());
      renderSynastryOrbitViz(currentProfile, profB, res);
      renderNescBlocks($('synastryNarrative'), res.blocks);
      $('synastryOutputPanel')?.classList.remove('hidden');
      setActiveCase('Incrocio a Due', `${currentProfile.callName} vs ${profB.callName}`, res.plainText);
      if (window.NescAuthSync?.addHistoryEntry) {
        NescAuthSync.addHistoryEntry({
          type: 'oracolo',
          title: `[Incrocio a Due] ${currentProfile.callName} vs ${profB.callName}`,
          question: `${currentProfile.callName} vs ${profB.callName}`,
          plainText: res.plainText,
          outputText: res.plainText
        });
        renderHistoryList();
      }
    } catch (err) {
      if (errEl) {
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
      }
    }
  }

  function buildQuickCutUi() {
    const host = $('quickCutSlotsHost');
    if (!host) return;
    const optionsHtml =
      '<option value="">— Scegli carta —</option>' +
      NescEngine.FULL_TAROT_DECK.map((c) => `<option value="${c.id}">${escapeHtml(c.displayName)}</option>`).join('');

    const labels = [
      { pos: 1, name: 'Il Nodo', role: 'Situazione reale al centro' },
      { pos: 2, name: 'Il Taglio (opzionale)', role: 'Contromossa o svolta secca' }
    ];

    host.innerHTML = labels
      .map(
        (p, idx) => `
      <div class="celtic-slot" id="qcSlot_${idx}">
        <div class="celtic-slot-thumb" id="qcThumb_${idx}" title="Tocca per ingrandire la carta">🗡️</div>
        <div class="celtic-slot-controls">
          <div class="celtic-slot-head">
            <span class="celtic-pos-title">${p.pos}. ${escapeHtml(p.name)}</span>
            <button type="button" class="rev-toggle-btn" data-qc-rev="${idx}">▲ Dritta</button>
          </div>
          <div class="celtic-pos-role">${escapeHtml(p.role)}</div>
          <select class="m3-input" id="qcSelect_${idx}" data-qc-idx="${idx}">
            ${optionsHtml}
          </select>
        </div>
      </div>`
      )
      .join('');

    host.querySelectorAll('select[data-qc-idx]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const idx = Number(sel.dataset.qcIdx);
        quickCutSlots[idx].id = sel.value;
        syncQuickCutSlotVisual(idx);
      });
    });

    host.querySelectorAll('button[data-qc-rev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.qcRev);
        quickCutSlots[idx].reversed = !quickCutSlots[idx].reversed;
        syncQuickCutSlotVisual(idx);
      });
    });

    for (let i = 0; i < 2; i++) {
      $(`qcThumb_${i}`)?.addEventListener('click', () => {
        const st = quickCutSlots[i];
        if (!st?.id) return;
        openArcanaDetailModal(findCardById(st.id), st.reversed, NescEngine.FULL_TAROT_DECK);
      });
    }
    renderLiveCardsHud('quickCutLiveHud', []);
    window.renderQuickCutRealTable = renderQuickCutRealTable;
    renderQuickCutRealTable();
  }

  function renderQuickCutRealTable() {
    const board = $('quickCutRealTableView');
    if (!board) return;
    if (!isQuickCutRealView) {
      board.classList.add('hidden');
      return;
    }
    board.classList.remove('hidden');
    const labels = ['Il Nodo', 'Il Taglio (opzionale)'];
    const cellsHtml = [0, 1]
      .map((idx) => {
        const st = quickCutSlots[idx] || { id: '', reversed: false };
        const card = st.id ? findCardById(st.id) : null;
        const art = card && window.NescTarotArt
          ? NescTarotArt.renderTarotCardSvg(card, Boolean(st.reversed))
          : `<span>${idx + 1}</span>`;
        const cap = card ? `${idx + 1}. ${card.name}${st.reversed ? ' (R)' : ''}` : `${idx + 1}. ${labels[idx]}`;
        return `<div class="sib-table-cell ${card ? 'nesc-card-flip-in' : ''}" data-qc-board-idx="${idx}">
          <div class="cc-slot-art">${art}</div>
          <div class="cc-slot-caption">${escapeHtml(cap)}</div>
        </div>`;
      })
      .join('');
    board.innerHTML = `<div class="sib-table-caption">Taglio Secco • 1. Il Nodo — 2. Il Taglio</div><div class="sib-table-canvas sib-layout-sibilla369"><div class="sib-table-row" style="--cols:2;">${cellsHtml}</div></div>`;
    if (!board.dataset.delegated) {
      board.dataset.delegated = '1';
      board.addEventListener('click', (e) => {
        const el = e.target.closest('[data-qc-board-idx]');
        if (!el) return;
        const idx = Number(el.dataset.qcBoardIdx);
        const st = quickCutSlots[idx];
        if (!st?.id) {
          if (isQuickCutRealView) $('btnToggleQuickCutView')?.click();
          const sel = $(`qcSelect_${idx}`);
          if (sel) {
            requestAnimationFrame(() => {
              sel.scrollIntoView({ behavior: 'auto', block: 'center' });
              sel.focus();
              try { sel.showPicker?.(); } catch (_) {}
            });
          }
          return;
        }
        const c = findCardById(st.id);
        if (c) openArcanaDetailModal(c, Boolean(st.reversed), NescEngine.FULL_TAROT_DECK);
      });
    }
  }

  function syncQuickCutSlotVisual(idx) {
    const slot = quickCutSlots[idx];
    const sel = $(`qcSelect_${idx}`);
    const thumb = $(`qcThumb_${idx}`);
    const btn = document.querySelector(`button[data-qc-rev="${idx}"]`);
    const cardBox = $(`qcSlot_${idx}`);

    if (sel) sel.value = slot.id || '';
    if (cardBox) cardBox.classList.toggle('is-reversed', Boolean(slot.reversed));
    if (btn) btn.textContent = slot.reversed ? '▼ Rev' : '▲ Dritta';

    if (slot.id && window.NescTarotArt && thumb) {
      const cardObj = findCardById(slot.id);
      thumb.innerHTML = NescTarotArt.renderTarotCardSvg(cardObj, slot.reversed);
      thumb.style.cursor = 'pointer';
    } else if (thumb) {
      thumb.innerHTML = '🗡️';
      thumb.style.cursor = 'default';
    }
    if (thumb) {
      replayAnimClass(thumb, 'nesc-card-flip');
    }
    const filled = quickCutSlots
      .map((s) => (s.id ? { card: findCardById(s.id), reversed: Boolean(s.reversed) } : null))
      .filter(Boolean);
    renderLiveCardsHud('quickCutLiveHud', filled);
    renderQuickCutRealTable();
    window.NescSibillaAndOlistica?.renderBallisticChronometer?.('quickCutChronoHud', filled);
    if (filled[0]) {
      mountContextualTarot('tarocchi', filled[0].card, 'Taglio Secco attivo', filled[0].reversed);
    }
  }

  function drawQuickCut(count) {
    const deck = [...NescEngine.FULL_TAROT_DECK];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    const allowRev = $('chkQuickCutReversed')?.checked ?? false;
    quickCutSlots = [
      { id: deck[0].id, reversed: allowRev ? Math.random() < 0.3 : false },
      count >= 2 ? { id: deck[1].id, reversed: allowRev ? Math.random() < 0.3 : false } : { id: '', reversed: false }
    ];
    syncQuickCutSlotVisual(0);
    syncQuickCutSlotVisual(1);
    triggerBoardVisualEffects($('quickCutRealTableView'), '.sib-table-cell .cc-slot-art');
    triggerBoardVisualEffects($('quickCutSlotsHost'), '.celtic-slot-thumb');
    $('quickCutOutputPanel')?.classList.add('hidden');
  }

  function syncQuickCutSlotsFromDom() {
    for (let i = 0; i < 2; i++) {
      const sel = $(`qcSelect_${i}`);
      const box = $(`qcSlot_${i}`);
      if (sel && sel.options.length > 1) {
        quickCutSlots[i] = {
          id: sel.value || '',
          reversed: box ? box.classList.contains('is-reversed') : Boolean(quickCutSlots[i]?.reversed)
        };
      }
    }
  }

  function runQuickCutLocal() {
    try {
      syncQuickCutSlotsFromDom();
      const q = $('inputQuickCutQuestion')?.value || '';
      const res = NescEngine.buildQuickCutReading(q, quickCutSlots);
      renderNescBlocks($('quickCutNarrative'), res.blocks);
      const expected = quickCutSlots
        .map((s, idx) => (s.id ? { pos: idx + 1, card: findCardById(s.id), reversed: Boolean(s.reversed) } : null))
        .filter((x) => x && x.card);
      renderLockedCardsBanner($('quickCutNarrative'), expected, 'Lame Taglio Secco');
      $('quickCutOutputPanel')?.classList.remove('hidden');
      setActiveCase('Taglio Secco', q || 'Estrazione rapida', res.plainText);
      if (window.NescAuthSync?.addHistoryEntry) {
        NescAuthSync.addHistoryEntry({
          type: 'tarocchi',
          title: `[Taglio Secco] ${q || 'Estrazione rapida'}`,
          question: q || 'Estrazione rapida',
          slots: expected.map((x) => ({ id: x.card.id, reversed: x.reversed })),
          plainText: res.plainText,
          outputText: res.plainText
        });
        renderHistoryList();
      }
    } catch (err) {
      showToast(err.message, 'err');
    }
  }

  async function executeChatSlashCommand(rawMsg) {
    const trimmed = rawMsg.trim();
    if (!trimmed.startsWith('/')) return false;

    const spaceIdx = trimmed.indexOf(' ');
    const cmd = (spaceIdx === -1 ? trimmed : trimmed.slice(0, spaceIdx)).toLowerCase();
    const arg = spaceIdx === -1 ? '' : trimmed.slice(spaceIdx + 1).trim();

    if (cmd === '/oggi') {
      if (!currentProfile) {
        appendChatMessage('nesc', 'Compila prima Identità per calcolare il tuo bollettino di oggi.');
        return true;
      }
      if (isAiModeActive()) {
        const c = NescEngine.calculateDateNumbers(currentProfile, todayIso());
        const reply = await callSealedAi(
          'nesc',
          `MODALITÀ GIORNO RAPIDA per oggi ${c.dateIt} (età ${c.age}). Numeri verificati (NO aritmetica): GU=${c.universalDay.value}, AP=${c.personalYear.value}, MP=${c.personalMonth.value}, GP=${c.personalDay.value}. Dammi un bollettino operativo secco di oggi in 4 righe.`
        );
        appendChatMessage('nesc', reply.replace(/^#{1,6}\s*/gm, ''));
        return true;
      }
      const r = NescEngine.buildDayReading(currentProfile, todayIso(), '');
      const compact = r.blocks.map((b) => `${b.title}: ${b.lines[0]}`).join('\n');
      appendChatMessage('nesc', `⚡ Bollettino rapido di oggi:\n\n${compact}`);
      return true;
    }

    if (cmd === '/casi') {
      const digest = buildActiveCasesContextDigest();
      if (!digest) {
        appendChatMessage('nesc', 'Nessun caso attivo o dossier aperto al momento. Lancia una lettura in qualsiasi modulo e apparirà qui.');
        return true;
      }
      appendChatMessage('nesc', `📌 Casi attivi e dossier aperti sul tavolo:\n\n${digest}`);
      return true;
    }

    if (cmd === '/taglio') {
      const cards = drawRandomTriadCards();
      const ids = cards.map((c) => c.id);
      const q = arg || 'Taglio rapido da chat';
      if (isAiModeActive()) {
        const promptBal = formatBallisticAiUserPrompt(ids, 'decisione', q, todayIso());
        const expectedChatCards = cards.map((c, idx) => ({ pos: idx + 1, card: c, reversed: false }));
        let aiReply = await callSealedAi('tarocchi_balistici', promptBal);
        aiReply = await verifyAndRepairAiCards(aiReply, expectedChatCards, (repairNote) =>
          callSealedAi('tarocchi_balistici', `${promptBal}${repairNote}`)
        );
        const cleanReply = aiReply.replace(/^#{1,6}\s*/gm, '');
        setActiveCase('Taglio Chat AI', q, cleanReply);
        if (window.NescAuthSync?.addHistoryEntry) {
          NescAuthSync.addHistoryEntry({
            type: 'tarocchi',
            title: `[Taglio Chat AI] ${q}`,
            question: q,
            slots: ids.map((id) => ({ id, reversed: false })),
            plainText: cleanReply,
            outputText: cleanReply
          });
          renderHistoryList();
        }
        appendChatMessage('nesc', `🃏 3 Lame estratte: ${cards.map((c) => c.displayName).join(' • ')}\n\n${cleanReply}`, { type: 'tarocchi', question: q });
        return true;
      }
      const res = NescEngine.buildBallisticTarotReading(ids, 'decisione', q, todayIso());
      setActiveCase('Taglio Chat', q, res.plainText);
      if (window.NescAuthSync?.addHistoryEntry) {
        NescAuthSync.addHistoryEntry({
          type: 'tarocchi',
          title: `[Taglio Chat] ${q}`,
          question: q,
          slots: ids.map((id) => ({ id, reversed: false })),
          plainText: res.plainText,
          outputText: res.plainText
        });
        renderHistoryList();
      }
      appendChatMessage('nesc', `🃏 3 Lame estratte: ${cards.map((c) => c.displayName).join(' • ')}\n\n${res.plainText}`, { type: 'tarocchi', question: q });
      return true;
    }

    if (cmd === '/rispondi') {
      if (!arg) {
        appendChatMessage('nesc', 'Incolla il testo dopo il comando, es.: /rispondi Ci sentiamo settimana prossima forse');
        return true;
      }
      if (isAiModeActive() && window.NescSessionPrompts) {
        const sysP = window.NescSessionPrompts.getPrompt('triage_messaggi', currentProfile);
        const aiReply = await executeDirectProviderCall(
          aiSettings.provider,
          aiSettings.apiKey,
          aiSettings.customModel || DEFAULT_MODELS[aiSettings.provider],
          sysP,
          `Testo/Chat da sezionare:\n${arg}`,
          2048,
          0.65
        );
        const cleanReply = sanitizeAiOutput(aiReply).replace(/^#{1,6}\s*/gm, '');
        setActiveCase('Specchio Messaggi (Chat AI)', arg.slice(0, 60), cleanReply);
        if (window.NescAuthSync?.addHistoryEntry) {
          NescAuthSync.addHistoryEntry({
            type: 'consiglio',
            title: `[Specchio Chat AI] ${arg.slice(0, 50)}`,
            question: arg,
            plainText: cleanReply,
            outputText: cleanReply
          });
          renderHistoryList();
        }
        appendChatMessage('nesc', cleanReply, { type: 'consiglio', question: arg });
        return true;
      }
      const lower = arg.toLowerCase();
      const angle = /(soldi|pagament|prezz|accord|contratt)/i.test(lower)
        ? 'Nodo economico/contrattuale: non concedere margini a voce.'
        : /(subito|urgente|adesso|entro oggi)/i.test(lower)
          ? 'Pressione temporale indotta per farti decidere senza verificare.'
          : 'Sondaggio del terreno / ambiguità strategica.';
      const reply =
        `🔍 Autopsia rapida: ${angle}\n\n` +
        `• Risposta glaciale: "Ricevuto. Verifico i dettagli e ti aggiorno io appena ho un quadro definitivo."\n` +
        `• Risposta strategica: "Per procedere mi servono punti fermi scritti su tempi e condizioni. Fammi sapere quando li hai."`;
      setActiveCase('Specchio Messaggi (Chat)', arg.slice(0, 60), reply);
      if (window.NescAuthSync?.addHistoryEntry) {
        NescAuthSync.addHistoryEntry({
          type: 'consiglio',
          title: `[Specchio Chat] ${arg.slice(0, 50)}`,
          question: arg,
          plainText: reply,
          outputText: reply
        });
        renderHistoryList();
      }
      appendChatMessage('nesc', reply, { type: 'consiglio', question: arg });
      return true;
    }

    appendChatMessage('nesc', 'Comandi disponibili: /oggi • /casi • /taglio [domanda] • /rispondi [messaggio]');
    return true;
  }

    let chatVoiceReplyPending = false;
    $('btnChatVoiceMic')?.addEventListener('click', () => {
      window.NescTavoloTactics?.startVoiceCapture?.({
        btn: $('btnChatVoiceMic'),
        idleLabel: '🎙️',
        focusEl: $('chatInput'),
        onResult: (spoken) => {
          const inp = $('chatInput');
          if (!inp) return;
          chatVoiceReplyPending = true;
          inp.value = spoken;
          $('chatForm')?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }
      });
    });

    $('chatForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = $('chatInput');
      const msg = input.value.trim();
      if (!msg) return;
      const shouldSpeakReply = chatVoiceReplyPending;
      chatVoiceReplyPending = false;
      input.value = '';
      appendChatMessage('user', msg);

      if (NescEngine.isPromptLeakAttempt(msg)) {
        appendChatMessage('nesc', NescEngine.getPromptRefusalReply(currentProfile?.callName));
        return;
      }

      if (await executeChatSlashCommand(msg)) {
        return;
      }

      if (aiSettings.mode === 'offline' || !currentProfile) {
        const offlineText = localChatFallback(msg);
        appendChatMessage('nesc', offlineText, { type: 'oracolo', question: msg });
        window.NescMemory?.extractFromChatTurn?.(msg, offlineText, chatConversationHistory);
        if (shouldSpeakReply) speakItalianText(offlineText);
        return;
      }

      const btn = $('btnSendChat');
      btn.disabled = true;
      btn.textContent = '...';
      const chatBox = $('chatMessages');
      let typingEl = null;
      if (chatBox) {
        typingEl = document.createElement('div');
        typingEl.className = 'nesc-chat-typing';
        typingEl.setAttribute('aria-label', 'Nesc sta elaborando');
        typingEl.innerHTML = '<span class="nesc-typing-dot"></span><span class="nesc-typing-dot"></span><span class="nesc-typing-dot"></span>';
        chatBox.appendChild(typingEl);
        chatBox.scrollTop = chatBox.scrollHeight;
      }
      try {
        const today = todayIso();
        const todayC = NescEngine.calculateDateNumbers(currentProfile, today);
        const moonNow = NescEngine.calculateMoonPhase ? NescEngine.calculateMoonPhase(today) : null;
        const oreNow = NescEngine.buildPlanetaryHours ? NescEngine.buildPlanetaryHours(currentProfile, today) : null;
        const pmNow = NescEngine.buildPlanetMoonSynthesis ? NescEngine.buildPlanetMoonSynthesis(currentProfile, today) : null;
        const bioNow = NescEngine.buildBiorhythms ? NescEngine.buildBiorhythms(currentProfile, today, 7) : null;
        const liveMetrics = [
          `Data: ${todayC.dateIt}`,
          `Età ${todayC.age}`,
          `AP ${todayC.personalYear.value}`,
          `MP ${todayC.personalMonth.value}`,
          `GP ${todayC.personalDay.value}`,
          moonNow ? `Luna: ${moonNow.phaseName} (${moonNow.illumination}%)` : '',
          pmNow?.dayPersonalPlanet ? `Pianeta GP: ${pmNow.dayPersonalPlanet.name} (${pmNow.resonance.label})` : '',
          oreNow?.currentSlot ? `Ora planetaria attuale: ${oreNow.currentSlot.planet.name} (${oreNow.currentSlot.label})` : '',
          bioNow?.today ? `Bioritmi oggi: Fisico ${bioNow.today.phys}%, Emotivo ${bioNow.today.emot}%, Mentale ${bioNow.today.ment}%` : ''
        ].filter(Boolean).join(' | ');

        const casesDigest = buildActiveCasesContextDigest(msg);
        const casesBlock = casesDigest
          ? `\n\n[CONTESTO CHAT UTENTE — MEMORIA PERSONALE E ARCHIVIO LETTURE]\n${casesDigest}\n[FINE CONTESTO CHAT]`
          : '';
        const recentHistory = chatConversationHistory
          .slice(-7, -1)
          .map((m) => `${m.role === 'user' ? currentProfile.callName : 'Nesc'}: ${m.text}`)
          .join('\n');
        const historyBlock = recentHistory ? `\n\n[CRONOLOGIA RECENTE CHAT]\n${recentHistory}\n[FINE CRONOLOGIA]` : '';
        const isAutopsia = chatSessionMode === 'autopsia';
        const enrichedMsg = isAutopsia
          ? `[Soggetto: ${currentProfile.callName}]${historyBlock}\nMessaggio di ${currentProfile.callName}: ${msg}`
          : `[CABINA DI REGIA LIVE: ${liveMetrics}]${casesBlock}${historyBlock}\nMessaggio di ${currentProfile.fullName} (${currentProfile.callName}): ${msg}`;
        const reply = await callSealedAi(isAutopsia ? 'autopsia' : 'chat', enrichedMsg);
        const cleanReply = reply.replace(/^#{1,6}\s*/gm, '');
        appendChatMessage('nesc', cleanReply, { type: isAutopsia ? 'consiglio' : 'oracolo', question: msg });
        window.NescMemory?.extractFromChatTurn?.(msg, cleanReply, chatConversationHistory);
        if (shouldSpeakReply) speakItalianText(cleanReply);
      } catch (err) {
        appendChatMessage('nesc', `Errore connessione AI: ${err.message}`);
      } finally {
        if (typingEl && typingEl.parentNode) typingEl.remove();
        btn.disabled = false;
        btn.textContent = 'Invia';
      }
    });

    // Croce Celtica Real Table toggle + initial HUD
    $('btnToggleCelticView')?.addEventListener('click', (e) => {
      isCelticRealView = !isCelticRealView;
      e.currentTarget.textContent = isCelticRealView ? '☰ Vista Lista Slot' : '⟁ Vista Tavolo Reale';
      $('celticCrossGridA')?.parentElement?.parentElement?.classList.toggle('hidden', isCelticRealView);
      renderCelticRealTableAndHud();
    });
    renderCelticRealTableAndHud();

    // Slash command quick chips in Chat
    document.querySelectorAll('[data-slash-cmd]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const cmd = chip.getAttribute('data-slash-cmd') || '';
        const inp = $('chatInput');
        if (!inp) return;
        inp.value = cmd;
        if (!cmd.endsWith(' ')) {
          $('chatForm')?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        } else {
          inp.focus();
        }
      });
    });

    // Sinastria a Due
    populateSynastryProfilesSelect();
    $('selectSynastrySavedProfile')?.addEventListener('change', (e) => {
      const id = e.target.value;
      if (!id || !window.NescAuthSync) return;
      const found = NescAuthSync.loadSavedProfiles().find((p) => p.id === id);
      if (found) {
        if ($('inputSynastryNameB')) $('inputSynastryNameB').value = found.fullName;
        if ($('inputSynastryDateB')) $('inputSynastryDateB').value = found.birthDateStr;
      }
    });
    $('btnRunSynastry')?.addEventListener('click', () => {
      if (isAiModeActive()) triggerDirectAi('btnAiRunSynastry');
      else runSynastryLocal();
    });
    $('btnTtsSynastry')?.addEventListener('click', (e) => {
      speakItalianText($('synastryNarrative')?.innerText || '', e.currentTarget);
    });
    $('btnSendSynastryToPanel')?.addEventListener('click', () => {
      sendOracleTextToPanel($('synastryNarrative')?.innerText || '');
    });
    $('btnAiRunSynastry')?.addEventListener('click', (e) => {
      if (!currentProfile) {
        switchMainMenu('registro');
        return;
      }
      const nameB = $('inputSynastryNameB')?.value.trim() || '';
      const dateB = $('inputSynastryDateB')?.value || '';
      let profB = null;
      try {
        profB = NescEngine.buildProfile(nameB, dateB, '');
      } catch (err) {
        if ($('synastryError')) {
          $('synastryError').textContent = err.message;
          $('synastryError').classList.remove('hidden');
        }
        return;
      }
      $('synastryError')?.classList.add('hidden');
      $('synastryOutputPanel')?.classList.remove('hidden');
      const baseRes = NescEngine.buildSynastryAnalysis(currentProfile, profB, todayIso());
      renderSynastryOrbitViz(currentProfile, profB, baseRes);
      triggerAiPanel(
        e.currentTarget,
        $('synastryNarrative'),
        'nesc',
        () =>
          `MODALITÀ SINASTRIA A DUE tra ${currentProfile.fullName} (Cammino ${currentProfile.lifePath.label}, Espressione ${currentProfile.nameData.expression.label}, Anima ${currentProfile.nameData.soul.label}) e ${profB.fullName} (nascita ${profB.birthDateIt}, Cammino ${profB.lifePath.label}, Espressione ${profB.nameData.expression.label}, Anima ${profB.nameData.soul.label}). Sintesi verificata: ${baseRes.plainText}. Dammi l'analisi chirurgica in 4 blocchi (🔗 Assi portanti & Leva di potere, ⚡ Compensazioni & Punti di attrito, 📅 Finestra congiunta 14 giorni, 🧭 Verdetto operativo a due) senza mai esporre i conti.`,
        (reply) => {
          setActiveCase('Incrocio a Due AI', `${currentProfile.callName} vs ${profB.callName}`, reply);
          if (window.NescAuthSync?.addHistoryEntry) {
            NescAuthSync.addHistoryEntry({
              type: 'oracolo',
              title: `[Incrocio a Due AI] ${currentProfile.callName} vs ${profB.callName}`,
              question: `${currentProfile.callName} vs ${profB.callName}`,
              plainText: reply,
              outputText: reply
            });
            renderHistoryList();
          }
        }
      );
    });

    // Taglio Secco (1-2 Lame)
    buildQuickCutUi();
    $('btnDrawQuickCut1')?.addEventListener('click', () => drawQuickCut(1));
    $('btnDrawQuickCut2')?.addEventListener('click', () => drawQuickCut(2));
    $('btnToggleQuickCutView')?.addEventListener('click', (e) => {
      isQuickCutRealView = !isQuickCutRealView;
      e.currentTarget.textContent = isQuickCutRealView ? '☰ Vista Lista Slot' : '⟁ Vista Tavolo Reale';
      $('quickCutSlotsHost')?.classList.toggle('hidden', isQuickCutRealView);
      renderQuickCutRealTable();
    });
    $('btnClearQuickCut')?.addEventListener('click', () => {
      quickCutSlots = [{ id: '', reversed: false }, { id: '', reversed: false }];
      syncQuickCutSlotVisual(0);
      syncQuickCutSlotVisual(1);
      renderQuickCutRealTable();
      $('quickCutOutputPanel')?.classList.add('hidden');
    });
    $('btnRunQuickCut')?.addEventListener('click', () => {
      if (isAiModeActive()) triggerDirectAi('btnAiRunQuickCut');
      else runQuickCutLocal();
    });
    $('btnTtsQuickCut')?.addEventListener('click', (e) => {
      speakItalianText($('quickCutNarrative')?.innerText || '', e.currentTarget);
    });
    $('btnSendQuickCutToOracle')?.addEventListener('click', () => {
      sendReadingTextToOracle($('quickCutNarrative')?.innerText || '');
    });
    $('btnAiRunQuickCut')?.addEventListener('click', (e) => {
      syncQuickCutSlotsFromDom();
      const filled = quickCutSlots
        .map((s) => (s.id ? { card: findCardById(s.id), reversed: Boolean(s.reversed) } : null))
        .filter(Boolean);
      if (!filled.length) {
        showToast('Pesca o seleziona almeno 1 carta.', 'err');
        return;
      }
      const q = $('inputQuickCutQuestion')?.value.trim() || 'Taglio secco di emergenza';
      const ids = filled.map((x) => x.card.id);
      const revFlags = filled.map((x) => Boolean(x.reversed));
      const expectedQuick = filled.map((x, idx) => ({ pos: idx + 1, card: x.card, reversed: Boolean(x.reversed) }));
      $('quickCutOutputPanel')?.classList.remove('hidden');
      triggerAiPanel(
        e.currentTarget,
        $('quickCutNarrative'),
        'tarocchi_balistici',
        () => formatBallisticAiUserPrompt(ids, 'decisione', q, todayIso(), revFlags),
        (reply) => {
          setActiveCase('Taglio Secco AI', q, reply);
          if (window.NescAuthSync?.addHistoryEntry) {
            NescAuthSync.addHistoryEntry({
              type: 'tarocchi',
              title: `[Taglio Secco AI] ${q || 'Estrazione rapida'}`,
              question: q || 'Estrazione rapida',
              slots: expectedQuick.map((x) => ({ id: x.card.id, reversed: x.reversed })),
              plainText: reply,
              outputText: reply
            });
            renderHistoryList();
          }
        },
        { expectedCards: expectedQuick }
      );
    });

    window.NescBridge = {
      setLameDeckMode,
      renderSibillaDetailBar,
      triggerGlitch: (el) => triggerGlitchBurst(el),
      replayAnim: (el, cls) => replayAnimClass(el, cls),
      triggerBoardEffects: (boardEl, sel) => triggerBoardVisualEffects(boardEl, sel),
      saveDossier: (entry) => {
        if (!window.NescAuthSync?.addHistoryEntry || !entry) return;
        NescAuthSync.addHistoryEntry(entry);
        renderHistoryList();
      },
      renderCardsHud: renderLiveCardsHud,
      renderLockedCardsBanner,
      toast: showToast,
      haptic: (ms) => triggerHapticTap(ms),
      getProfile: () => currentProfile,
      getAppPrefs: () => ({ ...appPrefs }),
      scrollToPane: (el) => scrollToOpenedPane(el),
      isAiActive: () => isAiModeActive(),
      triggerAi: (btnId) => triggerDirectAi(btnId),
      setActiveCase: (src, title, txt) => setActiveCase(src, title, txt),
      sendToOracle: (txt) => sendReadingTextToOracle(txt),
      sendToPanel: (txt) => sendOracleTextToPanel(txt),
      speak: (txt, btnEl) => speakItalianText(txt, btnEl),
      haltAudio: () => stopSpeech(),
      getItalianVoices: () => cachedItalianVoices,
      speakSegment: async (txt, opts = {}) => {
        const clean = cleanTextForSpeech(txt);
        if (!clean) return;
        const rateVal = Number(opts.rate) || Number(ttsPrefs.rate) || 1.0;
        const pitchVal = Number(opts.pitch) || 1.0;
        if (
          ttsPrefs.voiceUri === 'openai_neural' &&
          aiSettings.mode === 'byok' &&
          aiSettings.provider === 'openai' &&
          aiSettings.apiKey
        ) {
          const res = await fetch('https://api.openai.com/v1/audio/speech', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aiSettings.apiKey}` },
            body: JSON.stringify({ model: 'tts-1', voice: opts.openaiVoice || 'onyx', input: clean.slice(0, 4000), speed: rateVal })
          });
          if (res.ok) {
            const url = URL.createObjectURL(await res.blob());
            activeNeuralUrl = url;
            await new Promise((resolve) => {
              const audio = new Audio(url);
              activeNeuralAudio = audio;
              audio.onended = resolve;
              audio.onerror = resolve;
              audio.play().catch(resolve);
            });
            return;
          }
        }
        const nativeTts = getNativeTtsPlugin();
        if (nativeTts) {
          const speakOpts = { text: clean, lang: 'it-IT', rate: rateVal, pitch: pitchVal, volume: 1.0, category: 'playback' };
          if (typeof opts.voiceIndex === 'number') speakOpts.voice = opts.voiceIndex;
          await nativeTts.speak(speakOpts);
          return;
        }
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          await new Promise((resolve) => {
            try { window.speechSynthesis.resume(); } catch (_) {}
            const u = new SpeechSynthesisUtterance(clean);
            u.lang = 'it-IT';
            u.rate = rateVal;
            u.pitch = pitchVal;
            const vObj = typeof opts.voiceIndex === 'number' ? cachedItalianVoices[opts.voiceIndex] : null;
            if (vObj?.rawVoice) {
              u.voice = vObj.rawVoice;
            }
            let done = false;
            const finish = () => {
              if (done) return;
              done = true;
              clearTimeout(safetyTimer);
              resolve();
            };
            const safetyTimer = setTimeout(finish, Math.max(8000, clean.length * 110));
            u.onend = finish;
            u.onerror = finish;
            window.speechSynthesis.speak(u);
          });
        }
      },
      callAiRaw: async (sysPrompt, userPrompt, temp = 0.72) => {
        if (!isAiModeActive()) throw new Error('AI offline');
        if (aiSettings.mode === 'cloud') {
          const res = await fetch(aiSettings.cloudUrl || '/api/nesc', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(aiSettings.cloudToken ? { 'x-nesc-token': aiSettings.cloudToken.trim() } : {})
            },
            body: JSON.stringify({
              kind: 'custom_module',
              customSystemPrompt: sysPrompt,
              userPrompt,
              temperature: temp
            })
          });
          if (!res.ok) throw new Error(`Server Cloud (${res.status})`);
          const data = await res.json();
          return sanitizeAiOutput(data.reply);
        }
        return sanitizeAiOutput(
          await executeDirectProviderCall(
            aiSettings.provider,
            aiSettings.apiKey,
            aiSettings.customModel || DEFAULT_MODELS[aiSettings.provider],
            sysPrompt,
            userPrompt,
            2048,
            temp
          )
        );
      },
      renderText: (el, txt) => renderPlainAiText(el, txt),
      openCardModal: (cardObj, rev, listOverride) => openArcanaDetailModal(cardObj, Boolean(rev), listOverride),
      refreshCard: (menuId, hintText, explicitCardId, reversed = false, reason = '') => {
        const targetMenu = menuId === 'guerra' ? 'guerra' : (MENU_ALIASES[menuId] ? MENU_ALIASES[menuId][0] : menuId);
        if (!targetMenu || targetMenu === 'registro') return;
        if (explicitCardId) {
          mountContextualTarot(targetMenu, findCardById(explicitCardId), reason, Boolean(reversed));
          return;
        }
        const txt = String(hintText || '').trim();
        if (!txt) {
          refreshContextualTarot(targetMenu);
          return;
        }
        const found = detectCardInText78(txt, activeContextualCard[targetMenu]?.id || 'M01');
        if (found.matched) {
          mountContextualTarot(targetMenu, found.card, reason || 'Arcano rilevato dal testo', found.reversed);
        } else {
          const majors = NescEngine.FULL_TAROT_DECK.filter((c) => c.isMajor);
          let h = 0;
          for (let i = 0; i < txt.length; i++) h = (h * 31 + txt.charCodeAt(i)) >>> 0;
          mountContextualTarot(targetMenu, majors[h % majors.length], reason || 'Arcano calibrato sull’interazione', false);
        }
      },
      runCustomAi: async (btnEl, targetEl, customSysPrompt, userPrompt, temp = 0.72, rawCode = false, onComplete = null, expectedCards = null) => {
        if (aiSettings.mode === 'offline') {
          switchMainMenu('aikeys');
          showAiTestFeedback('Inserisci la tua chiave AI personale per attivare Nesc AI.', false);
          return;
        }
        const orig = btnEl.textContent;
        btnEl.disabled = true;
        btnEl.textContent = 'Nesc AI...';
        if (targetEl && !rawCode) renderAiLoadingState(targetEl);
        const effSysPrompt = customSysPrompt;
        const execCall = async (promptStr) => {
          if (aiSettings.mode === 'cloud') {
            const res = await fetch(aiSettings.cloudUrl || '/api/nesc', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                ...(aiSettings.cloudToken ? { 'x-nesc-token': aiSettings.cloudToken.trim() } : {})
              },
              body: JSON.stringify({
                kind: 'custom_module',
                customSystemPrompt: customSysPrompt,
                userPrompt: promptStr,
                temperature: temp
              })
            });
            if (!res.ok) throw new Error(`Server Cloud (${res.status})`);
            const data = await res.json();
            return sanitizeAiOutput(data.reply);
          }
          return sanitizeAiOutput(
            await executeDirectProviderCall(
              aiSettings.provider,
              aiSettings.apiKey,
              aiSettings.customModel || DEFAULT_MODELS[aiSettings.provider],
              effSysPrompt,
              promptStr,
              4096,
              temp
            )
          );
        };
        try {
          let reply = await execCall(userPrompt);
          if (!rawCode && Array.isArray(expectedCards) && expectedCards.length) {
            reply = await verifyAndRepairAiCards(reply, expectedCards, (repairNote) =>
              execCall(`${userPrompt}${repairNote}`)
            );
          }
          if (targetEl) {
            if (rawCode) targetEl.textContent = reply.replace(/^```xml\s*|```$/gim, '').trim();
            else {
              renderPlainAiText(targetEl, reply);
              if (Array.isArray(expectedCards) && expectedCards.length) {
                renderLockedCardsBanner(targetEl, expectedCards);
              }
            }
          }
          if (typeof onComplete === 'function') onComplete(reply);
        } catch (err) {
          showToast(`Errore Nesc AI: ${err.message}`, 'err');
        } finally {
          const isLive = isAiModeActive();
          btnEl.textContent = isLive ? 'Nesc AI ✓' : orig;
          btnEl.disabled = isLive && AI_BUTTON_IDS.includes(btnEl.id);
        }
      }
    };

    window.NescArcanaPro?.init();
    window.NescRadarTriage?.init();
    window.NescWarRoom?.init();
    window.NescSibillaAndOlistica?.init();
    window.NescPitagoricaMap?.init();
    window.NescAudioOverview?.init();

    let chatSessionMode = 'chat';
    document.querySelectorAll('[data-chat-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        chatSessionMode = btn.getAttribute('data-chat-mode') === 'autopsia' ? 'autopsia' : 'chat';
        document.querySelectorAll('[data-chat-mode]').forEach((b) => {
          b.classList.toggle('m3-btn-tonal', b === btn);
          b.classList.toggle('m3-btn-outlined', b !== btn);
        });
        $('btnStartAutopsiaCp1')?.classList.toggle('hidden', chatSessionMode !== 'autopsia');
        showToast(
          chatSessionMode === 'autopsia'
            ? 'Modalità Autopsia 5 Checkpoint attivata (premi Inizia Checkpoint 1 o scrivi).'
            : 'Modalità Linea Diretta Nesc attivata.',
          'ok'
        );
      });
    });
    $('btnStartAutopsiaCp1')?.addEventListener('click', () => {
      const inp = $('chatInput');
      if (inp) {
        inp.value = 'Inizializza la sessione e apri il Checkpoint 1.';
        $('chatForm')?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
    });
    $('btnClearChat')?.addEventListener('click', () => {
      chatConversationHistory.length = 0;
      const box = $('chatMessages');
      if (box) {
        box.innerHTML = `<div class="chat-msg nesc"><div class="chat-sender">Nesc</div><div class="chat-body">Nuova sessione pronta. Scrivimi una data ("oggi", "domani"), fammi una domanda diretta sui tuoi numeri o attiva Autopsia 5 Checkpoint.</div></div>`;
      }
      showToast('Chat azzerata.', 'ok');
    });

    // Quick UX enhancements: Dominio presets/copy, Specchio Messaggi chips/copy, Sogni chips, Matrice link, Olistica 60s timer
    document.querySelectorAll('[data-dom-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-dom-preset') || '';
        if ($('inputDominioGoal')) $('inputDominioGoal').value = val;
      });
    });
    document.querySelectorAll('[data-msg-ctx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-msg-ctx') || '';
        if ($('inputTriageMsgContext')) $('inputTriageMsgContext').value = val;
      });
    });
    document.querySelectorAll('[data-dream-sym]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sym = btn.getAttribute('data-dream-sym') || '';
        const ta = $('inputDreamText');
        if (ta && sym) {
          ta.value = ta.value.trim() ? `${ta.value.trim()}, ${sym}` : sym;
          ta.focus();
        }
      });
    });
    const copyNarrativeToClip = async (elId, msg) => {
      const txt = ($(elId)?.innerText || '').trim();
      if (!txt) { showToast('Nulla da copiare.', 'err'); return; }
      try {
        await navigator.clipboard.writeText(txt);
        showToast(msg || 'Copiato negli appunti.', 'ok');
      } catch (_) {
        showToast('Copia non disponibile su questo dispositivo.', 'err');
      }
    };
    $('btnCopyDominio')?.addEventListener('click', () => copyNarrativeToClip('dominioNarrative', 'Strategia copiata.'));
    $('btnCopyMsgTriage')?.addEventListener('click', () => copyNarrativeToClip('msgTriageNarrative', 'Analisi messaggio copiata.'));
    $('btnMatriceToPitagorica')?.addEventListener('click', () => {
      switchSubTab($('menu-registro'), 'reg-mappa-pitagorica', true);
      window.NescPitagoricaMap?.refresh?.();
    });

    let olisticaBreathRaf = null;
    let tratakaTimer = null;
    let burnoutTimer = null;

    const stopOlisticaBreath = (completed = false) => {
      if (olisticaBreathRaf) {
        cancelAnimationFrame(olisticaBreathRaf);
        olisticaBreathRaf = null;
      }
      const b = $('btnStartOlisticaBreath');
      if (b) b.textContent = '▶ Reset 60s';
      const v = $('olisticaBreathViz');
      if (v) { v.classList.add('hidden'); v.innerHTML = ''; }
      const s = $('olisticaBreathStatus');
      if (s) {
        s.textContent = completed
          ? '✓ Reset 60s completato. Sistema nervoso stabilizzato.'
          : 'Inspira 4s • Trattieni 4s • Espira 4s • Pausa 4s';
      }
    };

    const stopOlisticaTrataka = () => {
      if (tratakaTimer) {
        clearInterval(tratakaTimer);
        tratakaTimer = null;
      }
      const b = $('btnStartOlisticaTrataka');
      if (b) b.textContent = '👁️ Punto Fisso 45s';
      const h = $('olisticaTratakaViz');
      if (h) { h.classList.add('hidden'); h.innerHTML = ''; }
    };

    const stopOlisticaBurnout = () => {
      if (burnoutTimer) {
        clearInterval(burnoutTimer);
        burnoutTimer = null;
      }
      const b = $('btnStartOlisticaBurnout');
      if (b) b.textContent = '⚡ Anti-Burnout 3m';
      const h = $('olisticaBurnoutViz');
      if (h) { h.classList.add('hidden'); h.innerHTML = ''; }
    };

    $('btnStartOlisticaBreath')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const statusEl = $('olisticaBreathStatus');
      const vizEl = $('olisticaBreathViz');
      if (olisticaBreathRaf) {
        stopOlisticaBreath(false);
        return;
      }
      stopOlisticaTrataka();
      stopOlisticaBurnout();

      if (vizEl) {
        vizEl.classList.remove('hidden');
        vizEl.innerHTML = `
          <svg viewBox="0 0 200 200" width="206" height="206" style="max-width:100%;user-select:none;" aria-label="Sigillo respiratorio 4-4-4-4">
            <rect x="30" y="30" width="140" height="140" rx="12" fill="rgba(6,8,16,0.55)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5" />
            <text x="100" y="20" text-anchor="middle" fill="#ffc857" font-size="8.5" font-family="Roboto Mono, monospace">TRATTIENI →</text>
            <text x="100" y="190" text-anchor="middle" fill="#8b95a8" font-size="8.5" font-family="Roboto Mono, monospace">← PAUSA</text>
            <text x="16" y="100" text-anchor="middle" fill="#00f0ff" font-size="8.5" font-family="Roboto Mono, monospace" transform="rotate(-90 16 100)">INSPIRA →</text>
            <text x="184" y="100" text-anchor="middle" fill="#ff2bd6" font-size="8.5" font-family="Roboto Mono, monospace" transform="rotate(90 184 100)">ESPIRA →</text>
            <circle id="breathSigilOuter" cx="100" cy="100" r="24" fill="rgba(0,240,255,0.14)" stroke="#00f0ff" stroke-width="2" />
            <polygon id="breathSigilDiamond" points="100,76 124,100 100,124 76,100" fill="none" stroke="#00f0ff" stroke-width="1.2" opacity="0.7" />
            <text id="breathCenterNum" x="100" y="106" text-anchor="middle" fill="#ffffff" font-size="24" font-weight="800" font-family="Roboto Mono, monospace">4</text>
            <circle id="breathBoxDot" cx="30" cy="170" r="6" fill="#00f0ff" stroke="#ffffff" stroke-width="1.5" />
          </svg>
          <div style="width:100%;max-width:240px;">
            <div style="display:flex;justify-content:space-between;font-size:0.74rem;margin-bottom:0.25rem;">
              <span id="breathPhaseTitle" style="font-weight:700;color:#00f0ff;">🌬️ INSPIRA</span>
              <span id="breathTimeLeft" style="font-family:'Roboto Mono',monospace;">60s</span>
            </div>
            <div style="height:5px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;">
              <div id="breathProgBar" style="height:100%;width:0%;background:#00f0ff;transition:background 0.2s ease;"></div>
            </div>
          </div>
        `;
      }

      btn.textContent = '⏹ Ferma Reset';
      const totalMs = 60000;
      const startTs = performance.now();
      let lastPhaseIdx = -1;
      const phaseMeta = [
        { name: '🌬️ INSPIRA', short: 'Inspira lento', col: '#00f0ff' },
        { name: '⏸️ TRATTIENI', short: 'Trattieni', col: '#ffc857' },
        { name: '😮‍💨 ESPIRA', short: 'Espira lento', col: '#ff2bd6' },
        { name: '⏸️ PAUSA', short: 'Pausa vuota', col: '#8b95a8' }
      ];

      const frame = (now) => {
        const elapsedMs = now - startTs;
        if (elapsedMs >= totalMs) {
          triggerHapticTap(30);
          stopOlisticaBreath(true);
          return;
        }
        const secLeft = Math.ceil((totalMs - elapsedMs) / 1000);
        const cycleMs = elapsedMs % 16000;
        const pIdx = Math.floor(cycleMs / 4000);
        const pFrac = (cycleMs % 4000) / 4000;
        const pSec = Math.max(1, 4 - Math.floor((cycleMs % 4000) / 1000));
        const meta = phaseMeta[pIdx];

        if (pIdx !== lastPhaseIdx) {
          lastPhaseIdx = pIdx;
          triggerHapticTap(20);
        }

        // Box dot position along 140x140 square (30..170)
        let dx = 30, dy = 170;
        if (pIdx === 0) { dx = 30; dy = 170 - pFrac * 140; }
        else if (pIdx === 1) { dx = 30 + pFrac * 140; dy = 30; }
        else if (pIdx === 2) { dx = 170; dy = 30 + pFrac * 140; }
        else { dx = 170 - pFrac * 140; dy = 170; }

        // Inner sigil radius: 18 (empty) -> 44 (full)
        let r = 18;
        if (pIdx === 0) r = 18 + pFrac * 26;
        else if (pIdx === 1) r = 44;
        else if (pIdx === 2) r = 44 - pFrac * 26;
        else r = 18;

        const sigOuter = $('breathSigilOuter');
        const sigDia = $('breathSigilDiamond');
        const cNum = $('breathCenterNum');
        const dot = $('breathBoxDot');
        const pTitle = $('breathPhaseTitle');
        const tLeft = $('breathTimeLeft');
        const pBar = $('breathProgBar');

        if (sigOuter) {
          sigOuter.setAttribute('r', r.toFixed(1));
          sigOuter.setAttribute('stroke', meta.col);
          sigOuter.setAttribute('fill', `${meta.col}24`);
        }
        if (sigDia) {
          const dr = r * 1.12;
          sigDia.setAttribute('points', `100,${(100 - dr).toFixed(1)} ${(100 + dr).toFixed(1)},100 100,${(100 + dr).toFixed(1)} ${(100 - dr).toFixed(1)},100`);
          sigDia.setAttribute('stroke', meta.col);
        }
        if (cNum) cNum.textContent = String(pSec);
        if (dot) {
          dot.setAttribute('cx', dx.toFixed(1));
          dot.setAttribute('cy', dy.toFixed(1));
          dot.setAttribute('fill', meta.col);
        }
        if (pTitle) {
          pTitle.textContent = meta.name;
          pTitle.style.color = meta.col;
        }
        if (tLeft) tLeft.textContent = `${secLeft}s`;
        if (pBar) {
          pBar.style.width = `${Math.min(100, (elapsedMs / totalMs) * 100).toFixed(1)}%`;
          pBar.style.background = meta.col;
        }
        if (statusEl) {
          statusEl.innerHTML = `<strong style="color:${meta.col};">${meta.short} (${pSec}s)</strong> • Mancano <strong>${secLeft}s</strong>`;
        }
        olisticaBreathRaf = requestAnimationFrame(frame);
      };

      olisticaBreathRaf = requestAnimationFrame(frame);
    });

    // 2. Check-in Somatico Live (Diagnosi + Esercizio Consigliato Animato)
    const updateOlisticaCoreUi = () => {
      const t = Number($('olisticaTensionSlider')?.value || 5);
      const c = Number($('olisticaClaritySlider')?.value || 5);
      if ($('olisticaTensionVal')) $('olisticaTensionVal').textContent = String(t);
      if ($('olisticaClarityVal')) $('olisticaClarityVal').textContent = String(c);

      let rec;
      if (t >= 7) {
        rec = {
          col: '#ff4d6d',
          title: '⚠️ Cortisolo Alto / Sovraccarico',
          desc: 'Scarica subito il sistema nervoso: esegui 60s di Respiro 4-4-4-4 abbinato a 432 Hz.',
          actionLabel: '▶ Avvia Reset 60s + 432 Hz',
          actionType: 'breath432',
          svg: `<svg viewBox="0 0 44 44" width="42" height="42"><circle cx="22" cy="22" r="16" fill="none" stroke="#ff4d6d" stroke-width="1.5" stroke-dasharray="4 3" class="anim-spin-cw"/><circle cx="22" cy="22" r="8" fill="#ff4d6d33" stroke="#ff4d6d" stroke-width="1.5" class="anim-pulse-core"/></svg>`
        };
      } else if (c <= 4) {
        rec = {
          col: '#ffc857',
          title: '🌫️ Nebbia Cognitiva / Calo Focus',
          desc: 'Riattiva la corteccia e stacca gli occhi: fai 45s di Punto Fisso + Binaurale Beta 18 Hz.',
          actionLabel: '👁️ Avvia Punto Fisso + Beta 18 Hz',
          actionType: 'tratakaBeta',
          svg: `<svg viewBox="0 0 44 44" width="42" height="42"><circle cx="22" cy="22" r="16" fill="none" stroke="#ffc857" stroke-width="1.5" class="anim-spin-ccw" stroke-dasharray="6 4"/><circle cx="22" cy="22" r="5" fill="#ffc857" class="anim-pulse-core"/></svg>`
        };
      } else if (t <= 4 && c >= 7) {
        rec = {
          col: '#39ff88',
          title: '🟢 Assetto Ottimale / Flusso',
          desc: 'Sistema pulito e centrato: mantieni il focus profondo con Binaurale Alpha 10 Hz.',
          actionLabel: '🎧 Avvia Alpha 10 Hz',
          actionType: 'alpha10',
          svg: `<svg viewBox="0 0 44 44" width="42" height="42"><polygon points="22,6 36,22 22,38 8,22" fill="none" stroke="#39ff88" stroke-width="1.5" class="anim-spin-cw"/><circle cx="22" cy="22" r="5" fill="#39ff88" class="anim-pulse-core"/></svg>`
        };
      } else {
        rec = {
          col: '#00f0ff',
          title: '⚖️ Equilibrio Medio / Prevenzione',
          desc: 'Sciogli collo, spalle e respiro prima di accumulare fatica: esegui la sequenza Anti-Burnout 3m.',
          actionLabel: '⚡ Avvia Anti-Burnout 3m',
          actionType: 'burnout',
          svg: `<svg viewBox="0 0 44 44" width="42" height="42"><circle cx="22" cy="22" r="15" fill="none" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5 3" class="anim-spin-cw"/><path d="M14 22h16M22 14v16" stroke="#00f0ff" stroke-width="1.6" class="anim-pulse-core"/></svg>`
        };
      }

      const dot = $('olisticaBioCoreDot');
      const ring = $('olisticaBioRing');
      if (dot) {
        dot.setAttribute('fill', rec.col);
        dot.setAttribute('r', String(4 + Math.round(t * 0.45)));
      }
      if (ring) ring.setAttribute('stroke', rec.col);
      if ($('olisticaCheckinDelta')) {
        $('olisticaCheckinDelta').innerHTML = `<strong style="color:${rec.col};">${rec.title}</strong>`;
      }

      const adviceBox = $('olisticaLiveAdviceBox');
      if (adviceBox) {
        adviceBox.style.borderLeft = `3px solid ${rec.col}`;
        adviceBox.innerHTML = `
          <div style="display:flex;align-items:center;gap:0.65rem;">
            <div style="flex-shrink:0;">${rec.svg}</div>
            <div style="flex:1;">
              <div style="font-size:0.82rem;line-height:1.4;margin-bottom:0.45rem;">${rec.desc}</div>
              <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnOlisticaRecommendedRun">${rec.actionLabel}</button>
            </div>
          </div>
        `;
        adviceBox.querySelector('#btnOlisticaRecommendedRun')?.addEventListener('click', () => {
          const startFreqIfStopped = (modeVal) => {
            if ($('selectFocusFreqMode')) $('selectFocusFreqMode').value = modeVal;
            if ($('btnToggleFocusAudio')?.textContent?.includes('Avvia')) $('btnToggleFocusAudio')?.click();
          };
          if (rec.actionType === 'breath432') {
            startFreqIfStopped('432');
            if (!olisticaBreathRaf) $('btnStartOlisticaBreath')?.click();
          } else if (rec.actionType === 'tratakaBeta') {
            startFreqIfStopped('beta18');
            if (!tratakaTimer) $('btnStartOlisticaTrataka')?.click();
          } else if (rec.actionType === 'alpha10') {
            startFreqIfStopped('alpha10');
          } else {
            if (!burnoutTimer) $('btnStartOlisticaBurnout')?.click();
          }
        });
      }
    };
    $('olisticaTensionSlider')?.addEventListener('input', updateOlisticaCoreUi);
    $('olisticaClaritySlider')?.addEventListener('input', updateOlisticaCoreUi);
    updateOlisticaCoreUi();

    // 3. Punto Fisso Visivo (Trataka Digitale 45s)
    $('btnStartOlisticaTrataka')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const host = $('olisticaTratakaViz');
      if (tratakaTimer) {
        stopOlisticaTrataka();
        return;
      }
      stopOlisticaBreath(false);
      stopOlisticaBurnout();
      if (host) {
        host.classList.remove('hidden');
        host.innerHTML = `
          <svg viewBox="0 0 180 180" width="176" height="176" aria-label="Punto fisso visivo">
            <circle cx="90" cy="90" r="72" fill="none" stroke="rgba(0,240,255,0.22)" stroke-width="1.2" stroke-dasharray="6 4" class="anim-spin-cw"/>
            <circle cx="90" cy="90" r="46" fill="none" stroke="rgba(184,164,255,0.3)" stroke-width="1.2" stroke-dasharray="3 4" class="anim-spin-ccw"/>
            <circle cx="90" cy="90" r="14" fill="rgba(0,240,255,0.18)" stroke="#00f0ff" stroke-width="1.5" class="anim-pulse-core"/>
            <circle cx="90" cy="90" r="4.5" fill="#ffffff" />
          </svg>
          <div id="tratakaTimeTxt" class="m3-helper-text" style="text-align:center;">Fissa il punto bianco al centro senza forzare gli occhi • <strong>45s</strong></div>
        `;
      }
      let sec = 45;
      btn.textContent = '⏹ Ferma Punto Fisso';
      tratakaTimer = setInterval(() => {
        sec -= 1;
        if (sec <= 0) {
          stopOlisticaTrataka();
          triggerHapticTap(25);
          showToast('Decompressione visiva 45s completata.', 'ok');
          return;
        }
        const txt = $('tratakaTimeTxt');
        if (txt) txt.innerHTML = `Fissa il punto bianco al centro • <strong>${sec}s</strong>`;
      }, 1000);
    });

    // 4. Sequenza Guidata Anti-Burnout 3 Minuti
    $('btnStartOlisticaBurnout')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const host = $('olisticaBurnoutViz');
      if (burnoutTimer) {
        stopOlisticaBurnout();
        return;
      }
      stopOlisticaBreath(false);
      stopOlisticaTrataka();
      let secLeft = 180;
      btn.textContent = '⏹ Ferma 3m';
      const renderStep = () => {
        if (!host) return;
        const elapsed = 180 - secLeft;
        const step = elapsed < 60 ? 1 : elapsed < 120 ? 2 : 3;
        const stepSec = 60 - (elapsed % 60);
        const pct = Math.round((elapsed / 180) * 100);
        const stepInfo = step === 1
          ? { title: 'Step 1/3 • Respiro 4-4-4-4', desc: 'Inspira 4s • Trattieni 4s • Espira 4s • Pausa 4s per abbassare il cortisolo.', col: '#00f0ff' }
          : step === 2
            ? { title: 'Step 2/3 • Sblocco Collo, Spalle & Occhi', desc: elapsed < 80 ? 'Abbassa le spalle lontano dalle orecchie e sciogli la mandibola.' : elapsed < 100 ? 'Ruota lentamente il collo a destra e sinistra (senza forzare).' : 'Guarda un punto lontano oltre lo schermo per 20 secondi.', col: '#ffc857' }
            : { title: 'Step 3/3 • Centratura 528 Hz', desc: 'Mantieni la postura dritta e lascia decantare il carico mentale con 528 Hz.', col: '#39ff88' };
        host.classList.remove('hidden');
        host.innerHTML = `
          <div class="m3-surface-box" style="border-left:3px solid ${stepInfo.col};">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.84rem;margin-bottom:0.3rem;">
              <strong style="color:${stepInfo.col};">${stepInfo.title}</strong>
              <span style="font-family:'Roboto Mono',monospace;">${stepSec}s • Tot ${secLeft}s</span>
            </div>
            <div class="m3-helper-text" style="margin:0 0 0.45rem;">${stepInfo.desc}</div>
            <div style="height:5px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;">
              <div style="height:100%;width:${pct}%;background:${stepInfo.col};transition:width 0.3s ease;"></div>
            </div>
          </div>
        `;
      };
      renderStep();
      burnoutTimer = setInterval(() => {
        secLeft -= 1;
        if (secLeft === 60) {
          if ($('selectFocusFreqMode')) $('selectFocusFreqMode').value = '528';
          if ($('btnToggleFocusAudio')?.textContent?.includes('Avvia')) $('btnToggleFocusAudio')?.click();
          triggerHapticTap(25);
        } else if (secLeft === 120) {
          triggerHapticTap(25);
        }
        if (secLeft <= 0) {
          stopOlisticaBurnout();
          triggerHapticTap(35);
          showToast('Sequenza Anti-Burnout 3 minuti completata!', 'ok');
          return;
        }
        renderStep();
      }, 1000);
    });

    $('btnOpenPitagoricaGuest')?.addEventListener('click', () => {
      $('onboardingSection')?.classList.add('hidden');
      $('registroLoadedContent')?.classList.remove('hidden');
      switchSubTab($('menu-registro'), 'reg-mappa-pitagorica');
      window.NescPitagoricaMap?.refresh?.();
    });
    $('btnPitaBackToOnboarding')?.addEventListener('click', () => {
      $('registroLoadedContent')?.classList.add('hidden');
      $('onboardingSection')?.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    // GPU & Battery Power Guard: pause offscreen/background animations & release will-change
    document.addEventListener('visibilitychange', () => {
      document.body.classList.toggle('app-paused', document.hidden);
      if (document.hidden && draftSaveDebounceTimer) {
        clearTimeout(draftSaveDebounceTimer);
        flushCurrentDraftState();
      }
    });

    document.addEventListener(
      'animationend',
      (e) => {
        if (e.target && e.target.style) {
          e.target.style.willChange = 'auto';
        }
      },
      { passive: true }
    );

    if ('IntersectionObserver' in window) {
      const visObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
          });
        },
        { rootMargin: '120px 0px' }
      );
      document.querySelectorAll('.cyber-chart, .arcana-gallery-grid, .section-esoteric-header').forEach((el) => {
        visObserver.observe(el);
      });
    }


    $('inputDossierSearch')?.addEventListener('input', (e) => {
      dossierSearchQuery = e.target.value || '';
      renderHistoryList();
    });
    document.querySelectorAll('[data-dossier-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDossierFilter = btn.dataset.dossierFilter || 'all';
        document.querySelectorAll('[data-dossier-filter]').forEach((b) => {
          const act = b === btn;
          b.classList.toggle('active', act);
          b.classList.toggle('m3-btn-tonal', act);
          b.classList.toggle('m3-btn-outlined', !act);
        });
        renderHistoryList();
      });
    });
    $('btnDossierSelectMode')?.addEventListener('click', () => {
      dossierSelectMode = !dossierSelectMode;
      if (!dossierSelectMode) selectedDossierIds.clear();
      $('btnDossierSelectAll')?.classList.toggle('hidden', !dossierSelectMode);
      $('btnDossierCrossSynth')?.classList.toggle('hidden', !dossierSelectMode);
      $('btnDossierDeleteSelected')?.classList.toggle('hidden', !dossierSelectMode);
      renderHistoryList();
    });
    $('btnDossierSelectAll')?.addEventListener('click', () => {
      const list = NescAuthSync.loadLocalHistory();
      if (selectedDossierIds.size === list.length) selectedDossierIds.clear();
      else list.forEach((x) => selectedDossierIds.add(x.id));
      renderHistoryList();
    });
    $('btnDossierDeleteSelected')?.addEventListener('click', () => {
      if (!selectedDossierIds.size) return;
      if (!confirm(`Eliminare ${selectedDossierIds.size} dossier selezionati?`)) return;
      selectedDossierIds.forEach((id) => NescAuthSync.deleteHistoryEntry(id));
      selectedDossierIds.clear();
      renderHistoryList();
      showToast('Dossier selezionati eliminati.', 'ok');
    });
    $('btnDossierClearAll')?.addEventListener('click', () => {
      if (!confirm('Svuotare completamente tutta la memoria dei Dossier?')) return;
      NescAuthSync.clearAllHistory();
      selectedDossierIds.clear();
      $('dossierCrossPanel')?.classList.add('hidden');
      renderHistoryList();
      showToast('Memoria dossier svuotata.', 'ok');
    });
    $('btnDossierCrossSynth')?.addEventListener('click', () => {
      const list = NescAuthSync.loadLocalHistory().filter((x) => selectedDossierIds.has(x.id));
      if (list.length < 2) {
        showToast('Seleziona almeno 2 dossier per la sintesi incrociata.', 'err');
        return;
      }
      const panel = $('dossierCrossPanel');
      if (!panel) return;
      const digest = list.map((x) => `• [${(x.type || '').toUpperCase()}] ${x.title}: ${(x.outputText || x.plainText || '').slice(0, 220).replace(/\s+/g, ' ')}`).join('\n');
      panel.classList.remove('hidden');
      panel.innerHTML = `<div class="nesc-section-title">🔗 Sintesi Incrociata (${list.length} Dossier)</div><p class="nesc-list-line" style="white-space:pre-line;">${escapeHtml(digest)}</p>`;
      setActiveCase('Sintesi Multi-Dossier', `${list.length} letture incrociate`, digest);
    });

    enhanceModernWritingFields();
  });
})();
