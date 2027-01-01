/* ==========================================================================
   NESC // MODULO MAPPA NUMEROLOGICA PITAGORICA (IDENTITÀ • TAB 06)
   Diagnostica di Registro, Atlante Debiti Karmici (13/4, 14/5, 16/7, 19/1),
   Matrice Interattiva 1-9, Simulatore di Transito e Log Persistente
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_PITA_LOGS = 'nesc_pitagorica_logs_v1';

  const DEBT_ENCYCLOPEDIA = [
    {
      id: '13/4',
      digit: 4,
      category: 'debito',
      arcana: 'XIII • La Morte',
      title: 'Debito Karmico 13/4 — Il Cantiere Senza Scorciatoie',
      origin: 'Numero composto 13 → 4',
      summary: 'Segnala fatica concreta, lavoro lasciata a metà o scorciatoie passate che tornano a chiedere il conto pieno. Non ammette improvvisazione né salti di passaggio.',
      friction: 'Ogni volta che cerchi una via rapida o trascuri un dettaglio pratico, il sistema si inceppa costringendoti a rifare il lavoro da capo con disciplina.',
      bullets: [
        'Origine: Somma intermedia 13 che si riduce al 4 (struttura e materia).',
        'Innesco critico: Scorciatoie, fretta, superficialità o rifiuto della routine.',
        'Chiave di sblocco: Costanza metodica, ordine documentale e chiusura completa di ogni blocco.'
      ],
      tone: 'pink'
    },
    {
      id: '14/5',
      digit: 5,
      category: 'debito',
      arcana: 'XIV • La Temperanza',
      title: 'Debito Karmico 14/5 — Il Controllo degli Eccessi',
      origin: 'Numero composto 14 → 5',
      summary: 'Riguarda l’uso della libertà, i cambi improvvisi e la gestione degli impulsi (spese, reazioni nervose, eccessi o fughe dalle responsabilità).',
      friction: 'Quando si attiva, il terreno balla con imprevisti rapidi e tentazioni impulsive che fanno saltare i piani rigidi.',
      bullets: [
        'Origine: Somma intermedia 14 che si riduce al 5 (movimento e cambiamento).',
        'Innesco critico: Impulsività, irrequietezza e scelte prese sull’onda emotiva.',
        'Chiave di sblocco: Sangue freddo, moderazione e adattamento lucido senza bruciare i ponti.'
      ],
      tone: 'pink'
    },
    {
      id: '16/7',
      digit: 7,
      category: 'debito',
      arcana: 'XVI • La Torre',
      title: 'Debito Karmico 16/7 — La Caduta dell’Ego',
      origin: 'Numero composto 16 → 7',
      summary: 'Archetipo della Torre: mette alla prova ogni costruzione fondata su orgoglio rigido, controllo maniacale o maschera di invulnerabilità.',
      friction: 'Dove difendi posizione, apparenza o controllo per puro orgoglio, la struttura cede di colpo alle fondamenta per imporre realtà nuda.',
      bullets: [
        'Origine: Somma intermedia 16 che si riduce al 7 (analisi e verità).',
        'Innesco critico: Orgoglio rigido, controllo maniacale e maschera dell’intoccabile.',
        'Chiave di sblocco: Disarmo preventivo dell’ego, verifica dei fatti nudi e zero pose difensive.'
      ],
      tone: 'pink'
    },
    {
      id: '19/1',
      digit: 1,
      category: 'debito',
      arcana: 'XIX • Il Sole',
      title: 'Debito Karmico 19/1 — L’Isolamento del Comando',
      origin: 'Numero composto 19 → 1',
      summary: 'Punta il dito sull’ostinazione a fare tutto da solo, sull’accentramento del comando e sul rifiuto di chiedere o accettare supporto reale.',
      friction: 'Chiudersi nella torre del lupo solitario per testardaggine lascia col cerino in mano proprio nei passaggi decisivi.',
      bullets: [
        'Origine: Somma intermedia 19 che si riduce all’1 (iniziativa e comando).',
        'Innesco critico: Autosufficienza rigida, accentramento e rifiuto del confronto.',
        'Chiave di sblocco: Autonomia pulita unita alla capacità strategica di delegare e allearsi.'
      ],
      tone: 'pink'
    },
    {
      id: '11/2',
      digit: 2,
      category: 'maestro',
      arcana: 'VIII / XI • La Forza',
      title: 'Numero Maestro 11/2 — Intuizione ad Alta Tensione',
      origin: 'Numero Maestro 11 (riduce a 2)',
      summary: 'Antenne ad altissimo voltaggio: intuizione fulminea e percezione immediata dei retroscena, accompagnate da forte tensione nervosa.',
      friction: 'Se non canalizzato in scelte concrete, scade nell’ansia elettrica e nello stallo ipersensibile del 2.',
      bullets: [
        'Natura: Numero Maestro non ridotto (11) con base operativa 2.',
        'Forza: Vedi la mossa dell’altro prima che apra bocca.',
        'Attrito: Sovraccarico nervoso e suscettibilità.'
      ],
      tone: 'cyan'
    },
    {
      id: '22/4',
      digit: 4,
      category: 'maestro',
      arcana: '0 / XXI • Il Matto / Il Mondo',
      title: 'Numero Maestro 22/4 — Costruttore Concreto',
      origin: 'Numero Maestro 22 (riduce a 4)',
      summary: 'Costruzione su larga scala: unisce visione d’insieme e cemento armato operativo. Niente castelli in aria ma opere tangibili.',
      friction: 'Richiede disciplina strutturale per reggere l’urto del tempo e della burocrazia senza schiacciarsi sotto il carico.',
      bullets: [
        'Natura: Numero Maestro 22 con riduzione operativa a 4.',
        'Forza: Trasformare visioni complesse in sistemi funzionanti e duraturi.',
        'Attrito: Rigidità o eccesso di carico operativo.'
      ],
      tone: 'cyan'
    },
    {
      id: '33/6',
      digit: 6,
      category: 'maestro',
      arcana: 'VI • Gli Amanti (Ottava Sup.)',
      title: 'Numero Maestro 33/6 — Responsabilità Superiore',
      origin: 'Numero Maestro 33 (riduce a 6)',
      summary: 'Baricentro di guida e tenuta collettiva: capacità di reggere sistemi complessi e gruppi senza perdere lucidità.',
      friction: 'Rischio di farsi dissanguare dai problemi altrui scadendo nel martirio del 6.',
      bullets: [
        'Natura: Numero Maestro 33 con riduzione operativa a 6.',
        'Forza: Autorevolezza naturale e tenuta dei patti.',
        'Attrito: Accollarsi croci non proprie.'
      ],
      tone: 'cyan'
    }
  ];

  let state = {
    selectedDigit: 7,
    selectedCode: '16/7',
    activeTriggers: ['7', '3'],
    tableFilter: 'all',
    searchQuery: '',
    logs: []
  };

  let lastDateEvalDigit = 3;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadLogs() {
    try {
      const raw = localStorage.getItem(STORAGE_PITA_LOGS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) state.logs = parsed;
      }
    } catch (_) {}
  }

  function saveLogs() {
    try {
      const json = JSON.stringify(state.logs);
      if (global.NescAuthSync?.persistSet) global.NescAuthSync.persistSet(STORAGE_PITA_LOGS, json);
      else localStorage.setItem(STORAGE_PITA_LOGS, json);
    } catch (_) {}
  }

  function getActiveProfile() {
    return global.NescBridge?.getProfile?.() || null;
  }

  function buildCatalogRows(profile) {
    const M = global.NescEngine?.MEANINGS;
    if (!M) return [];

    const rows = [];
    const personalDebtSet = new Set(profile?.personalDebts || []);
    const missingSet = new Set(profile?.nameData?.missingLessons || []);
    const hyperMap = new Map((profile?.nameData?.hypertrophic || []).map((h) => [h.number, h]));

    // 1. Debiti Karmici (13/4, 14/5, 16/7, 19/1) e Maestri (11/2, 22/4, 33/6)
    DEBT_ENCYCLOPEDIA.forEach((item) => {
      const isMine =
        personalDebtSet.has(item.id) ||
        (profile &&
          [
            profile.lifePath?.label,
            profile.nameData?.expression?.label,
            profile.nameData?.soul?.label,
            profile.nameData?.personality?.label
          ].some((lbl) => String(lbl || '').includes(item.id.split('/')[0])));

      rows.push({
        id: item.id,
        digit: item.digit,
        category: item.category,
        isPersonalHit: Boolean(isMine),
        role: isMine ? `${item.title.split('—')[0].trim()} ★ (Tuo Registro)` : item.title,
        origin: item.origin,
        archetype: `${item.arcana}: ${item.summary}`,
        friction: item.friction,
        bullets: item.bullets,
        tone: item.tone
      });
    });

    // 2. Archetipi base 1-9 (con stato specifico sul profilo se presente)
    for (let n = 1; n <= 9; n++) {
      const b = M.base[n];
      const letters = profile?.nameData?.counts?.[n] || [];
      const isMiss = missingSet.has(n);
      const isHyper = hyperMap.has(n);
      const cat = isMiss ? 'mancante' : isHyper ? 'ipertrofia' : 'base';
      const statusTag = profile
        ? isMiss
          ? 'Lezione Mancante (0 lettere nel nome)'
          : isHyper
            ? `Numero Ipertrofico (${letters.length}×: ${letters.join(', ')})`
            : `Presente nel nome (${letters.length}×: ${letters.join(', ')})`
        : `Archetipo Pitagorico Base ${n}`;

      rows.push({
        id: String(n),
        digit: n,
        category: cat,
        isPersonalHit: isMiss || isHyper,
        role: `${n} — ${b.name}`,
        origin: statusTag,
        archetype: `${b.arcana}: ${b.favor}`,
        friction: isMiss ? b.missing : isHyper ? b.hyper : b.risk,
        bullets: [
          `Stato: ${statusTag}.`,
          `Vettore favorevole: ${b.favor}`,
          `Attrito / Rischio: ${isMiss ? b.missing : isHyper ? b.hyper : b.risk}`,
          `Direttiva pratica: ${b.doAction}`
        ],
        tone: isMiss ? 'yellow' : isHyper ? 'pink' : 'cyan'
      });
    }

    return rows;
  }

  function renderTopHudAndCoreCards(profile) {
    const hudMeta = document.getElementById('pitaHudMetaGrid');
    const coreGrid = document.getElementById('pitaCoreCardsGrid');
    const eqBadge = document.getElementById('pitaEquationBadge');
    const guestBanner = document.getElementById('pitaGuestBanner');
    if (guestBanner) guestBanner.classList.toggle('hidden', Boolean(profile));
    const M = global.NescEngine?.MEANINGS;
    if (!M) return;

    if (profile) {
      const debtsStr = profile.personalDebts.length ? profile.personalDebts.join(' • ') : 'Nessuno';
      const missStr = profile.nameData.missingLessons.length ? profile.nameData.missingLessons.join(' · ') : 'Nessuno';
      const hyperStr = profile.nameData.hypertrophic.length
        ? profile.nameData.hypertrophic.map((h) => `${h.number} ×${h.count} (${h.letters.join(', ')})`).join(' | ')
        : 'Distribuzione regolare';

      if (eqBadge) {
        eqBadge.textContent = `Registro di ${profile.callName}: Cammino ${profile.lifePath.label} • Espressione ${profile.nameData.expression.label}`;
      }

      if (hudMeta) {
        hudMeta.innerHTML = `
          <div class="m3-surface-box" style="margin:0;">
            <span class="m3-overline">Debiti Karmici Attivi</span>
            <div class="m3-box-title" style="color:${profile.personalDebts.length ? 'var(--md-error)' : 'var(--md-tertiary)'};">${esc(debtsStr)}</div>
          </div>
          <div class="m3-surface-box" style="margin:0;">
            <span class="m3-overline">Cammino di Vita</span>
            <div class="m3-box-title" style="color:var(--glitch-cyan);">${esc(profile.lifePath.label)} • ${esc(global.NescEngine.getArcanaForNumber(profile.lifePath.value))}</div>
          </div>
          <div class="m3-surface-box" style="margin:0;">
            <span class="m3-overline">Lezioni Mancanti (0×)</span>
            <div class="m3-box-title" style="color:var(--md-secondary);">${esc(missStr)}</div>
          </div>
          <div class="m3-surface-box" style="margin:0;">
            <span class="m3-overline">Ipertrofia Lettere</span>
            <div class="m3-box-title">${esc(hyperStr)}</div>
          </div>
        `;
      }

      if (coreGrid) {
        const pillars = [
          { code: profile.lifePath.label, digit: profile.lifePath.single, tag: 'Cammino di Vita', sub: 'Data di nascita', desc: global.NescEngine.getMeaningForNumber(profile.lifePath.value).short, tone: profile.lifePath.karmicDebt ? 'debt' : 'cyan' },
          { code: profile.nameData.expression.label, digit: profile.nameData.expression.single, tag: 'Espressione', sub: 'Somma nome completo', desc: global.NescEngine.getMeaningForNumber(profile.nameData.expression.value).short, tone: profile.nameData.expression.karmicDebt ? 'debt' : 'pink' },
          { code: profile.nameData.soul.label, digit: profile.nameData.soul.single, tag: 'Anima', sub: 'Somma vocali', desc: global.NescEngine.getMeaningForNumber(profile.nameData.soul.value).short, tone: profile.nameData.soul.karmicDebt ? 'debt' : 'cyan' },
          { code: profile.nameData.personality.label, digit: profile.nameData.personality.single, tag: 'Personalità', sub: 'Somma consonanti', desc: global.NescEngine.getMeaningForNumber(profile.nameData.personality.value).short, tone: profile.nameData.personality.karmicDebt ? 'debt' : 'pink' }
        ];

        coreGrid.innerHTML = pillars
          .map((p) => {
            const isDebt = p.tone === 'debt';
            return `
              <button type="button" class="num-card ${isDebt ? 'karmic-debt-card' : ''}" data-pita-code="${esc(p.code)}" data-pita-digit="${p.digit}" style="text-align:left;cursor:pointer;">
                <div class="num-card-label">${esc(p.tag)} • ${esc(p.sub)}</div>
                <div class="num-card-value-row">
                  <div class="num-card-value">${esc(p.code)}</div>
                  <span class="q-badge ${isDebt ? 'debt' : 'master'}">Nodo ${p.digit}</span>
                </div>
                <p class="num-card-desc">${esc(p.desc)}</p>
              </button>`;
          })
          .join('');
      }
    } else {
      if (eqBadge) eqBadge.textContent = 'Atlante Universale • 4 Debiti Karmici & 3 Numeri Maestri';
      if (hudMeta) {
        hudMeta.innerHTML = `
          <div class="m3-surface-box" style="margin:0;">
            <span class="m3-overline">I 4 Debiti Karmici</span>
            <div class="m3-box-title" style="color:var(--md-error);">13/4 · 14/5 · 16/7 · 19/1</div>
          </div>
          <div class="m3-surface-box" style="margin:0;">
            <span class="m3-overline">I 3 Numeri Maestri</span>
            <div class="m3-box-title" style="color:var(--glitch-cyan);">11/2 · 22/4 · 33/6</div>
          </div>
          <div class="m3-surface-box" style="margin:0;">
            <span class="m3-overline">Matrice Pitagorica</span>
            <div class="m3-box-title">Frequenze 1–9 Esplorabili</div>
          </div>
          <div class="m3-surface-box" style="margin:0;">
            <span class="m3-overline">Profilo Personale</span>
            <div class="m3-box-title">Compila Identità per sovrapporre il tuo nome</div>
          </div>
        `;
      }
      if (coreGrid) {
        coreGrid.innerHTML = DEBT_ENCYCLOPEDIA.slice(0, 4)
          .map(
            (d) => `
            <button type="button" class="num-card karmic-debt-card" data-pita-code="${esc(d.id)}" data-pita-digit="${d.digit}" style="text-align:left;cursor:pointer;">
              <div class="num-card-label">${esc(d.arcana)}</div>
              <div class="num-card-value-row">
                <div class="num-card-value">${esc(d.id)}</div>
                <span class="debt-pill">Debito Karmico</span>
              </div>
              <p class="num-card-desc">${esc(d.summary)}</p>
            </button>`
          )
          .join('');
      }
    }
  }

  function renderInteractiveMatrix(profile) {
    const grid = document.getElementById('pitaInteractiveMatrix');
    if (!grid) return;
    const M = global.NescEngine?.MEANINGS;
    const missingSet = new Set(profile?.nameData?.missingLessons || []);
    const hyperSet = new Set((profile?.nameData?.hypertrophic || []).map((h) => h.number));

    let html = '';
    for (let n = 1; n <= 9; n++) {
      const letters = profile?.nameData?.counts?.[n] || [];
      const isMissing = profile && missingSet.has(n);
      const isHyper = profile && hyperSet.has(n);
      const isSelected = state.selectedDigit === n;
      const cls = ['matrix-cell', isMissing ? 'missing' : isHyper ? 'hyper' : '', isSelected ? 'active-prof' : '']
        .filter(Boolean)
        .join(' ');
      const countTxt = profile
        ? isMissing
          ? '0 lettere (Mancante)'
          : isHyper
            ? `×${letters.length} (Ipertrofico)`
            : `×${letters.length} (${letters.join(' ')})`
        : M?.base?.[n]?.arcana || `Nodo ${n}`;

      html += `
        <button type="button" class="${cls}" data-pita-digit="${n}" style="text-align:left;cursor:pointer;">
          <div class="matrix-cell-top">
            <span class="matrix-num">${n}</span>
            <span class="matrix-count">${esc(countTxt)}</span>
          </div>
          <div class="matrix-letters">${esc(M?.base?.[n]?.name || '')}</div>
        </button>`;
    }
    grid.innerHTML = html;
  }

  function renderInspector(profile) {
    const kicker = document.getElementById('pitaInspectorKicker');
    const badge = document.getElementById('pitaInspectorBadge');
    const title = document.getElementById('pitaInspectorTitle');
    const summary = document.getElementById('pitaInspectorSummary');
    const bullets = document.getElementById('pitaInspectorBullets');
    if (!title || !summary || !bullets) return;

    const rows = buildCatalogRows(profile);
    const matchByCode = state.selectedCode ? rows.find((r) => r.id === state.selectedCode) : null;
    const matchByDigit = rows.find((r) => r.id === String(state.selectedDigit));
    const target = matchByCode || matchByDigit || rows[0];
    if (!target) return;

    if (kicker) kicker.textContent = `ISPEZIONE NODO // ${target.id}`;
    if (badge) {
      badge.textContent = target.origin;
      badge.className = `q-badge ${target.tone === 'pink' ? 'debt' : target.tone === 'cyan' ? 'master' : ''}`;
    }
    title.textContent = target.role;
    summary.textContent = `${target.archetype} ${target.friction}`;
    bullets.innerHTML = target.bullets.map((b) => `<p class="nesc-list-line">• ${esc(b)}</p>`).join('');
  }

  function renderSimulator(profile) {
    const chipsHost = document.getElementById('pitaTransitChips');
    const countBadge = document.getElementById('pitaActiveCountBadge');
    const fillEl = document.getElementById('pitaFrictionFill');
    const labelEl = document.getElementById('pitaFrictionLabel');
    const alertsEl = document.getElementById('pitaSimulatorAlerts');
    const synthEl = document.getElementById('pitaSynthesisText');
    const M = global.NescEngine?.MEANINGS;
    if (!chipsHost || !M) return;

    const triggers = [
      { key: '2', label: 'Transito 2 · Attesa', weight: 20, title: 'Transito 2 — Pressione su Pazienza e Mediazione', detail: M.base[2].missing },
      { key: '7', label: 'Transito 7 · Verifica', weight: 25, title: 'Transito 7 — Rallentamenti Forzati e Verifiche', detail: M.base[7].missing },
      { key: '8', label: 'Transito 8 · Potere/Soldi', weight: 25, title: 'Transito 8 — Partita su Soldi e Rapporti di Forza', detail: M.base[8].missing },
      { key: '3', label: 'Picco 3 · Dispersione', weight: 20, title: 'Picco 3 — Sovraccarico Parola e Dispersione', detail: M.base[3].hyper },
      { key: '13/4', label: 'Debito 13/4', weight: 28, title: 'Debito Karmico 13/4 (La Morte)', detail: M.debts['13/4'].short },
      { key: '14/5', label: 'Debito 14/5', weight: 28, title: 'Debito Karmico 14/5 (La Temperanza)', detail: M.debts['14/5'].short },
      { key: '16/7', label: 'Debito 16/7 · Torre', weight: 30, title: 'Debito Karmico 16/7 (La Torre)', detail: M.debts['16/7'].short },
      { key: '19/1', label: 'Debito 19/1', weight: 28, title: 'Debito Karmico 19/1 (Il Sole)', detail: M.debts['19/1'].short }
    ];

    chipsHost.innerHTML = triggers
      .map((t) => {
        const active = state.activeTriggers.includes(t.key);
        return `<button type="button" class="m3-btn ${active ? 'm3-btn-filled' : 'm3-btn-outlined'} m3-btn-sm" data-pita-trig="${esc(t.key)}">${esc(t.label)}</button>`;
      })
      .join('');

    const activeObjs = triggers.filter((t) => state.activeTriggers.includes(t.key));
    const score = Math.min(100, activeObjs.reduce((acc, t) => acc + t.weight, 0));

    if (countBadge) countBadge.textContent = `${activeObjs.length} ${activeObjs.length === 1 ? 'Attivo' : 'Attivi'}`;
    if (fillEl) fillEl.style.width = `${score}%`;
    if (labelEl) {
      const lvl = score >= 70 ? 'CRITICO' : score >= 40 ? 'ALTO' : score > 0 ? 'MODERATO' : 'BASSO';
      labelEl.textContent = `${lvl} • ${score}%`;
    }

    if (alertsEl) {
      alertsEl.innerHTML = activeObjs.length
        ? activeObjs
            .map(
              (a) => `
              <div class="nesc-block" style="padding:0.65rem 0.85rem;">
                <div class="nesc-section-title" style="font-size:0.86rem;">${esc(a.title)}</div>
                <p class="nesc-list-line">${esc(a.detail)}</p>
              </div>`
            )
            .join('')
        : `<p class="m3-helper-text">Nessun transito selezionato: attiva uno o più vettori sopra per simulare l'attrito.</p>`;
    }

    if (synthEl) {
      if (!activeObjs.length) {
        synthEl.textContent = profile
          ? `A riposo operano i tuoi pilastri di nascita: Cammino ${profile.lifePath.label} ed Espressione ${profile.nameData.expression.label}.`
          : 'A riposo operano le frequenze di struttura senza picchi di attrito.';
      } else if (state.activeTriggers.includes('16/7') && state.activeTriggers.includes('7')) {
        synthEl.textContent = 'Doppio carico sul 7: l’innesco della Torre (16/7) su orgoglio o controllo incontra gli stop forzati del 7. Richiede disarmo immediato dell’ego e verifiche lucide.';
      } else if (state.activeTriggers.includes('8') && state.activeTriggers.includes('2')) {
        synthEl.textContent = 'Combinazione critica: la partita su soldi e autorità (8) richiede esattamente la pazienza e la mediazione imposte dal 2.';
      } else {
        synthEl.textContent = `Vettori sotto pressione (${activeObjs.map((x) => x.key).join(', ')}): evita forzature impulsive e verifica ogni passaggio sul piano concreto.`;
      }
    }
  }

  function evaluateDateVibration() {
    const inp = document.getElementById('pitaDateInput');
    const out = document.getElementById('pitaDateReadout');
    if (!inp || !out || !inp.value) return;

    const parts = inp.value.split('-');
    if (parts.length !== 3) return;
    const [y, m, d] = parts;
    const raw = (d + m + y).split('').reduce((acc, ch) => acc + (parseInt(ch, 10) || 0), 0);
    const reduced = global.NescEngine.reduceToSingle(raw);
    lastDateEvalDigit = reduced;

    const profile = getActiveProfile();
    const isMiss = profile?.nameData?.missingLessons?.includes(reduced);
    const isHyper = profile?.nameData?.hypertrophic?.some((h) => h.number === reduced);
    const tag = isMiss
      ? `attiva tua Lezione Mancante ${reduced}`
      : isHyper
        ? `attiva tuo Numero Ipertrofico ${reduced}`
        : `frequenza ${global.NescEngine.MEANINGS.base[reduced]?.name || reduced}`;

    out.textContent = `${d}/${m}/${y} → Somma ${raw}/${reduced} (${tag})`;
  }

  function renderDebtsAtlas(profile) {
    const host = document.getElementById('pitaDebtsAtlasGrid');
    if (!host) return;
    const personalDebtSet = new Set(profile?.personalDebts || []);

    host.innerHTML = DEBT_ENCYCLOPEDIA.map((item) => {
      const isMine = personalDebtSet.has(item.id);
      return `
        <article class="m3-surface-box ${isMine ? 'reset-danger-box' : ''}" style="margin:0;display:flex;flex-direction:column;gap:0.45rem;justify-content:space-between;">
          <div>
            <div class="card-header-row" style="margin-bottom:0.35rem;">
              <span class="q-badge ${item.category === 'debito' ? 'debt' : 'master'}">${esc(item.arcana)}</span>
              ${isMine ? '<span class="q-badge debt">⚠️ Attivo nel tuo registro</span>' : `<span class="m3-badge-tonal">${esc(item.origin)}</span>`}
            </div>
            <h3 style="margin-bottom:0.3rem;">${esc(item.title)}</h3>
            <p class="m3-helper-text" style="margin-bottom:0.45rem;">${esc(item.summary)}</p>
            <p style="font-size:0.82rem;"><strong>Attrito:</strong> ${esc(item.friction)}</p>
          </div>
          <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" data-pita-code="${esc(item.id)}" data-pita-digit="${item.digit}" style="align-self:flex-start;">
            Ispeziona nella Matrice ↑
          </button>
        </article>`;
    }).join('');
  }

  function renderSynopticTable(profile) {
    const tbody = document.getElementById('pitaSynopticBody');
    if (!tbody) return;

    const rows = buildCatalogRows(profile);
    const q = state.searchQuery.trim().toLowerCase();

    const filtered = rows.filter((r) => {
      const catOk =
        state.tableFilter === 'all' ||
        (state.tableFilter === 'debito' && (r.category === 'debito' || r.category === 'maestro')) ||
        (state.tableFilter === 'mancante' && r.category === 'mancante') ||
        (state.tableFilter === 'ipertrofia' && r.category === 'ipertrofia');
      if (!catOk) return false;
      if (!q) return true;
      return `${r.id} ${r.role} ${r.origin} ${r.archetype} ${r.friction}`.toLowerCase().includes(q);
    });

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="4" class="m3-helper-text">Nessun numero o debito corrisponde ai filtri selezionati.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (r) => `
        <tr data-pita-code="${esc(r.id)}" data-pita-digit="${r.digit}" style="cursor:pointer;">
          <td class="pita-cell-num"><strong>${esc(r.id)}</strong></td>
          <td class="pita-cell-role">${esc(r.role)}</td>
          <td class="pita-cell-origin"><code>${esc(r.origin)}</code></td>
          <td class="pita-cell-friction">${esc(r.friction)}</td>
        </tr>`
      )
      .join('');
  }

  function renderLogs() {
    const host = document.getElementById('pitaLogsList');
    if (!host) return;
    if (!state.logs.length) {
      host.innerHTML = `
        <div class="nesc-empty-state">
          <div class="nesc-empty-sigil"><svg class="eso-ico"><use href="#ico-registro" /></svg></div>
          <div class="nesc-empty-title">Log Osservazioni Vuoto</div>
          <div class="nesc-empty-sub">Registra qui sopra quando un Debito Karmico o una Lezione Mancante si manifesta nei fatti concreti.</div>
        </div>`;
      return;
    }
    host.innerHTML = state.logs
      .map(
        (entry) => `
        <div class="history-item">
          <div class="history-meta">
            <span class="history-title">Vettore ${esc(entry.node)} — ${esc(entry.text)}</span>
            <span class="history-date">${esc(entry.timestamp)}</span>
          </div>
          <button type="button" class="m3-btn m3-btn-text m3-btn-sm" data-pita-del-log="${entry.id}">✕</button>
        </div>`
      )
      .join('');
  }

  function renderAll() {
    const profile = getActiveProfile();
    renderTopHudAndCoreCards(profile);
    renderInteractiveMatrix(profile);
    renderInspector(profile);
    renderSimulator(profile);
    renderDebtsAtlas(profile);
    renderSynopticTable(profile);
    renderLogs();
  }

  function init() {
    const host = document.getElementById('sub-reg-mappa-pitagorica');
    if (!host) return;

    loadLogs();
    const dateInp = document.getElementById('pitaDateInput');
    if (dateInp && !dateInp.value) {
      const now = new Date();
      dateInp.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }

    // Delegated click handler inside the Pitagorica tab
    host.addEventListener('click', (e) => {
      const nodeBtn = e.target.closest('[data-pita-digit], [data-pita-code]');
      if (nodeBtn) {
        const d = parseInt(nodeBtn.getAttribute('data-pita-digit'), 10);
        const code = nodeBtn.getAttribute('data-pita-code') || '';
        if (!Number.isNaN(d)) state.selectedDigit = d;
        state.selectedCode = code;
        const prof = getActiveProfile();
        renderInteractiveMatrix(prof);
        renderInspector(prof);
        if (!nodeBtn.closest('#pitaInteractiveMatrix')) {
          const fromTable = Boolean(nodeBtn.closest('#pitaSynopticBody'));
          const targetEl = fromTable
            ? (document.getElementById('pitaInspectorBox') || document.getElementById('pitaInteractiveMatrix'))
            : (document.getElementById('pitaInteractiveMatrix') || document.getElementById('pitaInspectorBox'));
          if (targetEl) {
            if (global.NescBridge?.scrollToPane) global.NescBridge.scrollToPane(targetEl);
            else targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
        return;
      }

      const trigBtn = e.target.closest('[data-pita-trig]');
      if (trigBtn) {
        const key = trigBtn.getAttribute('data-pita-trig');
        const idx = state.activeTriggers.indexOf(key);
        if (idx >= 0) state.activeTriggers.splice(idx, 1);
        else state.activeTriggers.push(key);
        renderSimulator(getActiveProfile());
        return;
      }

      const filterBtn = e.target.closest('[data-pita-filter]');
      if (filterBtn) {
        state.tableFilter = filterBtn.getAttribute('data-pita-filter') || 'all';
        host.querySelectorAll('[data-pita-filter]').forEach((b) => {
          b.classList.toggle('active', b === filterBtn);
        });
        renderSynopticTable(getActiveProfile());
        return;
      }

      const delBtn = e.target.closest('[data-pita-del-log]');
      if (delBtn) {
        const id = Number(delBtn.getAttribute('data-pita-del-log'));
        state.logs = state.logs.filter((x) => x.id !== id);
        saveLogs();
        renderLogs();
      }
    });

    dateInp?.addEventListener('change', evaluateDateVibration);

    document.getElementById('btnPitaApplyDate')?.addEventListener('click', () => {
      evaluateDateVibration();
      const key = String(lastDateEvalDigit);
      if (['2', '3', '7', '8'].includes(key) && !state.activeTriggers.includes(key)) {
        state.activeTriggers.push(key);
      }
      state.selectedDigit = lastDateEvalDigit;
      state.selectedCode = '';
      renderAll();
    });

    document.getElementById('pitaTableSearch')?.addEventListener('input', (e) => {
      state.searchQuery = e.target.value || '';
      renderSynopticTable(getActiveProfile());
    });

    document.getElementById('pitaLogForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const sel = document.getElementById('pitaLogNodeSelect');
      const txtEl = document.getElementById('pitaLogNoteInput');
      const text = txtEl?.value.trim() || '';
      if (text.length < 4) {
        global.NescBridge?.toast?.('Scrivi almeno 4 caratteri per registrare la nota.', 'err');
        return;
      }
      const now = new Date();
      const stamp = `${now.toLocaleDateString('it-IT')} • ${now.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}`;
      state.logs.unshift({
        id: Date.now(),
        node: sel?.value || '16/7',
        text,
        timestamp: stamp
      });
      if (txtEl) txtEl.value = '';
      saveLogs();
      renderLogs();
      global.NescBridge?.toast?.('Osservazione registrata nel Log Pitagorico.', 'ok');
    });

    document.getElementById('btnPitaClearLogs')?.addEventListener('click', () => {
      if (!state.logs.length) return;
      state.logs = [];
      saveLogs();
      renderLogs();
      global.NescBridge?.toast?.('Log Pitagorico svuotato.', 'ok');
    });

    document.querySelector('[data-subtab="reg-mappa-pitagorica"]')?.addEventListener('click', () => {
      evaluateDateVibration();
      renderAll();
    });

    evaluateDateVibration();
    renderAll();
  }

  global.NescPitagoricaMap = {
    init,
    refresh: renderAll
  };
})(typeof window !== 'undefined' ? window : globalThis);
