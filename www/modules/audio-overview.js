/* ==========================================================================
   NESC // MODULO AUDIO OVERVIEW (BRIEFING DIALOGATO A 2 VOCI)
   Genera un podcast/briefing a 2 voci (Analista + Stratega) sul profilo o
   su una lettura e lo riproduce alternando voci/toni su Web, Android e OpenAI.
   ========================================================================== */
(function (global) {
  'use strict';

  const dialogueCache = new Map();
  let activeSession = 0;
  let isPlaying = false;
  let isPaused = false;
  let scriptDrawerOpen = false;
  let currentTurns = [];
  let currentIdx = 0;
  let activeBtnEl = null;
  let activeBtnDefaultLabel = '🎙️ Audio Overview';
  let activeHostEl = null;

  function ensureGlobalDock() {
    let dock = document.getElementById('nescGlobalOverviewDock');
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'nescGlobalOverviewDock';
      dock.className = 'hidden';
      dock.setAttribute('role', 'region');
      dock.setAttribute('aria-label', 'NESC Audio Overview Player');
      dock.style.cssText = [
        'position:fixed',
        'left:50%',
        'transform:translateX(-50%)',
        'bottom:calc(74px + env(safe-area-inset-bottom, 0px))',
        'z-index:9990',
        'width:min(94vw, 540px)',
        'box-sizing:border-box',
        'pointer-events:auto'
      ].join(';');
      document.body.appendChild(dock);
    }
    return dock;
  }

  function cleanForVoice(str) {
    return String(str || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/[*_#`~>|]/g, '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildOfflineDialogue(sourceText, profile) {
    const callName = profile?.callName || 'tu';
    const cleanLines = String(sourceText || '')
      .split(/\n+/)
      .map((l) => cleanForVoice(l))
      .filter((l) => l.length > 18);

    const pick = (i, fb) => cleanLines[i] || fb;
    return [
      { speaker: 'A', text: `Eccoci al briefing rapido sui pilastri di ${callName}. Partiamo subito dal quadro centrale.` },
      { speaker: 'B', text: `Andiamo al sodo: qual è la spinta dominante che emerge dalla struttura?` },
      { speaker: 'A', text: pick(0, 'La matrice mostra un asse principale molto netto su cui appoggiare le scelte.') },
      { speaker: 'B', text: `E sul piano pratico, dove rischia di crearsi attrito o dispersione?` },
      { speaker: 'A', text: pick(1, pick(2, 'Il nodo critico sta nel gestire bene i tempi e non disperdere energia su troppi fronti.')) },
      { speaker: 'B', text: `Chiaro. In sintesi, qual è la mossa secca da tenere a mente oggi?` },
      { speaker: 'A', text: pick(cleanLines.length - 1, 'Tagliare il superfluo, proteggere il focus e agire un passo alla volta.') },
      { speaker: 'B', text: `Briefing chiuso. Usalo come bussola operativa.` }
    ];
  }

  function parseAiDialogue(rawReply, profile, fallbackText) {
    const raw = String(rawReply || '').trim();
    try {
      const jsonMatch = raw.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const arr = JSON.parse(jsonMatch[0]);
        const valid = arr
          .filter((x) => x && (x.speaker === 'A' || x.speaker === 'B') && typeof x.text === 'string' && x.text.trim())
          .map((x) => ({ speaker: x.speaker, text: cleanForVoice(x.text) }))
          .filter((x) => x.text.length > 2);
        if (valid.length >= 4) return valid;
      }
    } catch (_) {}

    const lineTurns = [];
    raw.split(/\n+/).forEach((line) => {
      const m = line.match(/^\s*(?:\[?(A|B)\]?|Voce\s*(A|B)|Analista|Stratega)\s*[:\-]\s*(.+)$/i);
      if (m) {
        const tag = (m[1] || m[2] || (/stratega/i.test(line) ? 'B' : 'A')).toUpperCase();
        const txt = cleanForVoice(m[3]);
        if (txt) lineTurns.push({ speaker: tag === 'B' ? 'B' : 'A', text: txt });
      }
    });
    if (lineTurns.length >= 4) return lineTurns;

    return buildOfflineDialogue(fallbackText, profile);
  }

  async function generateDialogue(sourceText, cacheKey) {
    if (cacheKey && dialogueCache.has(cacheKey)) {
      return dialogueCache.get(cacheKey);
    }
    const profile = global.NescBridge?.getProfile?.();
    const isAi = Boolean(global.NescBridge?.isAiActive?.() && global.NescBridge?.callAiRaw);
    let turns;

    if (isAi) {
      const callName = profile?.callName || 'l\'utente';
      const genderNote = profile?.gender === 'f' ? 'al femminile' : 'al maschile';
      const isShort = String(sourceText || '').trim().length < 480;
      const turnsTarget = isShort ? '4-6' : '8-10';
      const durTarget = isShort ? '30-45 secondi' : '60-90 secondi';
      const sysPrompt = `Sei il regista di "NESC Audio Overview", un briefing dialogato a 2 voci stile podcast (durata ${durTarget}) in italiano.
Voci:
- "A" (Analista): lucido, preciso, sintetizza i pilastri numerici, i punti di forza e gli attriti reali di ${callName} (rivolgendosi ${genderNote}).
- "B" (Stratega): pragmatico, incalza con domande brevi e dirette ("Quindi dove si incaglia?", "Qual è la mossa pratica?") e tira le somme.
Regole ferree:
1. Rispondi ESCLUSIVAMENTE con un array JSON valido di ${turnsTarget} oggetti: [{"speaker":"A","text":"..."},{"speaker":"B","text":"..."}]
2. Frasi brevi, naturali da ascoltare ad alta voce, zero markdown, zero emoji, zero elenchi puntati, zero aritmetica esposta.
3. Totale massimo 190 parole.`;

      const userPrompt = `Trasforma questa lettura/responso di NESC in un briefing dialogato a 2 voci:\n\n${String(sourceText || '').slice(0, 3200)}`;
      try {
        const reply = await global.NescBridge.callAiRaw(sysPrompt, userPrompt, 0.72);
        turns = parseAiDialogue(reply, profile, sourceText);
      } catch (_) {
        turns = buildOfflineDialogue(sourceText, profile);
      }
    } else {
      turns = buildOfflineDialogue(sourceText, profile);
    }

    if (cacheKey && turns.length) {
      dialogueCache.set(cacheKey, turns);
    }
    return turns;
  }

  function renderPlayerUi() {
    const dock = ensureGlobalDock();
    if (!currentTurns.length || (!isPlaying && !isPaused)) {
      dock.classList.add('hidden');
      dock.innerHTML = '';
      return;
    }

    const turn = currentTurns[Math.min(currentIdx, currentTurns.length - 1)] || currentTurns[0];
    const speakerLabel = turn.speaker === 'A' ? '🎙️ Voce A • Analista' : '⚡ Voce B • Stratega';
    const pct = Math.round(((Math.min(currentIdx + 1, currentTurns.length)) / currentTurns.length) * 100);
    const scriptHtml = currentTurns
      .map((t, i) => {
        const isCur = i === currentIdx && (isPlaying || isPaused);
        return `<div class="nesc-overview-line ${isCur ? 'is-active' : ''}" style="padding:0.32rem 0.5rem;border-radius:8px;margin-bottom:0.25rem;background:${isCur ? 'rgba(0,240,255,0.14)' : 'transparent'};border-left:2px solid ${t.speaker === 'A' ? 'var(--glitch-cyan, #00f0ff)' : 'var(--md-secondary, #ff2bd6)'};">
          <strong style="font-size:0.72rem;color:${t.speaker === 'A' ? 'var(--glitch-cyan, #00f0ff)' : 'var(--md-secondary, #ff2bd6)'};">${t.speaker === 'A' ? 'Analista (A)' : 'Stratega (B)'}:</strong>
          <span style="font-size:0.79rem;">${escapeHtml(t.text)}</span>
        </div>`;
      })
      .join('');

    const eqHtml = `<span class="nesc-eq-bars ${isPaused || !isPlaying ? 'is-paused' : ''}" aria-hidden="true"><span class="nesc-eq-bar"></span><span class="nesc-eq-bar"></span><span class="nesc-eq-bar"></span><span class="nesc-eq-bar"></span><span class="nesc-eq-bar"></span></span>`;
    dock.classList.remove('hidden');
    dock.innerHTML = `
      <div style="padding:0.65rem 0.85rem;border-radius:16px;border:1px solid var(--glitch-cyan, rgba(0,240,255,0.45));background:var(--md-surface-container-high, #121426);box-shadow:0 12px 34px rgba(0,0,0,0.58);backdrop-filter:blur(12px);">
        ${scriptDrawerOpen ? `<div style="margin-bottom:0.55rem;padding-bottom:0.45rem;border-bottom:1px solid rgba(255,255,255,0.08);max-height:165px;overflow-y:auto;">${scriptHtml}</div>` : ''}
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.45rem;margin-bottom:0.4rem;">
          <span style="font-size:0.76rem;font-weight:700;color:var(--glitch-cyan, #00f0ff);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${eqHtml}${speakerLabel} • ${Math.min(currentIdx + 1, currentTurns.length)}/${currentTurns.length}</span>
          <div class="bar-btns" style="gap:0.3rem;flex-shrink:0;">
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnOverviewScriptToggle" style="min-height:28px;padding:0.12rem 0.5rem;font-size:0.72rem;">${scriptDrawerOpen ? 'Nascondi' : 'Copione'}</button>
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnOverviewPauseToggle" style="min-height:28px;padding:0.12rem 0.55rem;font-size:0.72rem;">${isPaused ? '▶ Riprendi' : '⏸ Pausa'}</button>
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnOverviewStop" style="min-height:28px;padding:0.12rem 0.5rem;font-size:0.72rem;">⏹ Stop</button>
          </div>
        </div>
        <div style="height:4px;border-radius:999px;background:rgba(255,255,255,0.1);overflow:hidden;margin-bottom:0.4rem;">
          <div style="height:100%;width:${pct}%;background:var(--glitch-cyan, #00f0ff);transition:width 0.25s ease;"></div>
        </div>
        <div style="font-size:0.81rem;line-height:1.38;height:2.76em;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;">${escapeHtml(turn.text)}</div>
      </div>
    `;

    dock.querySelector('#btnOverviewScriptToggle')?.addEventListener('click', () => {
      scriptDrawerOpen = !scriptDrawerOpen;
      renderPlayerUi();
    });
    dock.querySelector('#btnOverviewPauseToggle')?.addEventListener('click', () => {
      if (isPaused) resumeOverview();
      else pauseOverview();
    });
    dock.querySelector('#btnOverviewStop')?.addEventListener('click', () => {
      stopOverview();
    });
  }

  function stopOverview() {
    activeSession += 1;
    isPlaying = false;
    isPaused = false;
    scriptDrawerOpen = false;
    currentIdx = 0;
    global.NescBridge?.haltAudio?.();
    if (activeBtnEl && activeBtnEl.isConnected) {
      activeBtnEl.textContent = activeBtnDefaultLabel || '🎙️ Audio Overview';
      activeBtnEl.disabled = false;
    }
    activeBtnEl = null;
    const dock = document.getElementById('nescGlobalOverviewDock');
    if (dock) {
      dock.classList.add('hidden');
      dock.innerHTML = '';
    }
    if (activeHostEl) {
      activeHostEl.classList.add('hidden');
      activeHostEl.innerHTML = '';
    }
  }

  function pauseOverview() {
    if (!isPlaying) return;
    activeSession += 1;
    isPlaying = false;
    isPaused = true;
    global.NescBridge?.haltAudio?.();
    if (activeBtnEl && activeBtnEl.isConnected) activeBtnEl.textContent = '▶ Riprendi Overview';
    renderPlayerUi();
  }

  async function resumeOverview() {
    if (!isPaused || !currentTurns.length) return;
    isPaused = false;
    isPlaying = true;
    if (activeBtnEl && activeBtnEl.isConnected) activeBtnEl.textContent = '⏹ Stop Overview';
    const mySession = ++activeSession;
    await playLoop(mySession);
  }

  async function playLoop(mySession) {
    const voices = global.NescBridge?.getItalianVoices?.() || [];
    const hasTwoVoices = voices.length >= 2;
    const voiceAIdx = hasTwoVoices ? (voices[0].index ?? 0) : null;
    const voiceBIdx = hasTwoVoices ? (voices[1].index ?? 1) : null;

    while (currentIdx < currentTurns.length) {
      if (mySession !== activeSession || !isPlaying) return;
      renderPlayerUi();
      const turn = currentTurns[currentIdx];
      const opts =
        turn.speaker === 'A'
          ? { pitch: 0.94, rate: 1.0, voiceIndex: voiceAIdx, openaiVoice: 'onyx' }
          : { pitch: 1.12, rate: 1.05, voiceIndex: voiceBIdx, openaiVoice: 'nova' };

      if (global.NescBridge?.speakSegment) {
        await global.NescBridge.speakSegment(turn.text, opts);
      }
      if (mySession !== activeSession || !isPlaying) return;
      currentIdx += 1;
      await new Promise((r) => setTimeout(r, 220));
    }

    if (mySession === activeSession) {
      stopOverview();
    }
  }

  async function playTextOverviewEl(rawText, hostEl, btnEl, cacheKeyPrefix, defaultLabel = '🎙️ Audio Overview') {
    const dock = ensureGlobalDock();

    if (activeBtnEl === btnEl && isPlaying) {
      stopOverview();
      return;
    }
    if (activeBtnEl === btnEl && isPaused) {
      await resumeOverview();
      return;
    }

    const cleanTxt = String(rawText || '').trim();
    if (!cleanTxt) {
      global.NescBridge?.toast?.('Genera o apri prima una lettura.', 'err');
      return;
    }

    stopOverview();
    global.NescBridge?.haltAudio?.();
    global.NescTelemetry?.trackFeature?.('audio_overview', cacheKeyPrefix || 'generic');

    // Sblocca speechSynthesis nel gesto utente sincrono prima dell'attesa AI
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const prime = new SpeechSynthesisUtterance(' ');
        prime.volume = 0;
        prime.lang = 'it-IT';
        window.speechSynthesis.speak(prime);
      }
    } catch (_) {}

    activeBtnEl = btnEl;
    activeBtnDefaultLabel = defaultLabel;
    activeHostEl = dock;
    if (hostEl && hostEl !== dock) {
      hostEl.classList.add('hidden');
      hostEl.innerHTML = '';
    }
    const mySession = ++activeSession;

    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = '⏳ Preparo briefing...';
    }

    const profile = global.NescBridge?.getProfile?.();
    const cacheKey = `${cacheKeyPrefix}:${profile?.id || profile?.fullName || 'guest'}:${cleanTxt.slice(0, 80)}`;
    const turns = await generateDialogue(cleanTxt, cacheKey);

    if (mySession !== activeSession) return;

    currentTurns = turns;
    currentIdx = 0;
    isPlaying = true;
    isPaused = false;

    if (btnEl) {
      btnEl.disabled = false;
      btnEl.textContent = '⏹ Stop Overview';
    }
    renderPlayerUi();
    await playLoop(mySession);
  }

  async function playTextOverview(rawText, hostElId, btnEl, cacheKeyPrefix, defaultLabel = '🎙️ Audio Overview') {
    const hostEl = typeof hostElId === 'string' ? document.getElementById(hostElId) : hostElId;
    return playTextOverviewEl(rawText, hostEl, btnEl, cacheKeyPrefix, defaultLabel);
  }

  async function toggleOverview(sourceElId, hostElId, btnEl, cacheKeyPrefix) {
    const srcEl = document.getElementById(sourceElId);
    if (!srcEl) return;
    await playTextOverview((srcEl.innerText || '').trim(), hostElId, btnEl, cacheKeyPrefix, '🎙️ Audio Overview');
  }

  const EXPLICIT_TTS_TEXT_MAP = {
    btnTtsDay: 'dayNarrative',
    btnTtsDominio: 'dominioNarrative',
    btnTtsEnergy: 'energyNarrative',
    btnTtsElements: 'elementsNarrative',
    btnTtsGateAi: 'gateAiNarrative',
    btnTtsMsgTriage: 'msgTriageNarrative',
    btnTtsKarmicRadar: 'karmicRadarNarrative',
    btnTtsOlistica: 'olisticaNarrative',
    btnTtsDream: 'dreamNarrative',
    btnTtsSibilla: 'sibillaNarrative',
    btnTtsTree: 'treeNarrative',
    btnTtsCeltic: 'celticNarrative',
    btnTtsOracle: 'oracleNarrative',
    btnTtsPanel: 'panelReviewOutput',
    btnTtsYear: 'yearNarrative',
    btnTtsSynastry: 'synastryNarrative'
  };

  function extractReadableTextFromScope(scopeEl) {
    if (!scopeEl) return '';
    const clone = scopeEl.cloneNode(true);
    clone.querySelectorAll('button, input, textarea, select, script, style, svg, .bar-btns, .nesc-auto-overview-host, .nesc-auto-voice-bar, .nesc-overview-player, .nesc-v2-subpills').forEach((n) => n.remove());
    return String(clone.innerText || clone.textContent || '')
      .replace(/\s+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function resolveTextForTtsButton(ttsBtn) {
    const explicitId = ttsBtn?.id ? EXPLICIT_TTS_TEXT_MAP[ttsBtn.id] : '';
    if (explicitId) {
      const el = document.getElementById(explicitId);
      const t = (el?.innerText || '').trim();
      if (t) return t;
    }
    const card = ttsBtn?.closest('.m3-card, .m3-surface-box, .sub-pane') || ttsBtn?.parentElement?.parentElement;
    if (card?.querySelector('.nesc-tp-loader-wrap')) {
      return '';
    }
    return extractReadableTextFromScope(card);
  }

  const AUTO_VOICE_TARGETS = [
    { id: 'ringOutput', key: 'ring' },
    { id: 'bunkerOutput', key: 'bunker' },
    { id: 'azzardoResult', key: 'verdetto_lampo' },
    { id: 'sfogoFattiOutput', key: 'sfogo' },
    { id: 'lifeMapNarrative', key: 'mappa_vita' }
  ];

  function enhanceAllVoiceControls(rootEl) {
    const root = rootEl || document.querySelector('.menu-screen.active') || document.getElementById('workspaceSection');
    if (!root) return;

    // 1. Aggiunge 🎙️ Audio Overview accanto a ogni pulsante 🔊 Ascolta (solo nella schermata attiva)
    const buttons = root.querySelectorAll('button');
    for (let i = 0; i < buttons.length; i++) {
      const btn = buttons[i];
      if (btn.dataset.nescAutoOverview === '1') continue;

      // Fast-path: se già potenziato, sincronizza solo lo stato disabled del pulsante fratello
      if (btn.dataset.nescVoiceEnhanced === '1') {
        const siblingOv = btn.nextElementSibling;
        if (siblingOv && siblingOv.dataset?.nescAutoOverview === '1' && activeBtnEl !== siblingOv) {
          const wantDisabled = Boolean(btn.disabled);
          if (siblingOv.disabled !== wantDisabled) siblingOv.disabled = wantDisabled;
        }
        continue;
      }

      const id = btn.id || '';
      const txt = (btn.textContent || '').trim();
      const isTtsBtn = /^btn.*Tts$/i.test(id) || id === 'btnStarMapSpeak' || (txt.length <= 28 && /ascolta/i.test(txt));
      if (!isTtsBtn) continue;

      const parent = btn.parentElement;
      if (!parent) continue;
      btn.dataset.nescVoiceEnhanced = '1';

      // Evita duplicati se c'è già un pulsante Overview nello stesso contenitore o header card
      const headerScope = btn.closest('.card-header-row, .bar-btns') || parent;
      if (headerScope.querySelector('[id*="Overview"], [data-nesc-auto-overview]')) continue;

      if (parent.style && parent.style.display === 'flex' && !parent.style.flexWrap) {
        parent.style.flexWrap = 'wrap';
      }

      const ovBtn = document.createElement('button');
      ovBtn.type = 'button';
      ovBtn.className = 'm3-btn m3-btn-outlined m3-btn-sm';
      ovBtn.dataset.nescAutoOverview = '1';
      ovBtn.title = 'Briefing dialogato a 2 voci (Analista + Stratega)';
      ovBtn.textContent = '🎙️ Audio Overview';
      if (btn.style.minHeight) ovBtn.style.minHeight = btn.style.minHeight;
      if (btn.style.padding) ovBtn.style.padding = btn.style.padding;
      if (btn.style.fontSize) ovBtn.style.fontSize = btn.style.fontSize;
      ovBtn.disabled = Boolean(btn.disabled);

      ovBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const text = resolveTextForTtsButton(btn);
        if (!text) {
          global.NescBridge?.toast?.('Attendi la fine della decodifica del testo...', 'info');
          return;
        }
        const key = id || btn.closest('.sub-pane')?.id || 'panel';
        playTextOverviewEl(text, ensureGlobalDock(), ovBtn, `auto_${key}`, '🎙️ Audio Overview');
      });

      btn.insertAdjacentElement('afterend', ovBtn);
    }

    // 2. Aggiunge barra [🔊 Ascolta + 🎙️ Audio Overview] su output testuali (usando textContent: zero reflow)
    for (let i = 0; i < AUTO_VOICE_TARGETS.length; i++) {
      const { id, key } = AUTO_VOICE_TARGETS[i];
      const el = document.getElementById(id);
      if (!el || el.classList.contains('hidden') || !root.contains(el)) continue;
      if (String(el.textContent || '').trim().length < 30) continue;
      const parentCard = el.closest('.m3-card') || el.parentElement;
      if (!parentCard || parentCard.querySelector('.nesc-auto-voice-bar, [id*="Tts"], [data-nesc-auto-overview]')) continue;

      const bar = document.createElement('div');
      bar.className = 'bar-btns nesc-auto-voice-bar';
      bar.style.cssText = 'gap:0.4rem;margin:0 0 0.55rem;flex-wrap:wrap;';
      bar.innerHTML = `
        <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-auto-tts="1" style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">🔊 Ascolta</button>
        <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-nesc-auto-overview="1" style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">🎙️ Audio Overview</button>
      `;

      el.parentElement.insertBefore(bar, el);

      bar.querySelector('[data-auto-tts]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const t = extractReadableTextFromScope(el);
        global.NescTelemetry?.trackFeature?.('audio_tts', key);
        global.NescBridge?.speak?.(t, e.currentTarget);
      });
      bar.querySelector('[data-nesc-auto-overview]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const t = extractReadableTextFromScope(el);
        playTextOverviewEl(t, ensureGlobalDock(), e.currentTarget, `auto_${key}`, '🎙️ Audio Overview');
      });
    }
  }

  let observerStarted = false;
  function startVoiceEnhancerObserver() {
    if (observerStarted || typeof MutationObserver === 'undefined') return;
    const target = document.getElementById('workspaceSection') || document.body;
    if (!target) return;
    observerStarted = true;
    let timer = null;
    const schedule = () => {
      if (timer) return;
      timer = setTimeout(() => {
        timer = null;
        if (typeof global.requestIdleCallback === 'function') {
          global.requestIdleCallback(() => enhanceAllVoiceControls(), { timeout: 350 });
        } else {
          enhanceAllVoiceControls();
        }
      }, 220);
    };
    const obs = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        if (m.type === 'attributes') {
          if (m.target?.tagName === 'BUTTON') { schedule(); return; }
          continue;
        }
        if (m.addedNodes && m.addedNodes.length) {
          for (let j = 0; j < m.addedNodes.length; j++) {
            if (m.addedNodes[j].nodeType === 1) { schedule(); return; }
          }
        }
      }
    });
    obs.observe(target, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
    enhanceAllVoiceControls();
  }

  function init() {
    document.getElementById('btnOverviewRegistro')?.addEventListener('click', (e) => {
      toggleOverview('registroNarrative', 'registroOverviewPlayer', e.currentTarget, 'registro');
    });
    document.getElementById('btnOverviewOracle')?.addEventListener('click', (e) => {
      toggleOverview('oracleNarrative', 'oracleOverviewPlayer', e.currentTarget, 'oracolo');
    });
    document.getElementById('btnOverviewTodayOracle')?.addEventListener('click', (e) => {
      toggleOverview('oracleTodayNarrative', 'oracleTodayOverviewPlayer', e.currentTarget, 'oracolo_oggi');
    });
    document.getElementById('btnOverviewBriefing')?.addEventListener('click', (e) => {
      toggleOverview('briefingModalBody', 'briefingOverviewPlayer', e.currentTarget, 'briefing');
    });
    document.getElementById('btnOverviewSynastry')?.addEventListener('click', (e) => {
      toggleOverview('synastryNarrative', 'synastryOverviewPlayer', e.currentTarget, 'sinastria');
    });
    document.getElementById('btnOverviewYear')?.addEventListener('click', (e) => {
      toggleOverview('yearNarrative', 'yearOverviewPlayer', e.currentTarget, 'anno');
    });
    document.getElementById('btnOverviewDream')?.addEventListener('click', (e) => {
      toggleOverview('dreamNarrative', 'dreamOverviewPlayer', e.currentTarget, 'sogno');
    });
    document.getElementById('btnOverviewCeltic')?.addEventListener('click', (e) => {
      toggleOverview('celticNarrative', 'celticOverviewPlayer', e.currentTarget, 'celtica');
    });
    document.getElementById('btnOverviewTree')?.addEventListener('click', (e) => {
      toggleOverview('treeNarrative', 'treeOverviewPlayer', e.currentTarget, 'albero');
    });
    document.getElementById('btnOverviewSibilla')?.addEventListener('click', (e) => {
      toggleOverview('sibillaNarrative', 'sibillaOverviewPlayer', e.currentTarget, 'sibilla');
    });
    document.getElementById('btnOverviewPipe3')?.addEventListener('click', (e) => {
      toggleOverview('pipelineResultsHost', 'pipe3OverviewPlayer', e.currentTarget, 'protocollo');
    });
    document.getElementById('btnOverviewPanel')?.addEventListener('click', (e) => {
      toggleOverview('panelReviewOutput', 'panelOverviewPlayer', e.currentTarget, 'consiglio');
    });
    document.addEventListener('click', (e) => {
      const moonBtn = e.target.closest('#btnOverviewMoon');
      if (moonBtn) {
        toggleOverview('moonAudioSource', 'moonOverviewPlayer', moonBtn, 'luna_pianeti');
      }
    });
    startVoiceEnhancerObserver();
  }

  global.NescAudioOverview = {
    init,
    toggleOverview,
    playTextOverview,
    playTextOverviewEl,
    enhanceAllVoiceControls,
    stop: stopOverview
  };
})(typeof window !== 'undefined' ? window : globalThis);
