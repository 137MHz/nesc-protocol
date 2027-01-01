/* ==========================================================================
   NESC // MODULO TAROCCHI ALBERO DELLA VITA (SEPHIROTH • ELEMENTI • 7 PORTALI)
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_GATES_KEY = 'nesc_seven_gates_state_v1';
  let treeSlots = Array.from({ length: 10 }, () => ({ id: '', reversed: false }));
  let gateState = { activeGate: 1, attachment: '', completed: [] };

  function loadGateState() {
    try {
      const raw = localStorage.getItem(STORAGE_GATES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') gateState = { ...gateState, ...parsed };
      }
    } catch (_) {}
  }

  function saveGateState() {
    try {
      const val = JSON.stringify(gateState);
      if (global.NescAuthSync?.persistSet) global.NescAuthSync.persistSet(STORAGE_GATES_KEY, val);
      else localStorage.setItem(STORAGE_GATES_KEY, val);
    } catch (_) {}
  }

  function getDeckCard(id) {
    return (global.NescEngine?.FULL_TAROT_DECK || []).find((c) => c.id === id) || null;
  }

  function syncContextualCardFromTree() {
    const firstFilled = treeSlots.find((s) => s.id);
    if (firstFilled) {
      global.NescBridge?.refreshCard('tarocchi', '', firstFilled.id, firstFilled.reversed, 'Lama attiva su Albero della Vita');
      return;
    }
    const q = document.getElementById('inputTreeQuestion')?.value.trim() || '';
    const b = document.getElementById('inputElementsBlock')?.value.trim() || '';
    const g = document.getElementById('inputGateAttachment')?.value.trim() || '';
    const hint = q || b || g;
    if (hint) {
      global.NescBridge?.refreshCard('tarocchi', hint, null, false, 'Arcano calibrato su Albero della Vita');
    }
  }

  function buildTreeOfLifeUi() {
    const host = document.getElementById('treeOfLifeGrid');
    if (!host || !global.NescEngine || !global.NescSessionPrompts) return;

    const optionsHtml =
      '<option value="">— Scegli Sephirah —</option>' +
      global.NescEngine.FULL_TAROT_DECK.map((c) => `<option value="${c.id}">${c.displayName}</option>`).join('');

    host.innerHTML = global.NescSessionPrompts.SEPHIROTH_POSITIONS.map(
      (s, idx) => `
      <div class="celtic-slot" id="treeSlot_${idx}">
        <div class="celtic-slot-thumb" id="treeThumb_${idx}" title="Tocca per ingrandire la carta">✡</div>
        <div class="celtic-slot-controls">
          <div class="celtic-slot-head">
            <span class="celtic-pos-title">${s.pos}. ${s.name} • [${s.pillar}]</span>
            <button type="button" class="rev-toggle-btn" data-tree-rev="${idx}">▲ Dritta</button>
          </div>
          <div class="celtic-pos-role">${s.role}</div>
          <select class="m3-input" id="treeSelect_${idx}" data-tree-idx="${idx}">
            ${optionsHtml}
          </select>
        </div>
      </div>`
    ).join('');

    if (!host.dataset.delegated) {
      host.dataset.delegated = '1';
      host.addEventListener('change', (e) => {
        const sel = e.target.closest('select[data-tree-idx]');
        if (!sel) return;
        const idx = Number(sel.dataset.treeIdx);
        treeSlots[idx].id = sel.value;
        syncTreeSlotVisual(idx);
        syncContextualCardFromTree();
      });
      host.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-tree-rev]');
        if (btn) {
          const idx = Number(btn.dataset.treeRev);
          treeSlots[idx].reversed = !treeSlots[idx].reversed;
          syncTreeSlotVisual(idx);
          syncContextualCardFromTree();
          return;
        }
        const thumb = e.target.closest('.celtic-slot-thumb');
        if (thumb && thumb.id && thumb.id.startsWith('treeThumb_')) {
          const idx = Number(thumb.id.replace('treeThumb_', ''));
          const st = treeSlots[idx];
          if (!st?.id) return;
          const card = getDeckCard(st.id);
          if (card) global.NescBridge?.openCardModal?.(card, st.reversed, global.NescEngine.FULL_TAROT_DECK);
        }
      });
    }
    renderTreeRealTableAndHud();
  }


  let isTreeRealView = true;

  function renderTreeRealTableAndHud() {
    const activeCards = getActiveTreeCards();
    const mappedTree = activeCards.map((x) => ({ card: x.card, reversed: x.reversed }));
    global.NescBridge?.renderCardsHud?.('treeLiveHud', mappedTree);
    global.NescSibillaAndOlistica?.renderBallisticChronometer?.('treeChronoHud', mappedTree);

    const board = document.getElementById('treeRealTableView');
    if (!board) return;
    if (!isTreeRealView) {
      board.classList.add('hidden');
      return;
    }
    board.classList.remove('hidden');

    // Kabbalistic coordinates (row, col in 3-column grid: Col 1=Severità, Col 2=Centrale, Col 3=Misericordia)
    const POS_COORDS = [
      { idx: 0, row: 1, col: 2, short: '1. Kether' },
      { idx: 2, row: 2, col: 1, short: '3. Binah' },
      { idx: 1, row: 2, col: 3, short: '2. Chokmah' },
      { idx: 4, row: 3, col: 1, short: '5. Geburah' },
      { idx: 3, row: 3, col: 3, short: '4. Chesed' },
      { idx: 5, row: 4, col: 2, short: '6. Tiphareth' },
      { idx: 7, row: 5, col: 1, short: '8. Hod' },
      { idx: 6, row: 5, col: 3, short: '7. Netzach' },
      { idx: 8, row: 6, col: 2, short: '9. Yesod' },
      { idx: 9, row: 7, col: 2, short: '10. Malkuth' }
    ];

    const cellsHtml = POS_COORDS.map((node) => {
      const slot = treeSlots[node.idx];
      const card = slot?.id ? getDeckCard(slot.id) : null;
      const artHtml = card && global.NescTarotArt
        ? (global.NescTarotArt.renderTarotSlotImg ? global.NescTarotArt.renderTarotSlotImg(card, Boolean(slot.reversed)) : global.NescTarotArt.renderTarotCardSvg(card, Boolean(slot.reversed)))
        : `<span>${node.idx + 1}</span>`;
      const cap = card ? `${node.short} • ${card.name}${slot.reversed ? ' (R)' : ''}` : node.short;
      return `<div class="tree-node-cell" style="grid-row:${node.row};grid-column:${node.col};" data-tree-board-idx="${node.idx}">
        <div class="cc-slot-art">${artHtml}</div>
        <div class="cc-slot-caption">${cap}</div>
      </div>`;
    }).join('');

    board.innerHTML = `
      <div class="tree-pillars-legend">
        <span>Pilastro Severità (3-5-8)</span>
        <span>Pilastro Centrale (1-6-9-10)</span>
        <span>Pilastro Misericordia (2-4-7)</span>
      </div>
      <div class="tree-kabbalah-grid">${cellsHtml}</div>
    `;

    if (!board.dataset.delegated) {
      board.dataset.delegated = '1';
      board.addEventListener('click', (e) => {
        const el = e.target.closest('[data-tree-board-idx]');
        if (!el) return;
        const idx = Number(el.dataset.treeBoardIdx);
        const st = treeSlots[idx];
        if (!st?.id) {
          if (isTreeRealView) {
            document.getElementById('btnToggleTreeView')?.click();
          }
          const sel = document.getElementById(`treeSelect_${idx}`);
          if (sel) {
            requestAnimationFrame(() => {
              sel.scrollIntoView({ behavior: 'auto', block: 'center' });
              sel.focus();
              try { sel.showPicker?.(); } catch (_) {}
            });
          }
          return;
        }
        const card = getDeckCard(st.id);
        if (card) global.NescBridge?.openCardModal?.(card, st.reversed, global.NescEngine.FULL_TAROT_DECK);
      });
    }
  }

  function syncTreeSlotVisual(idx, skipHud = false) {
    const slot = treeSlots[idx];
    const sel = document.getElementById(`treeSelect_${idx}`);
    const thumb = document.getElementById(`treeThumb_${idx}`);
    const btn = document.querySelector(`button[data-tree-rev="${idx}"]`);
    const cardBox = document.getElementById(`treeSlot_${idx}`);
    if (sel) sel.value = slot.id;
    if (cardBox) cardBox.classList.toggle('is-reversed', Boolean(slot.reversed));
    if (btn) {
      btn.textContent = slot.reversed ? '▼ Rovesciata' : '▲ Dritta';
      btn.classList.toggle('is-rev', slot.reversed);
    }
    if (thumb) {
      const card = getDeckCard(slot.id);
      if (card && global.NescTarotArt) {
        thumb.innerHTML = global.NescTarotArt.renderTarotSlotImg
          ? global.NescTarotArt.renderTarotSlotImg(card, slot.reversed)
          : global.NescTarotArt.renderTarotCardSvg(card, slot.reversed);
        thumb.style.cursor = 'pointer';
      } else {
        thumb.innerHTML = '✡';
        thumb.style.cursor = 'default';
      }
      if (!skipHud) {
        thumb.classList.remove('nesc-card-flip');
        requestAnimationFrame(() => thumb.classList.add('nesc-card-flip'));
      }
    }
    if (!skipHud) renderTreeRealTableAndHud();
  }

  function drawTreeOfLife10() {
    const deck = [...(global.NescEngine?.FULL_TAROT_DECK || [])];
    const allowRev = document.getElementById('chkTreeReversed')?.checked ?? false;
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    treeSlots = deck.slice(0, 10).map((c) => ({
      id: c.id,
      reversed: allowRev ? Math.random() < 0.35 : false
    }));
    for (let i = 0; i < 10; i++) syncTreeSlotVisual(i, true);
    renderTreeRealTableAndHud();
    global.NescBridge?.triggerBoardEffects?.(document.getElementById('treeRealTableView'), '.tree-node-cell .cc-slot-art');
    global.NescBridge?.triggerBoardEffects?.(document.getElementById('treeOfLifeGrid'), '.celtic-slot-thumb');
    syncContextualCardFromTree();
  }

  function getActiveTreeCards(syncFromDom = false) {
    if (syncFromDom) {
      for (let i = 0; i < 10; i++) {
        const sel = document.getElementById(`treeSelect_${i}`);
        const box = document.getElementById(`treeSlot_${i}`);
        if (sel && sel.options.length > 1) {
          treeSlots[i] = {
            id: sel.value || '',
            reversed: box ? box.classList.contains('is-reversed') : Boolean(treeSlots[i]?.reversed)
          };
        }
      }
    }
    return treeSlots
      .map((s, idx) => ({
        pos: idx + 1,
        sephirah: global.NescSessionPrompts.SEPHIROTH_POSITIONS[idx],
        card: getDeckCard(s.id),
        reversed: s.reversed
      }))
      .filter((x) => x.card);
  }

  function runTreeReadingOffline() {
    const active = getActiveTreeCards(true);
    const outBox = document.getElementById('treeOutputPanel');
    const outBody = document.getElementById('treeNarrative');
    if (!active.length) {
      global.NescBridge?.toast('Estrai o seleziona almeno una carta sull’Albero della Vita.', 'err');
      return null;
    }

    const pillarScores = { Severità: 0, Misericordia: 0, Centrale: 0 };
    const lines = active.map((item) => {
      const w = item.reversed ? 0.5 : 1;
      pillarScores[item.sephirah.pillar] += w;
      const dir = item.reversed ? 'Rovesciata (Ombra)' : 'Dritta';
      const kw = item.reversed ? item.card.shadow || item.card.open : item.card.open;
      return `• ${item.pos}. ${item.sephirah.name} [${item.sephirah.pillar}]: **${item.card.displayName}** (${dir}) — ${kw}`;
    });

    const verdict =
      pillarScores.Severità > pillarScores.Misericordia + 1
        ? 'Sistema sbilanciato sulla Severità: troppi vincoli o tagli, manca ossigeno creativo.'
        : pillarScores.Misericordia > pillarScores.Severità + 1
          ? 'Sistema sbilanciato sulla Misericordia: espansione dispersiva, serve struttura e taglio.'
          : 'Asse equilibrato: il Pilastro Centrale regge il carico se agisci su Malkuth.';

    const q = document.getElementById('inputTreeQuestion')?.value.trim() || '';
    const qHeader = q ? `Domanda / Contesto: ${q}\n\n` : '';
    const text = `${qHeader}🌳 Albero della Vita — Lettura Strutturale\n\n${lines.join('\n')}\n\n⚖️ Bilancio Pilastri\nSeverità: ${pillarScores.Severità} • Misericordia: ${pillarScores.Misericordia} • Centrale: ${pillarScores.Centrale}\n${verdict}`;
    if (outBox) outBox.classList.remove('hidden');
    if (outBody) {
      global.NescBridge?.renderText(outBody, text);
      global.NescBridge?.renderLockedCardsBanner?.(outBody, active, 'Lame Albero della Vita');
    }
    syncContextualCardFromTree();
    global.NescBridge?.setActiveCase?.('Albero della Vita', q || 'Stesa 10 Sephiroth', text);
    global.NescBridge?.saveDossier?.({
      type: 'albero',
      title: `[Albero] ${q || 'Stesa 10 Sephiroth'}`,
      question: q,
      treeSlots: JSON.parse(JSON.stringify(treeSlots)),
      plainText: text,
      outputText: text
    });
    return { active, text };
  }

  function computeElementsStatsOnly() {
    const source = document.getElementById('selectElementsSource')?.value || 'tree';
    const rawBlock = document.getElementById('inputElementsBlock')?.value.trim() || '';

    if (source === 'tree') {
      const cards = getActiveTreeCards(true);
      if (!cards.length) {
        global.NescBridge?.toast('Stendi prima le carte sull’Albero della Vita o scegli "Blocco testuale".', 'err');
        return null;
      }
      const stats = global.NescSessionPrompts.analyzeCardsElementsAndSpeed(cards);
      return { stats, modeLabel: `Analisi su ${cards.length} lame dell'Albero della Vita`, rawBlock };
    } else {
      if (!rawBlock) {
        global.NescBridge?.toast('Scrivi il blocco o la situazione da analizzare.', 'err');
        return null;
      }
      const txtStats = global.NescSessionPrompts.analyzeTextElements(rawBlock);
      const stats = {
        ...txtStats,
        suits: { Bastoni: txtStats.counts.Fuoco, Spade: txtStats.counts.Aria, Coppe: txtStats.counts.Acqua, Denari: txtStats.counts.Terra, Maggiori: 0 },
        speedScore: Math.min(95, 35 + txtStats.counts.Fuoco * 8 + txtStats.counts.Aria * 5),
        feasibility: 68,
        timeframe: 'Calibrato su blocco dichiarato: intervento immediato nelle prossime 48h'
      };
      return { stats, modeLabel: 'Analisi chimico-energetica su blocco dichiarato', rawBlock };
    }
  }

  function renderElementsCharts(stats, rawBlock) {
    const outBox = document.getElementById('elementsOutputPanel');
    const radarEl = document.getElementById('elementsRadarChart');
    const barsEl = document.getElementById('suitsSpeedChart');
    if (outBox) outBox.classList.remove('hidden');

    if (global.NescCharts?.radar && radarEl) {
      global.NescCharts.radar(
        radarEl,
        [
          { label: 'Fuoco', value: Math.min(9, Math.max(1, stats.counts.Fuoco * 2)) },
          { label: 'Aria', value: Math.min(9, Math.max(1, stats.counts.Aria * 2)) },
          { label: 'Acqua', value: Math.min(9, Math.max(1, stats.counts.Acqua * 2)) },
          { label: 'Terra', value: Math.min(9, Math.max(1, stats.counts.Terra * 2)) }
        ],
        {
          title: 'Bilancio 4 Elementi (Piramide)',
          desc: `Eccesso dominante: ${stats.dominantElement} (${stats.dominantCount}) • Carenza operativa: ${stats.deficientElement} (${stats.deficientCount}).`
        }
      );
    }

    if (global.NescCharts?.bars && barsEl) {
      global.NescCharts.bars(
        barsEl,
        [
          { label: 'Velocità', value: Math.max(1, Math.round(stats.speedScore / 10)) },
          { label: 'Fattibilità', value: Math.max(1, Math.round(stats.feasibility / 10)) },
          { label: 'Bastoni', value: Math.max(1, stats.suits.Bastoni) },
          { label: 'Spade', value: Math.max(1, stats.suits.Spade) },
          { label: 'Coppe', value: Math.max(1, stats.suits.Coppe) },
          { label: 'Denari', value: Math.max(1, stats.suits.Denari) }
        ],
        {
          title: 'Cronometro dei Semi & Impatto',
          desc: `Indice velocità: ${stats.speedScore}/100 • Fattibilità stimata: ${stats.feasibility}%.`
        }
      );
    }

    const elemCards = { Fuoco: 'M19', Aria: 'M17', Acqua: 'M18', Terra: 'M04' };
    global.NescBridge?.refreshCard('tarocchi', rawBlock, elemCards[stats.dominantElement] || 'M14', false, `Dominanza ${stats.dominantElement} (Piramide)`);
  }

  function runElementsAndSpeedOffline() {
    const res = computeElementsStatsOnly();
    if (!res) return null;
    const { stats, modeLabel, rawBlock } = res;
    renderElementsCharts(stats, rawBlock);

    const virtues = {
      Fuoco: 'Raffredda l’impulso: usa TACERE per non bruciare terreno prima del tempo.',
      Aria: 'Taglia il loop mentale: usa OSARE per passare dal pensiero all’atto fisico.',
      Acqua: 'Drena la stagnazione emotiva: usa VOLERE per fissare un confine netto.',
      Terra: 'Rompi l’inerzia: usa SAPERE per individuare il collo di bottiglia pratico.'
    };

    const summary = `⏱️ ${modeLabel}\n• Finestra temporale: ${stats.timeframe}\n• Probabilità di impatto: ${stats.feasibility}%\n• Eccesso tossico: ${stats.dominantElement} (${stats.dominantCount}) | Carenza operativa: ${stats.deficientElement} (${stats.deficientCount})\n\n🔺 Correzione Piramide delle Streghe\n${virtues[stats.dominantElement] || ''}`;
    const outBody = document.getElementById('elementsNarrative');
    if (outBody) global.NescBridge?.renderText(outBody, summary);
    global.NescBridge?.setActiveCase?.('Elementi & Semi', `Dominanza ${stats.dominantElement}`, summary);
    global.NescBridge?.saveDossier?.({
      type: 'tarocchi',
      title: `[Elementi & Semi] Dominanza ${stats.dominantElement}`,
      question: rawBlock || 'Stesa attiva',
      plainText: summary,
      outputText: summary
    });
    return stats;
  }

  function runGateReadingOffline() {
    const att = document.getElementById('inputGateAttachment')?.value.trim() || '';
    if (!att) {
      global.NescBridge?.toast('Dichiara prima il blocco o l’attaccamento da smontare.', 'err');
      return null;
    }
    gateState.attachment = att;
    saveGateState();
    const gateObj = global.NescSessionPrompts.SEVEN_GATES[gateState.activeGate - 1];
    const outBox = document.getElementById('gateAiOutputPanel');
    const outBody = document.getElementById('gateAiNarrative');
    if (outBox) outBox.classList.remove('hidden');
    global.NescBridge?.refreshCard('tarocchi', att, 'M16', false, `Chirurgia Portale ${gateState.activeGate}`);

    const report = `🕳️ Cosa viene strappato al ${gateObj.title}
Sul nodo "${att}", la trappola attiva è ${gateObj.stripped.toLowerCase()} Finché proteggi questo alibi, il sistema resta inchiodato allo stesso punto.

🗡️ Atto di bando concreto
${gateObj.banishment} Applica il taglio direttamente su: ${att}.

⚖️ Prezzo del passaggio
${gateObj.price} Se resti fermo a metà del guado, paghi il logorio del blocco senza incassare la liberazione.`;
    if (outBody) global.NescBridge?.renderText(outBody, report);
    global.NescBridge?.setActiveCase?.('Discesa 7 Portali', gateObj.title, report);
    global.NescBridge?.saveDossier?.({
      type: 'oracolo',
      title: `[7 Portali] ${gateObj.title}`,
      question: att,
      plainText: report,
      outputText: report
    });
    return report;
  }

  function renderGatesUi() {
    const gates = global.NescSessionPrompts?.SEVEN_GATES || [];
    const current = gates.find((g) => g.gate === gateState.activeGate) || gates[0];
    const attInput = document.getElementById('inputGateAttachment');
    if (attInput && gateState.attachment && !attInput.value) attInput.value = gateState.attachment;

    const stepperEl = document.getElementById('gatesStepperBar');
    if (stepperEl) {
      stepperEl.innerHTML = gates
        .map((g) => {
          const done = gateState.completed.includes(g.gate);
          const active = g.gate === gateState.activeGate;
          return `<button type="button" class="m3-seg-btn ${active ? 'active' : ''}" data-gate-num="${g.gate}">${done ? '✓' : g.gate}</button>`;
        })
        .join('');
      stepperEl.querySelectorAll('button[data-gate-num]').forEach((b) => {
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          gateState.activeGate = Number(b.dataset.gateNum);
          saveGateState();
          renderGatesUi();
          global.NescBridge?.refreshCard('tarocchi', `Portale ${gateState.activeGate}`, `M${String(12 + gateState.activeGate).padStart(2, '0')}`, false, `Portale ${gateState.activeGate} di 7`);
        });
      });
    }

    const cardEl = document.getElementById('activeGateCardBody');
    if (cardEl && current) {
      cardEl.innerHTML = `
        <span class="m3-overline">Portale ${current.gate} di 7 • Spoliazione & Bando</span>
        <h3>${current.title}</h3>
        <p><strong>Cosa viene strappato:</strong> ${current.stripped}</p>
        <p><strong>Atto di bando immediato:</strong> ${current.banishment}</p>
        <p class="m3-helper-text"><strong>Prezzo del passaggio:</strong> ${current.price}</p>
      `;
    }
  }

  function init() {
    loadGateState();
    buildTreeOfLifeUi();
    renderGatesUi();

    ['inputTreeQuestion', 'inputElementsBlock', 'inputGateAttachment'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        if (val) {
          global.NescBridge?.refreshCard('tarocchi', val, null, false, 'Arcano sincronizzato al quesito');
        }
      });
    });

    document.getElementById('btnDrawTree10')?.addEventListener('click', drawTreeOfLife10);
    document.getElementById('btnToggleTreeView')?.addEventListener('click', (e) => {
      isTreeRealView = !isTreeRealView;
      e.currentTarget.textContent = isTreeRealView ? '☰ Vista Lista Slot' : '✡ Vista Albero Reale';
      document.getElementById('treeOfLifeGrid')?.classList.toggle('hidden', isTreeRealView);
      renderTreeRealTableAndHud();
    });
    renderTreeRealTableAndHud();
    document.getElementById('btnClearTree10')?.addEventListener('click', () => {
      treeSlots = Array.from({ length: 10 }, () => ({ id: '', reversed: false }));
      for (let i = 0; i < 10; i++) syncTreeSlotVisual(i);
      document.getElementById('treeOutputPanel')?.classList.add('hidden');
      global.NescBridge?.refreshCard('tarocchi', '', 'M01', false, 'Mazzo completo 78 carte RWS pronto');
    });
    document.getElementById('btnRunTreeOffline')?.addEventListener('click', () => {
      if (global.NescBridge?.isAiActive?.()) {
        global.NescBridge.triggerAi('btnAiRunTree');
      } else {
        runTreeReadingOffline();
      }
    });
    document.getElementById('btnTtsTree')?.addEventListener('click', (e) => {
      global.NescBridge?.speak(document.getElementById('treeNarrative')?.innerText || '', e.currentTarget);
    });
    document.getElementById('btnSendTreeToPanel')?.addEventListener('click', () => {
      global.NescBridge?.sendToPanel(document.getElementById('treeNarrative')?.innerText || '');
    });
    document.getElementById('btnSendTreeToOracle')?.addEventListener('click', () => {
      global.NescBridge?.sendToOracle(document.getElementById('treeNarrative')?.innerText || '');
    });

    document.getElementById('btnAiRunTree')?.addEventListener('click', (e) => {
      const active = getActiveTreeCards(true);
      if (!active.length) {
        global.NescBridge?.toast('Stendi prima le 10 carte sull’Albero della Vita.', 'err');
        return;
      }
      const q = document.getElementById('inputTreeQuestion')?.value.trim() || 'Lettura sistemica generale';
      const list = active.map((x) => `${x.pos}. ${x.sephirah.name} [${x.sephirah.pillar}]: ${x.card.name} (${x.card.element}, ${x.reversed ? 'Rovesciata' : 'Dritta'})`).join('\n');
      document.getElementById('treeOutputPanel')?.classList.remove('hidden');
      syncContextualCardFromTree();
      const sysPrompt = global.NescSessionPrompts.getPrompt('albero_vita', global.NescBridge?.getProfile?.());
      global.NescBridge?.runCustomAi(
        e.currentTarget,
        document.getElementById('treeNarrative'),
        sysPrompt,
        `Domanda: ${q}\nConteggio esatto lame sul tavolo: ${active.length}\n\nSTESA ESATTA SULL'ALBERO DELLA VITA (USA SOLO QUESTE CARTE, VIETATO CITARNE O SOSTITUIRNE ALTRE):\n${list}`,
        0.72,
        false,
        (reply) => {
          global.NescBridge?.setActiveCase?.('Albero della Vita', q, reply);
          global.NescBridge?.saveDossier?.({
            type: 'tarocchi',
            title: `[Albero della Vita AI] ${q || 'Stesa 10 Sephiroth'}`,
            question: q || 'Stesa 10 Sephiroth',
            slots: active.map((a) => ({ id: a.card.id, reversed: a.reversed })),
            plainText: reply,
            outputText: reply
          });
        },
        active
      );
    });

    document.getElementById('btnRunElementsCalc')?.addEventListener('click', () => {
      if (global.NescBridge?.isAiActive?.()) {
        global.NescBridge.triggerAi('btnAiRunElements');
      } else {
        runElementsAndSpeedOffline();
      }
    });
    document.getElementById('btnTtsElements')?.addEventListener('click', (e) => {
      global.NescBridge?.speak(document.getElementById('elementsNarrative')?.innerText || '', e.currentTarget);
    });
    document.getElementById('btnSendElementsToPanel')?.addEventListener('click', () => {
      global.NescBridge?.sendToPanel(document.getElementById('elementsNarrative')?.innerText || '');
    });
    document.getElementById('btnSendElementsToOracle')?.addEventListener('click', () => {
      global.NescBridge?.sendToOracle(document.getElementById('elementsNarrative')?.innerText || '');
    });

    document.getElementById('btnAiRunElements')?.addEventListener('click', (e) => {
      const res = computeElementsStatsOnly();
      if (!res) return;
      const { stats, rawBlock } = res;
      renderElementsCharts(stats, rawBlock);
      const sysPrompt = global.NescSessionPrompts.getPrompt('piramide_elementi', global.NescBridge?.getProfile?.());
      global.NescBridge?.runCustomAi(
        e.currentTarget,
        document.getElementById('elementsNarrative'),
        sysPrompt,
        `Dati calcolati: Fuoco=${stats.counts.Fuoco}, Aria=${stats.counts.Aria}, Acqua=${stats.counts.Acqua}, Terra=${stats.counts.Terra}. Eccesso=${stats.dominantElement}, Carenza=${stats.deficientElement}. Velocità=${stats.speedScore}/100, Finestra=${stats.timeframe}, Fattibilità=${stats.feasibility}%.\nContesto: ${rawBlock || 'Stesa attiva'}`,
        0.65,
        false,
        (reply) => {
          global.NescBridge?.setActiveCase?.('Elementi & Semi', `Dominanza ${stats.dominantElement}`, reply);
          global.NescBridge?.saveDossier?.({
            type: 'tarocchi',
            title: `[Elementi & Semi AI] Dominanza ${stats.dominantElement}`,
            question: rawBlock || 'Stesa attiva',
            plainText: reply,
            outputText: reply
          });
        }
      );
    });

    document.getElementById('btnCompleteGate')?.addEventListener('click', () => {
      const att = document.getElementById('inputGateAttachment')?.value.trim() || '';
      gateState.attachment = att;
      if (!gateState.completed.includes(gateState.activeGate)) {
        gateState.completed.push(gateState.activeGate);
      }
      if (gateState.activeGate < 7) gateState.activeGate += 1;
      saveGateState();
      renderGatesUi();
      global.NescBridge?.refreshCard('tarocchi', att || `Portale ${gateState.activeGate}`, 'M13', false, `Passaggio Portale ${gateState.activeGate}`);
      global.NescBridge?.toast('Portale sigillato. Avanza al livello successivo.', 'ok');
    });

    document.getElementById('btnResetGates')?.addEventListener('click', () => {
      gateState = { activeGate: 1, attachment: '', completed: [] };
      const attInput = document.getElementById('inputGateAttachment');
      if (attInput) attInput.value = '';
      saveGateState();
      renderGatesUi();
    });

    document.getElementById('btnRunGateOffline')?.addEventListener('click', () => {
      if (global.NescBridge?.isAiActive?.()) {
        global.NescBridge.triggerAi('btnAiRunGate');
      } else {
        runGateReadingOffline();
      }
    });
    document.getElementById('btnTtsGate')?.addEventListener('click', (e) => {
      global.NescBridge?.speak(document.getElementById('gateAiNarrative')?.innerText || '', e.currentTarget);
    });
    document.getElementById('btnSendGateToPanel')?.addEventListener('click', () => {
      global.NescBridge?.sendToPanel(document.getElementById('gateAiNarrative')?.innerText || '');
    });
    document.getElementById('btnSendGateToOracle')?.addEventListener('click', () => {
      global.NescBridge?.sendToOracle(document.getElementById('gateAiNarrative')?.innerText || '');
    });

    document.getElementById('btnAiRunGate')?.addEventListener('click', (e) => {
      const att = document.getElementById('inputGateAttachment')?.value.trim() || '';
      if (!att) {
        global.NescBridge?.toast('Dichiara prima il blocco o l’attaccamento da smontare.', 'err');
        return;
      }
      gateState.attachment = att;
      saveGateState();
      const gateObj = global.NescSessionPrompts.SEVEN_GATES[gateState.activeGate - 1];
      document.getElementById('gateAiOutputPanel')?.classList.remove('hidden');
      global.NescBridge?.refreshCard('tarocchi', att, 'M16', false, `Chirurgia Portale ${gateState.activeGate}`);
      const sysPrompt = global.NescSessionPrompts.getPrompt('discesa_portali', global.NescBridge?.getProfile?.());
      global.NescBridge?.runCustomAi(
        e.currentTarget,
        document.getElementById('gateAiNarrative'),
        sysPrompt,
        `Blocco dichiarato: ${att}\nPortale attivo: ${gateObj.title}\nSpoliazione prevista: ${gateObj.stripped}`,
        0.75,
        false,
        (reply) => {
          global.NescBridge?.setActiveCase?.('Discesa 7 Portali', gateObj.title, reply);
          global.NescBridge?.saveDossier?.({
            type: 'oracolo',
            title: `[7 Portali AI] ${gateObj.title}`,
            question: att,
            plainText: reply,
            outputText: reply
          });
        }
      );
    });
  }

  function clearAllCardBoards() {
    const qEl = document.getElementById('inputTreeQuestion');
    if (qEl) qEl.value = '';
    treeSlots = Array.from({ length: 10 }, () => ({ id: '', reversed: false }));
    for (let i = 0; i < 10; i++) syncTreeSlotVisual(i, true);
    renderTreeRealTableAndHud();
    document.getElementById('treeOutputPanel')?.classList.add('hidden');
  }
  global.NescBoardRegistry?.register?.('tar-albero', clearAllCardBoards, { respectAutoResetPref: true });

  global.NescArcanaPro = { init, clearAllCardBoards };
})(typeof window !== 'undefined' ? window : globalThis);
