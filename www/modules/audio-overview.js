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
  let currentTurns = [];
  let currentIdx = 0;
  let activeBtnEl = null;
  let activeBtnDefaultLabel = '🎙️ Audio Overview';
  let activeHostEl = null;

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
      const sysPrompt = `Sei il regista di "NESC Audio Overview", un briefing dialogato a 2 voci stile podcast (durata 60-90 secondi) in italiano.
Voci:
- "A" (Analista): lucido, preciso, sintetizza i pilastri numerici, i punti di forza e gli attriti reali di ${callName} (rivolgendosi ${genderNote}).
- "B" (Stratega): pragmatico, incalza con domande brevi e dirette ("Quindi dove si incaglia?", "Qual è la mossa pratica?") e tira le somme.
Regole ferree:
1. Rispondi ESCLUSIVAMENTE con un array JSON valido di 8-10 oggetti: [{"speaker":"A","text":"..."},{"speaker":"B","text":"..."}]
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
    if (!activeHostEl) return;
    if (!currentTurns.length) {
      activeHostEl.classList.add('hidden');
      activeHostEl.innerHTML = '';
      return;
    }

    const turn = currentTurns[Math.min(currentIdx, currentTurns.length - 1)] || currentTurns[0];
    const speakerLabel = turn.speaker === 'A' ? '🎙️ Voce A • Analista' : '⚡ Voce B • Stratega';
    const pct = Math.round(((Math.min(currentIdx + 1, currentTurns.length)) / currentTurns.length) * 100);
    const scriptHtml = currentTurns
      .map((t, i) => {
        const isCur = i === currentIdx && (isPlaying || isPaused);
        return `<div class="nesc-overview-line ${isCur ? 'is-active' : ''}" style="padding:0.35rem 0.5rem;border-radius:8px;margin-bottom:0.25rem;background:${isCur ? 'rgba(0,240,255,0.12)' : 'transparent'};border-left:2px solid ${t.speaker === 'A' ? 'var(--glitch-cyan)' : 'var(--md-secondary)'};">
          <strong style="font-size:0.74rem;color:${t.speaker === 'A' ? 'var(--glitch-cyan)' : 'var(--md-secondary)'};">${t.speaker === 'A' ? 'Analista (A)' : 'Stratega (B)'}:</strong>
          <span style="font-size:0.82rem;">${escapeHtml(t.text)}</span>
        </div>`;
      })
      .join('');

    const eqHtml = `<span class="nesc-eq-bars ${isPaused || !isPlaying ? 'is-paused' : ''}" aria-hidden="true"><span class="nesc-eq-bar"></span><span class="nesc-eq-bar"></span><span class="nesc-eq-bar"></span><span class="nesc-eq-bar"></span><span class="nesc-eq-bar"></span></span>`;
    activeHostEl.classList.remove('hidden');
    activeHostEl.innerHTML = `
      <div style="margin:0.65rem 0 0.85rem;padding:0.75rem 0.9rem;border-radius:14px;border:1px solid var(--md-outline-variant);background:var(--md-surface-container);">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.45rem;">
          <span style="font-size:0.78rem;font-weight:600;color:var(--glitch-cyan);">${eqHtml}${speakerLabel} • ${Math.min(currentIdx + 1, currentTurns.length)}/${currentTurns.length}</span>
          <div class="bar-btns" style="gap:0.35rem;">
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnOverviewPauseToggle">${isPaused ? '▶ Riprendi' : '⏸ Pausa'}</button>
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnOverviewStop">⏹ Stop</button>
          </div>
        </div>
        <div style="height:4px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;margin-bottom:0.5rem;">
          <div style="height:100%;width:${pct}%;background:var(--glitch-cyan);transition:width 0.25s ease;"></div>
        </div>
        <div style="font-size:0.84rem;line-height:1.4;margin-bottom:0.45rem;">${escapeHtml(turn.text)}</div>
        <details>
          <summary style="cursor:pointer;font-size:0.75rem;opacity:0.8;">Mostra copione completo</summary>
          <div style="margin-top:0.45rem;max-height:190px;overflow-y:auto;">${scriptHtml}</div>
        </details>
      </div>
    `;

    activeHostEl.querySelector('#btnOverviewPauseToggle')?.addEventListener('click', () => {
      if (isPaused) resumeOverview();
      else pauseOverview();
    });
    activeHostEl.querySelector('#btnOverviewStop')?.addEventListener('click', () => {
      stopOverview();
    });
  }

  function stopOverview() {
    activeSession += 1;
    isPlaying = false;
    isPaused = false;
    currentIdx = 0;
    global.NescBridge?.haltAudio?.();
    if (activeBtnEl) {
      activeBtnEl.textContent = activeBtnDefaultLabel || '🎙️ Audio Overview';
      activeBtnEl.disabled = false;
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
    if (activeBtnEl) activeBtnEl.textContent = '▶ Riprendi Overview';
    renderPlayerUi();
  }

  async function resumeOverview() {
    if (!isPaused || !currentTurns.length) return;
    isPaused = false;
    isPlaying = true;
    if (activeBtnEl) activeBtnEl.textContent = '⏹ Stop Overview';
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

  async function playTextOverview(rawText, hostElId, btnEl, cacheKeyPrefix, defaultLabel = '🎙️ Audio Overview') {
    const hostEl = document.getElementById(hostElId);
    if (!hostEl) return;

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
    activeHostEl = hostEl;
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

  async function toggleOverview(sourceElId, hostElId, btnEl, cacheKeyPrefix) {
    const srcEl = document.getElementById(sourceElId);
    if (!srcEl) return;
    await playTextOverview((srcEl.innerText || '').trim(), hostElId, btnEl, cacheKeyPrefix, '🎙️ Audio Overview');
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
  }

  global.NescAudioOverview = {
    init,
    toggleOverview,
    playTextOverview,
    stop: stopOverview
  };
})(typeof window !== 'undefined' ? window : globalThis);
