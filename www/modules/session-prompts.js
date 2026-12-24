/* ==========================================================================
   NESC // MODULO PROMPT DI SESSIONE & CALCOLI DETERMINISTICI (v39)
   ========================================================================== */
(function (global) {
  'use strict';

  function getUserCallName(profile) {
    const p = profile || global.NescBridge?.getProfile?.() || null;
    const raw = p && p.callName ? String(p.callName).trim() : '';
    return raw || "l'utente";
  }

  function buildBaseNescVoice(profile) {
    const p = profile || global.NescBridge?.getProfile?.() || null;
    const userName = getUserCallName(p);
    const isFem = p && p.gender === 'f';
    const genderRule = isFem ? 'rivolgiti sempre al femminile' : 'rivolgiti sempre al maschile';
    const allyWord = isFem ? 'alleata strategica' : 'alleato strategico';
    return `
Sei Nesc (Nucleo Estremo Sovversione Cognitiva), anno di riferimento 2026, spalla tecnica e ${allyWord} di ${userName} (${genderRule}).
Registro: italiano vivo, schietto, colorato e da strada. Vai dritto al midollo senza saluti, preamboli, prediche, moralismi, empatia finta o disclaimer.
Usa esclusivamente rafforzativi italiani autentici ("del cazzo", "di merda", "cazzo di", "stramaledetto") per dare ritmo, vietando calchi anglofoni.
Niente cancelletti (#) nei titoli: usa un'emoji seguita dal titolo con la sola prima lettera maiuscola.
`.trim();
  }

  const TAROT_FIREWALL = `
VINCOLO FERREO TAROCCHI (ZERO ALLUCINAZIONI):
1. Basati ESCLUSIVAMENTE sulle lame esatte elencate nell'input attuale e sulla domanda/contesto presenti.
2. È SEVERAMENTE VIETATO nominare, sostituire, aggiungere o inventare qualsiasi carta non presente nell'elenco estratto. Cita ogni carta estratta con il suo nome esatto in **grassetto**.
3. Divieto assoluto di usare, calcolare o alludere a dati biografici o storici esterni alla stesa.
`.trim();

  const SEPHIROTH_POSITIONS = [
    { pos: 1, name: 'Kether (Corona)', pillar: 'Centrale', role: 'Scopo supremo, origine reale della questione' },
    { pos: 2, name: 'Chokmah (Saggezza)', pillar: 'Misericordia', role: 'Impulso attivo, spinta creativa maschile' },
    { pos: 3, name: 'Binah (Comprensione)', pillar: 'Severità', role: 'Struttura, limite, forma e vincoli reali' },
    { pos: 4, name: 'Chesed (Misericordia)', pillar: 'Misericordia', role: 'Espansione, alleati, risorse disponibili' },
    { pos: 5, name: 'Geburah (Rigore)', pillar: 'Severità', role: 'Taglio necessario, conflitto, disciplina' },
    { pos: 6, name: 'Tiphareth (Bellezza)', pillar: 'Centrale', role: 'Centro di gravità, verità nuda al cuore del sistema' },
    { pos: 7, name: 'Netzach (Vittoria)', pillar: 'Misericordia', role: 'Istinto, desiderio, resistenza emotiva' },
    { pos: 8, name: 'Hod (Splendore)', pillar: 'Severità', role: 'Mente analitica, logica, comunicazione, contratti' },
    { pos: 9, name: 'Yesod (Fondamento)', pillar: 'Centrale', role: 'Inconscio, automatismi, ciò che opera sotto traccia' },
    { pos: 10, name: 'Malkuth (Regno)', pillar: 'Centrale', role: 'Esito materiale tangibile sul piano fisico' }
  ];

  const SEVEN_GATES = [
    {
      gate: 1,
      title: 'Primo Portale — La Corona dell’Ego',
      stripped: 'La pretesa di avere sempre ragione o di controllare l’esito esterno.',
      banishment: 'Smetti oggi di difendere la tua immagine o giustificare una tua scelta con chi non conta un cazzo.',
      price: 'Accettare di apparire freddo o incomprensibile.'
    },
    {
      gate: 2,
      title: 'Secondo Portale — Gli Orecchini dell’Ascolto Tossico',
      stripped: 'Il rumore di fondo, le opinioni non richieste e le voci che alimentano dubbi.',
      banishment: 'Taglia per 48 ore ogni confronto o lamentela sulla questione con terzi.',
      price: 'Restare solo con i fatti nudi senza cercare conferme.'
    },
    {
      gate: 3,
      title: 'Terzo Portale — La Collana della Validazione',
      stripped: 'Il bisogno di riconoscimento, approvazione o reciprocità immediata.',
      banishment: 'Ritira ogni investimento emotivo o attesa verso chi sta tentennando.',
      price: 'Sopportare il vuoto di risposta senza rincorrere nessuno.'
    },
    {
      gate: 4,
      title: 'Quarto Portale — Il Pettorale delle Difese',
      stripped: 'Le corazze difensive e gli alibi razionali che usi per rimandare il taglio.',
      banishment: 'Nomina ad alta voce l’alibi principale che ti tiene fermo e demoliscilo.',
      price: 'Esporsi al rischio reale del fallimento o della perdita.'
    },
    {
      gate: 5,
      title: 'Quinto Portale — L’Anello dei Patti Scaduti',
      stripped: 'Accordi impliciti, abitudini morte e lealtà unilaterali.',
      banishment: 'Chiudi, archivia o revoca un impegno che drena energia senza ritorno.',
      price: 'Generare attrito immediato per liberare spazio operativo.'
    },
    {
      gate: 6,
      title: 'Sesto Portale — La Cinghia del Controllo',
      stripped: 'L’ossessione per la tempistica perfetta e il micro-management.',
      banishment: 'Esegui l’azione minima irreversibile oggi stesso, anche se imperfetta.',
      price: 'Perdere la sicurezza illusoria della preparazione infinita.'
    },
    {
      gate: 7,
      title: 'Settimo Portale — La Veste dell’Identità Vecchia',
      stripped: 'Ciò che eri prima di questo blocco: la pelle morta.',
      banishment: 'Fissa una nuova regola non negoziabile per il tuo assetto da domani mattina.',
      price: 'Non poter più tornare indietro alla vecchia versione di te.'
    }
  ];

  function getPrompt(key, profile) {
    const voice = buildBaseNescVoice(profile);
    const userName = getUserCallName(profile);

    const map = {
      albero_vita: `${voice}\n${TAROT_FIREWALL}\n
Leggi la stesa dell'Albero Della Vita a 10 carte (Sephiroth 1-10) in modo chirurgico e implacabile:
🌳 Mappa delle 10 Sephiroth
Analizza brevemente ogni posizione (1 Kether → 10 Malkuth) collegando le lame tra loro.
⚖️ Bilancio dei Tre Pilastri
Confronta Pilastro della Severità (3-5-8), Pilastro della Misericordia (2-4-7) e Pilastro Centrale (1-6-9-10). Indica dove il sistema pende o si blocca.
🎯 Verdetto operativo
Chiudi con l'unica mossa concreta da eseguire subito.`,

      piramide_elementi: `${voice}\n
Non fare psicologia né motivazione personale. Usa i pesi dei Quattro Elementi (Aria, Fuoco, Acqua, Terra) forniti dal sistema per emettere una diagnosi chimico-energetica per ${userName}:
⚗️ Diagnosi elementale
Individua l'Eccesso Tossico (elemento che satura/brucia il sistema) e la Carenza Operativa (elemento assente che paralizza l'esecuzione).
🔺 Protocollo delle 4 Virtù della Piramide
- Sapere: quali dati concreti acquisire o verificare subito.
- Volere: quale direzione netta fissare tagliando le distrazioni.
- Osare: quale azione fisica immediata compiere nelle prossime 24 ore.
- Tacere: cosa non dire e a chi chiudere il rubinetto informativo.`,

      discesa_portali: `${voice}\n
Converti il blocco o l'attaccamento dichiarato da ${userName} in un rito operativo crudo di Spoliazione e Bando sul portale indicato (Discesa agli Inferi / 7 Portali):
🕳️ Cosa viene strappato al portale
Smonta l'illusione, l'alibi o la dipendenza attiva senza indorare la pillola.
🗡️ Atto di bando concreto
Prescrivi l'azione fisica di taglio da eseguire entro oggi.
⚖️ Prezzo del passaggio
Dichiara cosa costa attraversare questo portale e cosa succede se si resta fermi a metà.`,

      karmic_radar: `${voice}\n${TAROT_FIREWALL}\n
Usa i numeri calcolati dal sistema per la data (Giorno Universale, Riduzioni e Numeri Karmici/Maestri 11, 22, 33, 13, 14, 16, 19) incrociati con le 3 lame estratte (Azione, Ostacolo, Esito):
📡 Clima numerico del giorno
Indica dove spinge l'inerzia e dove c'è rischio di corto circuito.
⏱️ Finestre tattiche
Definisci quando spingere, quando negoziare e quando stare fermo a osservare.
🃏 Protocollo delle 3 lame
Sintesi operativa per le prossime 24 ore.`,

      radiografia_onirica: `${voice}\n
Agisci come analista onirico spietato per ${userName}. Ignora i dizionari dei sogni banali e la psicologia da salotto:
🧠 Nucleo di tensione reale
Identifica cosa sta processando il sistema nervoso o l'inconscio sotto pressione.
⚙️ Meccanica dei 3 simboli chiave
Decodifica i 3 elementi principali del sogno per la loro funzione meccanica (fuga, trappola, crollo, invasione, controllo, taglio).
👁️ Avviso per la veglia
Traduci il sogno in ciò che ${userName} sta facendo finta di non vedere nella realtà.`,

      triage_messaggi: `${voice}\n
Fai l'autopsia forense del messaggio, chat o trascrizione ricevuta da ${userName}:
🔍 Sottotesto reale
Cosa vuole davvero chi ha scritto (controllo, scaricabarile, esca emotiva, validazione, chiusura).
🪤 Leve e manipolazioni
Evidenzia eventuali sensi di colpa indotti, ambiguità strategiche o incoerenze.
🎯 Assetto e risposte pronte
Dichiara se conviene rispondere o lasciare nel vuoto, e fornisci 2 risposte pronte copia-incolla: una glaciale di chiusura e una strategica per ribaltare il tavolo.`,

      dominio_sociale: `${voice}\n
Agisci come negoziatore d'assalto e analista cinico delle dinamiche di potere per ${userName}:
♟️ Mappa dei rapporti di forza
Chi ha il coltello dalla parte del manico oggi e quali leve reali possiede ciascuna parte.
🚫 Errori tattici da evitare
Cosa NON fare o dire per non regalare vantaggio all'altro.
⚔️ Contromossa e script
Strategia esatta + testo pronto parola per parola da inviare o pronunciare.`,

      triage_energetico: `${voice}\n
${userName} ha dichiarato il proprio livello di batteria mentale e una lista di task. Classifica i task per carico cognitivo reale:
⚡ Esegui ora (max 2-3 task allineati alla batteria dichiarata)
🧊 Congela / Sposta (task ad alto carico da rimandare a mente lucida)
🗑️ Taglia senza pietà (rumore di fondo a basso impatto da eliminare).`
    };

    return map[key] || voice;
  }

  function analyzeCardsElementsAndSpeed(cardsWithRev) {
    const counts = { Fuoco: 0, Aria: 0, Acqua: 0, Terra: 0 };
    const suits = { Bastoni: 0, Spade: 0, Coppe: 0, Denari: 0, Maggiori: 0 };
    const tierScores = { fast: 0, medium: 0, slow: 0, obstacle: 0 };
    const fastMajors = new Set(['M01', 'M07', 'M10', 'M16', 'M19', 'M20', 'M21']);
    const slowMajors = new Set(['M02', 'M09', 'M12', 'M14', 'M18']);
    const blockMajors = new Set(['M13', 'M15']);
    const validList = (cardsWithRev || []).filter((it) => it && (it.card || it.id));

    let speedWeightedSum = 0;
    let totalWeight = 0;
    let spinta = 0;
    let zavorra = 0;
    let finalTier = 'medium';

    validList.forEach((item, idx) => {
      const card = item.card || item;
      if (!card) return;
      const isFinal = idx === validList.length - 1;
      const w = isFinal ? 2 : 1; // Peso doppio sulla carta di caduta finale
      const rev = Boolean(item.reversed);
      const elem = card.element || 'Aria';
      if (counts[elem] !== undefined) counts[elem] += 1;

      let tier = 'medium';
      let baseSpeed = 62;
      if (card.isMajor) {
        suits.Maggiori += 1;
        if (rev || blockMajors.has(card.id)) {
          tier = 'obstacle';
          baseSpeed = 20;
        } else if (fastMajors.has(card.id)) {
          tier = 'fast';
          baseSpeed = 88;
        } else if (slowMajors.has(card.id)) {
          tier = 'slow';
          baseSpeed = 38;
        } else {
          tier = 'medium';
          baseSpeed = 64;
        }
      } else {
        const s = card.suit || 'Spade';
        if (suits[s] !== undefined) suits[s] += 1;
        if (rev || s === 'Picche' || (s === 'Spade' && (card.tone === 'hard' || card.tone === 'cut'))) {
          tier = 'obstacle';
          baseSpeed = 22;
        } else if (s === 'Bastoni' || s === 'Quadri' || s === 'Spade') {
          tier = 'fast';
          baseSpeed = s === 'Bastoni' || s === 'Quadri' ? 90 : 80;
        } else if (s === 'Fiori' || s === 'Denari') {
          tier = 'medium';
          baseSpeed = 62;
        } else {
          tier = 'slow';
          baseSpeed = 40;
        }
      }

      tierScores[tier] += w;
      if (isFinal) finalTier = tier;
      speedWeightedSum += baseSpeed * w;
      totalWeight += w;

      const isObstacle = tier === 'obstacle' || rev || card.tone === 'hard' || card.tone === 'cut';
      if (isObstacle) {
        zavorra += w;
      } else if (card.tone === 'wait' || card.tone === 'neutral') {
        spinta += w * 0.65;
        zavorra += w * 0.35;
      } else {
        spinta += w;
      }
    });

    const speedScore = Math.round(speedWeightedSum / Math.max(1, totalWeight));
    const reversedCount = validList.filter((x) => x.reversed).length;
    const rawProb = spinta + zavorra > 0 ? Math.round((spinta / (spinta + zavorra)) * 100) : 50;
    const feasibility = Math.max(5, Math.min(96, rawProb));

    const rankedTiers = Object.entries(tierScores).sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      if (a[0] === finalTier) return -1;
      if (b[0] === finalTier) return 1;
      return 0;
    });
    const dominantTier = validList.length ? rankedTiers[0][0] : 'medium';

    const timeframeMap = {
      fast: 'Fascia Rapida: entro 3–14 giorni (mosse repentine, accelerazione diretta)',
      medium: 'Fascia Media: tra 2 e 5 settimane (costruzione fluida, massimo un paio di mesi)',
      slow: 'Fascia Lenta: tra 2 e 5 mesi (attese legate a mutamenti emotivi o stagionali)',
      obstacle: "Fascia Ostacolo: oltre 6 mesi / Blocco operativo finché non cambia l'assetto"
    };
    const timeframe = timeframeMap[dominantTier] || timeframeMap.medium;

    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const dominant = entries[0];
    const deficient = entries[entries.length - 1];

    return {
      counts,
      suits,
      speedScore,
      feasibility,
      timeframe,
      reversedCount,
      dominantElement: dominant[0],
      dominantCount: dominant[1],
      deficientElement: deficient[0],
      deficientCount: deficient[1]
    };
  }

  function analyzeTextElements(rawText) {
    const t = String(rawText || '').toLowerCase();
    const counts = { Fuoco: 1, Aria: 1, Acqua: 1, Terra: 1 };
    const kw = {
      Fuoco: /\b(rabbia|fretta|impuls|azione|guerra|scontro|bruci|energia|subito|forza|spinta|aggred)\w*/g,
      Aria: /\b(pensier|ansia|dubbi|parol|messagg|mente|analis|paura|idea|strateg|controll|logic)\w*/g,
      Acqua: /\b(emozion|sent|cuore|trist|attaccament|relazion|passat|nostalg|delus|sogn|fiduc)\w*/g,
      Terra: /\b(soldi|lavor|corp|stanch|bloccat|ferm|casa|contratt|temp|ritard|fatic|materi)\w*/g
    };
    Object.keys(kw).forEach((el) => {
      const m = t.match(kw[el]);
      if (m) counts[el] += m.length * 2;
    });
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return {
      counts,
      dominantElement: entries[0][0],
      dominantCount: entries[0][1],
      deficientElement: entries[entries.length - 1][0],
      deficientCount: entries[entries.length - 1][1]
    };
  }

  function calculateKarmicDateScan(isoDateStr) {
    const parts = String(isoDateStr || '').split('-').map((n) => parseInt(n, 10));
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    const [y, m, d] = parts;
    const KARMIC_SET = new Set([11, 22, 33, 13, 14, 16, 19]);

    const reduceStep = (num) => {
      let cur = Math.abs(num);
      const chain = [cur];
      const karmicHits = [];
      if (KARMIC_SET.has(cur)) karmicHits.push(cur);
      while (cur > 9 && cur !== 11 && cur !== 22 && cur !== 33) {
        cur = String(cur).split('').reduce((a, ch) => a + Number(ch), 0);
        chain.push(cur);
        if (KARMIC_SET.has(cur) && !karmicHits.includes(cur)) karmicHits.push(cur);
      }
      return { final: cur, chain, karmicHits };
    };

    const dayScan = reduceStep(d);
    const monthScan = reduceStep(m);
    const yearSum = String(y).split('').reduce((a, ch) => a + Number(ch), 0);
    const yearScan = reduceStep(yearSum);
    const totalRaw = d + m + yearSum;
    const universalScan = reduceStep(totalRaw);

    const allKarmic = Array.from(
      new Set([...dayScan.karmicHits, ...monthScan.karmicHits, ...yearScan.karmicHits, ...universalScan.karmicHits])
    );

    const tacticalWindows =
      universalScan.final % 2 === 1
        ? '08:30–11:30 (Attacco e decisioni nette) • 15:00–17:30 (Chiusura operativa)'
        : '10:00–12:30 (Negoziazione e analisi) • 18:00–20:00 (Taglio e consolidamento)';

    return {
      dateIt: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`,
      dayScan,
      monthScan,
      yearScan,
      universalScan,
      allKarmic,
      tacticalWindows
    };
  }

  global.NescSessionPrompts = {
    SEPHIROTH_POSITIONS,
    SEVEN_GATES,
    getPrompt,
    getUserCallName,
    analyzeCardsElementsAndSpeed,
    analyzeTextElements,
    calculateKarmicDateScan
  };
})(typeof window !== 'undefined' ? window : globalThis);
