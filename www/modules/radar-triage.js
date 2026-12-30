/* ==========================================================================
   NESC // MODULO RADAR & TRIAGE (NUMERI KARMICI • SOGNI • TRIAGE MESSAGGI)
   ========================================================================== */
(function (global) {
  'use strict';

  let lastKarmicScan = null;
  let karmicSlots = [
    { id: '', reversed: false },
    { id: '', reversed: false },
    { id: '', reversed: false }
  ];

  const KARMIC_POSITIONS = [
    { pos: 1, name: 'Azione / Apertura', role: 'Spinta iniziale e mossa sul campo' },
    { pos: 2, name: 'Ostacolo / Attrito', role: 'Resistenza o nodo da attraversare' },
    { pos: 3, name: 'Esito / Caduta', role: 'Risultato concreto della finestra' }
  ];

  function getDeckCard(id) {
    return (global.NescEngine?.FULL_TAROT_DECK || []).find((c) => c.id === id) || null;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let isKarmicRealView = true;

  function renderKarmicRealTable() {
    const board = document.getElementById('karmicRealTableView');
    if (!board) return;
    if (!isKarmicRealView) {
      board.classList.add('hidden');
      return;
    }
    board.classList.remove('hidden');
    const cardsHtml = KARMIC_POSITIONS.map((p, idx) => {
      const st = karmicSlots[idx] || { id: '', reversed: false };
      const cardObj = st.id ? getDeckCard(st.id) : null;
      const artHtml = cardObj && global.NescTarotArt
        ? (global.NescTarotArt.renderTarotSlotImg ? global.NescTarotArt.renderTarotSlotImg(cardObj, Boolean(st.reversed)) : global.NescTarotArt.renderTarotCardSvg(cardObj, Boolean(st.reversed)))
        : `<span>${p.pos}</span>`;
      const cap = cardObj ? `${p.pos}. ${cardObj.name}${st.reversed ? ' (R)' : ''}` : `${p.pos}. ${p.name}`;
      return `<div class="sib-table-cell" data-karmic-board-idx="${idx}">
        <div class="cc-slot-art">${artHtml}</div>
        <div class="cc-slot-caption">${escapeHtml(cap)}</div>
      </div>`;
    }).join('');
    board.innerHTML = `<div class="sib-table-caption">Stesa Tattica 3 Lame • Azione — Ostacolo — Esito</div><div class="sib-table-canvas sib-layout-sibilla369"><div class="sib-table-row" style="--cols:3;">${cardsHtml}</div></div>`;
    if (!board.dataset.delegated) {
      board.dataset.delegated = '1';
      board.addEventListener('click', (e) => {
        const el = e.target.closest('[data-karmic-board-idx]');
        if (!el) return;
        const idx = Number(el.dataset.karmicBoardIdx);
        const st = karmicSlots[idx];
        if (!st?.id) return;
        const card = getDeckCard(st.id);
        if (card) global.NescBridge?.openCardModal?.(card, Boolean(st.reversed), global.NescEngine.FULL_TAROT_DECK);
      });
    }
  }

  function buildKarmicSlotsUi() {
    const host = document.getElementById('karmicTriadCardsHost');
    if (!host || !global.NescEngine) return;

    const optionsHtml =
      '<option value="">— Scegli carta —</option>' +
      global.NescEngine.FULL_TAROT_DECK.map((c) => `<option value="${c.id}">${escapeHtml(c.displayName)}</option>`).join('');

    host.innerHTML = KARMIC_POSITIONS.map(
      (p, idx) => `
      <div class="celtic-slot" id="karmicSlot_${idx}">
        <div class="celtic-slot-thumb" id="karmicThumb_${idx}" title="Tocca per ingrandire la carta">⟁</div>
        <div class="celtic-slot-controls">
          <div class="celtic-slot-head">
            <span class="celtic-pos-title">${p.pos}. ${escapeHtml(p.name)}</span>
            <button type="button" class="rev-toggle-btn" data-karmic-rev="${idx}">▲ Dritta</button>
          </div>
          <div class="celtic-pos-role">${escapeHtml(p.role)}</div>
          <select class="m3-input" id="karmicSelect_${idx}" data-karmic-idx="${idx}">
            ${optionsHtml}
          </select>
        </div>
      </div>`
    ).join('');

    host.querySelectorAll('select[data-karmic-idx]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const idx = Number(sel.dataset.karmicIdx);
        karmicSlots[idx].id = sel.value;
        syncKarmicSlotVisual(idx);
        refreshKarmicCardContext();
      });
    });

    host.querySelectorAll('button[data-karmic-rev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.karmicRev);
        karmicSlots[idx].reversed = !karmicSlots[idx].reversed;
        syncKarmicSlotVisual(idx);
        refreshKarmicCardContext();
      });
    });

    for (let i = 0; i < 3; i++) {
      document.getElementById(`karmicThumb_${i}`)?.addEventListener('click', () => {
        const st = karmicSlots[i];
        if (!st.id) return;
        const card = getDeckCard(st.id);
        if (card) global.NescBridge?.openCardModal?.(card, st.reversed, global.NescEngine.FULL_TAROT_DECK);
      });
    }
    renderKarmicRealTable();
  }

  function syncKarmicSlotVisual(idx) {
    const slot = karmicSlots[idx];
    const sel = document.getElementById(`karmicSelect_${idx}`);
    const thumb = document.getElementById(`karmicThumb_${idx}`);
    const btn = document.querySelector(`button[data-karmic-rev="${idx}"]`);
    const cardBox = document.getElementById(`karmicSlot_${idx}`);

    if (sel) sel.value = slot.id || '';
    if (cardBox) cardBox.classList.toggle('is-reversed', Boolean(slot.reversed));
    if (btn) btn.textContent = slot.reversed ? '▼ Rev' : '▲ Dritta';

    if (slot.id && global.NescTarotArt && thumb) {
      const cardObj = getDeckCard(slot.id);
      thumb.innerHTML = cardObj
        ? (global.NescTarotArt.renderTarotSlotImg ? global.NescTarotArt.renderTarotSlotImg(cardObj, slot.reversed) : global.NescTarotArt.renderTarotCardSvg(cardObj, slot.reversed))
        : '⟁';
      thumb.style.cursor = 'pointer';
    } else if (thumb) {
      thumb.innerHTML = '⟁';
      thumb.style.cursor = 'default';
    }
    if (thumb) {
      thumb.classList.remove('nesc-card-flip');
      requestAnimationFrame(() => thumb.classList.add('nesc-card-flip'));
    }
    global.NescBridge?.renderCardsHud?.('karmicLiveHud', getResolvedTriadItems());
    renderKarmicRealTable();
  }

  function syncAllKarmicSlots() {
    for (let i = 0; i < 3; i++) syncKarmicSlotVisual(i);
  }

  function drawRandomKarmic3() {
    const deck = [...(global.NescEngine?.FULL_TAROT_DECK || [])];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    const allowRev = document.getElementById('chkKarmicReversed')?.checked ?? false;
    karmicSlots = deck.slice(0, 3).map((card) => ({
      id: card.id,
      reversed: allowRev ? Math.random() < 0.3 : false
    }));
    syncAllKarmicSlots();
    global.NescBridge?.triggerBoardEffects?.(document.getElementById('karmicRealTableView'), '.sib-table-cell .cc-slot-art');
    global.NescBridge?.triggerBoardEffects?.(document.getElementById('karmicTriadCardsHost'), '.celtic-slot-thumb');
    refreshKarmicCardContext();
  }

  function drawOneKarmicCard() {
    const used = new Set(karmicSlots.map((s) => s.id).filter(Boolean));
    const available = (global.NescEngine?.FULL_TAROT_DECK || []).filter((c) => !used.has(c.id));
    if (!available.length) return;
    const pick = available[Math.floor(Math.random() * available.length)];
    const allowRev = document.getElementById('chkKarmicReversed')?.checked ?? false;
    const emptyIdx = karmicSlots.findIndex((s) => !s.id);
    const targetIdx = emptyIdx !== -1 ? emptyIdx : 2;
    karmicSlots[targetIdx] = {
      id: pick.id,
      reversed: allowRev ? Math.random() < 0.3 : false
    };
    syncAllKarmicSlots();
    global.NescBridge?.triggerBoardEffects?.(document.getElementById('karmicRealTableView'), '.sib-table-cell .cc-slot-art');
    global.NescBridge?.triggerBoardEffects?.(document.getElementById('karmicTriadCardsHost'), '.celtic-slot-thumb');
    refreshKarmicCardContext();
  }

  function renderKarmicInstantBadges() {
    const host = document.getElementById('karmicInstantBadges');
    const dateInput = document.getElementById('inputKarmicRadarDate');
    if (!host) return;
    const iso = dateInput?.value || new Date().toISOString().slice(0, 10);
    const scan = global.NescSessionPrompts?.calculateKarmicDateScan?.(iso);
    if (!scan) {
      host.innerHTML = '';
      return;
    }
    const prof = global.NescBridge?.getProfile?.();
    const profCalc = prof && global.NescEngine?.calculateDateNumbers ? global.NescEngine.calculateDateNumbers(prof, iso) : null;
    const pDebt = profCalc?.personalDay?.karmicDebt;
    const allDebts = [...(scan.allKarmic || [])];
    if (pDebt && !allDebts.includes(String(pDebt))) allDebts.push(`${pDebt} (Pers.)`);
    const hasAlert = allDebts.length > 0;
    const radCol = hasAlert ? '#ff4d6d' : '#39ff88';
    host.innerHTML = `
      <div class="m3-surface-box nesc-viz-reveal" style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;padding:0.55rem 0.7rem;">
        <svg viewBox="0 0 64 64" width="54" height="54" style="flex-shrink:0;" aria-label="Radar Karmico">
          <circle cx="32" cy="32" r="27" fill="none" stroke="${radCol}44" stroke-width="1.2" stroke-dasharray="4 3" class="anim-spin-cw" style="transform-origin:32px 32px;"/>
          <polygon points="32,9 52,45 12,45" fill="${radCol}16" stroke="${radCol}" stroke-width="1.4"/>
          <circle cx="32" cy="9" r="3" fill="${radCol}" class="anim-pulse-core"/>
          <circle cx="52" cy="45" r="3" fill="${radCol}" class="anim-pulse-core"/>
          <circle cx="12" cy="45" r="3" fill="${radCol}" class="anim-pulse-core"/>
          <text x="32" y="36" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800" font-family="Roboto Mono, monospace">${scan.universalScan.final}</text>
        </svg>
        <div class="bar-btns" style="gap:0.4rem;flex-wrap:wrap;flex:1;">
          <span class="m3-badge-tonal">🌐 Universale: ${scan.universalScan.final}</span>
          ${profCalc ? `<span class="m3-badge-tonal" style="border-color:rgba(0,240,255,0.4);">👤 Giorno Pers.: ${profCalc.personalDay.value}</span>` : ''}
          <span class="m3-badge-tonal" style="${hasAlert ? 'border-color:rgba(255,77,109,0.55);color:#ff5c7c;' : 'border-color:rgba(57,255,136,0.45);color:#39ff88;'}">
            ${hasAlert ? `⚠️ Maestri/Debiti: ${escapeHtml(allDebts.join(', '))}` : '✓ Nessun debito karmico'}
          </span>
          <span class="m3-badge-tonal">🕒 ${escapeHtml(scan.tacticalWindows)}</span>
        </div>
      </div>
    `;
  }

  function refreshKarmicCardContext() {
    const first = karmicSlots.find((s) => s.id);
    if (!first) return;
    const dateInput = document.getElementById('inputKarmicRadarDate');
    const iso = dateInput?.value || new Date().toISOString().slice(0, 10);
    const scan = global.NescSessionPrompts?.calculateKarmicDateScan?.(iso);
    global.NescBridge?.refreshCard(
      'calendario',
      '',
      first.id,
      first.reversed,
      scan ? `Lama Azione del ${scan.dateIt} (N.${scan.universalScan.final})` : 'Lama attiva su Numeri Karmici'
    );
  }

  function ensureKarmicTriadReady() {
    const dateInput = document.getElementById('inputKarmicRadarDate');
    const iso = dateInput?.value || new Date().toISOString().slice(0, 10);
    if (dateInput && !dateInput.value) dateInput.value = iso;

    const scan = global.NescSessionPrompts.calculateKarmicDateScan(iso);
    if (!scan) {
      global.NescBridge?.toast('Inserisci una data valida.', 'err');
      return null;
    }
    lastKarmicScan = scan;

    const resolved = getResolvedTriadItems(true);
    if (resolved.length < 3) {
      global.NescBridge?.toast('Mischia o seleziona prima tutte e 3 le carte sul tavolo.', 'err');
      return null;
    }
    syncAllKarmicSlots();
    global.NescBridge?.triggerBoardEffects?.(document.getElementById('karmicRealTableView'), '.sib-table-cell .cc-slot-art');
    global.NescBridge?.triggerBoardEffects?.(document.getElementById('karmicTriadCardsHost'), '.celtic-slot-thumb');
    refreshKarmicCardContext();

    const outPanel = document.getElementById('karmicRadarOutputPanel');
    if (outPanel) outPanel.classList.remove('hidden');

    return scan;
  }

  function getResolvedTriadItems(syncFromDom = false) {
    if (syncFromDom) {
      for (let i = 0; i < 3; i++) {
        const sel = document.getElementById(`karmicSelect_${i}`);
        const box = document.getElementById(`karmicSlot_${i}`);
        if (sel && sel.options.length > 1) {
          karmicSlots[i] = {
            id: sel.value || '',
            reversed: box ? box.classList.contains('is-reversed') : Boolean(karmicSlots[i]?.reversed)
          };
        }
      }
    }
    return karmicSlots
      .map((s, idx) => {
        const card = getDeckCard(s.id);
        if (!card) return null;
        return {
          role: KARMIC_POSITIONS[idx].name,
          card,
          reversed: Boolean(s.reversed)
        };
      })
      .filter(Boolean);
  }

  function runKarmicRadarOffline() {
    const scan = ensureKarmicTriadReady();
    if (!scan) return null;
    const textHost = document.getElementById('karmicRadarNarrative');
    const resolvedTriad = getResolvedTriadItems(true);
    const prof = global.NescBridge?.getProfile?.();
    const profCalc = prof && global.NescEngine?.calculateDateNumbers ? global.NescEngine.calculateDateNumbers(prof, document.getElementById('inputKarmicRadarDate')?.value || new Date().toISOString().slice(0, 10)) : null;

    const karmicBadge = scan.allKarmic.length
      ? `⚠️ Numeri Maestri/Karmici data: ${scan.allKarmic.join(', ')}`
      : 'Nessun debito karmico sulla data (flusso lineare)';
    const persLine = profCalc
      ? `\n• Tuo Giorno Personale (${prof.callName || 'Profilo'}): **${profCalc.personalDay.value}**${profCalc.personalDay.karmicDebt ? ` (⚠️ Debito Personale ${profCalc.personalDay.karmicDebt})` : ''}`
      : '';

    const triadSummary = resolvedTriad
      .map((t) => `• ${t.role}: **${t.card.displayName}** (${t.reversed ? 'Rovesciata' : 'Dritta'}) — ${t.reversed ? t.card.shadow : t.card.open}`)
      .join('\n');

    const report = `📡 Bollettino Tattico — ${scan.dateIt}\n• Giorno Universale: **${scan.universalScan.final}** (catena: ${scan.universalScan.chain.join(' → ')})${persLine}\n• Riduzioni: Giorno ${scan.dayScan.final} • Mese ${scan.monthScan.final} • Anno ${scan.yearScan.final}\n• ${karmicBadge}\n• Finestre tattiche: ${scan.tacticalWindows}\n\n🃏 Stesa a 3 Lame\n${triadSummary}`;
    if (textHost) {
      global.NescBridge?.renderText(textHost, report);
      global.NescBridge?.renderLockedCardsBanner?.(textHost, resolvedTriad, 'Lame Numeri Karmici');
    }
    global.NescBridge?.setActiveCase?.('Numeri Karmici & 3 Lame', `Scansione ${scan.dateIt}`, report);
    global.NescBridge?.saveDossier?.({
      type: 'tarocchi',
      title: `[Radar Karmico] Scansione ${scan.dateIt}`,
      question: `Scansione ${scan.dateIt}`,
      slots: resolvedTriad.map((t) => ({ id: t.card.id, reversed: t.reversed })),
      plainText: report,
      outputText: report
    });
    return scan;
  }

  function renderDreamMandalaViz(tag) {
    const host = document.getElementById('dreamMandalaViz');
    if (!host) return;
    const t = String(tag || '').toLowerCase();
    const col = /allarme|tensione/.test(t) ? '#ff4d6d' : /fuga/.test(t) ? '#ffc857' : /blocco|controllo/.test(t) ? '#b8a4ff' : '#00f0ff';
    host.innerHTML = `
      <div class="m3-surface-box nesc-viz-reveal" style="display:flex;align-items:center;gap:0.8rem;border-left:3px solid ${col};padding:0.55rem 0.75rem;">
        <svg viewBox="0 0 64 64" width="54" height="54" style="flex-shrink:0;" aria-label="Mandala Onirico">
          <circle cx="32" cy="32" r="27" fill="none" stroke="${col}55" stroke-width="1.2" stroke-dasharray="5 3" class="anim-spin-cw" style="transform-origin:32px 32px;"/>
          <circle cx="32" cy="32" r="19" fill="none" stroke="${col}" stroke-width="1.2" stroke-dasharray="3 4" class="anim-spin-ccw" style="transform-origin:32px 32px;"/>
          <ellipse cx="32" cy="32" rx="14" ry="8" fill="${col}22" stroke="${col}" stroke-width="1.4"/>
          <circle cx="32" cy="32" r="4" fill="${col}" class="anim-pulse-core"/>
        </svg>
        <div class="m3-helper-text" style="margin:0;">
          <strong style="color:${col};">Tono Onirico: ${escapeHtml(tag)}</strong><br/>
          Decodifica attiva sui simboli e meccaniche di difesa del risveglio.
        </div>
      </div>
    `;
  }

  function renderMsgTriageViz(msg, ctx) {
    const host = document.getElementById('msgTriageViz');
    if (!host) return;
    const lower = `${ctx || ''} ${msg || ''}`.toLowerCase();
    let pressure = 35;
    if (/(subito|urgente|adesso|entro oggi|aspetti|ancora)/i.test(lower)) pressure += 28;
    if (/(dopo tutto|sempre io|colpa|delus|pensavo che)/i.test(lower)) pressure += 25;
    if (/(vediamo|forse|poi ci sentiamo|non so|dipende)/i.test(lower)) pressure += 15;
    pressure = Math.min(95, pressure);
    const col = pressure >= 70 ? '#ff4d6d' : pressure >= 50 ? '#ffc857' : '#39ff88';
    const label = pressure >= 70 ? 'Alta pressione / Manipolazione' : pressure >= 50 ? 'Ambiguità / Test perimetro' : 'Tono lineare';
    host.innerHTML = `
      <div class="m3-surface-box nesc-viz-reveal" style="border-left:3px solid ${col};padding:0.55rem 0.75rem;">
        <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:0.35rem;">
          <strong style="color:${col};">Sismografo Sottotesto: ${label}</strong>
          <span style="font-family:'Roboto Mono',monospace;color:${col};">${pressure}%</span>
        </div>
        <svg viewBox="0 0 300 26" style="width:100%;height:26px;">
          <path d="M 0 13 L 40 13 L 55 ${13 - pressure * 0.1} L 70 ${13 + pressure * 0.1} L 85 13 L 140 13 L 155 ${13 - pressure * 0.12} L 170 ${13 + pressure * 0.12} L 185 13 L 300 13" fill="none" stroke="${col}" stroke-width="1.8" class="ch-draw"/>
        </svg>
      </div>
    `;
  }

  function runDreamOffline() {
    const dream = document.getElementById('inputDreamText')?.value.trim() || '';
    const tag = document.getElementById('selectDreamTone')?.value || 'tensione';
    if (!dream) {
      global.NescBridge?.toast('Trascrivi prima il sogno.', 'err');
      return;
    }
    const outBox = document.getElementById('dreamOutputPanel');
    const outBody = document.getElementById('dreamNarrative');
    if (outBox) outBox.classList.remove('hidden');
    renderDreamMandalaViz(tag);
    global.NescBridge?.refreshCard('guerra', dream, 'M18', false, 'Radiografia Onirica attiva');

    const lower = dream.toLowerCase();
    const patterns = [];
    if (/(insegu|scapp|fugg|corr|nascond)/i.test(lower)) patterns.push('Meccanica di Fuga / Inseguimento: stai evitando un confronto o una decisione che ti rincorre nella veglia.');
    if (/(cad|croll|precipit|romp|incastr|bloccat)/i.test(lower)) patterns.push('Meccanica di Crollo / Blocco: una struttura o certezza su cui ti appoggi sta perdendo tenuta.');
    if (/(cas[ae]|stanz|port|chiav|muro)/i.test(lower)) patterns.push('Meccanica di Perimetro / Casa: conflitto tra difesa dei tuoi confini e invasione esterna.');
    if (/(acqu|mare|fium|piogg|fuoc|incendi)/i.test(lower)) patterns.push('Meccanica Elementale: carico emotivo o tensione nervosa accumulata vicina al punto di trabocco.');
    if (!patterns.length) patterns.push('Meccanica di Attrito Latente: il sistema sta processando un doppio binario tra ciò che dici e ciò che reggi davvero.');

    const report = `🧠 Nucleo di tensione reale (Assetto: ${tag})
${patterns.join(' ')}

⚙️ Meccanica operativa rilevata
• Il sogno mette in scena il punto esatto in cui stai sprecando energia per tenere in piedi un compromesso.
• Isola il personaggio o l'ostacolo principale del racconto: rappresenta la leva che non stai ancora governando.

👁️ Avviso per la veglia
Traccia entro 24 ore un confine pratico verificabile sulla questione che hai rimandato negli ultimi giorni.`;
    if (outBody) global.NescBridge?.renderText(outBody, report);
    global.NescBridge?.setActiveCase?.('Radiografia Onirica', dream.slice(0, 60), report);
    global.NescBridge?.saveDossier?.({
      type: 'oracolo',
      title: `[Radiografia Onirica] ${dream.slice(0, 50)}`,
      question: dream,
      plainText: report,
      outputText: report
    });
  }

  function runMsgTriageOffline() {
    const msg = document.getElementById('inputTriageMsgText')?.value.trim() || '';
    const ctx = document.getElementById('inputTriageMsgContext')?.value.trim() || '';
    if (!msg) {
      global.NescBridge?.toast('Incolla prima il messaggio o la chat da analizzare.', 'err');
      return;
    }
    const outBox = document.getElementById('msgTriageOutputPanel');
    const outBody = document.getElementById('msgTriageNarrative');
    if (outBox) outBox.classList.remove('hidden');
    renderMsgTriageViz(msg, ctx);
    global.NescBridge?.refreshCard('guerra', `${ctx} ${msg}`, 'M02', false, 'Autopsia sottotesto messaggio');

    const lower = msg.toLowerCase();
    const flags = [];
    if (/(subito|urgente|adesso|entro oggi|aspetti|ancora)/i.test(lower)) flags.push('Pressione temporale / Urgenza indotta per farti decidere senza verificare.');
    if (/(dopo tutto|sempre io|colpa|delus|pensavo che|non mi aspettavo)/i.test(lower)) flags.push('Leva sul senso di colpa / Vittimismo tattico per spostare l’onere su di te.');
    if (/(vediamo|forse|poi ci sentiamo|non so|dipende|in caso)/i.test(lower)) flags.push('Ambiguità strategica: chi scrive tiene le mani libere senza assumersi impegni verificabili.');
    if (/(pagament|soldi|preventiv|prezz|accord|contratt|firm)/i.test(lower)) flags.push('Nodo materiale/economico: ogni parola non scritta qui diventa terreno scivoloso.');
    if (!flags.length) flags.push('Richiesta di reazione o sondaggio del terreno per misurare la tua disponibilità.');

    const report = `🔍 Sottotesto reale${ctx ? ` (${ctx})` : ''}
Chi scrive sta testando il tuo perimetro: ${flags[0]}

🪤 Leve e segnali rilevati
${flags.map((f) => `• ${f}`).join('\n')}

🎯 Assetto e risposte pronte
Non giustificarti e non scrivere muri di testo. Usa una di queste due risposte secche:
• Chiusura glaciale: "Ricevuto. Valuto i fatti e ti aggiorno io appena ho un quadro definitivo."
• Ribaltamento tattico: "Per procedere mi servono punti fermi scritti su tempi e condizioni. Fammi sapere quando li hai."`;
    if (outBody) global.NescBridge?.renderText(outBody, report);
    global.NescBridge?.setActiveCase?.('Specchio Messaggi', ctx || msg.slice(0, 60), report);
    global.NescBridge?.saveDossier?.({
      type: 'consiglio',
      title: `[Specchio Messaggi] ${(ctx || msg).slice(0, 50)}`,
      question: ctx || msg,
      plainText: report,
      outputText: report
    });
  }

  function init() {
    buildKarmicSlotsUi();
    global.NescBridge?.renderCardsHud?.('karmicLiveHud', []);

    const dateInput = document.getElementById('inputKarmicRadarDate');
    if (dateInput && !dateInput.value) dateInput.value = new Date().toISOString().slice(0, 10);

    dateInput?.addEventListener('change', (e) => {
      renderKarmicInstantBadges();
      global.NescBridge?.refreshCard('calendario', e.target.value, null, false, `Scansione data ${e.target.value}`);
    });
    document.getElementById('btnKarmicToday')?.addEventListener('click', () => {
      if (dateInput) dateInput.value = new Date().toISOString().slice(0, 10);
      renderKarmicInstantBadges();
    });
    document.getElementById('btnKarmicTomorrow')?.addEventListener('click', () => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (dateInput) dateInput.value = iso;
      renderKarmicInstantBadges();
    });
    renderKarmicInstantBadges();

    document.getElementById('btnDrawKarmic3')?.addEventListener('click', () => {
      drawRandomKarmic3();
      document.getElementById('karmicRadarOutputPanel')?.classList.add('hidden');
    });

    document.getElementById('btnDrawKarmic1')?.addEventListener('click', () => {
      drawOneKarmicCard();
      document.getElementById('karmicRadarOutputPanel')?.classList.add('hidden');
    });

    document.getElementById('btnToggleKarmicView')?.addEventListener('click', (e) => {
      isKarmicRealView = !isKarmicRealView;
      e.currentTarget.textContent = isKarmicRealView ? '☰ Vista Lista Slot' : '⟁ Vista Tavolo Reale';
      document.getElementById('karmicTriadCardsHost')?.classList.toggle('hidden', isKarmicRealView);
      renderKarmicRealTable();
    });

    document.getElementById('btnClearKarmic3')?.addEventListener('click', () => {
      karmicSlots = [
        { id: '', reversed: false },
        { id: '', reversed: false },
        { id: '', reversed: false }
      ];
      syncAllKarmicSlots();
      document.getElementById('karmicRadarOutputPanel')?.classList.add('hidden');
    });

    ['inputDreamText', 'inputTriageMsgText', 'inputTriageMsgContext'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        if (val) {
          global.NescBridge?.refreshCard('guerra', val, null, false, 'Arcano calibrato sul segnale inserito');
        }
      });
    });

    document.getElementById('btnRunKarmicRadar')?.addEventListener('click', () => {
      if (global.NescBridge?.isAiActive?.()) {
        global.NescBridge.triggerAi('btnAiRunKarmicRadar');
      } else {
        runKarmicRadarOffline();
      }
    });
    document.getElementById('btnTtsKarmicRadar')?.addEventListener('click', (e) => {
      global.NescBridge?.speak(document.getElementById('karmicRadarNarrative')?.innerText || '', e.currentTarget);
    });
    document.getElementById('btnSendRadarToPanel')?.addEventListener('click', () => {
      global.NescBridge?.sendToPanel(document.getElementById('karmicRadarNarrative')?.innerText || '');
    });
    document.getElementById('btnSendRadarToOracle')?.addEventListener('click', () => {
      global.NescBridge?.sendToOracle(document.getElementById('karmicRadarNarrative')?.innerText || '');
    });

    document.getElementById('btnAiRunKarmicRadar')?.addEventListener('click', (e) => {
      const scan = ensureKarmicTriadReady();
      if (!scan) return;
      const resolvedTriad = getResolvedTriadItems(true);
      const cardsTxt = resolvedTriad
        .map((t, idx) => `${idx + 1}. ${t.role}: ${t.card.name} (${t.card.element}, ${t.reversed ? 'Rovesciata' : 'Dritta'})`)
        .join('\n');
      const sysPrompt = global.NescSessionPrompts.getPrompt('karmic_radar', global.NescBridge?.getProfile?.());
      global.NescBridge?.runCustomAi(
        e.currentTarget,
        document.getElementById('karmicRadarNarrative'),
        sysPrompt,
        `Data: ${scan.dateIt}. Numero Universale: ${scan.universalScan.final}. Numeri Karmici/Maestri rilevati: ${scan.allKarmic.join(', ') || 'Nessuno'}. Finestre: ${scan.tacticalWindows}.\n\nSTESA ESATTA SUL TAVOLO (USA SOLO QUESTE 3 CARTE, VIETATO CITARNE ALTRE):\n${cardsTxt}`,
        0.72,
        false,
        (reply) => {
          global.NescBridge?.setActiveCase?.('Numeri Karmici & 3 Lame', `Scansione ${scan.dateIt}`, reply);
          global.NescBridge?.saveDossier?.({
            type: 'tarocchi',
            title: `[Radar Karmico AI] Scansione ${scan.dateIt}`,
            question: `Scansione ${scan.dateIt}`,
            slots: resolvedTriad.map((t) => ({ id: t.card.id, reversed: t.reversed })),
            plainText: reply,
            outputText: reply
          });
        },
        resolvedTriad
      );
    });

    document.getElementById('btnRunDreamOffline')?.addEventListener('click', () => {
      if (global.NescBridge?.isAiActive?.()) {
        global.NescBridge.triggerAi('btnAiRunDream');
      } else {
        runDreamOffline();
      }
    });
    document.getElementById('btnTtsDream')?.addEventListener('click', (e) => {
      global.NescBridge?.speak(document.getElementById('dreamNarrative')?.innerText || '', e.currentTarget);
    });
    document.getElementById('btnSendDreamToPanel')?.addEventListener('click', () => {
      global.NescBridge?.sendToPanel(document.getElementById('dreamNarrative')?.innerText || '');
    });
    document.getElementById('btnSendDreamToOracle')?.addEventListener('click', () => {
      global.NescBridge?.sendToOracle(document.getElementById('dreamNarrative')?.innerText || '');
    });

    document.getElementById('btnAiRunDream')?.addEventListener('click', (e) => {
      const dream = document.getElementById('inputDreamText')?.value.trim() || '';
      const tag = document.getElementById('selectDreamTone')?.value || 'tensione';
      if (!dream) {
        global.NescBridge?.toast('Trascrivi prima il sogno.', 'err');
        return;
      }
      document.getElementById('dreamOutputPanel')?.classList.remove('hidden');
      renderDreamMandalaViz(tag);
      global.NescBridge?.refreshCard('guerra', dream, 'M18', false, 'Autopsia Onirica AI');
      const sysPrompt = global.NescSessionPrompts.getPrompt('radiografia_onirica', global.NescBridge?.getProfile?.());
      global.NescBridge?.runCustomAi(
        e.currentTarget,
        document.getElementById('dreamNarrative'),
        sysPrompt,
        `Emozione/tono dominante: ${tag}\nRacconto del sogno:\n${dream}`,
        0.75,
        false,
        (reply) => {
          global.NescBridge?.setActiveCase?.('Radiografia Onirica', dream.slice(0, 60), reply);
          global.NescBridge?.saveDossier?.({
            type: 'oracolo',
            title: `[Radiografia Onirica AI] ${dream.slice(0, 50)}`,
            question: dream,
            plainText: reply,
            outputText: reply
          });
        }
      );
    });

    document.getElementById('btnRunMsgTriageOffline')?.addEventListener('click', () => {
      if (global.NescBridge?.isAiActive?.()) {
        global.NescBridge.triggerAi('btnAiRunMsgTriage');
      } else {
        runMsgTriageOffline();
      }
    });
    document.getElementById('btnTtsMsgTriage')?.addEventListener('click', (e) => {
      global.NescBridge?.speak(document.getElementById('msgTriageNarrative')?.innerText || '', e.currentTarget);
    });
    document.getElementById('btnSendMsgTriageToPanel')?.addEventListener('click', () => {
      global.NescBridge?.sendToPanel(document.getElementById('msgTriageNarrative')?.innerText || '');
    });
    document.getElementById('btnSendMsgTriageToOracle')?.addEventListener('click', () => {
      global.NescBridge?.sendToOracle(document.getElementById('msgTriageNarrative')?.innerText || '');
    });

    document.getElementById('btnAiRunMsgTriage')?.addEventListener('click', (e) => {
      const msg = document.getElementById('inputTriageMsgText')?.value.trim() || '';
      const ctx = document.getElementById('inputTriageMsgContext')?.value.trim() || '';
      if (!msg) {
        global.NescBridge?.toast('Incolla prima il messaggio o la chat da analizzare.', 'err');
        return;
      }
      document.getElementById('msgTriageOutputPanel')?.classList.remove('hidden');
      renderMsgTriageViz(msg, ctx);
      global.NescBridge?.refreshCard('guerra', `${ctx} ${msg}`, 'M02', false, 'Autopsia sottotesto messaggio');
      const sysPrompt = global.NescSessionPrompts.getPrompt('triage_messaggi', global.NescBridge?.getProfile?.());
      global.NescBridge?.runCustomAi(
        e.currentTarget,
        document.getElementById('msgTriageNarrative'),
        sysPrompt,
        `Contesto rapido: ${ctx || 'Non specificato'}\nTesto/Chat da sezionare:\n${msg}`,
        0.65,
        false,
        (reply) => {
          global.NescBridge?.setActiveCase?.('Specchio Messaggi', ctx || msg.slice(0, 60), reply);
          global.NescBridge?.saveDossier?.({
            type: 'consiglio',
            title: `[Specchio Messaggi AI] ${(ctx || msg).slice(0, 50)}`,
            question: ctx || msg,
            plainText: reply,
            outputText: reply
          });
        }
      );
    });
  }

  function clearAllCardBoards() {
    karmicSlots = [
      { id: '', reversed: false },
      { id: '', reversed: false },
      { id: '', reversed: false }
    ];
    syncAllKarmicSlots();
    document.getElementById('karmicRadarOutputPanel')?.classList.add('hidden');
  }

  global.NescRadarTriage = { init, clearAllCardBoards };
})(typeof window !== 'undefined' ? window : globalThis);
