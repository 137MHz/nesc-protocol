/* ==========================================================================
   NESC // MODULO SALA GUERRA (DOMINIO SOCIALE & TRIAGE ENERGETICO)
   ========================================================================== */
(function (global) {
  'use strict';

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
    renderDominioLeverageViz(scenario, goal);
    const batCard = battery === '100' ? 'M07' : battery === '60' ? 'M08' : 'M09';
    global.NescBridge?.refreshCard('calendario', rawTasks, batCard, false, `Assetto batteria ${battery}%`);
    return { battery, lines, rawTasks };
  }

  function renderDominioLeverageViz(scenario, goal) {
    const host = document.getElementById('dominioLeverageViz');
    if (!host) return;
    const txt = `${goal || ''} ${scenario || ''}`.toLowerCase();
    let pct = 54;
    if (/(cassa|soldi|pagament|firma|veto|esclusiv|scadenz|alternativ|confine)/i.test(txt)) pct += 16;
    if (/(urgenz|bisogn|dipend|paura|spieg|scus|ritard|silenz)/i.test(txt)) pct -= 14;
    pct = Math.max(18, Math.min(88, pct));
    const col = pct >= 60 ? '#39ff88' : pct <= 42 ? '#ff4d6d' : '#ffc857';
    const label = pct >= 60 ? 'Vantaggio / Leva tua' : pct <= 42 ? 'Pressione controparte' : 'Equilibrio teso';
    const xPos = Math.round((pct / 100) * 260) + 20;
    host.innerHTML = `
      <div class="m3-surface-box" style="border-left:3px solid ${col};">
        <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:0.35rem;">
          <span style="color:#ff4d6d;">Controparte</span>
          <strong style="color:${col};">${label} (${pct}%)</strong>
          <span style="color:#39ff88;">Tua Leva</span>
        </div>
        <svg viewBox="0 0 300 28" style="width:100%;height:28px;">
          <rect x="20" y="11" width="260" height="6" rx="3" fill="rgba(255,255,255,0.1)"/>
          <line x1="150" y1="6" x2="150" y2="22" stroke="rgba(255,255,255,0.3)" stroke-width="1.2"/>
          <circle cx="${xPos}" cy="14" r="7" fill="${col}" stroke="#ffffff" stroke-width="1.5" class="anim-pulse-core"/>
        </svg>
      </div>
    `;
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
    renderDominioLeverageViz(scenario, goal);
    global.NescBridge?.refreshCard('guerra', `${goal} ${scenario}`, 'M04', false, 'Assetto Dominio & Negoziazione');

    const lower = scenario.toLowerCase();
    const hasMoney = /(soldi|prezz|pagament|preventiv|quota|contrat|euro)/i.test(lower);
    const hasDelay = /(ritard|aspett|temp|rimand|sparit|silenz)/i.test(lower);

    const leverage = hasMoney
      ? 'Chi controlla cassa, firma e tempi di consegna detiene il veto reale. Non concedere sconti o anticipi senza contropartita scritta.'
      : hasDelay
        ? 'Chi usa il silenzio o il rinvio sta cercando di farti scoprire le carte per impazienza. Fissare una scadenza secca ribalta subito l’inerzia.'
        : 'Il vantaggio appartiene a chi parla meno, fa domande chiuse e non mostra bisogno di chiudere a tutti i costi.';

    const report = `♟️ Mappa dei rapporti di forza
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
    global.NescBridge?.saveDossier?.({
      type: 'consiglio',
      title: `[Dominio Sociale] ${(goal || scenario).slice(0, 50)}`,
      question: goal || scenario,
      plainText: report,
      outputText: report
    });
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
    global.NescBridge?.saveDossier?.({
      type: 'consiglio',
      title: `[Triage Energetico] Batteria ${battery}%`,
      question: `Batteria ${battery}% (${lines.length} task)`,
      plainText: report,
      outputText: report
    });
    return { battery, lines };
  }

  function init() {
    ['inputDominioScenario', 'inputDominioGoal'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        if (val) {
          global.NescBridge?.refreshCard('guerra', val, null, false, 'Lama tattica calibrata sullo scenario');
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
      renderDominioLeverageViz(scenario, goal);
      global.NescBridge?.refreshCard('guerra', `${goal} ${scenario}`, 'M04', false, 'Assetto Dominio & Negoziazione');
      const profile = global.NescBridge?.getProfile?.();
      const userName = global.NescSessionPrompts.getUserCallName(profile);
      const sysPrompt = global.NescSessionPrompts.getPrompt('dominio_sociale', profile);
      global.NescBridge?.runCustomAi(
        e.currentTarget,
        document.getElementById('dominioNarrative'),
        sysPrompt,
        `Scenario / Attrito:\n${scenario}\n\nObiettivo reale di ${userName}: ${goal || 'Riprendere il controllo dello scambio'}`,
        0.7,
        false,
        (reply) => {
          global.NescBridge?.setActiveCase?.('Dominio Sociale', goal || scenario.slice(0, 60), reply);
          global.NescBridge?.saveDossier?.({
            type: 'consiglio',
            title: `[Dominio Sociale AI] ${(goal || scenario).slice(0, 50)}`,
            question: goal || scenario,
            plainText: reply,
            outputText: reply
          });
        }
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
        (reply) => {
          global.NescBridge?.setActiveCase?.('Triage Energetico', `Batteria ${data.battery}%`, reply);
          global.NescBridge?.saveDossier?.({
            type: 'consiglio',
            title: `[Triage Energetico AI] Batteria ${data.battery}%`,
            question: `Batteria ${data.battery}% (${data.lines.length} task)`,
            plainText: reply,
            outputText: reply
          });
        }
      );
    });
  }

  global.NescWarRoom = { init };
})(typeof window !== 'undefined' ? window : globalThis);
