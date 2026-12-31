/* ==========================================================================
   NESC // TAVOLO TATTICS (Verdetto Lampo, Il Ring, Bunker, Schedario, Sfogo)
   Moduli operativi innestati nelle sub-pillole di Tavolo Tattico.
   100% adattivo sul profilo utente attivo (offline + AI BYOK).
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_SUBJECTS_KEY = 'nesc_subjects_v1';

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  function getUserCtx() {
    const prof = global.NescBridge?.getProfile?.();
    const todayIso = new Date().toISOString().slice(0, 10);
    let gpLabel = '—';
    let gpNum = 5;
    if (prof && global.NescEngine?.calculateDateNumbers) {
      const calc = global.NescEngine.calculateDateNumbers(prof, todayIso);
      gpLabel = calc?.personalDay?.label || '—';
      gpNum = Number(calc?.personalDay?.single || calc?.personalDay?.value) || 5;
    }
    return {
      name: prof?.fullName || 'Utente',
      lp: prof?.lifePath?.label || '—',
      gpLabel,
      gpNum
    };
  }

  function loadSubjects() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_SUBJECTS_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (_) {
      return [];
    }
  }

  function saveSubjects(list) {
    const json = JSON.stringify(list);
    try {
      localStorage.setItem(STORAGE_SUBJECTS_KEY, json);
      global.NescAuthSync?.mirrorPreferenceKey?.(STORAGE_SUBJECTS_KEY, json);
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     1. ROULETTE DECISIONALE (VERDETTO LAMPO + TIMER 10 MIN)
     ------------------------------------------------------------------------ */
  let azzardoSecLeft = 600;
  let azzardoTimerId = null;

  function formatTimer(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function updateTimerUi() {
    const disp = $('azzardoTimerDisplay');
    if (disp) disp.textContent = formatTimer(azzardoSecLeft);
    const btn = $('btnAzzardoTimer');
    if (btn) btn.textContent = azzardoTimerId ? '⏸️ Pausa' : `⏱️ Timer ${formatTimer(azzardoSecLeft)}`;
  }

  function stopAzzardoTimer() {
    if (azzardoTimerId) {
      clearInterval(azzardoTimerId);
      azzardoTimerId = null;
    }
    updateTimerUi();
  }

  function toggleAzzardoTimer() {
    if (azzardoTimerId) {
      stopAzzardoTimer();
      return;
    }
    if (azzardoSecLeft <= 0) azzardoSecLeft = 600;
    azzardoTimerId = setInterval(() => {
      azzardoSecLeft = Math.max(0, azzardoSecLeft - 1);
      updateTimerUi();
      if (azzardoSecLeft === 0) {
        stopAzzardoTimer();
        global.NescBridge?.toast?.('Timer 10:00 scaduto: esegui la decisione scelta.', 'ok');
      }
    }, 1000);
    updateTimerUi();
  }

  async function runAzzardo() {
    const opts = [
      ($('inputAzzardoOpt1')?.value || '').trim(),
      ($('inputAzzardoOpt2')?.value || '').trim(),
      ($('inputAzzardoOpt3')?.value || '').trim()
    ].filter(Boolean);
    if (opts.length < 2) {
      global.NescBridge?.toast?.('Inserisci almeno 2 opzioni per il Verdetto Lampo.', 'err');
      return;
    }
    const deck = global.NescEngine?.FULL_TAROT_DECK || [];
    const card = deck.length ? deck[Math.floor(Math.random() * deck.length)] : { name: 'Il Bagatto', id: 'M01', upright: ['Azione netta'] };
    const ctx = getUserCtx();
    const chosenIdx = (Math.floor(Math.random() * 97) + ctx.gpNum) % opts.length;
    const chosenOpt = opts[chosenIdx];
    const badge = $('azzardoCardBadge');
    const outCard = $('azzardoOutputCard');
    const body = $('azzardoVerdictBody');
    if (badge) badge.textContent = `${card.displayName || card.name} • GP ${ctx.gpLabel}`;
    outCard?.classList.remove('hidden');

    if (global.NescBridge?.isAiActive?.() && global.NescBridge?.callAiRaw) {
      if (body) body.innerHTML = '<p class="m3-helper-text">Calcolo verdetto secco...</p>';
      try {
        const sysPrompt = `Sei NESC in modalità Verdetto Lampo per ${ctx.name} (Cammino ${ctx.lp}, Giorno Personale ${ctx.gpLabel}). Niente filosofia, niente giri di parole: scegli UNA opzione tra quelle fornite, giustificala in 2 righe legandola alla lama estratta e dai 1 azione immediata da fare entro 10 minuti.`;
        const userPrompt = `Opzioni:\n${opts.map((o, i) => `${i + 1}) ${o}`).join('\n')}\nLama estratta: ${card.displayName || card.name} (${(card.upright || []).slice(0, 2).join(', ')})`;
        const reply = await global.NescBridge.callAiRaw(sysPrompt, userPrompt, 0.55);
        if (body) body.innerHTML = `<p>${esc(reply).replace(/\n/g, '<br/>')}</p>`;
        global.NescBridge?.setActiveCase?.('Verdetto Lampo', opts.join(' vs '), `${card.displayName || card.name}: ${reply}`);
      } catch (_) {
        const fallbackTxt = `Scelta netta: ${chosenOpt}. Lama: ${card.displayName || card.name} su GP ${ctx.gpLabel}.`;
        if (body) {
          body.innerHTML = `<p><strong>Scelta netta:</strong> ${esc(chosenOpt)}</p><p><strong>Lama:</strong> ${esc(card.displayName || card.name)} su GP ${esc(ctx.gpLabel)}. Esegui subito il primo passo concreto entro 10 minuti senza riaprire il dubbio.</p>`;
        }
        global.NescBridge?.setActiveCase?.('Verdetto Lampo', opts.join(' vs '), fallbackTxt);
      }
    } else if (body) {
      const fallbackTxt = `Scelta netta: ${chosenOpt}. Lama: ${card.displayName || card.name} su GP ${ctx.gpLabel}.`;
      body.innerHTML = `<p><strong>Scelta netta:</strong> ${esc(chosenOpt)}</p><p><strong>Lama guida:</strong> ${esc(card.displayName || card.name)} incrociata col Giorno Personale <strong>${esc(ctx.gpLabel)}</strong>.<br/><strong>Azione entro 10 minuti:</strong> blocca le alternative e fai la prima mossa operativa su questa scelta.</p>`;
      global.NescBridge?.setActiveCase?.('Verdetto Lampo', opts.join(' vs '), fallbackTxt);
    }

    if (!azzardoTimerId) {
      azzardoSecLeft = 600;
      toggleAzzardoTimer();
    }
  }

  /* ------------------------------------------------------------------------
     2. IL RING (SIMULATORE SCONTRO FRONTALE)
     ------------------------------------------------------------------------ */
  const ringHistory = [];

  function renderRingMessages() {
    const box = $('ringMessages');
    if (!box) return;
    box.innerHTML = ringHistory.map((m) => {
      const isUser = m.role === 'user';
      return `<div style="padding:0.55rem 0.7rem;border-radius:10px;background:${isUser ? 'rgba(0,240,255,0.12)' : 'rgba(255,43,214,0.1)'};border-left:3px solid ${isUser ? '#00f0ff' : '#ff2bd6'};">
        <div style="font-size:0.68rem;font-weight:700;opacity:0.78;margin-bottom:0.2rem;">${isUser ? 'TU' : esc(m.label || 'CONTROPARTE')}</div>
        <div style="font-size:0.86rem;line-height:1.42;">${esc(m.text).replace(/\n/g, '<br/>')}</div>
      </div>`;
    }).join('');
    box.scrollTop = box.scrollHeight;
  }

  function buildOfflineRingReply(counterpart, style, userTurn) {
    const templates = {
      aggressive: [
        `Non ho tempo per queste giustificazioni: dimmi subito cosa porti sul tavolo o chiudiamo qui.`,
        `Stai girando intorno al punto. Perché dovrei accettare le tue condizioni adesso?`,
        `Se non hai una cifra o una data precisa, questa conversazione è finita.`
      ],
      passive: [
        `Capisco il tuo punto, ma sai com'è la situazione... non credo proprio si possa fare come dici tu.`,
        `Certo, hai ragione tu come al solito. Vedremo se riesco, ma non ti prometto niente.`,
        `Pensavo ci fosse più flessibilità da parte tua, mi sorprende questa rigidità.`
      ],
      manipulative: [
        `Dopo tutto quello che ho fatto per venire incontro alle tue esigenze, mi metti davvero davanti a un ultimatum?`,
        `Non pensavo la mettessi sul piano personale. Se fai così vuol dire che non ti fidi.`,
        `Va bene, fai pure come credi, poi però non dire che non ti avevo avvisato.`
      ],
      bureaucratic: [
        `La tua richiesta non rientra nella procedura standard; serve prima una verifica formale che richiede settimane.`,
        `Senza un riferimento scritto precedente non posso autorizzare nulla di quanto chiedi.`,
        `Il regolamento interno prevede altre tempistiche: manda tutto via mail e attenderai riscontro.`
      ]
    };
    const pool = templates[style] || templates.aggressive;
    const idx = ringHistory.length % pool.length;
    const evalTip = userTurn
      ? `\n\n[Coach Ring]: Hai risposto con ${userTurn.split(/\s+/).length} parole. Mantieni frasi brevi, confini netti e nessuna scusa non richiesta.`
      : '';
    return pool[idx] + evalTip;
  }

  async function sendRingTurn(isOpening = false, overrideUserText = '', speakReply = false) {
    const counterpart = ($('inputRingCounterpart')?.value || '').trim() || 'Controparte';
    const context = ($('inputRingContext')?.value || '').trim();
    const style = $('selectRingStyle')?.value || 'aggressive';
    if (!context && isOpening) {
      global.NescBridge?.toast?.('Descrivi prima la posta in gioco o il contesto.', 'err');
      return;
    }
    const arena = $('ringArenaBox');
    arena?.classList.remove('hidden');

    let userText = '';
    if (!isOpening) {
      userText = String(overrideUserText || $('inputRingReply')?.value || '').trim();
      if (!userText) return;
      if (!overrideUserText && $('inputRingReply')) $('inputRingReply').value = '';
      ringHistory.push({ role: 'user', text: userText });
      renderRingMessages();
    } else {
      ringHistory.length = 0;
    }

    if (global.NescBridge?.isAiActive?.() && global.NescBridge?.callAiRaw) {
      const ctx = getUserCtx();
      const styleMap = {
        aggressive: 'aggressivo, diretto e pressante',
        passive: 'passivo-aggressivo e sfuggente',
        manipulative: 'manipolatore e vittimista',
        bureaucratic: 'burocratico e ostruzionista'
      };
      const sysPrompt = `Sei un simulatore di scontro verbale ("Il Ring") per ${ctx.name}. Interpreta "${counterpart}" con stile ${styleMap[style] || 'ostile'}. Contesto: ${context}. Fai una battuta realistica e tagliente (max 3 righe) per mettere alla prova l'utente, poi aggiungi 1 riga finale "[Coach]: ..." con un feedback secco sulla tenuta della risposta.`;
      const transcript = ringHistory.map((m) => `${m.role === 'user' ? 'UTENTE' : counterpart}: ${m.text}`).join('\n');
      const prompt = isOpening ? `Inizia lo scontro come ${counterpart}.` : `Storico:\n${transcript}\nRispondi all'ultima frase dell'utente.`;
      try {
        const reply = await global.NescBridge.callAiRaw(sysPrompt, prompt, 0.78);
        ringHistory.push({ role: 'opponent', label: counterpart, text: reply });
        renderRingMessages();
        global.NescBridge?.setActiveCase?.('Il Ring', counterpart, `${context}\n\n${reply}`);
        if (speakReply && global.NescBridge?.speak) global.NescBridge.speak(reply);
        return;
      } catch (_) {}
    }

    const offlineReply = buildOfflineRingReply(counterpart, style, userText);
    ringHistory.push({ role: 'opponent', label: counterpart, text: offlineReply });
    renderRingMessages();
    global.NescBridge?.setActiveCase?.('Il Ring', counterpart, `${context}\n\n${offlineReply}`);
    if (speakReply && global.NescBridge?.speak) global.NescBridge.speak(offlineReply);
  }

  /* ------------------------------------------------------------------------
     3. BUNKER (GENERATORE RISPOSTE TATTICHE)
     ------------------------------------------------------------------------ */
  async function runBunker() {
    const msg = ($('inputBunkerMsg')?.value || '').trim();
    const friction = $('selectBunkerFriction')?.value || 'cold';
    if (!msg) {
      global.NescBridge?.toast?.('Incolla prima il messaggio ricevuto.', 'err');
      return;
    }
    const outBox = $('bunkerOutputCard');
    const listEl = $('bunkerRepliesList');
    outBox?.classList.remove('hidden');

    let replies = [];
    if (global.NescBridge?.isAiActive?.() && global.NescBridge?.callAiRaw) {
      if (listEl) listEl.innerHTML = '<p class="m3-helper-text">Generazione 3 risposte chirurgiche...</p>';
      const ctx = getUserCtx();
      const toneDesc = friction === 'low' ? 'diplomatico ma fermo' : friction === 'cut' ? 'taglio netto definitivo, zero appigli' : 'freddo, neutro e distaccato';
      const sysPrompt = `Sei il modulo Bunker di NESC per ${ctx.name}. Genera esattamente 3 risposte diverse (separate da "---") con livello di attrito "${toneDesc}", brevi, plausibili e inattaccabili per chiudere o sganciarsi senza aprire polemiche.`;
      try {
        const raw = await global.NescBridge.callAiRaw(sysPrompt, `Messaggio ricevuto:\n${msg}`, 0.65);
        replies = raw.split(/\n?---+\n?/).map((s) => s.trim()).filter(Boolean).slice(0, 3);
      } catch (_) {}
    }

    if (replies.length === 0) {
      if (friction === 'low') {
        replies = [
          'Ti ringrazio per il messaggio. Al momento ho già l’agenda bloccata su altre priorità, ti aggiorno io appena si libera uno spazio.',
          'Ricevuto, grazie. Preferisco non prendere impegni che non posso seguire con attenzione questa settimana.',
          'Apprezzo l’avviso, ma per questa fase passo volentieri. Buon proseguimento.'
        ];
      } else if (friction === 'cut') {
        replies = [
          'Preso atto. Non sono disponibile per questa richiesta e considero chiusa la questione.',
          'Non rientra nei miei piani né nelle mie condizioni. Ti auguro il meglio.',
          'No, grazie. Non procedere oltre su questo punto per quanto mi riguarda.'
        ];
      } else {
        replies = [
          'Ricevuto. Al momento non ho disponibilità né margine per gestire questa richiesta.',
          'Ho letto il messaggio: resto fermo su quanto già comunicato, non ci sono aggiornamenti.',
          'Ti confermo che non posso aderire. Se cambia qualcosa lato mio, ti scriverò io.'
        ];
      }
    }

    if (listEl) {
      global.NescBridge?.setActiveCase?.('Bunker', `Attrito ${friction}`, `Messaggio: ${msg.slice(0, 140)}\nRisposte:\n${replies.join('\n')}`);
      listEl.innerHTML = replies.map((txt, idx) => `
        <div class="m3-surface-box" style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.6rem;">
          <div style="font-size:0.86rem;line-height:1.42;flex:1;"><strong>Opzione ${idx + 1}:</strong> ${esc(txt)}</div>
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-bunker-copy="${esc(txt)}">📋 Copia</button>
        </div>
      `).join('');
      listEl.querySelectorAll('[data-bunker-copy]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const t = btn.getAttribute('data-bunker-copy') || '';
          navigator.clipboard?.writeText?.(t).then(
            () => global.NescBridge?.toast?.('Risposta copiata.', 'ok'),
            () => global.NescBridge?.toast?.('Copia non riuscita.', 'err')
          );
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. SCHEDARIO SOGGETTI / RED FLAG
     ------------------------------------------------------------------------ */
  function renderSubjectsList(filterQuery = '') {
    const host = $('subjectsListContainer');
    const badge = $('subjectsCountBadge');
    const list = loadSubjects();
    if (badge) badge.textContent = `${list.length} soggett${list.length === 1 ? 'o' : 'i'}`;
    if (!host) return;
    const q = String(filterQuery || '').trim().toLowerCase();
    const filtered = q ? list.filter((s) => `${s.name} ${s.note}`.toLowerCase().includes(q)) : list;
    if (!filtered.length) {
      host.innerHTML = '<div class="m3-helper-text">Nessuna scheda salvata. Aggiungi un contatto o una nota qui sopra.</div>';
      return;
    }
    const alertLabel = { watch: '🟡 Attenzione', red: '🔴 Red Flag', closed: '⛔ Chiuso' };
    host.innerHTML = filtered.map((item) => `
      <div class="m3-surface-box" style="margin-bottom:0.5rem;">
        <div class="card-header-row" style="margin-bottom:0.35rem;">
          <strong>${esc(item.name)}</strong>
          <span class="m3-badge-tonal">${alertLabel[item.alert] || '🔴 Red Flag'}</span>
        </div>
        <div style="font-size:0.84rem;line-height:1.4;margin-bottom:0.45rem;">${esc(item.note).replace(/\n/g, '<br/>')}</div>
        <div class="bar-btns" style="justify-content:space-between;">
          <span style="font-size:0.72rem;opacity:0.65;">${esc(item.date || '')}</span>
          <div class="bar-btns">
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" data-subj-bunker="${esc(item.id)}">💣 Bunker</button>
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm danger-btn" data-subj-del="${esc(item.id)}">Elimina</button>
          </div>
        </div>
      </div>
    `).join('');

    host.querySelectorAll('[data-subj-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-subj-del');
        const next = loadSubjects().filter((x) => x.id !== id);
        saveSubjects(next);
        renderSubjectsList($('inputSubjectSearch')?.value || '');
        global.NescBridge?.toast?.('Scheda rimossa.', 'ok');
      });
    });
    host.querySelectorAll('[data-subj-bunker]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-subj-bunker');
        const found = loadSubjects().find((x) => x.id === id);
        if (found && $('inputBunkerMsg')) {
          $('inputBunkerMsg').value = `[Contesto su ${found.name}]: ${found.note}\n\nMessaggio ricevuto: `;
        }
        document.querySelector('[data-subtab="war-bunker"]')?.click();
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. SFOGO VOCALE -> CHAT BOTTA E RISPOSTA + DISTILLAZIONE FINALE
     ------------------------------------------------------------------------ */
  let speechRec = null;
  let lastSfogoDistilled = '';
  const sfogoChatHistory = [];

  function renderSfogoChat() {
    const boxWrap = $('sfogoChatBox');
    const listEl = $('sfogoChatMessages');
    if (!boxWrap || !listEl) return;
    if (!sfogoChatHistory.length) {
      boxWrap.classList.add('hidden');
      listEl.innerHTML = '';
      return;
    }
    boxWrap.classList.remove('hidden');
    listEl.innerHTML = sfogoChatHistory.map((m, idx) => {
      const isUser = m.role === 'user';
      return `<div style="padding:0.55rem 0.7rem;border-radius:10px;background:${isUser ? 'rgba(0,240,255,0.12)' : 'rgba(57,255,136,0.09)'};border-left:3px solid ${isUser ? '#00f0ff' : '#39ff88'};">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.2rem;">
          <span style="font-size:0.68rem;font-weight:700;opacity:0.78;">${isUser ? 'TU' : 'NESC'}</span>
          ${!isUser ? `<button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-sfogo-speak="${idx}" style="min-height:24px;padding:1px 7px;font-size:0.68rem;">🔊</button>` : ''}
        </div>
        <div style="font-size:0.86rem;line-height:1.42;">${esc(m.text).replace(/\n/g, '<br/>')}</div>
      </div>`;
    }).join('');
    listEl.querySelectorAll('[data-sfogo-speak]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-sfogo-speak'));
        const item = sfogoChatHistory[i];
        if (item?.text && global.NescBridge?.speak) {
          global.NescBridge.speak(item.text, btn);
        }
      });
    });
    listEl.scrollTop = listEl.scrollHeight;
  }

  async function sendSfogoChatTurn(overrideText = '', forceSpeak = false) {
    const inp = $('inputSfogoText');
    const msg = String(overrideText || inp?.value || '').trim();
    if (!msg) {
      global.NescBridge?.toast?.('Scrivi o detta prima un messaggio.', 'err');
      return;
    }
    if (!overrideText && inp) inp.value = '';
    sfogoChatHistory.push({ role: 'user', text: msg });
    renderSfogoChat();

    const ctx = getUserCtx();
    let reply = '';
    if (global.NescBridge?.isAiActive?.() && global.NescBridge?.callAiRaw) {
      const btnSend = $('btnSfogoSend');
      const statusEl = $('sfogoMicStatus');
      if (btnSend) { btnSend.disabled = true; btnSend.textContent = 'Nesc...'; }
      if (statusEl) statusEl.textContent = 'Nesc risponde...';
      try {
        const sysPrompt = `Sei NESC in modalità Sfogo & Confronto diretto per ${ctx.name} (Cammino ${ctx.lp}, Giorno Personale ${ctx.gpLabel}). Ascolta lo sfogo dell'utente, valida ciò che è concreto senza frasi fatte, rispondi in modo lucido, empatico ma pratico (max 3-4 righe, adatto anche all'ascolto a voce) e fai una domanda mirata per continuare il botta e risposta.`;
        const transcript = sfogoChatHistory.map((m) => `${m.role === 'user' ? 'UTENTE' : 'NESC'}: ${m.text}`).join('\n');
        reply = await global.NescBridge.callAiRaw(sysPrompt, transcript, 0.7);
      } catch (_) {
        reply = '';
      } finally {
        if (btnSend) { btnSend.disabled = false; btnSend.textContent = '💬 Invia in Chat'; }
        if (statusEl) statusEl.textContent = 'Pronto';
      }
    }

    if (!reply) {
      reply = `Ricevuto (${ctx.gpLabel} oggi). Qual è il fatto oggettivo più urgente da isolare adesso, prima di reagire?`;
    }

    sfogoChatHistory.push({ role: 'assistant', text: reply });
    renderSfogoChat();
    global.NescBridge?.setActiveCase?.('Sfogo & Confronto', msg.slice(0, 60), `${msg}\n\nNesc: ${reply}`);
    if ((forceSpeak || $('chkSfogoAutoSpeak')?.checked) && global.NescBridge?.speak) {
      global.NescBridge.speak(reply);
    }
  }

  async function startVoiceCapture({ btn, statusEl, idleLabel = '🎙️ Parla con Nesc', onResult, focusEl }) {
    const capSpeech = global.Capacitor?.Plugins?.SpeechRecognition;
    if (capSpeech && typeof capSpeech.start === 'function') {
      try {
        if (typeof capSpeech.requestPermissions === 'function') {
          const perm = await capSpeech.requestPermissions();
          if (perm && perm.speechRecognition && perm.speechRecognition !== 'granted') {
            global.NescBridge?.toast?.('Permesso microfono negato su Android.', 'err');
            return;
          }
        }
        if (statusEl) statusEl.textContent = '🔴 In ascolto';
        if (btn) btn.textContent = '🎙️...';
        const res = await capSpeech.start({
          language: 'it-IT',
          maxResults: 1,
          prompt: 'Parla ora con Nesc...',
          partialResults: false,
          popup: true
        });
        const spoken = Array.isArray(res?.matches) && res.matches[0] ? String(res.matches[0]).trim() : '';
        if (spoken && typeof onResult === 'function') {
          await onResult(spoken);
        }
      } catch (err) {
        global.NescBridge?.toast?.(`Microfono Android: ${err?.message || 'annullato o non disponibile'}`, 'err');
      } finally {
        if (statusEl) statusEl.textContent = 'Pronto';
        if (btn) btn.textContent = idleLabel;
      }
      return;
    }

    if (speechRec) {
      try { speechRec.stop(); } catch (_) {}
      speechRec = null;
      if (statusEl) statusEl.textContent = 'Pronto';
      if (btn) btn.textContent = idleLabel;
      return;
    }
    const SR = global.SpeechRecognition || global.webkitSpeechRecognition;
    if (!SR) {
      global.NescBridge?.toast?.('Microfono browser non supportato qui: usa la dettatura della tastiera nel box testo.', 'err');
      focusEl?.focus?.();
      return;
    }
    try {
      const rec = new SR();
      rec.lang = 'it-IT';
      rec.continuous = false;
      rec.interimResults = false;
      let spokenBrowser = '';
      rec.onresult = (ev) => {
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          if (ev.results[i].isFinal) spokenBrowser += ev.results[i][0].transcript + ' ';
        }
      };
      rec.onerror = (ev) => {
        speechRec = null;
        if (statusEl) statusEl.textContent = 'Pronto';
        if (btn) btn.textContent = idleLabel;
        const code = ev?.error || '';
        const msg = code === 'not-allowed' || code === 'service-not-allowed'
          ? 'Microfono bloccato dal browser (su file:// non è consentito; usa localhost o https).'
          : code === 'no-speech'
            ? 'Nessuna voce rilevata.'
            : `Microfono non disponibile (${code || 'usa dettatura tastiera'}).`;
        global.NescBridge?.toast?.(msg, 'err');
      };
      rec.onend = () => {
        speechRec = null;
        if (statusEl) statusEl.textContent = 'Pronto';
        if (btn) btn.textContent = idleLabel;
        const cleanSpoken = spokenBrowser.trim();
        if (cleanSpoken && typeof onResult === 'function') {
          onResult(cleanSpoken);
        }
      };
      rec.start();
      speechRec = rec;
      if (statusEl) statusEl.textContent = '🔴 Parla ora...';
      if (btn) btn.textContent = '⏹️';
    } catch (_) {
      global.NescBridge?.toast?.('Usa il microfono della tastiera nel campo testo.', 'err');
      focusEl?.focus?.();
    }
  }

  async function toggleSfogoMic() {
    await startVoiceCapture({
      btn: $('btnSfogoMic'),
      statusEl: $('sfogoMicStatus'),
      idleLabel: '🎙️ Parla con Nesc',
      focusEl: $('inputSfogoText'),
      onResult: (spoken) => sendSfogoChatTurn(spoken, true)
    });
  }

  async function runSfogoDistill() {
    const draft = ($('inputSfogoText')?.value || '').trim();
    const chatText = sfogoChatHistory.map((m) => `${m.role === 'user' ? 'UTENTE' : 'NESC'}: ${m.text}`).join('\n');
    const raw = [chatText, draft ? `UTENTE: ${draft}` : ''].filter(Boolean).join('\n');
    if (!raw) {
      global.NescBridge?.toast?.('Fai prima uno sfogo in chat o scrivi nel box.', 'err');
      return;
    }
    const outCard = $('sfogoOutputCard');
    const bodyEl = $('sfogoStructuredBody');
    outCard?.classList.remove('hidden');

    if (global.NescBridge?.isAiActive?.() && global.NescBridge?.callAiRaw) {
      if (bodyEl) bodyEl.innerHTML = '<p class="m3-helper-text">Distillazione della sessione in corso...</p>';
      const ctx = getUserCtx();
      const sysPrompt = `Sei il distillatore tattico di NESC per ${ctx.name}. Leggi l'intera conversazione/sfogo dell'utente, ripulisci l'emotività e restituisci SOLO 3 blocchi brevi e concreti:\n1) FATTI OGGETTIVI\n2) RISCHI / TRACCE\n3) PROSSIMA MOSSA CONCRETA`;
      try {
        const reply = await global.NescBridge.callAiRaw(sysPrompt, raw, 0.45);
        lastSfogoDistilled = reply;
        if (bodyEl) bodyEl.innerHTML = `<p>${esc(reply).replace(/\n/g, '<br/>')}</p>`;
        return;
      } catch (_) {}
    }

    const userLines = sfogoChatHistory.filter((m) => m.role === 'user').map((m) => m.text);
    if (draft) userLines.push(draft);
    const sourceTxt = userLines.join('. ') || raw;
    const sentences = sourceTxt.split(/[.!?;\n]+/).map((s) => s.trim()).filter((s) => s.length > 4);
    const facts = sentences.slice(0, 4).map((s) => `• ${esc(s)}`).join('<br/>') || `• ${esc(sourceTxt)}`;
    lastSfogoDistilled = `FATTI OGGETTIVI:\n${sentences.slice(0, 4).map((s) => `- ${s}`).join('\n')}\n\nRISCHI / TRACCE:\n- Reazione a caldo: attendi prima di inviare risposte impulsive.\n\nPROSSIMA MOSSA CONCRETA:\n- Trasforma i fatti sopra in 1 azione verificabile (o usa Bunker per rispondere freddo).`;
    if (bodyEl) {
      bodyEl.innerHTML = `<p><strong>1) Fatti oggettivi:</strong><br/>${facts}</p><p><strong>2) Rischi:</strong><br/>• Reazione a caldo: evita decisioni o messaggi impulsivi nelle prossime ore.</p><p><strong>3) Prossima mossa:</strong><br/>• Isola 1 punto verificabile e usa <em>Bunker</em> o <em>Protocollo 3 Livelli</em>.</p>`;
    }
  }

  /* ------------------------------------------------------------------------
     6. MENU COMANDI RAPIDI (@ / /) STILE GEMINI SU TUTTE LE CHAT
     ------------------------------------------------------------------------ */
  function attachCommandPalette(inputEl, commands) {
    if (!inputEl || inputEl.dataset.cmdPaletteBound === '1') return;
    inputEl.dataset.cmdPaletteBound = '1';
    const anchor = inputEl.closest('.field-group') || inputEl.parentElement;
    if (!anchor) return;
    anchor.classList.add('nesc-cmd-anchor');

    const pop = document.createElement('div');
    pop.className = 'nesc-cmd-popover hidden';
    pop.setAttribute('role', 'listbox');
    anchor.appendChild(pop);

    let currentTrigger = null;

    const closePop = () => {
      pop.classList.add('hidden');
      pop.innerHTML = '';
      currentTrigger = null;
    };

    const renderPop = (match) => {
      const prefix = match[1];
      const q = (match[2] || '').toLowerCase();
      const filtered = commands.filter((c) => {
        const tag = c.tag.toLowerCase();
        if (!q) return tag.startsWith(prefix) || prefix === '@';
        return tag.includes(q) || c.desc.toLowerCase().includes(q);
      });
      if (!filtered.length) {
        closePop();
        return;
      }
      currentTrigger = match;
      pop.innerHTML = filtered
        .map((c, idx) => `<button type="button" class="nesc-cmd-item" data-cmd-idx="${idx}" role="option"><span class="nesc-cmd-tag">${esc(c.tag)}</span><span class="nesc-cmd-desc">${esc(c.desc)}</span></button>`)
        .join('');
      pop.classList.remove('hidden');

      pop.querySelectorAll('[data-cmd-idx]').forEach((btn) => {
        btn.addEventListener('mousedown', (ev) => ev.preventDefault());
        btn.addEventListener('click', () => {
          const item = filtered[Number(btn.getAttribute('data-cmd-idx'))];
          if (!item) return;
          const val = inputEl.value;
          const cleaned = val.replace(/(?:^|\s)[@\/][^\s]*$/, '').trim();
          closePop();
          if (typeof item.run === 'function') {
            item.run(cleaned, inputEl);
          } else {
            inputEl.value = cleaned ? `${cleaned} ${item.insert || item.tag}` : (item.insert || item.tag);
            inputEl.focus();
          }
        });
      });
    };

    inputEl.addEventListener('input', () => {
      const m = inputEl.value.match(/(?:^|\s)([@\/])([^\s]*)$/);
      if (m) renderPop(m);
      else closePop();
    });

    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !pop.classList.contains('hidden')) {
        e.preventDefault();
        closePop();
      }
    });

    document.addEventListener('click', (e) => {
      if (!pop.classList.contains('hidden') && !anchor.contains(e.target)) {
        closePop();
      }
    });
  }

  function initAllChatPalettes() {
    attachCommandPalette($('chatInput'), [
      {
        tag: '/oggi',
        desc: 'Indice, ora planetaria e numeri di oggi',
        run: (_, inp) => {
          inp.value = '/oggi';
          $('chatForm')?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }
      },
      {
        tag: '/casi',
        desc: 'Elenco casi e dossier attivi',
        run: (_, inp) => {
          inp.value = '/casi';
          $('chatForm')?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }
      },
      {
        tag: '/taglio',
        desc: 'Estrai 1–2 lame rapide su un quesito',
        insert: '/taglio '
      },
      {
        tag: '/rispondi',
        desc: 'Prepara risposta tattica a un messaggio',
        insert: '/rispondi '
      },
      {
        tag: '@sfogo',
        desc: 'Passa a Sfogo & Confronto vocale',
        run: (_, inp) => {
          inp.value = '';
          document.querySelector('[data-subtab="tav-sfogo"]')?.click();
        }
      },
      {
        tag: '@bunker',
        desc: 'Passa a Bunker (3 risposte fredde)',
        run: (_, inp) => {
          inp.value = '';
          document.querySelector('[data-subtab="war-bunker"]')?.click();
        }
      }
    ]);

    attachCommandPalette($('inputSfogoText'), [
      {
        tag: '@distilla',
        desc: 'Distilla la chat in Fatti, Rischi e Mossa',
        run: (cleaned, inp) => {
          inp.value = cleaned;
          $('btnRunSfogo')?.click();
        }
      },
      {
        tag: '@salva',
        desc: 'Salva la scheda distillata nei Dossier',
        run: (cleaned, inp) => {
          inp.value = cleaned;
          $('btnSaveSfogoDossier')?.click();
        }
      },
      {
        tag: '@pulisci',
        desc: 'Azzera la chat di Sfogo',
        run: () => $('btnSfogoClear')?.click()
      },
      {
        tag: '@chat',
        desc: 'Passa a Linea Diretta (Dossier & Chat)',
        run: (cleaned, inp) => {
          inp.value = cleaned;
          document.querySelector('[data-subtab="tav-dossier"]')?.click();
        }
      }
    ]);

    attachCommandPalette($('inputRingReply'), [
      {
        tag: '@nuova',
        desc: 'Azzera e riapri una nuova sessione Ring',
        run: () => $('btnRingReset')?.click()
      },
      {
        tag: '@bunker',
        desc: 'Genera 3 risposte fredde in Bunker',
        run: (cleaned, inp) => {
          inp.value = cleaned;
          document.querySelector('[data-subtab="war-bunker"]')?.click();
        }
      },
      {
        tag: '@chat',
        desc: 'Continua in Linea Diretta col caso attivo',
        run: (cleaned, inp) => {
          inp.value = cleaned;
          document.querySelector('[data-subtab="tav-dossier"]')?.click();
        }
      }
    ]);
  }

  function init() {
    $('btnRunAzzardo')?.addEventListener('click', runAzzardo);
    $('btnAzzardoTimer')?.addEventListener('click', toggleAzzardoTimer);
    $('btnAzzardoTimerReset')?.addEventListener('click', () => {
      stopAzzardoTimer();
      azzardoSecLeft = 600;
      updateTimerUi();
    });

    $('btnRingStart')?.addEventListener('click', () => sendRingTurn(true));
    $('btnRingSend')?.addEventListener('click', () => sendRingTurn(false));
    $('btnRingVoiceMic')?.addEventListener('click', () => {
      startVoiceCapture({
        btn: $('btnRingVoiceMic'),
        idleLabel: '🎙️',
        focusEl: $('inputRingReply'),
        onResult: (spoken) => sendRingTurn(false, spoken, true)
      });
    });
    $('inputRingReply')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); sendRingTurn(false); }
    });
    $('btnRingReset')?.addEventListener('click', () => {
      ringHistory.length = 0;
      $('ringMessages') && ($('ringMessages').innerHTML = '');
      $('ringArenaBox')?.classList.add('hidden');
    });

    $('btnRunBunker')?.addEventListener('click', runBunker);

    $('btnSaveSubject')?.addEventListener('click', () => {
      const name = ($('inputSubjectName')?.value || '').trim();
      const note = ($('inputSubjectNote')?.value || '').trim();
      const alert = $('selectSubjectAlert')?.value || 'red';
      if (!name || !note) {
        global.NescBridge?.toast?.('Inserisci nome e nota del soggetto.', 'err');
        return;
      }
      const list = loadSubjects();
      list.unshift({
        id: `subj_${Date.now()}`,
        name,
        alert,
        note,
        date: new Date().toLocaleDateString('it-IT')
      });
      saveSubjects(list);
      global.NescBridge?.setActiveCase?.('Schedario Soggetti', name, `${alert}: ${note}`);
      $('inputSubjectName').value = '';
      $('inputSubjectNote').value = '';
      renderSubjectsList($('inputSubjectSearch')?.value || '');
      global.NescBridge?.toast?.('Scheda salvata nello Schedario.', 'ok');
    });
    $('inputSubjectSearch')?.addEventListener('input', (e) => renderSubjectsList(e.target.value));
    renderSubjectsList();

    $('btnSfogoMic')?.addEventListener('click', toggleSfogoMic);
    $('btnSfogoSend')?.addEventListener('click', () => sendSfogoChatTurn());
    $('inputSfogoText')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendSfogoChatTurn();
      }
    });
    $('btnSfogoClear')?.addEventListener('click', () => {
      if ($('inputSfogoText')) $('inputSfogoText').value = '';
      sfogoChatHistory.length = 0;
      renderSfogoChat();
      $('sfogoOutputCard')?.classList.add('hidden');
      lastSfogoDistilled = '';
    });
    $('btnRunSfogo')?.addEventListener('click', runSfogoDistill);
    $('btnSaveSfogoDossier')?.addEventListener('click', () => {
      if (!lastSfogoDistilled) return;
      global.NescBridge?.saveDossier?.({
        type: 'consiglio',
        title: `[Sfogo Distillato] ${new Date().toLocaleDateString('it-IT')}`,
        question: ($('inputSfogoText')?.value || '').slice(0, 120),
        plainText: lastSfogoDistilled,
        outputText: lastSfogoDistilled
      });
      global.NescBridge?.toast?.('Scheda salvata nei Dossier!', 'ok');
    });

    initAllChatPalettes();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (global.NescViewLoader?.onMount) global.NescViewLoader.onMount('tavolo', init);
      else init();
    });
  } else if (global.NescViewLoader?.onMount) {
    global.NescViewLoader.onMount('tavolo', init);
  } else {
    init();
  }

  global.NescTavoloTactics = { init, renderSubjectsList, startVoiceCapture };
})(typeof window !== 'undefined' ? window : globalThis);
