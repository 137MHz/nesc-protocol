/* ==========================================================================
   NESC // MODULO SALA GUERRA (DOMINIO SOCIALE & TRIAGE ENERGETICO)
   ========================================================================== */
(function (global) {
  'use strict';

  function populateDominioCounterparts() {
    const sel = document.getElementById('selectDominioCounterpart');
    if (!sel) return;
    const prev = sel.value;
    const me = global.NescBridge?.getProfile?.();
    const myId = me ? `${me.fullName.trim().toLowerCase()}_${me.birthDateStr}` : '';
    const saved = global.NescAuthSync?.loadSavedProfiles?.() || [];
    const others = saved.filter((p) => p && p.id !== myId);

    sel.innerHTML =
      '<option value="">— Nessuna controparte (solo scenario) —</option>' +
      others
        .map(
          (p) =>
            `<option value="${p.id}">${p.fullName} (${p.birthDateStr.split('-').reverse().join('/')})</option>`
        )
        .join('');
    if (others.some((o) => o.id === prev)) sel.value = prev;
  }

  function buildSynastryAnalysis() {
    const sel = document.getElementById('selectDominioCounterpart');
    const targetId = sel?.value || '';
    if (!targetId) return null;

    const me = global.NescBridge?.getProfile?.();
    if (!me || !global.NescEngine) return null;

    const saved = global.NescAuthSync?.loadSavedProfiles?.() || [];
    const found = saved.find((p) => p.id === targetId);
    if (!found) return null;

    let other;
    try {
      other = global.NescEngine.buildProfile(found.fullName, found.birthDateStr, found.callName);
    } catch (_) {
      return null;
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const myToday = global.NescEngine.calculateDateNumbers(me, todayStr);
    const otherToday = global.NescEngine.calculateDateNumbers(other, todayStr);

    const myHyper = new Set((me.nameData.hypertrophic || []).map((h) => h.number));
    myHyper.add(me.lifePath.single);
    myHyper.add(me.nameData.expression.single);

    const otherHyper = new Set((other.nameData.hypertrophic || []).map((h) => h.number));
    otherHyper.add(other.lifePath.single);
    otherHyper.add(other.nameData.expression.single);

    const myLeverageOnOther = (other.nameData.missingLessons || []).filter((n) => myHyper.has(n));
    const otherLeverageOnMe = (me.nameData.missingLessons || []).filter((n) => otherHyper.has(n));

    const lines = [
      `• Confronto pilastri: **${me.callName}** (Cammino ${me.lifePath.label}, Espressione ${me.nameData.expression.label}) vs **${other.callName}** (Cammino ${other.lifePath.label}, Espressione ${other.nameData.expression.label}).`,
      `• Meteo di oggi (${myToday.dateIt}): tu sei in Giorno Personale **${myToday.personalDay.value}** (Anno ${myToday.personalYear.value}), ${other.callName} è in Giorno Personale **${otherToday.personalDay.value}** (Anno ${otherToday.personalYear.value}).`,
      myLeverageOnOther.length
        ? `• Leva a tuo favore: le tue frequenze forti (${myLeverageOnOther.join(', ')}) colpiscono i punti scoperti di ${other.callName}: qui detieni il ritmo.`
        : `• Leva a tuo favore: nessun buco diretto di ${other.callName} intercettato dalle tue punte; vinci sul metodo e sui fatti scritti.`,
      otherLeverageOnMe.length
        ? `• Punto scoperto da blindare: ${other.callName} preme sulle tue lezioni mancanti (${otherLeverageOnMe.join(', ')}) — non reagire di nervi su questi temi.`
        : `• Punto scoperto da blindare: nessuna falla anagrafica diretta esposta verso ${other.callName}.`
    ];

    if (other.personalDebts.length) {
      lines.push(`• Debiti karmici della controparte (${other.callName}): **${other.personalDebts.join(', ')}** (punto in cui tende a irrigidirsi o sbagliare tempi).`);
    }

    return {
      other,
      blockText: `⚖️ Sinastria & Leve di Potere (${me.callName} vs ${other.callName})
${lines.join('
')}`
    };
  }

  function parseEnergyTasksInput() {
    const battery = document.getElementById('selectMentalBattery')?.value || '60';
    const rawTasks = document.getElementById('inputEnergyTasks')?.value.trim() || '';
    if (!rawTasks) {
      global.NescBridge?.toast('Incolla prima la lista dei task.', 'err');
      return null;
    }
    const lines = rawTasks
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
      .filter(Boolean);

    const outBox = document.getElementById('energyOutputPanel');
    if (outBox) outBox.classList.remove('hidden');
    const batCard = battery === '100' ? 'M07' : battery === '60' ? 'M08' : 'M09';
    global.NescBridge?.refreshCard('calendario', rawTasks, batCard, false, `Assetto batteria ${battery}%`);
    return { battery, lines, rawTasks };
  }

  function runDominioOffline() {
    const scenario = document.getElementById('inputDominioScenario')?.value.trim() || '';
    const goal = document.getElementById('inputDominioGoal')?.value.trim() || '';
    if (!scenario) {
      global.NescBridge?.toast('Descrivi prima lo scenario o la trattativa.', 'err');
      return;
    }
    const outBox = document.getElementById('dominioOutputPanel');
    const outBody = document.getElementById('dominioNarrative');
    if (outBox) outBox.classList.remove('hidden');
    global.NescBridge?.refreshCard('tavolo', `${goal} ${scenario}`, 'M04', false, 'Assetto Dominio & Negoziazione');

    const lower = scenario.toLowerCase();
    const hasMoney = /(soldi|prezz|pagament|preventiv|quota|contrat|euro)/i.test(lower);
    const hasDelay = /(ritard|aspett|temp|rimand|sparit|silenz)/i.test(lower);

    const leverage = hasMoney
      ? 'Chi controlla cassa, firma e tempi di consegna detiene il veto reale. Non concedere sconti o anticipi senza contropartita scritta.'
      : hasDelay
        ? 'Chi usa il silenzio o il rinvio sta cercando di farti scoprire le carte per impazienza. Fissare una scadenza secca ribalta subito l’inerzia.'
        : 'Il vantaggio appartiene a chi parla meno, fa domande chiuse e non mostra bisogno di chiudere a tutti i costi.';

    const syn = buildSynastryAnalysis();
    const synPrefix = syn ? `${syn.blockText}

` : '';
    const report = `${synPrefix}♟️ Mappa dei rapporti di forza
• Obiettivo dichiarato: ${goal || 'Riprendere il controllo dello scambio'}
• Leva reale: ${leverage}

🚫 Errori tattici da evitare
• Non giustificare le tue condizioni e non riempire i silenzi con offerte al ribasso.
• Non reagire a provocazioni o ritardi sul piano emotivo: resta sui fatti misurabili.

⚔️ Contromossa e script pronto
Strategia: fissa un perimetro netto con alternativa chiara ("dentro alle mie condizioni entro la scadenza, oppure chiudiamo il tavolo").
Script: "Per quanto mi riguarda i termini sono questi: ${goal || 'accordo chiaro e tempi certi'}. Fammi sapere entro domani se procediamo così, altrimenti libero lo slot."`;
    if (outBody) global.NescBridge?.renderText(outBody, report);
    global.NescBridge?.setActiveCase?.('Dominio Sociale', goal || scenario.slice(0, 60), report);
  }

  function runEnergyTriageDeterministic() {
    const parsed = parseEnergyTasksInput();
    if (!parsed) return null;
    const { battery, lines } = parsed;

    const heavyRx = /\b(architettur|debug|codice|scriv|contrat|negozi|studi|progett|bilanci|analis|sistem)\w*/i;
    const lightRx = /\b(mail|messagg|paga|ordina|spesa|puliz|backup|aggiorn|chiama|sposta|archivia)\w*/i;

    const doNow = [];
    const freeze = [];
    const cut = [];

    lines.forEach((task) => {
      const isHeavy = heavyRx.test(task);
      const isLight = lightRx.test(task);
      if (battery === '100') {
        if (isHeavy && doNow.length < 3) doNow.push(task);
        else if (isLight) freeze.push(task);
        else if (doNow.length < 3) doNow.push(task);
        else cut.push(task);
      } else if (battery === '60') {
        if (!isHeavy && doNow.length < 3) doNow.push(task);
        else if (isHeavy) freeze.push(task);
        else cut.push(task);
      } else {
        if (isLight && doNow.length < 2) doNow.push(task);
        else if (isHeavy) freeze.push(task);
        else cut.push(task);
      }
    });

    const outBody = document.getElementById('energyNarrative');
    const report = `⚡ Piano di Guerra — Batteria al ${battery}%\n\n🔥 Esegui ora\n${doNow.length ? doNow.map((t) => `• ${t}`).join('\n') : '• Nessun task ad alto impatto compatibile: recupera prima.'}\n\n🧊 Congela (rimanda a fascia lucida)\n${freeze.length ? freeze.map((t) => `• ${t}`).join('\n') : '• Nessuno'}\n\n🗑️ Taglia o delega\n${cut.length ? cut.map((t) => `• ${t}`).join('\n') : '• Nessuno'}`;
    if (outBody) global.NescBridge?.renderText(outBody, report);
    global.NescBridge?.setActiveCase?.('Triage Energetico', `Batteria ${battery}%`, report);
    return { battery, lines };
  }

  function init() {
    populateDominioCounterparts();
    document.getElementById('selectDominioCounterpart')?.addEventListener('focus', populateDominioCounterparts);
    document.getElementById('btnCopyDominio')?.addEventListener('click', () => {
      global.NescBridge?.copyText(document.getElementById('dominioNarrative')?.innerText || '', 'Strategia Dominio Sociale');
    });
    document.getElementById('btnCopyEnergy')?.addEventListener('click', () => {
      global.NescBridge?.copyText(document.getElementById('energyNarrative')?.innerText || '', 'Piano Triage Energetico');
    });

    ['inputDominioScenario', 'inputDominioGoal'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        if (val) {
          global.NescBridge?.refreshCard('tavolo', val, null, false, 'Lama tattica calibrata sullo scenario');
        }
      });
    });

    document.getElementById('inputEnergyTasks')?.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      if (val) {
        global.NescBridge?.refreshCard('calendario', val, null, false, 'Triage energetico calibrato');
      }
    });

    document.getElementById('selectMentalBattery')?.addEventListener('change', (e) => {
      const b = e.target.value;
      const batCard = b === '100' ? 'M07' : b === '60' ? 'M08' : 'M09';
      global.NescBridge?.refreshCard('calendario', '', batCard, false, `Batteria selezionata: ${b}%`);
    });

    document.getElementById('btnRunDominioOffline')?.addEventListener('click', () => {
      if (global.NescBridge?.isAiActive?.()) {
        global.NescBridge.triggerAi('btnAiRunDominio');
      } else {
        runDominioOffline();
      }
    });
    document.getElementById('btnTtsDominio')?.addEventListener('click', (e) => {
      global.NescBridge?.speak(document.getElementById('dominioNarrative')?.innerText || '', e.currentTarget);
    });
    document.getElementById('btnSendDominioToPanel')?.addEventListener('click', () => {
      global.NescBridge?.sendToPanel(document.getElementById('dominioNarrative')?.innerText || '');
    });
    document.getElementById('btnSendDominioToOracle')?.addEventListener('click', () => {
      global.NescBridge?.sendToOracle(document.getElementById('dominioNarrative')?.innerText || '');
    });

    document.getElementById('btnAiRunDominio')?.addEventListener('click', (e) => {
      const scenario = document.getElementById('inputDominioScenario')?.value.trim() || '';
      const goal = document.getElementById('inputDominioGoal')?.value.trim() || '';
      if (!scenario) {
        global.NescBridge?.toast('Descrivi prima lo scenario o la trattativa.', 'err');
        return;
      }
      document.getElementById('dominioOutputPanel')?.classList.remove('hidden');
      global.NescBridge?.refreshCard('tavolo', `${goal} ${scenario}`, 'M04', false, 'Assetto Dominio & Negoziazione');
      const profile = global.NescBridge?.getProfile?.();
      const userName = global.NescSessionPrompts.getUserCallName(profile);
      const sysPrompt = global.NescSessionPrompts.getPrompt('dominio_sociale', profile);
      const syn = buildSynastryAnalysis();
      const synPromptPart = syn ? `\n\nDati di Sinastria Pitagorica verificati:\n${syn.blockText}` : '';
      global.NescBridge?.runCustomAi(
        e.currentTarget,
        document.getElementById('dominioNarrative'),
        sysPrompt,
        `Scenario / Attrito:\n${scenario}\n\nObiettivo reale di ${userName}: ${goal || 'Riprendere il controllo dello scambio'}${synPromptPart}`,
        0.7,
        false,
        (reply) => global.NescBridge?.setActiveCase?.('Dominio Sociale', goal || scenario.slice(0, 60), reply)
      );
    });

    document.getElementById('btnRunEnergyLocal')?.addEventListener('click', () => {
      if (global.NescBridge?.isAiActive?.()) {
        global.NescBridge.triggerAi('btnAiRunEnergy');
      } else {
        runEnergyTriageDeterministic();
      }
    });
    document.getElementById('btnTtsEnergy')?.addEventListener('click', (e) => {
      global.NescBridge?.speak(document.getElementById('energyNarrative')?.innerText || '', e.currentTarget);
    });
    document.getElementById('btnSendEnergyToPanel')?.addEventListener('click', () => {
      global.NescBridge?.sendToPanel(document.getElementById('energyNarrative')?.innerText || '');
    });
    document.getElementById('btnSendEnergyToOracle')?.addEventListener('click', () => {
      global.NescBridge?.sendToOracle(document.getElementById('energyNarrative')?.innerText || '');
    });

    document.getElementById('btnAiRunEnergy')?.addEventListener('click', (e) => {
      const data = parseEnergyTasksInput();
      if (!data) return;
      const sysPrompt = global.NescSessionPrompts.getPrompt('triage_energetico', global.NescBridge?.getProfile?.());
      global.NescBridge?.runCustomAi(
        e.currentTarget,
        document.getElementById('energyNarrative'),
        sysPrompt,
        `Batteria mentale dichiarata: ${data.battery}%\nLista task:\n${data.lines.map((l) => '- ' + l).join('\n')}`,
        0.55,
        false,
        (reply) => global.NescBridge?.setActiveCase?.('Triage Energetico', `Batteria ${data.battery}%`, reply)
      );
    });
  }

  global.NescWarRoom = { init, refreshCounterparts: populateDominioCounterparts };
})(typeof window !== 'undefined' ? window : globalThis);
