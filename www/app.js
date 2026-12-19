/* ==========================================================================
   NESC // CONTROLLER UNICO M3 CYBERPUNK v21 (ZERO CONFLITTI)
   8 Menù Laterali · Avvio su Registro · Oracolo di Oggi · Tarocchi Balistici RWS
   ========================================================================== */

(function () {
  'use strict';

  const CACHE_VERSION = 'nesc-m3-v34';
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
    'btnAiRunPanel'
  ];

  function triggerDirectAi(btnId) {
    const el = $(btnId);
    if (!el) return;
    const wasDisabled = el.disabled;
    el.disabled = false;
    el.click();
    if (wasDisabled) el.disabled = true;
  }
  const STORAGE_MORNING_REMINDER = 'nesc_morning_reminder_v1';
  const STORAGE_AI_KEY = 'nesc_ai_settings_v1';
  const STORAGE_AI_LIVE_MODELS_KEY = 'nesc_ai_live_models_v1';
  const STORAGE_PROFILE_KEY = 'nesc_active_profile_v1';
  const STORAGE_THEME_KEY = 'nesc_m3_theme_v1';
  const STORAGE_PANEL_KEY = 'nesc_advisory_panel_v1';

  const MENU_SUBTITLES = {
    registro: 'Il tuo Registro Pitagorico',
    calendario: 'Calendario & Finestre Tattiche',
    tarocchi: 'Arcani & Croce Celtica',
    oracolo: "L'Oracolo & Dossier",
    consiglio: 'Più Prospettive — Consiglio',
    grafici: 'Grafici Animati & Telemetria',
    aikeys: 'Chiavi AI & Guide',
    impostazioni: 'Impostazioni',
    info: "Info & Guida dell'App"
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
  let activeDeckFilter = 'majors';
  let lastDayReading = null;
  let lastDayBallisticReading = null;
  let lastYearReading = null;
  let lastTacticReading = null;
  let lastCelticResult = null;
  let lastTodayOracleForecast = null;
  let lastOracleResult = null;
  let lastOraclePlainText = '';
  let lastPanelResult = null;
  let activeAdvisorsList = [];
  let deferredInstallPrompt = null;

  let celticSlotsState = Array.from({ length: 10 }, () => ({ id: '', reversed: false }));

  // Stato live della carta contestuale (supporta TUTTE le 78 carte + rovesciate)
  const activeContextualCard = {
    registro: { id: 'M00', reversed: false },
    calendario: { id: 'M10', reversed: false },
    tarocchi: { id: 'M01', reversed: false },
    oracolo: { id: 'M02', reversed: false },
    consiglio: { id: 'M11', reversed: false },
    grafici: { id: 'M21', reversed: false },
    aikeys: { id: 'M09', reversed: false },
    impostazioni: { id: 'M14', reversed: false },
    info: { id: 'M09', reversed: false }
  };

  let aiSettings = {
    mode: 'offline', // 'offline' | 'byok' | 'cloud'
    provider: 'gemini',
    apiKey: '',
    customModel: 'gemini-3.1-flash-lite',
    cloudUrl: '',
    cloudToken: ''
  };

  const $ = (id) => document.getElementById(id);

  function isCapacitorNative() {
    return Boolean(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  }

  function todayIso() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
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

  function triggerGlitchBurst(el) {
    if (!el) return;
    el.classList.remove('glitch-burst');
    void el.offsetWidth;
    el.classList.add('glitch-burst');
  }

  /* ==========================================================================
     TOAST M3 DISCRETI, SINTESI VOCALE OFFLINE (TTS), CONDIVISIONE & PROMEMORIA
     ========================================================================== */
  function showToast(message, type = 'info') {
    const box = $('nescToastContainer');
    if (!box) {
      console.log('[NESC]', message);
      return;
    }
    const el = document.createElement('div');
    el.className = `nesc-toast ${type === 'err' ? 'is-err' : type === 'ok' ? 'is-ok' : ''}`;
    el.textContent = String(message || '');
    box.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }

  let activeTtsBtn = null;
  let isNativeTtsSpeaking = false;

  function getNativeTtsPlugin() {
    return (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech) || null;
  }

  function stopSpeech() {
    const nativeTts = getNativeTtsPlugin();
    if (nativeTts && isNativeTtsSpeaking) {
      isNativeTtsSpeaking = false;
      nativeTts.stop().catch(() => {});
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    if (activeTtsBtn) {
      activeTtsBtn.textContent = '🔊 Ascolta';
      activeTtsBtn = null;
    }
  }

  async function speakItalianText(rawText, btnEl) {
    const nativeTts = getNativeTtsPlugin();
    const hasWebSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;

    // Se l'utente ripreme lo stesso pulsante mentre sta leggendo -> Stop
    if (activeTtsBtn === btnEl && (isNativeTtsSpeaking || (hasWebSpeech && window.speechSynthesis.speaking))) {
      stopSpeech();
      return;
    }
    stopSpeech();

    const clean = String(rawText || '')
      .replace(/\*\*/g, '')
      .replace(/[^\p{L}\p{N}\s.,;:!?'"()\-/%]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!clean) {
      showToast('Nessun testo disponibile da leggere.', 'err');
      return;
    }

    // 1. Android APK Nativo (Capacitor TextToSpeech Plugin — offline, usa voce Google italiana del telefono)
    if (nativeTts) {
      try {
        if (btnEl) {
          activeTtsBtn = btnEl;
          btnEl.textContent = '⏹ Stop';
        }
        isNativeTtsSpeaking = true;
        // Spezza eventuali testi molto lunghi sotto il limite Android (~3200 caratteri per chiamata)
        const chunks = clean.match(/.{1,3000}(?:\s|$)/g) || [clean];
        for (const chunk of chunks) {
          if (!isNativeTtsSpeaking) break;
          await nativeTts.speak({
            text: chunk.trim(),
            lang: 'it-IT',
            rate: 1.0,
            pitch: 1.0,
            volume: 1.0,
            category: 'playback'
          });
        }
        if (activeTtsBtn === btnEl) stopSpeech();
        return;
      } catch (err) {
        stopSpeech();
        showToast(`Errore voce Android: ${err?.message || 'voce italiana non disponibile'}`, 'err');
        return;
      }
    }

    // 2. Fallback Web Browser (Chrome / Safari / Edge)
    if (!hasWebSpeech) {
      showToast('Sintesi vocale nativa attiva dopo il nuovo APK (non supportata in questa WebView).', 'err');
      return;
    }

    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'it-IT';
    utter.rate = 1.02;
    utter.onend = () => stopSpeech();
    utter.onerror = () => stopSpeech();
    if (btnEl) {
      activeTtsBtn = btnEl;
      btnEl.textContent = '⏹ Stop';
    }
    window.speechSynthesis.speak(utter);
  }

  async function shareReadingText(title, rawText) {
    const clean = String(rawText || '').replace(/\*\*/g, '').trim();
    if (!clean) {
      showToast('Nessuna lettura pronta da condividere.', 'err');
      return;
    }
    try {
      if (navigator.share) {
        await navigator.share({ title: title || 'Lettura NESC', text: clean });
        showToast('Scheda condivisa.', 'ok');
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(clean);
      showToast('Testo copiato negli appunti.', 'ok');
    } catch (_) {
      showToast('Copia manuale richiesta su questo browser.', 'err');
    }
  }

  function refreshBackupReminderUi() {
    if (!window.NescAuthSync || !NescAuthSync.getLastBackupInfo) return;
    const info = NescAuthSync.getLastBackupInfo();
    const el = $('driveBackupReminderLine');
    if (!el) return;
    el.textContent = info.isStale
      ? `⚠️ ${info.label} — consigliato salvare una copia su Google Drive.`
      : `✓ ${info.label}`;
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

  function checkMorningReminderNotification() {
    const prefs = loadMorningReminderPrefs();
    if (!prefs.enabled) return;
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const todayTag = todayIso();
    if (prefs.lastFiredDate === todayTag || hhmm < (prefs.time || '08:30')) return;
    const forecast = NescEngine.buildTodayOracleForecast ? NescEngine.buildTodayOracleForecast(currentProfile, todayTag) : null;
    if (!forecast) return;
    const body = forecast.isPersonal
      ? `Giorno Personale ${forecast.personalValue} • Arcano: ${forecast.guardianCard?.name || ''}`
      : `Giorno Universale ${forecast.universalValue} • Arcano: ${forecast.guardianCard?.name || ''}`;
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try { new Notification('NESC — Oracolo di oggi', { body }); } catch (_) {}
    } else {
      showToast(`Oracolo di oggi: ${body}`, 'ok');
    }
    saveMorningReminderPrefs({ ...prefs, lastFiredDate: todayTag });
  }

  function renderNescBlocks(container, blocks) {
    if (!container) return;
    container.innerHTML = blocks
      .map((b) => {
        const linesHtml = b.lines
          .map((line) => {
            const formatted = formatRichLine(line);
            const isAlert = line.includes('⚠️') || line.includes('🔴');
            return isAlert
              ? `<p class="nesc-list-line"><span class="nesc-highlight-debt">${formatted}</span></p>`
              : `<p class="nesc-list-line">${formatted}</p>`;
          })
          .join('');
        return `<div class="nesc-block">
          <div class="nesc-section-title">${escapeHtml(b.title)}</div>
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
      .map((chunk) => {
        const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
        if (!lines.length) return '';
        const first = lines[0];
        const startsWithEmoji = /^(?:[\p{Emoji_Presentation}\p{Extended_Pictographic}]|\p{Emoji}\uFE0F)/u.test(first);
        if (startsWithEmoji && lines.length > 1) {
          const rest = lines.slice(1).map((l) => `<p class="nesc-list-line">${formatRichLine(l)}</p>`).join('');
          return `<div class="nesc-block"><div class="nesc-section-title">${escapeHtml(first.replace(/\*\*/g, ''))}</div>${rest}</div>`;
        }
        return `<div class="nesc-block">${lines.map((l) => `<p class="nesc-list-line">${formatRichLine(l)}</p>`).join('')}</div>`;
      })
      .join('');
  }

  /* ==========================================================================
     TEMA MATERIAL YOU CYBERPUNK (#0a0c10 / #f4f6fb)
     ========================================================================== */
  function applyTheme(theme) {
    const t = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    const meta = $('metaThemeColor');
    if (meta) meta.setAttribute('content', t === 'light' ? '#f4f6fb' : '#0c0c18');
    if ($('settingsThemeBadge')) $('settingsThemeBadge').textContent = t === 'light' ? 'Chiaro' : 'Scuro';
    try {
      if (window.NescAuthSync && NescAuthSync.persistSet) NescAuthSync.persistSet(STORAGE_THEME_KEY, t);
      else localStorage.setItem(STORAGE_THEME_KEY, t);
    } catch (_) {}
  }

  function initTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      applyTheme(saved || 'dark');
    } catch (_) {}
  }

  /* ==========================================================================
     DRAWER LATERALE & VISIBILITÀ CONTESTUALE PROFILO
     ========================================================================== */
  function setDrawerOpen(isOpen) {
    const backdrop = $('navDrawerBackdrop');
    if (!backdrop) return;
    backdrop.classList.toggle('hidden', !isOpen);
    document.body.classList.toggle('drawer-locked', Boolean(isOpen));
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

  function switchMainMenu(menuName, shouldSave = true) {
    if (!MENU_SUBTITLES[menuName]) menuName = 'registro';
    activeMainMenu = menuName;

    $('decodingOverlay')?.classList.add('hidden');
    $('workspaceSection')?.classList.remove('hidden');

    document.querySelectorAll('.menu-screen').forEach((sc) => {
      const isTarget = sc.id === `menu-${menuName}`;
      sc.classList.toggle('hidden', !isTarget);
      sc.classList.toggle('active', isTarget);
    });

    const header = document.querySelector(`#menu-${menuName} .section-esoteric-header`);
    if (header) triggerGlitchBurst(header);

    document.querySelectorAll('.drawer-item[data-menu]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.menu === menuName);
    });

    document.querySelectorAll('.m3-bottom-item[data-menu], .m3-rail-tab[data-menu], .pixel-dock-item[data-menu]').forEach((btn) => {
      const isActive = btn.dataset.menu === menuName;
      btn.classList.toggle('active', isActive);
      if (isActive && btn.classList.contains('pixel-dock-item')) {
        try {
          btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        } catch (_) {}
      }
    });

    if ($('topbarSectionSubtitle')) $('topbarSectionSubtitle').textContent = MENU_SUBTITLES[menuName];
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (navigator.vibrate) {
      try { navigator.vibrate(10); } catch (_) {}
    }

    if (menuName === 'oracolo') {
      renderTodayOraclePanel();
    }

    refreshContextualTarot(menuName);

    if (menuName === 'grafici') {
      const pasteEl = $('inputChartsPasteData');
      if (pasteEl && !pasteEl.value.trim()) {
        syncAllSectionsToCharts(true);
      } else {
        renderAllGraficiDashboard(pasteEl?.value || '');
      }
    }

    if (shouldSave) saveCurrentDraftState();
  }

  function switchSubTab(menuEl, subTabKey) {
    if (!menuEl) return;
    menuEl.querySelectorAll('.m3-seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.subtab === subTabKey);
    });
    menuEl.querySelectorAll('.sub-pane').forEach((pane) => {
      const match = pane.id === `sub-${subTabKey}`;
      pane.classList.toggle('hidden', !match);
      pane.classList.toggle('active', match);
    });
  }

  /* ==========================================================================
     MOTORE 78 CARTE RWS CYBERPUNK (RICONOSCIMENTO, ANTEPRIMA LIVE & GRIMORIO)
     ========================================================================== */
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

  function findCardById(cardId) {
    return NescEngine.FULL_TAROT_DECK.find((c) => c.id === cardId) || NescEngine.FULL_TAROT_DECK[0];
  }

  function findMajorByNum(num) {
    return NescEngine.FULL_TAROT_DECK.find((c) => c.isMajor && c.num === num) || NescEngine.FULL_TAROT_DECK[0];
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
    const frame = document.querySelector(`[data-tarot-frame="${menuId}"]`);
    const labelEl = document.querySelector(`[data-tarot-label="${menuId}"]`);
    const reasonEl = document.querySelector(`[data-tarot-reason="${menuId}"]`);
    if (!frame) return;

    const prev = activeContextualCard[menuId] || {};
    const changed = prev.id !== cardObj.id || prev.reversed !== Boolean(reversed) || !frame.firstChild;
    activeContextualCard[menuId] = { id: cardObj.id, reversed: Boolean(reversed) };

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

  function refreshContextualTarot(menuId) {
    if (!window.NescTarotArt) return;

    if (menuId === 'registro') {
      if (currentProfile) {
        const gCard = getMajorCardForLifePath(currentProfile.lifePath.value, currentProfile.lifePath.single);
        mountContextualTarot('registro', gCard, `Arcano Guardiano del Cammino ${currentProfile.lifePath.label}`, false);
      } else {
        mountContextualTarot('registro', findMajorByNum(0), 'Punto zero prima della decodifica', false);
      }
      return;
    }

    if (menuId === 'calendario') {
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

    if (menuId === 'tarocchi') {
      const firstFilled = celticSlotsState.find((s) => s.id);
      if (firstFilled) {
        const card = findCardById(firstFilled.id);
        mountContextualTarot('tarocchi', card, 'Lama centrale attiva sul tavolo RWS', firstFilled.reversed);
      } else {
        const celticText = $('celticNarrative')?.innerText || '';
        const found = detectCardInText78(celticText, 'M01');
        mountContextualTarot('tarocchi', found.card, found.matched ? 'Lama rilevata nella stesa' : 'Mazzo completo 78 carte RWS pronto', found.reversed);
      }
      return;
    }

    if (menuId === 'oracolo') {
      const oraText = ($('inputOracleReadingText')?.value || '') + '\n' + ($('oracleNarrative')?.innerText || '');
      const found = detectCardInText78(oraText, lastTodayOracleForecast?.guardianCard?.id || 'M02');
      mountContextualTarot(
        'oracolo',
        found.card,
        found.matched ? 'Lama agganciata dal dossier dell’Oracolo' : `Arcano di Oggi (${lastTodayOracleForecast?.dateIt || todayIso()})`,
        found.reversed
      );
      return;
    }

    if (menuId === 'consiglio') {
      const panelIn = ($('inputPanelOracleData')?.value || '') + '\n' + ($('panelReviewOutput')?.innerText || '');
      const found = detectCardInText78(panelIn, 'M11');
      if (found.matched) {
        mountContextualTarot('consiglio', found.card, 'Lama al centro del tavolo del Consiglio', found.reversed);
      } else if (lastPanelResult?.votes) {
        const v = lastPanelResult.votes;
        if (v.yes > v.no && v.yes >= v.cond) {
          mountContextualTarot('consiglio', findMajorByNum(7), 'Spinta favorevole del Consiglio (Il Carro)', false);
        } else if (v.no >= v.yes + v.cond) {
          mountContextualTarot('consiglio', findMajorByNum(16), 'Freno critico del Consiglio (La Torre)', false);
        } else {
          mountContextualTarot('consiglio', findMajorByNum(14), 'Via libera condizionato (La Temperanza)', false);
        }
      } else {
        mountContextualTarot('consiglio', findMajorByNum(11), 'Bilancia collegiale delle 5 prospettive', false);
      }
      return;
    }

    if (menuId === 'grafici') {
      const domText = $('chartElemDominant')?.textContent || '';
      if (/Fuoco/i.test(domText)) {
        mountContextualTarot('grafici', findMajorByNum(19), 'Dominanza Fuoco nei grafici (Il Sole)', false);
      } else if (/Aria/i.test(domText)) {
        mountContextualTarot('grafici', findMajorByNum(17), 'Dominanza Aria nei grafici (Le Stelle)', false);
      } else if (/Terra/i.test(domText)) {
        mountContextualTarot('grafici', findMajorByNum(4), 'Dominanza Terra nei grafici (L’Imperatore)', false);
      } else if (/Acqua/i.test(domText)) {
        mountContextualTarot('grafici', findMajorByNum(18), 'Dominanza Acqua nei grafici (La Luna)', false);
      } else {
        mountContextualTarot('grafici', findMajorByNum(21), 'Sintesi telemetrica completa (Il Mondo)', false);
      }
      return;
    }

    if (menuId === 'aikeys') {
      const isLive = aiSettings.mode !== 'offline' && (aiSettings.mode === 'cloud' || Boolean(aiSettings.apiKey));
      mountContextualTarot(
        'aikeys',
        isLive ? findMajorByNum(1) : findMajorByNum(9),
        isLive ? 'Chiave AI collegata: canale attivo (Il Bagatto)' : 'Motore locale autonomo offline (L’Eremita)',
        false
      );
      return;
    }

    if (menuId === 'impostazioni') {
      mountContextualTarot('impostazioni', findMajorByNum(14), 'Equilibrio del sistema, backup e preferenze', false);
      return;
    }

    if (menuId === 'info') {
      mountContextualTarot('info', findMajorByNum(9), "La lanterna dell'Eremita: guida pagina per pagina", false);
    }
  }

  function refreshAllContextualTarots() {
    Object.keys(MENU_SUBTITLES).forEach((m) => refreshContextualTarot(m));
  }

  function openArcanaDetailModal(cardObj, isReversed = false) {
    if (!cardObj) return;
    $('arcanaModalOverline').textContent = cardObj.isMajor
      ? `Arcano Maggiore ${NescTarotArt.ROMAN[cardObj.num]} • Elemento ${cardObj.element}`
      : `Arcano Minore • Seme di ${cardObj.suit} (${cardObj.element})`;
    $('arcanaModalTitle').textContent = `${cardObj.displayName}${isReversed ? ' (Rovesciata)' : ''}`;
    $('arcanaModalArt').innerHTML = NescTarotArt.renderTarotCardSvg(cardObj, isReversed);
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
    `;
    $('arcanaModal').classList.remove('hidden');
  }

  function renderDeckGallery(filterKey = 'majors') {
    if (!window.NescTarotArt || !$('arcanaGalleryGrid')) return;
    activeDeckFilter = filterKey;

    document.querySelectorAll('[data-deck-filter]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.deckFilter === filterKey);
    });

    const cards = NescEngine.FULL_TAROT_DECK.filter((c) => {
      if (filterKey === 'all') return true;
      if (filterKey === 'majors') return c.isMajor;
      return !c.isMajor && c.suit === filterKey;
    });

    $('arcanaGalleryGrid').innerHTML = cards
      .map((c) => {
        const label = c.isMajor ? `${NescTarotArt.ROMAN[c.num]} • ${c.name}` : c.name;
        return `
          <div class="arcana-gallery-item glitch-card-hover" data-card-id="${escapeHtml(c.id)}">
            ${NescTarotArt.renderTarotCardSvg(c, false)}
            <div class="arcana-gallery-label">${escapeHtml(label)}</div>
          </div>
        `;
      })
      .join('');

    $('arcanaGalleryGrid').querySelectorAll('[data-card-id]').forEach((el) => {
      el.addEventListener('click', () => {
        openArcanaDetailModal(findCardById(el.dataset.cardId), false);
      });
    });
  }

  function initArcanaShowcaseAndGallery() {
    if (!window.NescTarotArt) return;
    if ($('onboardingFoolArt')) {
      $('onboardingFoolArt').innerHTML = NescTarotArt.renderFoolHeroCard();
      $('onboardingFoolArt').style.cursor = 'pointer';
      $('onboardingFoolArt').addEventListener('click', () => {
        openArcanaDetailModal(NescEngine.FULL_TAROT_DECK[0], false);
      });
    }
    if ($('featuredFoolCardContainer')) {
      $('featuredFoolCardContainer').innerHTML = NescTarotArt.renderFoolHeroCard();
      $('featuredFoolCardContainer').style.cursor = 'pointer';
      $('featuredFoolCardContainer').addEventListener('click', () => {
        openArcanaDetailModal(NescEngine.FULL_TAROT_DECK[0], false);
      });
    }

    renderDeckGallery('all');

    document.querySelectorAll('[data-deck-filter]').forEach((btn) => {
      btn.addEventListener('click', () => renderDeckGallery(btn.dataset.deckFilter));
    });
  }

  /* ==========================================================================
     PREVISIONE GIORNALIERA AUTOMATICA DELL'ORACOLO (MAI VUOTA!)
     ========================================================================== */
  function renderTodayOraclePanel() {
    if (!$('oracleTodayPanel') || !NescEngine.buildTodayOracleForecast) return;
    const today = todayIso();
    const forecast = NescEngine.buildTodayOracleForecast(currentProfile, today);
    lastTodayOracleForecast = forecast;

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
      $('oracleTodayCardArt').onclick = () => openArcanaDetailModal(forecast.guardianCard, false);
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
          : 'Previsione 7 Giorni Universali (da oggi)',
        desc: forecast.isPersonal
          ? 'Cosa rappresenta: i tuoi prossimi 7 Giorni Personali a partire da oggi. Verde = finestra favorevole per agire; ciano = gestione ordinaria; rosso = attrito su lezione mancante o debito karmico.'
          : 'Cosa rappresenta: vibrazione del Giorno Universale per i prossimi 7 giorni. Compila il tuo Registro per personalizzarla sui tuoi numeri di nascita.'
      });
    }

    renderNescBlocks($('oracleTodayNarrative'), forecast.blocks);
  }

  /* ==========================================================================
     MOTORE GRAFICI SVG ANIMATI CON GLITCH (WINDOW.NESCCHARTS)
     ========================================================================== */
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
        `[REGISTRO • ${currentProfile.fullName}]\n` +
          `Cammino: ${currentProfile.lifePath.label} | Espressione: ${currentProfile.nameData.expression.label} | ` +
          `Anima: ${currentProfile.nameData.soul.label} | Personalità: ${currentProfile.nameData.personality.label}\n` +
          `Debiti: ${currentProfile.personalDebts.join(', ') || 'Nessuno'} | Buchi: ${currentProfile.nameData.missingLessons.join(', ') || 'Nessuno'}`
      );
    }
    if (lastDayReading?.calc) {
      const c = lastDayReading.calc;
      chunks.push(
        `[CALENDARIO • ${c.dateIt}]\n` +
          `GU: ${c.universalDay.value} | AP: ${c.personalYear.value} | MP: ${c.personalMonth.value} | GP: ${c.personalDay.value}`
      );
    }
    const celticTxt = $('celticNarrative')?.innerText?.trim();
    if (celticTxt) chunks.push('[TAROCCHI]\n' + celticTxt.slice(0, 750));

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
      statusEl.textContent = 'Nessun modulo compilato: visualizzazione telemetrica di base attiva (o incolla testo sopra).';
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
    if ($('chartWaveSummary')) {
      $('chartWaveSummary').textContent = `Spinta ${openHits} • Attrito ${frictionHits}${debtsFound.size ? ' • Debiti ' + Array.from(debtsFound).join(', ') : ''}`;
    }

    // 1. RADAR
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
        {
          title: `1. Radar Firma Karmica (${currentProfile.callName})`,
          desc: 'Cosa rappresenta: i 4 pilastri fissi della tua nascita (Cammino, Espressione, Anima, Personalità) incrociati con il tuo Anno Personale attuale. I nodi rossi segnalano dove cade un Debito Karmico strutturale.'
        }
      );
    } else {
      const maxE = Math.max(1, fire, air, earth, water);
      NescCharts.radar(
        $('chartRadarSignature'),
        [
          { label: 'Fuoco', value: Math.max(1, Math.round((fire / maxE) * 9)), display: fire },
          { label: 'Aria', value: Math.max(1, Math.round((air / maxE) * 9)), display: air },
          { label: 'Terra', value: Math.max(1, Math.round((earth / maxE) * 9)), display: earth },
          { label: 'Acqua', value: Math.max(1, Math.round((water / maxE) * 9)), display: water },
          { label: 'Flusso', value: Math.max(1, Math.round((flowPct / 100) * 9)), display: `${flowPct}%` }
        ],
        {
          title: `1. Radar Bilancio Elementale • ${domElem}`,
          desc: 'Cosa rappresenta: distribuzione delle energie tra Fuoco (azione), Aria (strategia), Terra (concretezza/soldi) e Acqua (relazioni) estratta dai testi attivi. Compila il Registro per vedere i tuoi 4 pilastri di nascita.'
        }
      );
    }

    // 2. BARRE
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
      desc: 'Cosa rappresenta: intensità di ciascuna vibrazione da 1 a 9 nel tuo nome anagrafico e nelle letture importate. Le barre con ∅ indicano Lezioni Karmiche Mancanti (punti scoperti); quelle oro i numeri in sovraccarico.',
      legend: '<span><i style="background:#00f0ff"></i>Equilibrato</span><span><i style="background:#ffc857"></i>Picco / Ipertrofico</span><span><i style="background:#ff3b5c"></i>Lezione Mancante ∅ / Debito</span>'
    });

    // 3. GAUGE
    if (currentProfile) {
      const calc = lastDayReading?.calc || NescEngine.calculateDateNumbers(currentProfile, today);
      NescCharts.gauges($('chartDayGauges'), buildDayGaugeItems(calc, currentProfile), {
        title: `3. Quadranti Temporali Attivi (${calc.dateIt})`,
        desc: 'Cosa rappresenta: confronto tra la vibrazione collettiva di oggi (Giorno Universale) e i tuoi 3 orologi personali (Anno, Mese e Giorno Personale) con il relativo Arcano Guardiano.'
      });
    } else {
      const uDay = NescEngine.reduceNumber(
        today.split('-').reduce((a, b) => a + parseInt(b, 10), 0),
        true
      );
      NescCharts.gauges(
        $('chartDayGauges'),
        [
          { label: 'G. Universale', value: uDay.value, sub: NescEngine.getArcanaForNumber(uDay.value), debt: uDay.karmicDebt },
          { label: 'Fuoco / Azione', value: Math.min(9, fire || 1), sub: 'Spinta attiva' },
          { label: 'Aria / Mente', value: Math.min(9, air || 3), sub: 'Strategia' },
          { label: 'Terra / Esito', value: Math.min(9, earth || 4), sub: 'Materia' }
        ],
        {
          title: '3. Quadranti Giornalieri Universali',
          desc: 'Cosa rappresenta: frequenza universale della giornata odierna e pesi elementali. Inserisci i dati nel Registro per sbloccare Anno, Mese e Giorno Personale.'
        }
      );
    }

    // 4. VOTI
    const votesData = lastPanelResult?.votes || {
      yes: Math.max(1, Math.round((flowPct / 100) * 3)),
      cond: 2,
      no: Math.max(0, 3 - Math.round((flowPct / 100) * 3))
    };
    NescCharts.votes($('chartCouncilVotes'), votesData, {
      title: lastPanelResult ? '4. Votazione Reale del Consiglio (Più Prospettive)' : '4. Stima Polarità Decisionale',
      desc: lastPanelResult
        ? 'Cosa rappresenta: conteggio esatto dei voti espressi dai consiglieri nell’ultima sessione di Più Prospettive (Favorevoli, Sì con condizioni, Contrari).'
        : 'Cosa rappresenta: proiezione preliminare del rapporto spinta/rischio. Vai in "Più Prospettive" e premi "Convoca il Consiglio" per la votazione completa.'
    });

    // 5. LINEA DELLA VITA
    if (currentProfile) {
      const todayC = NescEngine.calculateDateNumbers(currentProfile, today);
      const mapRes = NescEngine.buildLifeMap(currentProfile, 0, 100);
      NescCharts.lifeLine($('chartLifeWave'), mapRes.rows, {
        currentAge: todayC.age,
        title: `5. Onda degli Anni Personali 0–100 (${currentProfile.callName})`
      });
    } else {
      const demoRows = Array.from({ length: 37 }, (_, age) => ({
        age: age * 2,
        personalYear: ((age * 2) % 9) + 1,
        isMissing: ((age * 2) % 9) + 1 === 7,
        isShift: age * 2 === 36 || age * 2 === 54
      }));
      NescCharts.lifeLine($('chartLifeWave'), demoRows, {
        currentAge: 36,
        title: '5. Onda Ciclica Novennale (Compila il Registro per la tua curva 0–100)'
      });
    }

    // 6. TIMELINE ORACOLO
    if (currentProfile) {
      const timelineArr =
        lastOracleResult?.timeline ||
        Array.from({ length: 14 }, (_, i) => NescEngine.calculateDateNumbers(currentProfile, addDaysIso(today, i)));
      NescCharts.timeline(
        $('chartOracleTimeline'),
        buildOracleTimelineItems(timelineArr, currentProfile),
        {
          title: lastOracleResult
            ? `6. Semaforo Finestra Oracolo (${timelineArr.length} giorni)`
            : `6. Semaforo Prossimi 14 Giorni (${currentProfile.callName})`
        }
      );
    } else {
      const uniDays = Array.from({ length: 14 }, (_, i) => {
        const iso = addDaysIso(today, i);
        const [y, m, d] = iso.split('-');
        const u = NescEngine.reduceNumber(Number(y) + Number(m) + Number(d), true);
        return {
          value: u.value,
          short: `${d}/${m}`,
          label: `${d}/${m}/${y}`,
          tone: u.karmicDebt ? 'bad' : [1, 3, 4, 8].includes(u.single) ? 'good' : 'neutral'
        };
      });
      NescCharts.timeline($('chartOracleTimeline'), uniDays, {
        title: '6. Semaforo Giorni Universali (Prossimi 14 Giorni)'
      });
    }

    // Tabella Telemetrica Multi-Modulo
    const rows = [];
    if (currentProfile) {
      rows.push({
        module: 'Registro & Matrice',
        values: `Cammino ${currentProfile.lifePath.label} · Anima ${currentProfile.nameData.soul.label} · Buchi: ${currentProfile.nameData.missingLessons.join(',') || 'nessuno'}`,
        polarity: currentProfile.personalDebts.length ? `Debito ${currentProfile.personalDebts.join(', ')}` : 'Struttura Pulita',
        signal: `Guardiano: ${getMajorCardForLifePath(currentProfile.lifePath.value, currentProfile.lifePath.single).name}`
      });
    }
    if (lastDayReading?.calc) {
      const c = lastDayReading.calc;
      rows.push({
        module: 'Calendario Attivo',
        values: `${c.dateIt} → GU ${c.universalDay.value} · AP ${c.personalYear.value} · MP ${c.personalMonth.value} · GP ${c.personalDay.value}`,
        polarity: c.personalDay.karmicDebt ? `Attrito ${c.personalDay.karmicDebt}` : 'Ciclo Operativo',
        signal: NescEngine.getArcanaForNumber(c.personalDay.value)
      });
    }
    if (lastDayBallisticReading && !lastDayBallisticReading.isRitual) {
      rows.push({
        module: 'Tarocchi Balistici (1-3)',
        values: lastDayBallisticReading.cards.map((c) => c.name).join(' · '),
        polarity: `Impatto ${lastDayBallisticReading.probability}%`,
        signal: lastDayBallisticReading.domain.label
      });
    }
    if (lastCelticResult?.plainText) {
      const cardHit = detectCardInText78(lastCelticResult.plainText, 'M01');
      rows.push({
        module: 'Croce Celtica RWS',
        values: lastCelticResult.plainText.split('\n')[0].slice(0, 58),
        polarity: cardHit.reversed ? 'Polarità Ombra (Rev)' : 'Vettore Dritto',
        signal: formatCardShortLabel(cardHit.card, cardHit.reversed)
      });
    }
    if (lastOraclePlainText || lastTodayOracleForecast?.plainText) {
      const srcOra = lastOraclePlainText || lastTodayOracleForecast.plainText;
      rows.push({
        module: "L'Oracolo",
        values: srcOra.split('\n')[0].slice(0, 58),
        polarity: `Flusso ${flowPct}%`,
        signal: `Elemento ${domElem}`
      });
    }
    if (lastPanelResult) {
      rows.push({
        module: 'Più Prospettive',
        values: `${lastPanelResult.votes.yes} Sì · ${lastPanelResult.votes.cond} Cond. · ${lastPanelResult.votes.no} No`,
        polarity: lastPanelResult.votes.no >= lastPanelResult.votes.yes + lastPanelResult.votes.cond ? 'Freno Collegiale' : 'Via Libera Mirato',
        signal: lastPanelResult.heaviestAdvisor ? `Peso: ${lastPanelResult.heaviestAdvisor.name}` : '5 Consiglieri'
      });
    }
    if (!rows.length && text) {
      rows.push({
        module: 'Testo Incollato',
        values: text.slice(0, 58),
        polarity: flowPct >= 52 ? `Apertura (${flowPct}%)` : `Attrito (${100 - flowPct}%)`,
        signal: `Dominante ${domElem} · Picco N.${peakNum}`
      });
    }
    if (!rows.length) {
      rows.push({
        module: 'Sistema NESC',
        values: 'In attesa di profilo o stesa',
        polarity: 'Standby',
        signal: 'Compila il Registro o stendi i Tarocchi per popolare la telemetria'
      });
    }

    if ($('chartsSectionsCount')) $('chartsSectionsCount').textContent = `${rows.length} moduli attivi`;
    if ($('chartsTelemetryBody')) {
      $('chartsTelemetryBody').innerHTML = rows
        .map(
          (r) => `
          <tr>
            <td><strong>${escapeHtml(r.module)}</strong></td>
            <td><code>${escapeHtml(r.values)}</code></td>
            <td>${escapeHtml(r.polarity)}</td>
            <td>${escapeHtml(r.signal)}</td>
          </tr>
        `
        )
        .join('');
    }

    refreshContextualTarot('grafici');
  }

  /* ==========================================================================
     GESTORE PROFILI SALVATI LOCALI + GOOGLE DRIVE + CLOUD EMAIL/GOOGLE
     ========================================================================== */
  function renderSavedProfilesUi() {
    if (!window.NescAuthSync) return;
    const list = NescAuthSync.loadSavedProfiles();
    const box = $('savedProfilesList');
    const backBtn = $('btnBackToSavedProfiles');

    if (backBtn) backBtn.classList.toggle('hidden', list.length === 0);
    if (!box) return;

    if (list.length === 0) {
      box.innerHTML = `<div class="m3-helper-text">Nessun profilo ancora salvato. Compila nome e data nel menù Registro.</div>`;
      return;
    }

    const activeId = currentProfile
      ? `${currentProfile.fullName.trim().toLowerCase()}_${currentProfile.birthDateStr}`
      : '';

    box.innerHTML = list
      .map((p) => {
        const isCurrent = p.id === activeId;
        return `<div class="saved-profile-row ${isCurrent ? 'active-prof' : ''}">
          <div>
            <div class="m3-box-title">${escapeHtml(p.fullName)} ${isCurrent ? '✓' : ''}</div>
            <div class="m3-box-sub">Nascita: ${escapeHtml(p.birthDateStr.split('-').reverse().join('/'))}</div>
          </div>
          <div class="bar-btns">
            ${!isCurrent ? `<button type="button" class="m3-btn m3-btn-filled m3-btn-sm" data-prof-load="${escapeHtml(p.id)}">Carica</button>` : ''}
            <button type="button" class="m3-btn m3-btn-text m3-btn-sm" data-prof-del="${escapeHtml(p.id)}">✕</button>
          </div>
        </div>`;
      })
      .join('');

    box.querySelectorAll('[data-prof-load]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = NescAuthSync.loadSavedProfiles().find((x) => x.id === btn.dataset.profLoad);
        if (!found) return;
        const rebuilt = NescEngine.buildProfile(found.fullName, found.birthDateStr, found.callName);
        localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(found));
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
          if ($('drawerSubjectName')) $('drawerSubjectName').textContent = 'NESC';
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
        : 'Nessun profilo attivo — compilalo nel Registro.';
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

  /* ==========================================================================
     AUTO-SAVE DELLO STATO DI LAVORO & DOSSIER
     ========================================================================== */
  function saveCurrentDraftState() {
    if (!window.NescAuthSync) return;
    NescAuthSync.saveWorkspaceState({
      activeMenu: activeMainMenu,
      celticQuestion: $('inputCelticQuestion')?.value || '',
      celticSlots: celticSlotsState,
      allowReversed: $('chkAllowReversed')?.checked ?? true,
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
      dayCardsDomain: $('dayCardsDomain')?.value || 'lavoro',
      dayCardsQuestion: $('dayCardsQuestion')?.value || ''
    });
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

    if (ws.celticQuestion !== undefined && $('inputCelticQuestion')) $('inputCelticQuestion').value = ws.celticQuestion;
    if (typeof ws.allowReversed === 'boolean' && $('chkAllowReversed')) $('chkAllowReversed').checked = ws.allowReversed;

    if (Array.isArray(ws.celticSlots) && ws.celticSlots.length === 10) {
      celticSlotsState = ws.celticSlots.map((s) => ({
        id: s?.id || '',
        reversed: Boolean(s?.reversed)
      }));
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

    if (getDayQuickCardIds().length > 0) {
      runDayBallisticCardsLocal(false);
    }

    if (
      ws.celticQuestion &&
      ws.celticQuestion.trim().length >= 5 &&
      !NescEngine.isPromptLeakAttempt(ws.celticQuestion) &&
      celticSlotsState.every((s) => s.id)
    ) {
      try {
        const res = NescEngine.buildCelticCrossReading(ws.celticQuestion, celticSlotsState);
        lastCelticResult = res;
        renderNescBlocks($('celticNarrative'), res.blocks);
        $('celticOutputPanel')?.classList.remove('hidden');
      } catch (_) {}
    }

    if (currentProfile && ws.oracleText && ws.oracleText.trim().length >= 15 && !NescEngine.isPromptLeakAttempt(ws.oracleText)) {
      try {
        const oRes = NescEngine.buildOracleReading(
          currentProfile,
          ws.oracleText,
          ws.oracleDate || todayIso(),
          parseInt(ws.oracleHorizon, 10) || 0
        );
        lastOracleResult = oRes;
        lastOraclePlainText = oRes.blocks.map((b) => `${b.title}\n${b.lines.join('\n')}`).join('\n\n');
        if (window.NescCharts && $('inlineOracleTimeline')) {
          NescCharts.timeline($('inlineOracleTimeline'), buildOracleTimelineItems(oRes.timeline, currentProfile), `Calendario della Finestra (${oRes.horizonDays} giorni)`);
        }
        renderNescBlocks($('oracleNarrative'), oRes.blocks);
        $('oracleOutputPanel')?.classList.remove('hidden');
      } catch (_) {}
    }

    if (
      ws.panelOracleData &&
      ws.panelOracleData.trim().length >= 10 &&
      !NescEngine.isPromptLeakAttempt(ws.panelOracleData)
    ) {
      try {
        const pRes = NescEngine.buildAdvisoryPanelReview(
          currentProfile,
          ws.panelOracleData,
          ws.panelDecision || '',
          activeAdvisorsList,
          ws.panelStance || 'balanced'
        );
        lastPanelResult = pRes;
        renderPanelReviewVisual(pRes);
        $('panelOutputCard')?.classList.remove('hidden');
      } catch (_) {}
    }

    renderTodayOraclePanel();
    refreshAllContextualTarots();
    renderHistoryList();
  }

  function renderHistoryList() {
    if (!window.NescAuthSync) return;
    const list = NescAuthSync.loadLocalHistory();
    if ($('historyCountLabel')) $('historyCountLabel').textContent = `${list.length} salvati`;
    const accBox = $('historyAccuracySummary');
    if (accBox && NescAuthSync.getHistoryAccuracyStats) {
      const st = NescAuthSync.getHistoryAccuracyStats();
      if (st.rated > 0) {
        accBox.classList.remove('hidden');
        accBox.innerHTML = `<div class="card-header-row" style="margin:0;">
          <span class="m3-overline" style="margin:0;">Diario Previsione vs Realtà</span>
          <span class="m3-badge-tonal">Accuratezza ${st.score}% (${st.hit} centrati · ${st.partial} parziali · ${st.miss} mancati)</span>
        </div>`;
      } else {
        accBox.classList.add('hidden');
      }
    }
    const container = $('historyListContainer');
    if (!container) return;

    if (list.length === 0) {
      container.innerHTML = `<div class="m3-helper-text">Nessuna lettura salvata ancora. Le tue Croci Celtiche, i responsi dell'Oracolo e i verdetti del Consiglio vengono archiviati qui automaticamente.</div>`;
      return;
    }

    container.innerHTML = list
      .map((item) => {
        const dt = item.createdAt ? new Date(item.createdAt).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' }) : '';
        const typeLabel = item.type === 'consiglio' ? '🏛️ Consiglio' : item.type === 'oracolo' ? '🔮 Oracolo' : '🃏 Croce Celtica';
        const o = item.outcome || '';
        return `<div class="history-item">
          <div class="history-meta">
            <span class="history-title">${typeLabel} — ${escapeHtml((item.title || 'Lettura').slice(0, 70))}</span>
            <span class="history-date">${escapeHtml(dt)}</span>
            <div class="outcome-rate-row">
              <button type="button" class="outcome-chip ${o === 'hit' ? 'active-hit' : ''}" data-hist-rate="${escapeHtml(item.id)}" data-rate="hit">✓ Centrato</button>
              <button type="button" class="outcome-chip ${o === 'partial' ? 'active-partial' : ''}" data-hist-rate="${escapeHtml(item.id)}" data-rate="partial">~ Parziale</button>
              <button type="button" class="outcome-chip ${o === 'miss' ? 'active-miss' : ''}" data-hist-rate="${escapeHtml(item.id)}" data-rate="miss">✕ Mancato</button>
            </div>
          </div>
          <div class="bar-btns">
            ${item.type === 'tarocchi' ? `<button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" data-hist-oracle="${escapeHtml(item.id)}">Oracolo</button>` : ''}
            ${item.type === 'oracolo' || item.type === 'tarocchi' ? `<button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" data-hist-panel="${escapeHtml(item.id)}">Consiglio</button>` : ''}
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-hist-open="${escapeHtml(item.id)}">Apri</button>
            <button type="button" class="m3-btn m3-btn-text m3-btn-sm" data-hist-del="${escapeHtml(item.id)}">✕</button>
          </div>
        </div>`;
      })
      .join('');

    container.querySelectorAll('[data-hist-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!NescAuthSync.updateHistoryOutcome) return;
        const id = btn.dataset.histRate;
        const rate = btn.dataset.rate;
        const curItem = NescAuthSync.loadLocalHistory().find((x) => x.id === id);
        const nextRate = curItem && curItem.outcome === rate ? null : rate;
        NescAuthSync.updateHistoryOutcome(id, nextRate);
        renderHistoryList();
        showToast(nextRate ? 'Esito registrato nel diario.' : 'Valutazione rimossa.', 'ok');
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
          switchMainMenu('consiglio');
          switchSubTab($('menu-consiglio'), 'pan-review');
        } else {
          $('inputOracleReadingText').value = found.sourceReading || '';
          if (found.readingDate) $('inputOracleDate').value = found.readingDate;
          lastOraclePlainText = found.outputText || '';
          renderPlainAiText($('oracleNarrative'), found.outputText || '');
          $('oracleOutputPanel').classList.remove('hidden');
          switchMainMenu('oracolo');
          switchSubTab($('menu-oracolo'), 'ora-incrocio');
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
        NescAuthSync.deleteHistoryEntry(btn.dataset.histDel);
        renderHistoryList();
      });
    });
  }

  /* ==========================================================================
     MOTORE AI PROTETTO, CATALOGO MODELLI COMPLETO & LIVE MODEL DISCOVERY
     ========================================================================== */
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

  async function fetchLiveModelsForProvider(provider, apiKey) {
    if (!apiKey) throw new Error('Incolla prima la tua API Key nel campo sopra.');

    if (provider === 'gemini') {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=100&key=${encodeURIComponent(apiKey)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Impossibile leggere i modelli Gemini.');
      const ids = (data.models || [])
        .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
        .map((m) => String(m.name || '').replace(/^models\//, ''))
        .filter((id) => id && !/embedding|imagen|veo|aqa|tts|audio/i.test(id));
      // Metti gemini-3.1-flash-lite sempre in cima se presente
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

    const res = await fetch(url, {
      method: 'GET',
      headers: { Authorization: `Bearer ${apiKey}` }
    });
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
    const topDot = $('aiStatusDot');
    const drawerDot = $('drawerAiDot');
    const topLabel = $('aiStatusLabel');
    const pageBadge = $('aiMenuCurrentBadge');
    const pTitle = PROVIDER_LABELS[prov] || prov.toUpperCase();
    const activeMod = aiSettings.customModel || DEFAULT_MODELS[prov];

    const isLive = isAiModeActive();
    topDot?.classList.toggle('ai-live', isLive);
    drawerDot?.classList.toggle('ai-live', isLive);

    // Cambia la scritta nella barra in alto: "NESC" -> "Nesc AI" quando la chiave AI è attiva
    const brandEl = $('brandTitleText');
    if (brandEl) {
      const nextBrand = isLive ? 'Nesc AI' : 'NESC';
      brandEl.textContent = nextBrand;
      brandEl.setAttribute('data-text', nextBrand);
    }

    // Disabilita i pulsanti "Voce AI" separati quando la chiave AI è inserita (sono già attivi in automatico!)
    AI_BUTTON_IDS.forEach((id) => {
      const b = $(id);
      if (!b) return;
      b.disabled = isLive;
      if (isLive) b.title = 'AI già attiva automaticamente sui pulsanti principali';
      else b.removeAttribute('title');
    });

    if (aiSettings.mode === 'byok' && aiSettings.apiKey) {
      if (topLabel) topLabel.textContent = `AI: ${pTitle.split(' ')[0]}`;
      if (chatBadge) chatBadge.textContent = `AI (${activeMod})`;
      if (pageBadge) pageBadge.textContent = `${pTitle} • ${activeMod}`;
      if ($('settingsAiStatusBadge')) $('settingsAiStatusBadge').textContent = `${pTitle.split(' ')[0]} ✓`;
    } else if (aiSettings.mode === 'cloud') {
      if (topLabel) topLabel.textContent = 'AI Cloud';
      if (chatBadge) chatBadge.textContent = 'AI Server Cloud';
      if (pageBadge) pageBadge.textContent = 'Server Cloud Attivo';
      if ($('settingsAiStatusBadge')) $('settingsAiStatusBadge').textContent = 'Cloud ✓';
    } else {
      if (topLabel) topLabel.textContent = 'Chiavi AI';
      if (chatBadge) chatBadge.textContent = 'Motore Integrato (Gratis)';
      if (pageBadge) pageBadge.textContent = 'Motore Integrato (Senza Chiave)';
      if ($('settingsAiStatusBadge')) $('settingsAiStatusBadge').textContent = 'Limitata (no key)';
    }

    refreshContextualTarot('aikeys');
  }

  function buildCompactProfileSummary(profile) {
    if (!profile) return null;
    return {
      fullName: profile.fullName,
      callName: profile.callName,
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
      const model = (customModel || '').trim() || DEFAULT_MODELS.gemini;
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
      const res = await fetch(url, {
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
        throw new Error(`${apiMsg} (Modello selezionato: ${model} — puoi cambiarlo nel menù a tendina in Chiavi AI, es. gemini-3.1-flash-lite).`);
      }

      if (data.promptFeedback?.blockReason) {
        throw new Error(`Richiesta filtrata dal provider (${data.promptFeedback.blockReason}). Riprova formulando la domanda in modo diretto.`);
      }

      const cand = data.candidates?.[0];
      const parts = cand?.content?.parts || [];
      const visibleParts = parts.filter((p) => !p.thought && typeof p.text === 'string');
      const joined = (visibleParts.length ? visibleParts : parts).map((p) => p.text || '').join('\n').trim();

      if (!joined && cand?.finishReason && cand.finishReason !== 'STOP') {
        throw new Error(`Risposta interrotta dal modello ${model} (motivo: ${cand.finishReason}). Seleziona gemini-3.1-flash-lite in Chiavi AI.`);
      }
      return joined || 'OK';
    }

    if (provider === 'claude') {
      const model = (customModel || '').trim() || DEFAULT_MODELS.claude;
      const res = await fetch('https://api.anthropic.com/v1/messages', {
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
      if (!res.ok) throw new Error(data.error?.message || 'Errore API Claude (verifica chiave sk-ant- e credito Anthropic).');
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
    const res = await fetch(endpoint, {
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
      showAiTestFeedback('Per usare la voce generativa AI, incolla qui la tua chiave personale (es. Google Gemini con modello gemini-3.1-flash-lite).', false);
      throw new Error('OUT_OF_BAND_OFFLINE');
    }

    if (aiSettings.mode === 'cloud') {
      const targetUrl = aiSettings.cloudUrl || '/api/nesc';
      const cloudHeaders = { 'Content-Type': 'application/json' };
      if (aiSettings.cloudToken && aiSettings.cloudToken.trim()) {
        cloudHeaders['x-nesc-token'] = aiSettings.cloudToken.trim();
      }
      const res = await fetch(targetUrl, {
        method: 'POST',
        headers: cloudHeaders,
        body: JSON.stringify({
          kind,
          profileSummary: kind === 'tarocchi' || kind === 'tarocchi_balistici' ? null : buildCompactProfileSummary(currentProfile),
          panelOptions: kind === 'consiglio' ? extraOptions : undefined,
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

  /* ==========================================================================
     CROCE CELTICA A 10 CARTE CON MINIATURE SVG CYBERPUNK (78 CARTE)
     ========================================================================== */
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
        openArcanaDetailModal(findCardById(st.id), st.reversed);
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

  function syncSingleCelticSlot(idx) {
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
  }

  function syncCelticSlotsToDom() {
    for (let i = 0; i < 10; i++) syncSingleCelticSlot(i);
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
    triggerGlitchBurst($('celticCrossGridA'));
    refreshContextualTarot('tarocchi');
    saveCurrentDraftState();
  }

  function runCelticCrossLocal() {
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
      $('celticOutputPanel').classList.remove('hidden');
      refreshContextualTarot('tarocchi');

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
      showToast('Esegui prima una lettura della Croce Celtica oppure incolla un testo nell’Oracolo.', 'err');
      return;
    }
    $('inputOracleReadingText').value = txt;
    if (!$('inputOracleDate').value) $('inputOracleDate').value = todayIso();
    switchMainMenu('oracolo');
    switchSubTab($('menu-oracolo'), 'ora-incrocio');
    runOracleLocal();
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
        "La lettura è pronta qui sopra! Per incrociarla coi tuoi numeri karmici, compila prima Nome e Data nel menù 'Il tuo Registro' (oppure premi 'Prospettive →' per farla valutare subito al Consiglio).";
      $('oracleError').classList.remove('hidden');
      refreshContextualTarot('oracolo');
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
      refreshContextualTarot('oracolo');

      NescAuthSync.addHistoryEntry({
        type: 'oracolo',
        title: txt.split('\n')[0].replace(/^Domanda\s*\/\s*Contesto:\s*/i, '').slice(0, 80),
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

  /* ==========================================================================
     MODULO PIÙ PROSPETTIVE / CONSIGLIO DEGLI ESPERTI (GRAFICA UNIFICATA MOTORE + AI!)
     ========================================================================== */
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

  function renderAdvisorsCustomizerUi() {
    if ($('activePanelPills')) {
      $('activePanelPills').innerHTML = activeAdvisorsList
        .map((a) => `<span class="advisor-roster-chip">${escapeHtml(a.icon)} ${escapeHtml(a.name)}</span>`)
        .join('');
    }

    if ($('customActiveAdvisorsList')) {
      $('customActiveAdvisorsList').innerHTML = activeAdvisorsList
        .map(
          (a) => `
          <div class="advisor-manage-row">
            <div>
              <div class="m3-box-title">${escapeHtml(a.icon)} ${escapeHtml(a.name)}</div>
              <div class="m3-box-sub">${escapeHtml(a.role)}</div>
            </div>
            ${activeAdvisorsList.length > 2 ? `<button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-remove-adv="${escapeHtml(a.id)}">Rimuovi</button>` : ''}
          </div>
        `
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
                <div class="m3-box-title">${escapeHtml(p.icon)} ${escapeHtml(p.name)}</div>
                <div class="m3-box-sub">${escapeHtml(p.role)}</div>
              </div>
              <button type="button" class="m3-btn ${already ? 'm3-btn-outlined' : 'm3-btn-tonal'} m3-btn-sm" data-add-preset="${escapeHtml(p.id)}" ${already ? 'disabled' : ''}>
                ${already ? 'Attivo ✓' : '+ Aggiungi'}
              </button>
            </div>
          `;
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
    if (/CONDIZION|CONDITIONAL|RISERVA|MA\b/.test(s)) {
      return { vote: 'cond', voteLabel: 'SÌ CON CONDIZIONI' };
    }
    if (/CONTRARI|CONTRO|AGAINST|\bNO\b|FRENA|NEGATIV/.test(s)) {
      return { vote: 'no', voteLabel: 'CONTRARIO' };
    }
    if (/FAVOREVOL|APPROV|\bSÌ\b|\bSI\b|FOR\b|POSITIV/.test(s)) {
      return { vote: 'yes', voteLabel: 'FAVOREVOLE' };
    }
    return null;
  }

  // Converte qualunque risposta AI (o testo salvato) esattamente nella struttura grafica a schede del Motore Interno!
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

    // 1. Decision Line
    let decisionLine = fb.decisionLine;
    const revIdx = lines.findIndex((l) => /revisione\s+del\s+consiglio|panel\s+review/i.test(l));
    if (revIdx !== -1) {
      const inlineAfter = lines[revIdx].replace(/^.*?(?:revisione\s+del\s+consiglio|panel\s+review)\s*[:—\-]?\s*/i, '').trim();
      if (inlineAfter.length > 8) {
        decisionLine = inlineAfter.replace(/^\*\*|\*\*$/g, '');
      } else if (lines[revIdx + 1] && !/^📋|sintesi\s+esecutiva/i.test(lines[revIdx + 1])) {
        decisionLine = lines[revIdx + 1].replace(/^[-*•]\s*/, '').replace(/^\*\*|\*\*$/g, '');
      }
    }

    // 2. Executive fields
    const extractField = (rx, fallbackVal) => {
      const hit = lines.find((l) => rx.test(l));
      if (!hit) return fallbackVal;
      return hit.replace(rx, '').replace(/^\*\*|\*\*$/g, '').trim() || fallbackVal;
    };

    const consensusLine = extractField(/^[-*•]?\s*\*?\*?(?:consenso|consensus)\*?\*?\s*:\s*/i, fb.consensusLine || 'Valutazione collegiale completata.');
    const keyCondition = extractField(/^[-*•]?\s*\*?\*?(?:condizione\s+chiave|key\s+condition)\*?\*?\s*:\s*/i, fb.keyCondition || 'Verificare i presupposti concreti prima di procedere.');
    const faultLine = extractField(/^[-*•]?\s*\*?\*?(?:faglia\s+e\s+peso|dinamica(?:\s+del\s+tavolo)?|faglia|peso)\*?\*?\s*:\s*/i, fb.faultLine || `Confronto diretto tra i ${advisors.length} membri del tavolo.`);

    // 3. Estrazione singoli consiglieri
    const advisorPositions = [];
    advisors.forEach((adv) => {
      const cleanName = adv.name.replace(/^L['’]|^Il\s+|^Lo\s+|^La\s+/i, '').trim();
      const nameRx = new RegExp(`(?:${escapeRegex(adv.icon)}\\s*)?(?:${escapeRegex(adv.name)}|${escapeRegex(cleanName)})\\b`, 'i');
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (/^[-*•]?\s*(?:consenso|condizione|faglia|voto|dinamica)\s*:/i.test(line)) continue;
        // Deve trovarsi all'inizio della riga (header del consigliere)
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

      // Cerca il voto nell'header o nella seconda riga
      let voteInfo = classifyVoteToken(headerLine);
      if (!voteInfo && chunkLines[1]) voteInfo = classifyVoteToken(chunkLines[1]);
      if (!voteInfo) {
        const fbTake = fb.takes?.find((x) => x.id === cur.adv.id);
        voteInfo = fbTake
          ? { vote: fbTake.vote, voteLabel: fbTake.voteLabel }
          : { vote: 'cond', voteLabel: 'SÌ CON CONDIZIONI' };
      }

      // Rimuovi nome consigliere e tag di voto dalla prima riga per estrarre il testo pulito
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

    // Caso "Don't inflate" (risposta brevissima di 1-2 righe senza singoli consiglieri)
    if (parsedTakesMap.size === 0 && lines.length <= 3 && safe.length > 10) {
      return {
        decisionLine,
        votes: { yes: advisors.length, no: 0, cond: 0 },
        consensusLine: safe,
        keyCondition: 'Nessuna riunione complessa necessaria: esegui il passo pratico.',
        faultLine: 'Il tavolo ritiene superfluo aprire un dibattito formale su questa micro-scelta.',
        heaviestAdvisor: advisors[0] || null,
        takes: fb.takes || [],
        plainSummary: safe
      };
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

    // Determina il consigliere con più peso citato in faultLine (o fallback)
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

  function renderPanelReviewVisual(res, isAiGenerated = false) {
    if (window.NescCharts && $('inlinePanelVotesChart') && res.votes) {
      NescCharts.votes($('inlinePanelVotesChart'), res.votes, {
        title: isAiGenerated ? 'Spaccatura & Voti del Consiglio (Elaborazione AI)' : 'Spaccatura & Voti del Consiglio'
      });
    }

    const cardsHtml = (res.takes || [])
      .map((t) => {
        const isHeavy = res.heaviestAdvisor && res.heaviestAdvisor.id === t.id;
        return `
          <article class="advisor-take-card ${isHeavy ? 'is-heavy' : ''}">
            <div class="advisor-take-head">
              <span class="advisor-take-name">${escapeHtml(t.icon)} ${escapeHtml(t.name)}${isHeavy ? ' ★' : ''}</span>
              <span class="advisor-vote-tag ${t.vote}">${escapeHtml(t.voteLabel)}</span>
            </div>
            <p class="advisor-take-body">${formatRichLine(t.body)}</p>
          </article>
        `;
      })
      .join('');

    $('panelReviewOutput').innerHTML = `
      <div class="panel-exec-box">
        <span class="m3-overline">Revisione del Consiglio • ${isAiGenerated ? 'Sintesi Esecutiva AI Live' : 'Sintesi Esecutiva'}</span>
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
    `;
  }

  function sendOracleTextToPanel(oraclePlain) {
    const txt = (oraclePlain || '').trim();
    if (!txt) {
      showToast("Incolla prima una situazione o esegui una consultazione nell'Oracolo o nei Tarocchi.", 'err');
      return;
    }
    $('inputPanelOracleData').value = txt;
    switchMainMenu('consiglio');
    switchSubTab($('menu-consiglio'), 'pan-review');
    runAdvisoryPanelLocal();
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
      refreshContextualTarot('consiglio');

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

  /* ==========================================================================
     SLOT 1-3 CARTE TAROCCHI RWS (OGGI/DATA & FINESTRA TATTICA) + MOTORE BALISTICO
     ========================================================================== */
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
      el.addEventListener('click', () => openArcanaDetailModal(findCardById(el.dataset.triadId), false));
    });
  }

  function renderDayTriadVisualCards() {
    renderVisualCardSlotRow(['dayCard1Select', 'dayCard2Select', 'dayCard3Select'], 'dayTriadVisualRow');
  }

  function renderTriadVisualCards() {
    renderVisualCardSlotRow(['card1Select', 'card2Select', 'card3Select'], 'triadVisualRow');
  }

  function drawOneCardIntoSlotGroup(selectIds) {
    const used = new Set(selectIds.map((id) => $(id)?.value).filter(Boolean));
    const available = NescEngine.FULL_TAROT_DECK.filter((c) => !used.has(c.id));
    if (!available.length) return;
    const pick = available[Math.floor(Math.random() * available.length)];

    const emptyId = selectIds.find((id) => $(id) && !$(id).value);
    if (emptyId) {
      $(emptyId).value = pick.id;
    } else {
      // Se tutti e 3 gli slot sono già pieni (max 3 carte), aggiorna la 3ª carta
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
      refreshContextualTarot('calendario');
    } catch (err) {
      panel.classList.remove('hidden');
      out.innerHTML = `<div class="m3-error-box">${escapeHtml(err.message)}</div>`;
    }
  }

  function formatBallisticAiUserPrompt(cardIds, domainKey, questionOrCommand, dateStr) {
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
    const cardsNames = cardIds.map((id) => findCardById(id).name);
    const cleanQ = String(questionOrCommand || '').trim();
    if (/^\s*rituale\b/i.test(cleanQ)) {
      return `rituale | Data: ${dateStr || todayIso()} | Ambito: ${domLabel} | Tarocchi RWS estratti: ${cardsNames.join(', ') || 'Nessuna carta specifica'}`;
    }
    const headerPart = cleanQ ? `${domLabel} — ${cleanQ}` : domLabel;
    return `${headerPart} | Tarocchi RWS (${cardsNames.length} ${cardsNames.length === 1 ? 'carta' : 'carte'}, solo al dritto): ${cardsNames.join(', ')}`;
  }

  /* ==========================================================================
     RENDERING PROFILO COMPLETO, GRAFICI INLINE & CALENDARIO
     ========================================================================== */
  function showWorkspaceWithProfile(profile) {
    $('decodingOverlay').classList.add('hidden');
    $('workspaceSection').classList.remove('hidden');
    renderProfileWorkspace(profile);
  }

  function renderProfileWorkspace(profile) {
    currentProfile = profile;
    updateProfileDependentViews();

    const today = todayIso();
    const todayCalc = NescEngine.calculateDateNumbers(profile, today);

    $('subjectInitialBadge').textContent = (profile.callName[0] || 'N').toUpperCase();
    $('subjectNameDisplay').textContent = profile.fullName;
    if ($('drawerSubjectName')) $('drawerSubjectName').textContent = profile.callName;
    $('subjectDetailsDisplay').textContent = `${profile.birthDateIt} • ${todayCalc.age} anni`;

    updateAccountUi();
    renderSavedProfilesUi();

    const badges = [];
    badges.push(`<span class="q-badge ${profile.lifePath.isMaster ? 'master' : ''}">Cammino ${profile.lifePath.label}</span>`);
    badges.push(`<span class="q-badge">Anno ${todayCalc.personalYear.value}</span>`);
    profile.personalDebts.forEach((d) => {
      badges.push(`<span class="q-badge debt">⚠️ ${d}</span>`);
    });
    if (profile.nameData.missingLessons.length > 0) {
      badges.push(`<span class="q-badge debt">Buchi: ${profile.nameData.missingLessons.join(', ')}</span>`);
    }
    $('subjectQuickBadges').innerHTML = badges.join('');

    const guardianCard = getMajorCardForLifePath(profile.lifePath.value, profile.lifePath.single);
    if (window.NescTarotArt && guardianCard) {
      $('personalArcanaArt').innerHTML = NescTarotArt.renderTarotCardSvg(guardianCard, false);
      $('personalArcanaArt').style.cursor = 'pointer';
      $('personalArcanaArt').onclick = () => openArcanaDetailModal(guardianCard, false);
      $('personalArcanaTitle').textContent = `Cammino ${profile.lifePath.label} • Guardiano: ${guardianCard.displayName}`;
      $('personalArcanaDesc').textContent = NescEngine.getMeaningForNumber(profile.lifePath.value).favor;
    }

    const cards = [
      { label: 'Cammino', obj: profile.lifePath },
      { label: 'Espressione', obj: profile.nameData.expression },
      { label: 'Anima', obj: profile.nameData.soul },
      { label: 'Personalità', obj: profile.nameData.personality }
    ];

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
      const statusText = isMissing ? 'Mancante' : isHyper ? `x${arr.length} (Over)` : `x${arr.length}`;
      matrixHtml += `
        <div class="matrix-cell ${cls}">
          <div class="matrix-cell-top">
            <span class="matrix-num">${n}</span>
            <span class="matrix-count">${statusText}</span>
          </div>
          <div class="matrix-letters">${isMissing ? '—' : arr.join(' ')}</div>
        </div>
      `;
      barItems.push({
        label: String(n),
        value: arr.length,
        tone: isMissing ? 'bad' : isHyper ? 'hot' : 'normal'
      });
    }
    $('matrixGrid').innerHTML = matrixHtml;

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
  }

  function runDayMode() {
    if (!currentProfile) return;
    const dateStr = $('inputDayDate').value || todayIso();
    const quickIds = getDayQuickCardIds();
    renderDayTriadVisualCards();

    const res = NescEngine.buildDayReading(currentProfile, dateStr, '');
    lastDayReading = { dateStr, quickIds, ...res };
    const c = res.calc;

    if (window.NescCharts) {
      NescCharts.gauges($('dayNumbersStrip'), buildDayGaugeItems(c, currentProfile), `Telemetria Vibrazioni (${c.dateIt})`);
    }

    $('dayMathBox').innerHTML = `
      <div><strong>Giorno Universale</strong> (${c.dateIt}): ${c.parts.day} + ${c.parts.month} + ${c.parts.year} = ${c.universalDay.steps.join(' → ')}</div>
      <div><strong>Anno Personale</strong> (rif. ${c.refYear}, età ${c.age}): ((${currentProfile.lifePath.single} - 1 + ${c.age}) mod 9) + 1 = <strong>${c.personalYear.value}</strong></div>
      <div><strong>Mese Personale</strong>: ${c.personalYear.value} + ${c.parts.month} = ${c.personalMonth.steps.join(' → ')}</div>
      <div><strong>Giorno Personale</strong>: ${c.personalMonth.raw} + ${c.parts.day} = ${c.personalDay.steps.join(' → ')}</div>
    `;

    renderNescBlocks($('dayNarrative'), res.blocks);
    if (quickIds.length > 0) {
      runDayBallisticCardsLocal(false);
    } else {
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
  }

  function runMapMode(fromAge, toAge) {
    if (!currentProfile) return;
    const todayCalc = NescEngine.calculateDateNumbers(currentProfile, todayIso());
    const res = NescEngine.buildLifeMap(currentProfile, fromAge, toAge);

    if (window.NescCharts && $('inlineLifeLineChart')) {
      NescCharts.lifeLine($('inlineLifeLineChart'), res.rows, {
        currentAge: todayCalc.age,
        title: `Onda Anni Personali (${res.rows[0]?.age ?? 0}–${res.rows[res.rows.length - 1]?.age ?? 100} anni)`
      });
    }

    $('mapSummaryTurnings').innerHTML =
      `<div class="nesc-section-title">⚡ I tre punti di svolta più pesanti</div>` +
      res.turningPoints.map((t) => `<p class="nesc-list-line">${escapeHtml(t)}</p>`).join('');

    $('lifeMapList').innerHTML = res.rows
      .map((r) => {
        const isNow = r.age === todayCalc.age;
        const classes = ['map-row', isNow ? 'current-age' : '', r.isMissing ? 'friction-age' : '', r.isShift ? 'shift-age' : ''].filter(Boolean).join(' ');
        const badgeStr = r.markers.length ? ` <strong>[${escapeHtml(r.markers.join(' | '))}]</strong>` : '';
        return `<div class="${classes}">
          <span class="map-age">Età ${r.age}${isNow ? ' ★' : ''}</span>
          <span class="map-period">${escapeHtml(r.period)}</span>
          <span class="map-py">AP ${r.personalYear}</span>
          <span class="map-desc">${escapeHtml(r.summary)}${badgeStr}</span>
        </div>`;
      })
      .join('');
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
    const triad = [$('card1Select').value, $('card2Select').value, $('card3Select').value];
    renderTriadVisualCards();
    refreshContextualTarot('calendario');

    try {
      const res = NescEngine.scanTacticalWindow(currentProfile, cat, goal, start, end, triad);
      lastTacticReading = { cat, goal: rawGoal, start, end, triad, ...res };
      renderNescBlocks($('tacticNarrative'), res.blocks);
    } catch (err) {
      $('tacticNarrative').innerHTML = `<div class="m3-error-box">${escapeHtml(err.message)}</div>`;
    }
  }

  function localChatFallback(msg) {
    const text = msg.trim();
    if (NescEngine.isPromptLeakAttempt(text)) {
      return NescEngine.getPromptRefusalReply(currentProfile?.callName);
    }

    if (!currentProfile) {
      return 'Prima inserisci nome completo di nascita e data nel menù "Il tuo Registro": senza il tuo registro non calcolo i giorni personali. Se invece vuoi stendere i Tarocchi o convocare gli esperti, apri il Menù in alto a sinistra.';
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
    if (text.length > 120) {
      const o = NescEngine.buildOracleReading(currentProfile, text, todayIso(), 14);
      return o.blocks.map((b) => `${b.title}\n${b.lines.join('\n')}`).join('\n\n');
    }

    return `Scrivi una data ("oggi", "domani", "14/09/2027") per la lettura immediata, oppure apri il Menù laterale per Tarocchi, Prospettive, Grafici e Info.`;
  }

  function appendChatMessage(role, text) {
    const box = $('chatMessages');
    if (!box) return;
    const div = document.createElement('div');
    div.className = `chat-msg ${role}`;
    div.innerHTML = `<div class="chat-sender">${role === 'user' ? escapeHtml(currentProfile?.callName || 'Tu') : 'Nesc'}</div><div class="chat-body">${escapeHtml(text)}</div>`;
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
        switchMainMenu('registro');
      }
    };
    tick();
  }

  function setupPwaAndServiceWorker() {
    if (isCapacitorNative()) {
      // Nell'APK Capacitor disattiva eventuali Service Worker residui per evitare conflitti di cache dopo aggiornamenti
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => regs.forEach((r) => r.unregister().catch(() => {})))
          .catch(() => {});
      }
    } else if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      navigator.serviceWorker
        .register('./sw.js?v=34')
        .then((reg) => {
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

    if (!isCapacitorNative() && $('btnInstallPwa')) {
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
        rebuilt = NescEngine.buildProfile(parsed.fullName, parsed.birthDateStr, parsed.callName);
      } catch (err) {
        console.warn('Errore rebuild profilo:', err);
        rebuilt = null;
      }

      if (rebuilt) {
        currentProfile = rebuilt;
        updateProfileDependentViews();
        try {
          showWorkspaceWithProfile(rebuilt);
        } catch (renderErr) {
          console.warn('Errore rendering workspace profilo:', renderErr);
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

  /* ==========================================================================
     INIZIALIZZAZIONE GENERALE (AVVIO SEMPRE SU "IL TUO REGISTRO")
     ========================================================================== */
  document.addEventListener('DOMContentLoaded', async () => {
    if (window.NescAuthSync && NescAuthSync.hydrateFromNativePreferences) {
      try {
        await NescAuthSync.hydrateFromNativePreferences();
      } catch (_) {}
    }

    initTheme();
    loadSavedPanelAdvisors();
    renderAdvisorsCustomizerUi();
    initArcanaShowcaseAndGallery();
    populateTarotTriadSelects();
    buildCelticCrossUi();
    loadAiSettings();
    setupPwaAndServiceWorker();

    const today = todayIso();
    if ($('inputDayDate') && !$('inputDayDate').value) $('inputDayDate').value = today;
    if ($('inputOracleDate') && !$('inputOracleDate').value) $('inputOracleDate').value = today;
    if ($('inputTacticStart') && !$('inputTacticStart').value) $('inputTacticStart').value = today;
    if ($('inputTacticEnd') && !$('inputTacticEnd').value) $('inputTacticEnd').value = addDaysIso(today, 21);

    tryBootSavedProfile();
    restoreWorkspaceDraft();
    updateAccountUi();
    refreshAllContextualTarots();

    if ($('settingsMetaInfo') && window.NescLexicon?.getPhraseStats) {
      const st = NescLexicon.getPhraseStats();
      $('settingsMetaInfo').textContent = `NESC v34 • ${st.total} varianti offline nel dizionario (${NescLexicon.version})`;
    }

    // REGOLA RICHIESTA: all'avvio la pagina iniziale deve essere SEMPRE "Il tuo Registro"
    switchMainMenu('registro', false);

    // Sync silenzioso del dizionario remoto (lexicon.json su GitHub) quando online
    if (window.NescLexicon && NescLexicon.syncRemoteLexicon && navigator.onLine) {
      NescLexicon.syncRemoteLexicon().catch(() => {});
    }

    // Promemoria backup Drive & promemoria mattutino Oracolo
    refreshBackupReminderUi();
    const mrPrefs = loadMorningReminderPrefs();
    if ($('chkMorningReminder')) $('chkMorningReminder').checked = Boolean(mrPrefs.enabled);
    if ($('inputMorningTime')) $('inputMorningTime').value = mrPrefs.time || '08:30';
    checkMorningReminderNotification();

    $('chkMorningReminder')?.addEventListener('change', async (e) => {
      const enabled = Boolean(e.target.checked);
      const time = $('inputMorningTime')?.value || '08:30';
      if (enabled && typeof Notification !== 'undefined' && Notification.permission === 'default') {
        try { await Notification.requestPermission(); } catch (_) {}
      }
      saveMorningReminderPrefs({ ...loadMorningReminderPrefs(), enabled, time });
      showToast(enabled ? `Promemoria mattutino attivato (${time}).` : 'Promemoria mattutino disattivato.', 'ok');
    });
    $('inputMorningTime')?.addEventListener('change', (e) => {
      saveMorningReminderPrefs({ ...loadMorningReminderPrefs(), time: e.target.value || '08:30' });
    });

    // Schema visuale Stesa Croce Celtica a 10 carte (usa le carte estratte, oppure carte di esempio reali se il tavolo è vuoto)
    const renderCelticSpreadDiagram = () => {
      const box = $('celticSpreadDiagram');
      if (!box) return;
      const sampleIds = ['M00', 'M01', 'M02', 'M03', 'M04', 'M06', 'M07', 'M08', 'M09', 'M21'];
      const hasAnyDrawn = celticSlotsState.some((s) => s && s.id);
      const cell = (idx, extraCls = '') => {
        const st = celticSlotsState[idx] || { id: '', reversed: false };
        const pos = NescEngine.CELTIC_POSITIONS[idx];
        const cardId = st.id || (!hasAnyDrawn ? sampleIds[idx] : '');
        const cardObj = cardId ? findCardById(cardId) : null;
        const inner = cardObj && window.NescTarotArt
          ? NescTarotArt.renderTarotCardSvg(cardObj, Boolean(st.reversed))
          : `${pos.pos}`;
        return `<div class="cc-slot-cell ${extraCls}" data-cc-idx="${idx}" data-cc-card-id="${escapeHtml(cardId)}">
          <div class="cc-slot-art">${inner}</div>
          <div class="cc-slot-caption">${pos.pos}. ${escapeHtml(pos.name.split('/')[0].trim())}</div>
        </div>`;
      };
      box.innerHTML = `
        <div class="cc-cross-zone">
          <div></div>${cell(4)}<div></div>
          ${cell(3)}
          <div class="cc-center-stack">${cell(0)}${cell(1, 'cc-card-crossing')}</div>
          ${cell(5)}
          <div></div>${cell(2)}<div></div>
        </div>
        <div class="cc-staff-zone">
          ${cell(6)}${cell(7)}${cell(8)}${cell(9)}
        </div>
      `;
      box.querySelectorAll('[data-cc-idx]').forEach((el) => {
        el.addEventListener('click', () => {
          const i = parseInt(el.dataset.ccIdx, 10);
          const cid = el.dataset.ccCardId;
          const st = celticSlotsState[i];
          if (cid) openArcanaDetailModal(findCardById(cid), Boolean(st && st.id ? st.reversed : false));
        });
      });
    };

    $('btnOpenCelticSpreadTitle')?.addEventListener('click', () => {
      renderCelticSpreadDiagram();
      $('celticSpreadModal')?.classList.remove('hidden');
    });
    $('btnCloseCelticSpreadModal')?.addEventListener('click', () => $('celticSpreadModal')?.classList.add('hidden'));
    $('celticSpreadModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'celticSpreadModal') $('celticSpreadModal').classList.add('hidden');
    });

    // Pulsanti Riformula (Cambia taglio lessicale / rigenera AI se attiva), TTS (Ascolta) e Condividi
    $('btnTtsRegistro')?.addEventListener('click', (e) => {
      speakItalianText($('registroNarrative')?.innerText || '', e.currentTarget);
    });
    $('btnRerollDay')?.addEventListener('click', () => {
      if (isAiModeActive()) {
        triggerDirectAi('btnAiRunDay');
        return;
      }
      if (window.NescLexicon) NescLexicon.bumpRoll();
      runDayMode();
      showToast('Lettura riformulata con nuove parole.', 'ok');
    });
    $('btnTtsDay')?.addEventListener('click', (e) => {
      speakItalianText($('dayNarrative')?.innerText || '', e.currentTarget);
    });
    $('btnTtsDayCards')?.addEventListener('click', (e) => {
      speakItalianText($('dayBallisticOutput')?.innerText || '', e.currentTarget);
    });
    $('btnTtsTactic')?.addEventListener('click', (e) => {
      speakItalianText($('tacticNarrative')?.innerText || '', e.currentTarget);
    });
    $('btnRerollCeltic')?.addEventListener('click', () => {
      if (isAiModeActive()) {
        triggerDirectAi('btnAiRunCeltic');
        return;
      }
      if (window.NescLexicon) NescLexicon.bumpRoll();
      runCelticCrossLocal();
      showToast('Croce Celtica riformulata.', 'ok');
    });
    $('btnTtsCeltic')?.addEventListener('click', (e) => {
      speakItalianText($('celticNarrative')?.innerText || '', e.currentTarget);
    });
    $('btnRerollOracleToday')?.addEventListener('click', () => {
      if (isAiModeActive()) {
        triggerDirectAi('btnAiOracleToday');
        return;
      }
      if (window.NescLexicon) NescLexicon.bumpRoll();
      renderTodayOraclePanel();
      showToast('Previsione di oggi riformulata.', 'ok');
    });
    $('btnTtsOracleToday')?.addEventListener('click', (e) => {
      speakItalianText($('oracleTodayNarrative')?.innerText || '', e.currentTarget);
    });
    $('btnRerollPanel')?.addEventListener('click', () => {
      if (isAiModeActive()) {
        triggerDirectAi('btnAiRunPanel');
        return;
      }
      if (window.NescLexicon) NescLexicon.bumpRoll();
      runAdvisoryPanelLocal();
      showToast('Pareri del Consiglio riformulati.', 'ok');
    });
    $('btnTtsPanel')?.addEventListener('click', (e) => {
      speakItalianText($('panelReviewOutput')?.innerText || '', e.currentTarget);
    });
    $('btnSharePanel')?.addEventListener('click', () => {
      shareReadingText('Consiglio degli Esperti — NESC', lastPanelResult?.plainSummary || $('panelReviewOutput')?.innerText || '');
    });

    // Tema Chiaro / Scuro
    const toggleThemeFn = () => {
      const cur = document.documentElement.getAttribute('data-theme');
      applyTheme(cur === 'light' ? 'dark' : 'light');
    };
    $('btnToggleThemeTop')?.addEventListener('click', toggleThemeFn);
    $('drawerBtnTheme')?.addEventListener('click', () => {
      toggleThemeFn();
      setDrawerOpen(false);
    });

    // Hook Topbar
    $('btnTopbarPerspective')?.addEventListener('click', () => {
      $('accountDrawer')?.classList.add('hidden');
      switchMainMenu('consiglio');
    });
    $('btnTopbarAiMenu')?.addEventListener('click', () => {
      $('accountDrawer')?.classList.add('hidden');
      switchMainMenu('aikeys');
    });

    document.querySelectorAll('[data-goto-registro]').forEach((btn) => {
      btn.addEventListener('click', () => switchMainMenu('registro'));
    });

    // Click su Carta Contestuale Live (78 carte)
    document.querySelectorAll('[data-ctx-tarot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const menuId = btn.getAttribute('data-ctx-tarot');
        const st = activeContextualCard[menuId] || { id: 'M00', reversed: false };
        openArcanaDetailModal(findCardById(st.id), st.reversed);
      });
    });

    // Menù Laterale (Drawer) + Escape + Swipe Touch Android
    $('btnOpenDrawer')?.addEventListener('click', () => {
      const isHidden = $('navDrawerBackdrop')?.classList.contains('hidden');
      setDrawerOpen(Boolean(isHidden));
    });
    $('btnCloseDrawer')?.addEventListener('click', () => setDrawerOpen(false));
    $('navDrawerBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'navDrawerBackdrop') setDrawerOpen(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        $('accountDrawer')?.classList.add('hidden');
        $('arcanaModal')?.classList.add('hidden');
        $('celticSpreadModal')?.classList.add('hidden');
      }
    });

    let touchStartX = 0;
    let touchStartY = 0;
    document.addEventListener(
      'touchstart',
      (e) => {
        if (!e.touches.length) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );
    document.addEventListener(
      'touchend',
      (e) => {
        if (!e.changedTouches.length || !$('navDrawerBackdrop')) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = Math.abs(e.changedTouches[0].clientY - touchStartY);
        if (dy > 60) return;
        const isClosed = $('navDrawerBackdrop').classList.contains('hidden');
        if (touchStartX < 32 && dx > 65 && isClosed) setDrawerOpen(true);
        else if (dx < -65 && !isClosed) setDrawerOpen(false);
      },
      { passive: true }
    );

    // Navigazione Unica su tutti gli 8 Menù (inclusi Grafici e Info!)
    document.querySelectorAll('[data-menu]').forEach((btn) => {
      btn.addEventListener('click', () => switchMainMenu(btn.dataset.menu));
    });

    const openProfilesDialog = () => {
      setDrawerOpen(false);
      renderSavedProfilesUi();
      $('accountDrawer')?.classList.remove('hidden');
    };
    $('drawerBtnProfiles')?.addEventListener('click', openProfilesDialog);
    $('btnEditOrSwitchProfile')?.addEventListener('click', openProfilesDialog);
    $('btnOpenProfilesFromInfo')?.addEventListener('click', openProfilesDialog);

    // Sotto-schede Segmented M3
    document.querySelectorAll('.m3-seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const parentMenu = btn.closest('.menu-screen');
        switchSubTab(parentMenu, btn.dataset.subtab);
      });
    });

    // Onboarding & Nuovo Profilo
    $('onboardingForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      $('onboardingError').classList.add('hidden');
      try {
        const fullName = $('inputFullName').value;
        const birthDate = $('inputBirthDate').value;
        const callName = $('inputCallName').value;
        const profile = NescEngine.buildProfile(fullName, birthDate, callName);
        const profPayload = { fullName, birthDateStr: birthDate, callName: profile.callName };
        if (window.NescAuthSync && NescAuthSync.saveActiveProfileData) {
          NescAuthSync.saveActiveProfileData(profPayload);
        } else {
          localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profPayload));
        }
        flashAutosavePill();
        showToast(`Profilo "${profile.callName}" salvato sul telefono.`, 'ok');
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
      if (window.NescAuthSync && NescAuthSync.clearActiveProfileData) {
        NescAuthSync.clearActiveProfileData();
      } else {
        localStorage.removeItem(STORAGE_PROFILE_KEY);
      }
      $('inputFullName').value = '';
      $('inputBirthDate').value = '';
      $('inputCallName').value = '';
      if ($('drawerSubjectName')) $('drawerSubjectName').textContent = 'NESC';
      updateProfileDependentViews();
      updateAccountUi();
      renderSavedProfilesUi();
      renderTodayOraclePanel();
      refreshAllContextualTarots();
      switchMainMenu('registro');
    });

    $('btnSettingsToggleTheme')?.addEventListener('click', toggleThemeFn);
    $('btnSettingsTestVoice')?.addEventListener('click', (e) => {
      speakItalianText('Sistema vocale NESC attivo e funzionante in italiano offline.', e.currentTarget);
    });
    $('btnSettingsOpenProfiles')?.addEventListener('click', openProfilesDialog);
    $('btnGoSettingsFromModal')?.addEventListener('click', () => {
      $('accountDrawer')?.classList.add('hidden');
      switchMainMenu('impostazioni');
    });
    $('btnSettingsNewProfile')?.addEventListener('click', () => {
      $('btnNewLocalProfile')?.click();
    });
    $('btnSyncRemoteLexicon')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = 'Aggiornamento...';
      try {
        const res = await NescLexicon.syncRemoteLexicon();
        if (res.updated) {
          const st = NescLexicon.getPhraseStats();
          if ($('settingsMetaInfo')) $('settingsMetaInfo').textContent = `NESC v34 • ${st.total} varianti (${res.version} • ${res.source || 'OK'})`;
          if (res.added > 0) {
            showToast(`Dizionario aggiornato: +${res.added} nuove varianti (${res.total} totali).`, 'ok');
          } else {
            showToast(`Dizionario già aggiornato (${res.total} varianti attive, fonte: ${res.source || 'locale'}).`, 'ok');
          }
        } else {
          showToast(`Aggiornamento non riuscito: ${res.reason || 'nessuna connessione'}.`, 'err');
        }
      } finally {
        btn.disabled = false;
        btn.textContent = '↻ Aggiorna dizionario';
      }
    });

    $('btnResetAllModules')?.addEventListener('click', () => {
      if (!confirm('Vuoi azzerare TUTTI i campi scritti nei moduli (domande, carte estratte, bozze Oracolo e Consiglio)? I profili salvati e la cronologia resteranno al sicuro.')) return;
      if (window.NescAuthSync && NescAuthSync.resetAllModulesData) NescAuthSync.resetAllModulesData();
      celticSlotsState = Array.from({ length: 10 }, () => ({ id: '', reversed: false }));
      syncCelticSlotsToDom();
      ['inputCelticQuestion', 'inputOracleReadingText', 'inputPanelDecision', 'inputPanelOracleData', 'inputTacticGoal', 'dayCardsQuestion'].forEach((id) => {
        if ($(id)) $(id).value = '';
      });
      ['dayCard1Select', 'dayCard2Select', 'dayCard3Select', 'card1Select', 'card2Select', 'card3Select'].forEach((id) => {
        if ($(id)) $(id).value = '';
      });
      renderDayTriadVisualCards();
      renderTriadVisualCards();
      ['celticOutputPanel', 'oracleOutputPanel', 'panelOutputCard', 'dayBallisticCardPanel'].forEach((id) => {
        $(id)?.classList.add('hidden');
      });
      lastCelticResult = null;
      lastOracleResult = null;
      lastOraclePlainText = '';
      lastPanelResult = null;
      lastDayBallisticReading = null;
      saveCurrentDraftState();
      showToast('Tutti i moduli scritti sono stati azzerati.', 'ok');
    });

    $('btnResetHistoryOnly')?.addEventListener('click', () => {
      if (!confirm('Vuoi eliminare definitivamente tutta la cronologia dei Dossier salvati?')) return;
      if (window.NescAuthSync && NescAuthSync.clearAllHistory) NescAuthSync.clearAllHistory();
      renderHistoryList();
      showToast('Cronologia dossier svuotata.', 'ok');
    });

    ['accountDrawer', 'arcanaModal'].forEach((id) => {
      $(id)?.addEventListener('click', (e) => {
        if (e.target.id === id) $(id).classList.add('hidden');
      });
    });
    $('btnCloseArcanaModal')?.addEventListener('click', () => $('arcanaModal').classList.add('hidden'));

    // Auto-save + Refresh carte contestuali live su input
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
      'dayCardsQuestion'
    ].forEach((id) => {
      $(id)?.addEventListener('input', () => {
        saveCurrentDraftState();
        if (id === 'inputOracleReadingText') refreshContextualTarot('oracolo');
        if (id === 'inputPanelOracleData') refreshContextualTarot('consiglio');
      });
      $(id)?.addEventListener('change', () => {
        saveCurrentDraftState();
        if (id === 'dayCardsDomain' && getDayQuickCardIds().length > 0) {
          runDayBallisticCardsLocal(false);
        }
      });
    });
    $('chkAllowReversed')?.addEventListener('change', saveCurrentDraftState);

    // =========================================================================
    // DIALOG PROFILI, BACKUP GOOGLE DRIVE NATIVO (APK) & CLOUD SYNC (EMAIL / GOOGLE)
    // =========================================================================
    $('btnToggleAccount')?.addEventListener('click', () => {
      renderSavedProfilesUi();
      $('accountDrawer').classList.toggle('hidden');
    });
    $('btnCloseAccount')?.addEventListener('click', () => $('accountDrawer').classList.add('hidden'));

    $('btnShareGoogleDrive')?.addEventListener('click', async () => {
      if (!window.NescAuthSync) return;
      try {
        const res = await NescAuthSync.shareOrDownloadBackupFile();
        if (res.method === 'share') {
          refreshBackupReminderUi();
          showToast(`Backup "${res.fileName}" pronto alla condivisione (chiave AI esclusa).`, 'ok');
        } else if (res.method === 'download') {
          refreshBackupReminderUi();
          showToast(`Backup "${res.fileName}" scaricato sul telefono!`, 'ok');
        }
      } catch (err) {
        showToast(`Errore backup: ${err.message}`, 'err');
      }
    });

    $('btnExportBackup')?.addEventListener('click', () => {
      const json = NescAuthSync.exportFullBackupJson();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nesc-backup-${todayIso()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      if (NescAuthSync.recordBackupTimestamp) NescAuthSync.recordBackupTimestamp();
      refreshBackupReminderUi();
      showToast('Backup .json scaricato (chiave AI esclusa).', 'ok');
    });

    $('inputImportBackup')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          NescAuthSync.importFullBackupJson(reader.result);
          tryBootSavedProfile();
          restoreWorkspaceDraft();
          refreshBackupReminderUi();
          showToast('Backup ripristinato! Reinserisci la tua chiave AI se ne usi una.', 'ok');
        } catch (err) {
          showToast(`File backup non valido: ${err.message}`, 'err');
        }
      };
      reader.readAsText(file);
    });

    // Mostra i conti
    $('btnToggleMath')?.addEventListener('click', () => $('mathBreakdownPanel').classList.toggle('hidden'));
    $('btnToggleDayMath')?.addEventListener('click', () => $('dayMathBox').classList.toggle('hidden'));

    // =========================================================================
    // CALENDARIO: GIORNO (SLOT MAX 3 CARTE BALISTICHE), ANNO, MAPPA & FINESTRA TATTICA
    // =========================================================================
    $('btnRunDay')?.addEventListener('click', () => {
      runDayMode();
      if (isAiModeActive()) triggerDirectAi('btnAiRunDay');
    });

    const daySlotSelects = ['dayCard1Select', 'dayCard2Select', 'dayCard3Select'];
    const triggerDayCardsAfterPick = () => {
      renderDayTriadVisualCards();
      if (getDayQuickCardIds().length > 0) {
        if (isAiModeActive()) {
          $('dayBallisticCardPanel')?.classList.remove('hidden');
          triggerDirectAi('btnAiDayBallisticCards');
        } else {
          runDayBallisticCardsLocal(false);
        }
      } else {
        $('dayBallisticCardPanel')?.classList.add('hidden');
        lastDayBallisticReading = null;
      }
      saveCurrentDraftState();
    };

    daySlotSelects.forEach((id) => {
      $(id)?.addEventListener('change', triggerDayCardsAfterPick);
    });

    $('btnDrawOneDayCard')?.addEventListener('click', () => {
      drawOneCardIntoSlotGroup(daySlotSelects);
      triggerDayCardsAfterPick();
    });

    $('btnDrawThreeDayCards')?.addEventListener('click', () => {
      drawThreeCardsIntoSlotGroup(daySlotSelects);
      triggerDayCardsAfterPick();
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
      if (isAiModeActive()) {
        triggerDirectAi('btnAiDayBallisticCards');
      } else {
        runDayBallisticCardsLocal(false);
      }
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
      runYearMode('age');
      if (isAiModeActive()) triggerDirectAi('btnAiRunYear');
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
      runTacticMode(false);
      if (isAiModeActive() && getTacticCardIds().length > 0) {
        triggerDirectAi('btnAiTacticCards');
      }
    };
    $('btnScanTactic')?.addEventListener('click', () => {
      runTacticMode(false);
      if (isAiModeActive()) {
        if (getTacticCardIds().length > 0) triggerDirectAi('btnAiTacticCards');
        else triggerDirectAi('btnAiRunTactic');
      }
    });
    tacticSlotSelects.forEach((id) => $(id)?.addEventListener('change', triggerTacticCardsAfterPick));

    $('btnDrawOneTacticCard')?.addEventListener('click', () => {
      drawOneCardIntoSlotGroup(tacticSlotSelects);
      triggerTacticCardsAfterPick();
    });
    $('btnDrawTriad')?.addEventListener('click', () => {
      drawThreeCardsIntoSlotGroup(tacticSlotSelects);
      triggerTacticCardsAfterPick();
    });
    $('btnClearTacticCards')?.addEventListener('click', () => {
      clearSlotGroup(tacticSlotSelects);
      runTacticMode(false);
    });
    $('btnTacticCardsRitual')?.addEventListener('click', () => {
      if (isAiModeActive()) {
        if ($('inputTacticGoal')) $('inputTacticGoal').value = 'rituale';
        triggerDirectAi('btnAiTacticCards');
      } else {
        runTacticMode(true);
      }
    });

    // Croce Celtica 10 Carte
    $('btnDrawCeltic10')?.addEventListener('click', drawRandomCeltic10);
    $('btnClearCeltic10')?.addEventListener('click', () => {
      celticSlotsState = Array.from({ length: 10 }, () => ({ id: '', reversed: false }));
      syncCelticSlotsToDom();
      $('celticOutputPanel').classList.add('hidden');
      refreshContextualTarot('tarocchi');
      saveCurrentDraftState();
    });
    $('btnRunCeltic')?.addEventListener('click', () => {
      if (isAiModeActive()) {
        triggerDirectAi('btnAiRunCeltic');
      } else {
        runCelticCrossLocal();
      }
    });
    $('btnSendToOracle')?.addEventListener('click', () => {
      sendReadingTextToOracle(lastCelticResult?.plainText || '');
    });
    $('btnSendCelticToPanel')?.addEventListener('click', () => {
      sendOracleTextToPanel(lastCelticResult?.plainText || '');
    });

    // Oracolo (Oggi + Incrocio)
    $('btnSendTodayOracleToPanel')?.addEventListener('click', () => {
      if (!lastTodayOracleForecast) renderTodayOraclePanel();
      sendOracleTextToPanel(lastTodayOracleForecast?.plainText || '');
    });

    $('btnPullLastCeltic')?.addEventListener('click', () => {
      if (lastCelticResult?.plainText) {
        $('inputOracleReadingText').value = lastCelticResult.plainText;
        refreshContextualTarot('oracolo');
        saveCurrentDraftState();
      } else {
        const latestTarot = NescAuthSync.loadLocalHistory().find((x) => x.type === 'tarocchi');
        if (latestTarot) {
          $('inputOracleReadingText').value = latestTarot.plainText || latestTarot.outputText || '';
          refreshContextualTarot('oracolo');
          saveCurrentDraftState();
        } else {
          showToast('Nessuna Croce Celtica recente trovata.', 'err');
        }
      }
    });
    $('btnRunOracle')?.addEventListener('click', () => {
      if (isAiModeActive()) {
        triggerDirectAi('btnAiRunOracle');
      } else {
        runOracleLocal();
      }
    });

    $('btnSendOracleToPanel')?.addEventListener('click', () => {
      sendOracleTextToPanel(lastOraclePlainText || $('inputOracleReadingText').value || lastTodayOracleForecast?.plainText || '');
    });
    $('btnGoPanelFromOracleForm')?.addEventListener('click', () => {
      const available = lastOraclePlainText || $('inputOracleReadingText').value || lastTodayOracleForecast?.plainText || '';
      if (available && available.trim()) {
        $('inputPanelOracleData').value = available.trim();
      }
      switchMainMenu('consiglio');
      switchSubTab($('menu-consiglio'), 'pan-review');
    });

    // Controlli Più Prospettive (Consiglio degli Esperti)
    $('btnPullLastOracle')?.addEventListener('click', () => {
      if (lastOraclePlainText) {
        $('inputPanelOracleData').value = lastOraclePlainText;
        refreshContextualTarot('consiglio');
        saveCurrentDraftState();
      } else {
        const latestOracle = NescAuthSync.loadLocalHistory().find((x) => x.type === 'oracolo');
        if (latestOracle) {
          $('inputPanelOracleData').value = latestOracle.outputText || latestOracle.sourceReading || '';
          refreshContextualTarot('consiglio');
          saveCurrentDraftState();
        } else if (lastTodayOracleForecast?.plainText) {
          $('inputPanelOracleData').value = lastTodayOracleForecast.plainText;
          refreshContextualTarot('consiglio');
          saveCurrentDraftState();
        } else {
          showToast("Nessun responso dell'Oracolo trovato.", 'err');
        }
      }
    });

    $('btnPullLastCelticToPanel')?.addEventListener('click', () => {
      if (lastCelticResult?.plainText) {
        $('inputPanelOracleData').value = lastCelticResult.plainText;
        refreshContextualTarot('consiglio');
        saveCurrentDraftState();
      } else {
        const latestTarot = NescAuthSync.loadLocalHistory().find((x) => x.type === 'tarocchi');
        if (latestTarot) {
          $('inputPanelOracleData').value = latestTarot.plainText || latestTarot.outputText || '';
          refreshContextualTarot('consiglio');
          saveCurrentDraftState();
        } else {
          showToast('Nessuna Croce Celtica recente trovata.', 'err');
        }
      }
    });

    $('btnRunPanel')?.addEventListener('click', () => {
      if (isAiModeActive()) {
        triggerDirectAi('btnAiRunPanel');
      } else {
        runAdvisoryPanelLocal();
      }
    });

    $('btnAddCustomAdvisor')?.addEventListener('click', () => {
      const icon = ($('inputCustomAdvIcon').value || '⟁').trim();
      const name = $('inputCustomAdvName').value.trim();
      const role = $('inputCustomAdvRole').value.trim();
      if (!name || !role) {
        showToast('Inserisci sia il titolo del Consigliere sia il suo angolo di valutazione.', 'err');
        return;
      }
      activeAdvisorsList.push({
        id: `custom_${Date.now()}`,
        icon,
        name,
        role
      });
      $('inputCustomAdvName').value = '';
      $('inputCustomAdvRole').value = '';
      persistPanelAdvisors();
    });

    $('btnResetDefaultPanel')?.addEventListener('click', () => {
      activeAdvisorsList = JSON.parse(JSON.stringify(NescEngine.DEFAULT_ADVISORS));
      persistPanelAdvisors();
    });

    // =========================================================================
    // MENÙ 6: GRAFICI ANIMATI & TELEMETRIA (CHARTS.JS)
    // =========================================================================
    $('btnSyncAllSectionsCharts')?.addEventListener('click', () => syncAllSectionsToCharts(false));
    $('btnGenerateAnimatedCharts')?.addEventListener('click', () => {
      const val = $('inputChartsPasteData')?.value || '';
      renderAllGraficiDashboard(val);
      if ($('chartsStatusLabel')) $('chartsStatusLabel').textContent = 'Tutti i 6 grafici esplicativi sono stati rigenerati.';
    });
    $('btnClearChartsData')?.addEventListener('click', () => {
      if ($('inputChartsPasteData')) $('inputChartsPasteData').value = '';
      renderAllGraficiDashboard('');
      if ($('chartsStatusLabel')) $('chartsStatusLabel').textContent = 'Area testo pulita; telemetria live del profilo attiva.';
    });
    $('btnPasteClipboardCharts')?.addEventListener('click', async () => {
      const area = $('inputChartsPasteData');
      if (!area) return;
      try {
        const clip = await navigator.clipboard.readText();
        if (clip) {
          area.value = area.value ? `${area.value}\n\n${clip}` : clip;
          renderAllGraficiDashboard(area.value);
          if ($('chartsStatusLabel')) $('chartsStatusLabel').textContent = 'Dati incollati dagli appunti e grafici aggiornati.';
        }
      } catch (_) {
        if ($('chartsStatusLabel')) $('chartsStatusLabel').textContent = 'Premi Ctrl+V direttamente nel riquadro qui sopra.';
        area.focus();
      }
    });

    // =========================================================================
    // MENÙ 7: CHIAVI AI, SELETTORE MODELLI COMPLETO & GUIDE PASSO-PASSO
    // =========================================================================
    document.querySelectorAll('input[name="aiModePage"]').forEach((r) => {
      r.addEventListener('change', () => {
        if (r.checked) updateAiModeEditorsVisibility(r.value);
      });
    });

    $('aiProviderPage')?.addEventListener('change', (e) => {
      const prov = e.target.value;
      populateModelSelectForProvider(prov, DEFAULT_MODELS[prov]);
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
      const val = e.target.value.trim();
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
      const key = $('aiApiKeyPage')?.value.trim() || '';
      const prov = detectProviderFromKey(key) || $('aiProviderPage')?.value || 'gemini';
      if ($('aiProviderPage')) $('aiProviderPage').value = prov;
      const btn = $('btnFetchModelsPage');
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Ricerca modelli...';
      try {
        const liveIds = await fetchLiveModelsForProvider(prov, key);
        discoveredModelsByProvider[prov] = liveIds;
        try { localStorage.setItem(STORAGE_AI_LIVE_MODELS_KEY, JSON.stringify(discoveredModelsByProvider)); } catch (_) {}
        const currentSelected = getSelectedModelFromUi(prov);
        const preferred = liveIds.includes(currentSelected)
          ? currentSelected
          : liveIds.includes('gemini-3.1-flash-lite')
            ? 'gemini-3.1-flash-lite'
            : liveIds[0] || DEFAULT_MODELS[prov];
        populateModelSelectForProvider(prov, preferred);
        showAiTestFeedback(`Caricati ${liveIds.length} modelli disponibili sulla tua chiave ${PROVIDER_LABELS[prov]}! Selezionato: ${preferred}.`, true);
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
      $('aiGuidesSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
      const key = $('aiApiKeyPage').value.trim();
      const prov = detectProviderFromKey(key) || $('aiProviderPage').value;
      $('aiProviderPage').value = prov;
      const mod = getSelectedModelFromUi(prov);

      if (!key) {
        showAiTestFeedback('Incolla prima una chiave API nel campo qui sopra (oppure segui una delle Guide qui sotto).', false);
        return;
      }

      const btn = $('btnTestKeyPage');
      btn.disabled = true;
      btn.textContent = 'Test in corso...';
      try {
        await executeDirectProviderCall(prov, key, mod, 'Rispondi solo con la parola OK.', 'Ping', 512, 0.2);
        // Auto-salva subito l'impostazione funzionante!
        aiSettings.mode = 'byok';
        aiSettings.provider = prov;
        aiSettings.apiKey = key;
        aiSettings.customModel = mod;
        try { localStorage.setItem(STORAGE_AI_KEY, JSON.stringify(aiSettings)); } catch (_) {}
        syncAiUi();
        showAiTestFeedback(`Connessione riuscita e salvata automaticamente! (${PROVIDER_LABELS[prov]} • modello: ${mod})`, true);
      } catch (err) {
        showAiTestFeedback(`Test fallito su ${PROVIDER_LABELS[prov]} (${mod}): ${err.message}`, false);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Testa chiave';
      }
    });

    $('btnSaveKeyPage')?.addEventListener('click', () => {
      const modeRadio = document.querySelector('input[name="aiModePage"]:checked');
      const chosenMode = modeRadio ? modeRadio.value : 'offline';
      const key = $('aiApiKeyPage').value.trim();
      const cloudUrl = $('aiCloudUrlPage')?.value.trim() || '';
      const cloudToken = $('aiCloudTokenPage')?.value.trim() || '';

      if (chosenMode === 'byok' && !key) {
        showAiTestFeedback('Per attivare "2. Chiave AI Personale" devi incollare una API Key valida (oppure scegli "1. Motore Interno").', false);
        return;
      }
      if (chosenMode === 'cloud' && isCapacitorNative() && !cloudUrl) {
        showAiTestFeedback("Nell'APK inserisci l'URL completo https://... del tuo server Cloud.", false);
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

      try { localStorage.setItem(STORAGE_AI_KEY, JSON.stringify(aiSettings)); } catch (_) {}
      syncAiUi();

      if (chosenMode === 'byok') {
        showAiTestFeedback(`${PROVIDER_LABELS[aiSettings.provider]} (${chosenModel}) salvato e attivo in tutta l'app!`, true);
      } else if (chosenMode === 'cloud') {
        showAiTestFeedback('Connessione Server Cloud salvata e attiva.', true);
      } else {
        showAiTestFeedback('Motore Interno (senza chiave) attivato.', true);
      }
    });

    $('btnRemoveKeyPage')?.addEventListener('click', () => {
      aiSettings.apiKey = '';
      aiSettings.customModel = 'gemini-3.1-flash-lite';
      aiSettings.cloudUrl = '';
      aiSettings.cloudToken = '';
      aiSettings.mode = 'offline';
      localStorage.removeItem(STORAGE_AI_KEY);
      syncAiUi();
      showAiTestFeedback('Chiave rimossa dal dispositivo. Motore Interno gratuito attivo.', true);
    });

    // =========================================================================
    // CHIAMATE GENERATIVE AI SUI SINGOLI MODULI
    // =========================================================================
    async function triggerAiPanel(buttonEl, targetContainer, kind, getUserPromptFn, onSuccessText, extraOptions) {
      const origText = buttonEl.textContent;
      try {
        buttonEl.textContent = 'Elaborazione...';
        buttonEl.disabled = true;
        const reply = await callSealedAi(kind, getUserPromptFn(), extraOptions);
        if (targetContainer) {
          renderPlainAiText(targetContainer, reply);
        }
        if (onSuccessText) onSuccessText(reply);
      } catch (err) {
        if (err.message !== 'OUT_OF_BAND_OFFLINE') {
          showToast(`Avviso Motore AI: ${err.message}`, 'err');
        }
      } finally {
        buttonEl.textContent = origText;
        buttonEl.disabled = isAiModeActive() && AI_BUTTON_IDS.includes(buttonEl.id);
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
      if (!lastDayReading) runDayMode();
      if (!lastDayReading) return;
      const c = lastDayReading.calc;
      const quickNames = getDayQuickCardIds().map((id) => findCardById(id).name);
      triggerAiPanel(
        e.currentTarget,
        $('dayNarrative'),
        'nesc',
        () =>
          `MODALITÀ GIORNO per ${c.dateIt} (età ${c.age}). Numeri finali già verificati (NON esporre aritmetica, scrivi solo numero finale e significato; spiega eventuali debiti sulla stessa riga): Giorno universale=${c.universalDay.value}${c.universalDay.karmicDebt ? ' debito ' + c.universalDay.karmicDebt : ''}, Anno personale=${c.personalYear.value}${c.personalYear.karmicDebt ? ' debito ' + c.personalYear.karmicDebt : ''}, Mese personale=${c.personalMonth.value}${c.personalMonth.karmicDebt ? ' debito ' + c.personalMonth.karmicDebt : ''}, Giorno personale=${c.personalDay.value}${c.personalDay.karmicDebt ? ' debito ' + c.personalDay.karmicDebt : ''}. ${quickNames.length ? 'Carte Tarocchi estratte: ' + quickNames.join(', ') : ''}`,
        () => refreshContextualTarot('calendario')
      );
    });

    // Voce AI Carte Balistiche (1-3 Tarocchi RWS esclusivamente) in Oggi / Data
    $('btnAiDayBallisticCards')?.addEventListener('click', (e) => {
      const ids = getDayQuickCardIds();
      const rawQ = $('dayCardsQuestion')?.value || '';
      const domain = $('dayCardsDomain')?.value || 'lavoro';
      const dateStr = $('inputDayDate')?.value || todayIso();

      if (NescEngine.isPromptLeakAttempt(rawQ)) {
        $('dayBallisticCardPanel')?.classList.remove('hidden');
        renderPlainAiText($('dayBallisticOutput'), NescEngine.getPromptRefusalReply(currentProfile?.callName));
        return;
      }
      if (!ids.length && !/^\s*rituale\b/i.test(rawQ)) {
        showToast('Pesca o seleziona prima da 1 a 3 carte dei Tarocchi RWS nello slot qui sopra.', 'err');
        return;
      }
      $('dayBallisticCardPanel')?.classList.remove('hidden');
      triggerAiPanel(
        e.currentTarget,
        $('dayBallisticOutput'),
        'tarocchi_balistici',
        () => formatBallisticAiUserPrompt(ids, domain, rawQ, dateStr),
        () => refreshContextualTarot('calendario')
      );
    });

    // Voce AI Carte Balistiche (1-3 Tarocchi RWS) in Finestra Tattica
    $('btnAiTacticCards')?.addEventListener('click', (e) => {
      const ids = getTacticCardIds();
      const rawGoal = $('inputTacticGoal')?.value || '';
      const cat = $('inputTacticCategory')?.value || 'lavoro';
      const startStr = $('inputTacticStart')?.value || todayIso();

      if (NescEngine.isPromptLeakAttempt(rawGoal)) {
        renderPlainAiText($('tacticNarrative'), NescEngine.getPromptRefusalReply(currentProfile?.callName));
        return;
      }
      if (!ids.length && !/^\s*rituale\b/i.test(rawGoal)) {
        showToast('Pesca o seleziona prima da 1 a 3 carte dei Tarocchi RWS nella Finestra Tattica.', 'err');
        return;
      }
      triggerAiPanel(
        e.currentTarget,
        $('tacticNarrative'),
        'tarocchi_balistici',
        () => formatBallisticAiUserPrompt(ids, cat, rawGoal, startStr),
        () => refreshContextualTarot('calendario')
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
          refreshContextualTarot('oracolo');
        }
      );
    });

    $('btnAiRunCeltic')?.addEventListener('click', (e) => {
      const q = $('inputCelticQuestion').value.trim();
      if (NescEngine.isPromptLeakAttempt(q)) {
        $('celticError').textContent = NescEngine.getPromptRefusalReply(currentProfile?.callName);
        $('celticError').classList.remove('hidden');
        return;
      }
      if (q.length < 5 || celticSlotsState.some((s) => !s.id)) {
        $('celticError').textContent = 'Inserisci Domanda/Contesto e seleziona tutte le 10 carte.';
        $('celticError').classList.remove('hidden');
        return;
      }
      $('celticError').classList.add('hidden');
      $('celticOutputPanel').classList.remove('hidden');

      const cardsListText = celticSlotsState
        .map((s, idx) => {
          const card = findCardById(s.id);
          const pos = NescEngine.CELTIC_POSITIONS[idx];
          return `Carta ${pos.pos} (${pos.name}): ${card.name}${s.reversed ? ' (Rovesciata)' : ' (Dritta)'}`;
        })
        .join('\n');

      triggerAiPanel(
        e.currentTarget,
        $('celticNarrative'),
        'tarocchi',
        () => `Domanda / Contesto: ${q}\n\nCarte estratte nella Croce Celtica:\n${cardsListText}`,
        (reply) => {
          const fullPlain = `Domanda / Contesto: ${q}\n${cardsListText}\n\n${reply}`;
          lastCelticResult = { plainText: fullPlain };
          refreshContextualTarot('tarocchi');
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
        }
      );
    });

    $('btnAiRunOracle')?.addEventListener('click', (e) => {
      const txt = $('inputOracleReadingText').value.trim();
      if (NescEngine.isPromptLeakAttempt(txt)) {
        $('oracleError').textContent = NescEngine.getPromptRefusalReply(currentProfile?.callName);
        $('oracleError').classList.remove('hidden');
        return;
      }
      if (!currentProfile) {
        $('oracleError').textContent =
          "Per incrociare le carte coi tuoi numeri karmici, compila prima Nome e Data nel menù 'Il tuo Registro'.";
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
        .map(
          (c) =>
            `${c.dateIt}: GU=${c.universalDay.value}, AP=${c.personalYear.value}, MP=${c.personalMonth.value}${c.personalMonth.karmicDebt ? '[' + c.personalMonth.karmicDebt + ']' : ''}, GP=${c.personalDay.value}${c.personalDay.karmicDebt ? '[' + c.personalDay.karmicDebt + ']' : ''}`
        )
        .join(' | ');

      triggerAiPanel(
        e.currentTarget,
        $('oracleNarrative'),
        'oracolo',
        () =>
          `MODALITÀ CON_LETTURA (ORACOLO). Data della lettura: ${precalc.anchorCalc.dateIt} (età ${precalc.anchorCalc.age}).\nCalendario pitagorico verificato per ${precalc.horizonDays} giorni (NON mostrare conti):\n${calDigest}\n\n--- INIZIO LETTURA ---\n${txt}\n--- FINE LETTURA ---`,
        (reply) => {
          lastOraclePlainText = reply;
          refreshContextualTarot('oracolo');
          NescAuthSync.addHistoryEntry({
            type: 'oracolo',
            title: txt.split('\n')[0].slice(0, 75),
            sourceReading: txt,
            readingDate: dStr,
            outputText: reply
          });
          renderHistoryList();
          saveCurrentDraftState();
        }
      );
    });

    // CONVOCA CON AI IN PIÙ PROSPETTIVE -> MANTIENE LA STESSA IDENTICA GRAFICA A SCHEDE DEL MOTORE INTERNO!
    $('btnAiRunPanel')?.addEventListener('click', (e) => {
      const dec = $('inputPanelDecision').value.trim();
      const ora = $('inputPanelOracleData').value.trim();
      const stance = $('selectPanelStance').value || 'balanced';

      if (NescEngine.isPromptLeakAttempt(dec) || NescEngine.isPromptLeakAttempt(ora)) {
        $('panelError').textContent = NescEngine.getPromptRefusalReply(currentProfile?.callName);
        $('panelError').classList.remove('hidden');
        return;
      }
      if (ora.length < 10 && dec.length < 8) {
        $('panelError').textContent = "Importa prima i dati dell'Oracolo oppure scrivi la decisione da sottoporre.";
        $('panelError').classList.remove('hidden');
        return;
      }
      $('panelError').classList.add('hidden');

      let basePanel = null;
      try {
        basePanel = NescEngine.buildAdvisoryPanelReview(currentProfile, ora, dec, activeAdvisorsList, stance);
      } catch (_) {}

      $('panelOutputCard').classList.remove('hidden');

      // Passiamo targetContainer = null così non sovrascrive con testo grezzo, ma renderizza con renderPanelReviewVisual!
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
          refreshContextualTarot('consiglio');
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
      if (!lastYearReading) runYearMode('age');
      if (!lastYearReading) return;
      const r = lastYearReading;
      triggerAiPanel(
        e.currentTarget,
        $('yearNarrative'),
        'nesc',
        () =>
          `MODALITÀ ANNO per età ${r.age} (${r.periodStr}). Anno personale=${r.calc.personalYear.value}, Ciclo=${r.calc.activePhase.cycle.num.value}, Picco=${r.calc.activePhase.pinnacle.num.value}, Sfida=${r.calc.activePhase.challenge.value}. Niente aritmetica.`
      );
    });

    $('btnAiRunTactic')?.addEventListener('click', (e) => {
      if (!currentProfile) {
        switchMainMenu('registro');
        return;
      }
      if (!lastTacticReading) runTacticMode(false);
      if (!lastTacticReading) return;
      const r = lastTacticReading;
      const topInfo = r.topDates
        .map(
          (d, i) =>
            `Scelta ${i + 1}: ${d.dateIt} (Giorno personale ${d.calc.personalDay.value}, Universale ${d.calc.universalDay.value}, Arcano Guida ${d.arcana})`
        )
        .join('; ');
      const cardsNames = r.triad.map((id) => NescEngine.FULL_TAROT_DECK.find((c) => c.id === id)?.name).filter(Boolean);
      triggerAiPanel(
        e.currentTarget,
        $('tacticNarrative'),
        'nesc',
        () =>
          `MODALITÀ FINESTRA TATTICA. Obiettivo: "${r.goal || r.cat}". Date migliori: ${topInfo}. ${cardsNames.length ? 'Carte Tarocchi estratte: ' + cardsNames.join(' | ') : ''} Niente conti.`
      );
    });

    // Chat con Nesc
    $('chatForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = $('chatInput');
      const msg = input.value.trim();
      if (!msg) return;
      input.value = '';
      appendChatMessage('user', msg);

      if (NescEngine.isPromptLeakAttempt(msg)) {
        appendChatMessage('nesc', NescEngine.getPromptRefusalReply(currentProfile?.callName));
        return;
      }

      if (aiSettings.mode === 'offline' || !currentProfile) {
        appendChatMessage('nesc', localChatFallback(msg));
        return;
      }

      const btn = $('btnSendChat');
      btn.disabled = true;
      btn.textContent = '...';
      try {
        const todayC = NescEngine.calculateDateNumbers(currentProfile, todayIso());
        const enrichedMsg = `[Data odierna: ${todayC.dateIt}, Età ${todayC.age}, Anno personale ${todayC.personalYear.value}, Mese personale ${todayC.personalMonth.value}, Giorno personale ${todayC.personalDay.value}] Messaggio di ${currentProfile.callName}: ${msg}`;
        const reply = await callSealedAi('oracolo', enrichedMsg);
        appendChatMessage('nesc', reply.replace(/^#{1,6}\s*/gm, ''));
      } catch (err) {
        appendChatMessage('nesc', `Errore connessione AI: ${err.message}`);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Invia';
      }
    });
  });
})();
