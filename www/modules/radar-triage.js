/* ==========================================================================
   NESC // MODULO RADAR & TRIAGE (NUMERI KARMICI • SOGNI • TRIAGE MESSAGGI)
   ========================================================================== */
(function (global) {
  'use strict';

  let lastKarmicScan = null;
  let lastKarmicTriad = [];

  function drawTriad3() {
    const deck = [...(global.NescEngine?.FULL_TAROT_DECK || [])];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck.slice(0, 3).map((card, i) => ({
      role: i === 0 ? 'Azione' : i === 1 ? 'Ostacolo' : 'Esito',
      card,
      reversed: Math.random() < 0.3
    }));
  }

  function prepareKarmicScanAndCards() {
    const dateInput = document.getElementById('inputKarmicRadarDate');
    const iso = dateInput?.value || new Date().toISOString().slice(0, 10);
    if (dateInput && !dateInput.value) dateInput.value = iso;

    const scan = global.NescSessionPrompts.calculateKarmicDateScan(iso);
    if (!scan) {
      global.NescBridge?.toast('Inserisci una data valida.', 'err');
      return null;
    }
    lastKarmicScan = scan;
    lastKarmicTriad = drawTriad3();

    const outPanel = document.getElementById('karmicRadarOutputPanel');
    const triadHost = document.getElementById('karmicTriadCardsHost');
    if (outPanel) outPanel.classList.remove('hidden');

    if (triadHost) {
      triadHost.innerHTML = lastKarmicTriad
        .map(
          (item) => `
        <div class="celtic-slot" style="flex-direction:column;align-items:center;text-align:center;">
          <span class="m3-overline">${item.role}</span>
          <div style="width:110px;">${global.NescTarotArt ? global.NescTarotArt.renderTarotCardSvg(item.card, item.reversed) : ''}</div>
          <strong>${item.card.displayName}</strong>
          <span class="m3-helper-text">${item.reversed ? '▼ Rovesciata' : '▲ Dritta'}</span>
        </div>`
        )
        .join('');
    }

    if (lastKarmicTriad[0]) {
      global.NescBridge?.refreshCard(
        'calendario',
        '',
        lastKarmicTriad[0].card.id,
        lastKarmicTriad[0].reversed,
        `Lama Azione del ${scan.dateIt} (N.${scan.universalScan.final})`
      );
    }
    return scan;
  }

  function runKarmicRadarOffline() {
    const scan = prepareKarmicScanAndCards();
    if (!scan) return null;
    const textHost = document.getElementById('karmicRadarNarrative');

    const karmicBadge = scan.allKarmic.length
      ? `⚠️ Numeri Maestri/Karmici attivi: ${scan.allKarmic.join(', ')}`
      : 'Nessun debito karmico puro (flusso lineare)';

    const triadSummary = lastKarmicTriad
      .map((t) => `• ${t.role}: **${t.card.displayName}** (${t.reversed ? 'Rovesciata' : 'Dritta'}) — ${t.reversed ? t.card.shadow : t.card.open}`)
      .join('\n');

    const report = `📡 Bollettino Tattico — ${scan.dateIt}\n• Giorno Universale: **${scan.universalScan.final}** (catena: ${scan.universalScan.chain.join(' → ')})\n• Riduzioni: Giorno ${scan.dayScan.final} • Mese ${scan.monthScan.final} • Anno ${scan.yearScan.final}\n• ${karmicBadge}\n• Finestre tattiche: ${scan.tacticalWindows}\n\n🃏 Stesa Secca a 3 Lame\n${triadSummary}`;
    if (textHost) global.NescBridge?.renderText(textHost, report);
    global.NescBridge?.setActiveCase?.('Numeri Karmici & 3 Lame', `Scansione ${scan.dateIt}`, report);
    return scan;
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
    global.NescBridge?.refreshCard('tavolo', dream, 'M18', false, 'Radiografia Onirica attiva');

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
    global.NescBridge?.refreshCard('tavolo', `${ctx} ${msg}`, 'M02', false, 'Autopsia sottotesto messaggio');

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
  }

  function init() {
    const dateInput = document.getElementById('inputKarmicRadarDate');
    if (dateInput && !dateInput.value) dateInput.value = new Date().toISOString().slice(0, 10);

    dateInput?.addEventListener('change', (e) => {
      global.NescBridge?.refreshCard('calendario', e.target.value, null, false, `Scansione data ${e.target.value}`);
    });

    ['inputDreamText', 'inputTriageMsgText', 'inputTriageMsgContext'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        if (val) {
          global.NescBridge?.refreshCard('tavolo', val, null, false, 'Arcano calibrato sul segnale inserito');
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
    document.getElementById('btnCopyKarmicRadar')?.addEventListener('click', () => {
      global.NescBridge?.copyText(document.getElementById('karmicRadarNarrative')?.innerText || '', 'Bollettino Numeri Karmici');
    });
    document.getElementById('btnSendRadarToPanel')?.addEventListener('click', () => {
      global.NescBridge?.sendToPanel(document.getElementById('karmicRadarNarrative')?.innerText || '');
    });
    document.getElementById('btnSendRadarToOracle')?.addEventListener('click', () => {
      global.NescBridge?.sendToOracle(document.getElementById('karmicRadarNarrative')?.innerText || '');
    });

    document.getElementById('btnAiRunKarmicRadar')?.addEventListener('click', (e) => {
      const scan = prepareKarmicScanAndCards();
      if (!scan) return;
      const cardsTxt = lastKarmicTriad
        .map((t) => `${t.role}: ${t.card.displayName} (${t.reversed ? 'Rovesciata' : 'Dritta'})`)
        .join(' | ');
      const sysPrompt = global.NescSessionPrompts.getPrompt('karmic_radar', global.NescBridge?.getProfile?.());
      global.NescBridge?.runCustomAi(
        e.currentTarget,
        document.getElementById('karmicRadarNarrative'),
        sysPrompt,
        `Data: ${scan.dateIt}. Numero Universale: ${scan.universalScan.final}. Numeri Karmici/Maestri rilevati: ${scan.allKarmic.join(', ') || 'Nessuno'}. Finestre: ${scan.tacticalWindows}. Lame estratte: ${cardsTxt}`,
        0.72,
        false,
        (reply) => global.NescBridge?.setActiveCase?.('Numeri Karmici & 3 Lame', `Scansione ${scan.dateIt}`, reply)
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
    document.getElementById('btnCopyDream')?.addEventListener('click', () => {
      global.NescBridge?.copyText(document.getElementById('dreamNarrative')?.innerText || '', 'Radiografia Onirica');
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
      global.NescBridge?.refreshCard('tavolo', dream, 'M18', false, 'Autopsia Onirica AI');
      const sysPrompt = global.NescSessionPrompts.getPrompt('radiografia_onirica', global.NescBridge?.getProfile?.());
      global.NescBridge?.runCustomAi(
        e.currentTarget,
        document.getElementById('dreamNarrative'),
        sysPrompt,
        `Emozione/tono dominante: ${tag}\nRacconto del sogno:\n${dream}`,
        0.75,
        false,
        (reply) => global.NescBridge?.setActiveCase?.('Radiografia Onirica', dream.slice(0, 60), reply)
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
    document.getElementById('btnCopyMsgTriage')?.addEventListener('click', () => {
      global.NescBridge?.copyText(document.getElementById('msgTriageNarrative')?.innerText || '', 'Autopsia Messaggio');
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
      global.NescBridge?.refreshCard('tavolo', `${ctx} ${msg}`, 'M02', false, 'Autopsia sottotesto messaggio');
      const sysPrompt = global.NescSessionPrompts.getPrompt('triage_messaggi', global.NescBridge?.getProfile?.());
      global.NescBridge?.runCustomAi(
        e.currentTarget,
        document.getElementById('msgTriageNarrative'),
        sysPrompt,
        `Contesto rapido: ${ctx || 'Non specificato'}\nTesto/Chat da sezionare:\n${msg}`,
        0.65,
        false,
        (reply) => global.NescBridge?.setActiveCase?.('Specchio Messaggi', ctx || msg.slice(0, 60), reply)
      );
    });
  }

  global.NescRadarTriage = { init };
})(typeof window !== 'undefined' ? window : globalThis);
