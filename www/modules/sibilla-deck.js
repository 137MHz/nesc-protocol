/* ==========================================================================
   NESC // VERA SIBILLA ITALIANA (52 CARTE) • PIRAMIDE 10/15 • 369 • QUADRATO 9 •
          CRONOMETRO BALISTICO DEI SEMI • OLISTICA (MENTE-CORPO)
   ========================================================================== */
(function (global) {
  'use strict';

  const SIBILLA_CARDS = [
    // CUORI (Acqua — Relazioni, sentimenti, casa, notizie intime)
    { id: 'SC01', suit: 'Cuori', element: 'Acqua', rank: 'Asso', name: 'Conversazione', open: 'dialogo aperto, chiarimento faccia a faccia, intesa che si costruisce parlando', shadow: 'pettegolezzi, chiacchiere a vuoto, parole fraintese', speed: 62, tone: 'good' },
    { id: 'SC02', suit: 'Cuori', element: 'Acqua', rank: '2', name: 'Casa', open: 'stabilità domestica, base sicura, radici solide e protezione', shadow: 'chiusura soffocante, attriti in famiglia, mura che pesano', speed: 35, tone: 'good' },
    { id: 'SC03', suit: 'Cuori', element: 'Acqua', rank: '3', name: 'Belvedere', open: 'attesa di novità in arrivo, orizzonte che si apre, segnali da lontano', shadow: 'attesa snervante, guardare fuori senza agire dentro', speed: 48, tone: 'open' },
    { id: 'SC04', suit: 'Cuori', element: 'Acqua', rank: '4', name: 'Amore', open: 'forte coinvolgimento, dedizione reale, legame che scalda', shadow: 'dipendenza affettiva, gelosia cieca, illusione sentimentale', speed: 55, tone: 'good' },
    { id: 'SC05', suit: 'Cuori', element: 'Acqua', rank: '5', name: 'Allegrezza al Cuore', open: 'sblocco improvviso, soddisfazione piena, notizia che solleva', shadow: 'euforia passeggera, superficialità, festa prematura', speed: 74, tone: 'good' },
    { id: 'SC06', suit: 'Cuori', element: 'Acqua', rank: '6', name: 'Denaro', open: 'risorse che arrivano tramite relazioni, regali o accordi fidati', shadow: 'spese emotive, conti mescolati agli affetti', speed: 52, tone: 'good' },
    { id: 'SC07', suit: 'Cuori', element: 'Acqua', rank: '7', name: 'Artista', alt: 'Letterato', open: 'creatività, progetto personale, studio o talento messo a frutto', shadow: 'idealismo astratto, dispersione in sogni poco pratici', speed: 50, tone: 'neutral' },
    { id: 'SC08', suit: 'Cuori', element: 'Acqua', rank: '8', name: 'Speranza', open: 'fiducia fondata, uscita lenta da una fase buia, respiro lungo', shadow: 'illusione passiva, aspettare miracoli senza muovere un dito', speed: 38, tone: 'open' },
    { id: 'SC09', suit: 'Cuori', element: 'Acqua', rank: '9', name: 'Fedeltà', open: 'lealtà provata nei fatti, alleato affidabile, patto che regge', shadow: 'ostinazione cieca verso chi non merita più credito', speed: 40, tone: 'good' },
    { id: 'SC10', suit: 'Cuori', element: 'Acqua', rank: '10', name: 'Costanza', open: 'tenuta nel tempo, perseveranza che porta a risultato certo', shadow: 'testardaggine immobile, rifiuto di cambiare rotta', speed: 32, tone: 'good' },
    { id: 'SC11', suit: 'Cuori', element: 'Acqua', rank: 'Fante', name: 'Amante', open: 'figura maschile coinvolta, slancio diretto, proposta sentita', shadow: 'impulsività affettiva, promesse calde poco strutturate', speed: 68, tone: 'open' },
    { id: 'SC12', suit: 'Cuori', element: 'Acqua', rank: 'Regina', name: 'Amatrice', open: 'figura femminile centrale, intuizione, sensibilità attiva', shadow: 'suscettibilità, chiusura emotiva, non detti', speed: 64, tone: 'open' },
    { id: 'SC13', suit: 'Cuori', element: 'Acqua', rank: 'Re', name: 'Gran Signore', open: 'protezione autorevole, uomo maturo o decisore benevolo', shadow: 'paternalismo, controllo mascherato da generosità', speed: 46, tone: 'good' },

    // FIORI (Fuoco — Lavoro, azioni, riuscita pratica, impegni)
    { id: 'SF01', suit: 'Fiori', element: 'Fuoco', rank: 'Asso', name: 'Imeneo', open: 'alleanza solida, contratto firmato, unione d’intenti duratura', shadow: 'vincolo pesante, patto che toglie libertà di manovra', speed: 48, tone: 'good' },
    { id: 'SF02', suit: 'Fiori', element: 'Fuoco', rank: '2', name: 'Superbia', open: 'ambizione alta, fierezza della propria posizione, leadership', shadow: 'arroganza, irrigidimento d’ego che porta allo scontro', speed: 66, tone: 'hard' },
    { id: 'SF03', suit: 'Fiori', element: 'Fuoco', rank: '3', name: 'Viaggio', open: 'spostamento fisico, trasferimento lavorativo, espansione rapida', shadow: 'instabilità, spostamenti faticosi senza meta chiara', speed: 80, tone: 'open' },
    { id: 'SF04', suit: 'Fiori', element: 'Fuoco', rank: '4', name: 'Amica', open: 'sostegno leale, rete di alleati, collaborazione pulita', shadow: 'falsi amici, favori interessati, leggerezza', speed: 58, tone: 'good' },
    { id: 'SF05', suit: 'Fiori', element: 'Fuoco', rank: '5', name: 'Fortuna', open: 'colpo di vento favorevole, occasione rara da afferrare al volo', shadow: 'azzardo non calcolato, affidarsi solo al caso', speed: 86, tone: 'good' },
    { id: 'SF06', suit: 'Fiori', element: 'Fuoco', rank: '6', name: 'Consolante Sorpresa', open: 'risarcimento morale o pratico, novità inattesa che sblocca la giornata', shadow: 'accontentarsi delle briciole pur di evitare lo scontro', speed: 62, tone: 'good' },
    { id: 'SF07', suit: 'Fiori', element: 'Fuoco', rank: '7', name: 'Gran Consolazione', open: 'risultato pieno, chiusura positiva di peso, sollievo concreto', shadow: 'rilassamento eccessivo prima del traguardo', speed: 56, tone: 'good' },
    { id: 'SF08', suit: 'Fiori', element: 'Fuoco', rank: '8', name: 'Riunione', open: 'incontro decisivo, tavolo di lavoro, accordo collettivo', shadow: 'inconcludenza, troppe voci senza chi decide', speed: 70, tone: 'open' },
    { id: 'SF09', suit: 'Fiori', element: 'Fuoco', rank: '9', name: 'Allegria', open: 'successo condiviso, clima disteso, vittoria meritata', shadow: 'distrazione, abbassare la guardia troppo presto', speed: 75, tone: 'good' },
    { id: 'SF10', suit: 'Fiori', element: 'Fuoco', rank: '10', name: 'Leggerezza', open: 'soluzione agile, sblocco senza drammi, adattabilità', shadow: 'superficialità, promesse non mantenute, incostanza', speed: 82, tone: 'neutral' },
    { id: 'SF11', suit: 'Fiori', element: 'Fuoco', rank: 'Fante', name: 'Domestico', open: 'braccio operativo, supporto pratico, esecutore fedele', shadow: 'ritardi nelle consegne, dipendenza dall’esterno', speed: 60, tone: 'neutral' },
    { id: 'SF12', suit: 'Fiori', element: 'Fuoco', rank: 'Regina', name: 'Giovine Fanciulla', alt: 'Giovane Fanciulla', open: 'energia fresca, apertura genuina, nuova opportunità', shadow: 'inesperienza, ingenuità davanti a chi calcola', speed: 68, tone: 'open' },
    { id: 'SF13', suit: 'Fiori', element: 'Fuoco', rank: 'Re', name: 'Dottore', open: 'consulenza tecnica decisiva, competenza che risolve il nodo', shadow: 'cavilli burocratici, freddezza clinica, parcella salata', speed: 54, tone: 'good' },

    // QUADRI (Terra — Denaro, comunicazioni scritte, affari, dettagli)
    { id: 'SQ01', suit: 'Quadri', element: 'Terra', rank: 'Asso', name: 'Stanza', open: 'intimità, spazio privato, incontro riservato o riflessione protetta', shadow: 'isolamento forzato, segreti chiusi a chiave, claustrofobia', speed: 42, tone: 'neutral' },
    { id: 'SQ02', suit: 'Quadri', element: 'Terra', rank: '2', name: 'Lettera', open: 'messaggio scritto, email, documento ufficiale o risposta in arrivo', shadow: 'notizia ritardata, scritto ambiguo, comunicazione fredda', speed: 84, tone: 'open' },
    { id: 'SQ03', suit: 'Quadri', element: 'Terra', rank: '3', name: 'Donna di Servizio', open: 'lavoro quotidiano, aiuto pratico, dettagli tecnici da curare', shadow: 'subalternità, fatica poco riconosciuta, servilismo', speed: 54, tone: 'neutral' },
    { id: 'SQ04', suit: 'Quadri', element: 'Terra', rank: '4', name: 'Falsità', open: 'maschera che cade: vedi finalmente chi sta bluffando al tavolo', shadow: 'inganno attivo, doppia faccia, trappola ben confezionata', speed: 70, tone: 'hard' },
    { id: 'SQ05', suit: 'Quadri', element: 'Terra', rank: '5', name: 'Malinconia', open: 'rallentamento necessario per digerire una perdita o uno stress', shadow: 'rimuginio sterile, calo energetico, pesantezza mentale', speed: 28, tone: 'wait' },
    { id: 'SQ06', suit: 'Quadri', element: 'Terra', rank: '6', name: 'Il Pensiero', alt: 'Pensiero', open: 'calcolo lucido, strategia pianificata, messa a fuoco', shadow: 'ossessione mentale, dubbi che paralizzano l’azione', speed: 45, tone: 'neutral' },
    { id: 'SQ07', suit: 'Quadri', element: 'Terra', rank: '7', name: 'Bambino', open: 'nuovo inizio fresco, progetto appena nato, apertura sincera', shadow: 'ingenuità, immaturità operativa, mancanza di esperienza', speed: 76, tone: 'open' },
    { id: 'SQ08', suit: 'Quadri', element: 'Terra', rank: '8', name: 'Omaggio di Preziosi', open: 'riconoscimento tangibile, offerta di valore, regalo o bonus concreto', shadow: 'lusinga interessata, tentativo di comprare consenso', speed: 62, tone: 'good' },
    { id: 'SQ09', suit: 'Quadri', element: 'Terra', rank: '9', name: 'Deliranti', open: 'rottura degli schemi rigidi, scarica improvvisa di tensione', shadow: 'confusione, scelte impulsive, perdita di lucidità', speed: 78, tone: 'hard' },
    { id: 'SQ10', suit: 'Quadri', element: 'Terra', rank: '10', name: 'Ladro', open: 'recupero di ciò che ti era stato sottratto, occhi aperti sui conti', shadow: 'perdita materiale, sottrazione di tempo, energia o denaro', speed: 80, tone: 'hard' },
    { id: 'SQ11', suit: 'Quadri', element: 'Terra', rank: 'Fante', name: 'Messaggero', open: 'notizia veloce, contatto improvviso, segnale operativo', shadow: 'informazione incompleta, fretta che distorce i fatti', speed: 88, tone: 'open' },
    { id: 'SQ12', suit: 'Quadri', element: 'Terra', rank: 'Regina', name: 'Donna Maritata', open: 'donna concreta, strutturata, con ruolo definito o vincoli', shadow: 'rigidità, gelosia, interferenza esterna', speed: 44, tone: 'neutral' },
    { id: 'SQ13', suit: 'Quadri', element: 'Terra', rank: 'Re', name: 'Mercante', open: 'affari, trattativa economica, guadagno e fiuto commerciale', shadow: 'avidità, calcolo cinico, accordo squilibrato', speed: 62, tone: 'good' },

    // PICCHE (Aria — Tagli, ostacoli, verità crude, nemici, chiusura)
    { id: 'SP01', suit: 'Picche', element: 'Aria', rank: 'Asso', name: 'Dispiacere', open: 'verità amara ma necessaria che pulisce il campo dalle illusioni', shadow: 'amarezza, delusione secca, attrito emotivo', speed: 74, tone: 'hard' },
    { id: 'SP02', suit: 'Picche', element: 'Aria', rank: '2', name: 'Vecchia Signora', open: 'esperienza accumulata, prudenza, radici profonde del passato', shadow: 'rancore antico, rigidità, ostacolo legato al passato', speed: 24, tone: 'wait' },
    { id: 'SP03', suit: 'Picche', element: 'Aria', rank: '3', name: 'Vedovo', open: 'autonomia fredda, lucidità in solitudine, distacco strategico', shadow: 'isolamento pesante, senso di vuoto, chiusura difensiva', speed: 30, tone: 'wait' },
    { id: 'SP04', suit: 'Picche', element: 'Aria', rank: '4', name: 'Ammalato', open: 'pausa forzata per recuperare energie, stop ai carichi inutili', shadow: 'esaurimento fisico o nervoso, blocco operativo', speed: 22, tone: 'wait' },
    { id: 'SP05', suit: 'Picche', element: 'Aria', rank: '5', name: 'Morte', open: 'taglio definitivo di un ciclo esaurito, trasformazione netta', shadow: 'stagnazione, paura di chiudere ciò che è già morto', speed: 78, tone: 'cut' },
    { id: 'SP06', suit: 'Picche', element: 'Aria', rank: '6', name: 'Sospiri', open: 'tensione che sta per sciogliersi dopo un periodo di attesa', shadow: 'ansia trattenuta, preoccupazioni che tolgono sonno', speed: 36, tone: 'wait' },
    { id: 'SP07', suit: 'Picche', element: 'Aria', rank: '7', name: 'Disgrazia', open: 'scossa improvvisa che rompe un equilibrio falso', shadow: 'imprevisto brusco, incidente di percorso, crollo', speed: 90, tone: 'cut' },
    { id: 'SP08', suit: 'Picche', element: 'Aria', rank: '8', name: 'Gelosia', open: 'vigilanza alta sul proprio territorio, fiuto per le insidie', shadow: 'paranoia, sospetto tossico, controllo ossessivo', speed: 68, tone: 'hard' },
    { id: 'SP09', suit: 'Picche', element: 'Aria', rank: '9', name: 'Prigione', open: 'perimetro delimitato, disciplina rigida per chiudere un lavoro', shadow: 'senso di gabbia, vincolo legale o burocratico stretto', speed: 20, tone: 'wait' },
    { id: 'SP10', suit: 'Picche', element: 'Aria', rank: '10', name: 'Militare', open: 'disciplina ferrea, strategia d’attacco, difesa attiva', shadow: 'scontro frontale, durezza eccessiva, rigidità', speed: 84, tone: 'neutral' },
    { id: 'SP11', suit: 'Picche', element: 'Aria', rank: 'Fante', name: 'Nemico', open: 'avversario finalmente allo scoperto: sai contro chi combatti', shadow: 'ostilità dichiarata, sabotaggio, trappola attiva', speed: 82, tone: 'hard' },
    { id: 'SP12', suit: 'Picche', element: 'Aria', rank: 'Regina', name: 'Nemica', open: 'rivalità femminile o sottotesto competitivo smascherato', shadow: 'invidia, manipolazione sottile, ostacolo nascosto', speed: 76, tone: 'hard' },
    { id: 'SP13', suit: 'Picche', element: 'Aria', rank: 'Re', name: 'Sacerdote', open: 'verdetto imparziale, legge, decisione severa ma giusta', shadow: 'sentenza dura, burocrazia inflessibile, condanna', speed: 52, tone: 'neutral' }
  ];

  const SIBILLA_SPREADS = {
    piramide10: {
      id: 'piramide10',
      label: 'Piramide 10',
      count: 10,
      rows: [
        { label: 'Livello 1 • Superficie & Fatti Visibili (1–4)', indices: [0, 1, 2, 3] },
        { label: 'Livello 2 • Dinamiche Nascoste & Leve (5–7)', indices: [4, 5, 6] },
        { label: 'Livello 3 • Nodo Centrale & Scontro (8–9)', indices: [7, 8] },
        { label: 'Livello 4 • Punta / Verdetto Finale (10)', indices: [9] }
      ],
      roles: [
        '1. Superficie A', '2. Superficie B', '3. Superficie C', '4. Superficie D',
        '5. Leva Nascosta A', '6. Cuore Sommerso', '7. Leva Nascosta B',
        '8. Attrito Diretto', '9. Chiave di Svolta',
        '10. Punta (Verdetto)'
      ]
    },
    piramide15: {
      id: 'piramide15',
      label: 'Piramide 15',
      count: 15,
      rows: [
        { label: 'Livello 1 • Scenario Esterno & Contesto (1–5)', indices: [0, 1, 2, 3, 4] },
        { label: 'Livello 2 • Forze in Movimento (6–9)', indices: [5, 6, 7, 8] },
        { label: 'Livello 3 • Sottotesto & Resistenze (10–12)', indices: [9, 10, 11] },
        { label: 'Livello 4 • Strettoia Decisiva (13–14)', indices: [12, 13] },
        { label: 'Livello 5 • Punta / Caduta Assoluta (15)', indices: [14] }
      ],
      roles: [
        '1. Contesto 1', '2. Contesto 2', '3. Baricentro Esterno', '4. Contesto 4', '5. Contesto 5',
        '6. Spinta 1', '7. Spinta 2', '8. Spinta 3', '9. Spinta 4',
        '10. Sottotesto 1', '11. Nucleo Interno', '12. Sottotesto 2',
        '13. Nodo Critico', '14. Contromossa',
        '15. Punta Assoluta'
      ]
    },
    sibilla369: {
      id: 'sibilla369',
      label: 'Sibilla 369',
      count: 3,
      rows: [
        { label: 'Frequenza 3 • 6 • 9', indices: [0, 1, 2] }
      ],
      roles: ['3. Radice / Innesco', '6. Nodo / Movimento', '9. Esito / Chiusura']
    },
    quadrato9: {
      id: 'quadrato9',
      label: 'Sibilla 3x3',
      count: 9,
      rows: [
        { label: 'Riga 1 • Mente & Proiezioni (1–3)', indices: [0, 1, 2] },
        { label: 'Riga 2 • Presente & Baricentro (4–6)', indices: [3, 4, 5] },
        { label: 'Riga 3 • Radici & Materia (7–9)', indices: [6, 7, 8] }
      ],
      roles: [
        '1. Passato Mentale', '2. Presente Mentale', '3. Futuro Mentale',
        '4. Passato Attivo', '5. Cuore del Quadrato', '6. Futuro Immediato',
        '7. Radice Passata', '8. Base Materiale', '9. Esito Concreto'
      ]
    }
  };

  let currentSibillaMode = 'piramide10';
  let isSibillaRealView = true;
  let sibillaSlots = Array.from({ length: 15 }, () => ({ id: '', reversed: false }));
  let currentDailySibillaCard = SIBILLA_CARDS[0];

  const SIBILLA_MODE_TITLES = {
    piramide10: 'Piramide 10 (4-3-2-1)',
    piramide15: 'Piramide 15 (5-4-3-2-1)',
    sibilla369: 'Sibilla 369 (In linea 1-2-3)',
    quadrato9: 'Sibilla 3x3 (Griglia 9 Lame)'
  };

  const SIBILLA_BY_ID_MAP = new Map(SIBILLA_CARDS.map((c) => [c.id, c]));
  let sibillaGalleryRendered = false;
  let currentSibillaGalleryFiltered = [];

  function getSibillaCard(id) {
    return SIBILLA_BY_ID_MAP.get(id) || null;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getTodayIsoLocal() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  function renderSibillaDailyCard() {
    const frame = document.getElementById('sibillaDailyFrame');
    const nameEl = document.getElementById('sibillaDailyName');
    const reasonEl = document.getElementById('sibillaDailyReason');
    if (!frame) return;

    const todayIso = getTodayIsoLocal();
    const prof = global.NescBridge?.getProfile?.() || null;
    let cardIndex = 0;
    let reasonText = 'Carta del Giorno calibrata sui numeri karmici';

    if (prof && global.NescEngine?.calculateDateNumbers) {
      const calc = global.NescEngine.calculateDateNumbers(prof, todayIso);
      const seed = (calc.personalDay.raw * 7) + (calc.universalDay.raw * 3) + calc.parts.day;
      cardIndex = Math.abs(seed) % SIBILLA_CARDS.length;
      const debtTag = calc.personalDay.karmicDebt ? ` • Debito ${calc.personalDay.karmicDebt}` : '';
      reasonText = `Carta del Giorno (${calc.dateIt}) • Giorno Pers. ${calc.personalDay.value}${debtTag}`;
    } else if (global.NescSessionPrompts?.calculateKarmicDateScan) {
      const scan = global.NescSessionPrompts.calculateKarmicDateScan(todayIso);
      if (scan) {
        const seed = (scan.universalScan.final * 11) + (scan.dayScan.final * 3) + scan.monthScan.final;
        cardIndex = Math.abs(seed) % SIBILLA_CARDS.length;
        const karmicTag = scan.allKarmic.length ? ` • Karmico ${scan.allKarmic.join('/')}` : '';
        reasonText = `Carta del Giorno (${scan.dateIt}) • Universale ${scan.universalScan.final}${karmicTag}`;
      }
    }

    currentDailySibillaCard = SIBILLA_CARDS[cardIndex] || SIBILLA_CARDS[0];
    if (nameEl) nameEl.textContent = currentDailySibillaCard.name;
    if (reasonEl) reasonEl.textContent = reasonText;

    if (global.NescTarotArt?.renderSibillaCardSvg) {
      frame.innerHTML = global.NescTarotArt.renderSibillaCardSvg(currentDailySibillaCard, false);
    } else {
      frame.innerHTML = `<span>${escapeHtml(currentDailySibillaCard.rank || '❖')}</span>`;
    }
    frame.classList.remove('tarot-glitch-pulse');
    requestAnimationFrame(() => frame.classList.add('tarot-glitch-pulse'));
  }

  /* ==========================================================================
     CRONOMETRO BALISTICO UNIVERSALE (STIMA TEMPORALE & PROBABILITÀ)
     Funziona su Tarocchi RWS (Croce Celtica, Albero, Taglio) e Vera Sibilla
     ========================================================================== */
  function classifyUniversalCardTier(card, isReversed) {
    const fastMajors = new Set(['M01', 'M07', 'M10', 'M16', 'M19', 'M20', 'M21']);
    const slowMajors = new Set(['M02', 'M09', 'M12', 'M14', 'M18']);
    const blockMajors = new Set(['M13', 'M15']);
    const rev = Boolean(isReversed);

    if (!card) return { tier: 'medium', speed: 55, isObstacle: false };

    if (card.isMajor) {
      if (rev || blockMajors.has(card.id)) return { tier: 'obstacle', speed: 20, isObstacle: true };
      if (fastMajors.has(card.id)) return { tier: 'fast', speed: 88, isObstacle: false };
      if (slowMajors.has(card.id)) return { tier: 'slow', speed: 38, isObstacle: false };
      return { tier: 'medium', speed: 62, isObstacle: false };
    }

    const suit = card.suit || '';
    const rank = String(card.rank || '');
    const name = String(card.name || '');

    // Sibilla & Tarocchi Minori mappati sulle 4 fasce cinetiche
    if (rev || suit === 'Picche' || (suit === 'Spade' && (card.tone === 'hard' || card.tone === 'cut'))) {
      return { tier: 'obstacle', speed: 22, isObstacle: true };
    }
    if (
      suit === 'Quadri' ||
      suit === 'Bastoni' ||
      suit === 'Spade' ||
      rank === 'Asso' ||
      rank === 'Cavaliere' ||
      /^Asso|^Cavaliere/i.test(name)
    ) {
      return { tier: 'fast', speed: suit === 'Spade' ? 78 : 88, isObstacle: false };
    }
    if (
      suit === 'Fiori' ||
      suit === 'Denari' ||
      rank === 'Fante' ||
      rank === 'Donna' ||
      /^Fante|^Regina/i.test(name)
    ) {
      return { tier: 'medium', speed: 62, isObstacle: false };
    }
    // Cuori / Coppe / Re / figure d'attesa
    return { tier: 'slow', speed: 38, isObstacle: false };
  }

  function computeUniversalBallisticMetrics(itemsWithRev) {
    const list = (itemsWithRev || []).filter((x) => x && (x.card || x.id));
    if (!list.length) return null;

    const tierScores = { fast: 0, medium: 0, slow: 0, obstacle: 0 };
    let finalTier = 'medium';
    let speedSum = 0;
    let weightSum = 0;
    let spinta = 0;
    let zavorra = 0;

    list.forEach((item, idx) => {
      const card = item.card || getSibillaCard(item.id) || (global.NescEngine?.FULL_TAROT_DECK || []).find((c) => c.id === item.id);
      if (!card) return;
      const isFinal = idx === list.length - 1;
      const w = isFinal ? 2.0 : 1.0; // Peso doppio sull'ultima lama / punta della piramide
      const rev = Boolean(item.reversed);

      const info = classifyUniversalCardTier(card, rev);
      tierScores[info.tier] += w;
      if (isFinal) finalTier = info.tier;

      const baseSpeed = typeof card.speed === 'number' ? (rev ? Math.max(15, Math.round(card.speed * 0.7)) : card.speed) : info.speed;
      speedSum += baseSpeed * w;
      weightSum += w;

      const hasDrag = info.isObstacle || card.tone === 'hard' || card.tone === 'cut';
      if (hasDrag) {
        zavorra += w;
      } else if (card.tone === 'wait' || card.tone === 'neutral') {
        spinta += w * 0.6;
        zavorra += w * 0.4;
      } else {
        spinta += w;
      }
    });

    const speedIndex = Math.round(speedSum / Math.max(1, weightSum));
    const rawPct = spinta + zavorra > 0 ? Math.round((spinta / (spinta + zavorra)) * 100) : 50;
    const probability = Math.max(5, Math.min(96, rawPct));

    const ranked = Object.entries(tierScores).sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      if (a[0] === finalTier) return -1;
      if (b[0] === finalTier) return 1;
      return 0;
    });
    const dominantTier = ranked[0][0];

    const windowMap = {
      fast: 'Entro 3–14 giorni (mosse repentine, sviluppi a brevissimo termine)',
      medium: 'Tra 2 e 5 settimane (costruzione fluida, massimo un paio di mesi)',
      slow: 'Tra 2 e 5 mesi (attese legate a mutamenti emotivi o stagionali)',
      obstacle: "Oltre 6 mesi / Blocco operativo finché non cambia l'assetto"
    };
    const windowLabel = windowMap[dominantTier] || windowMap.medium;

    return { speedIndex, probability, windowLabel, dominantTier, count: list.length };
  }

  function renderBallisticChronometer(containerId, itemsWithRev) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const m = computeUniversalBallisticMetrics(itemsWithRev);
    if (!m) {
      el.classList.add('hidden');
      el.innerHTML = '';
      return;
    }
    el.classList.remove('hidden');
    const probTone = m.probability >= 65 ? 'is-high' : m.probability >= 45 ? 'is-mid' : 'is-low';
    el.innerHTML = `
      <div class="chrono-header">
        <span class="m3-overline" style="margin:0;">⏱️ Cronometro Balistico dei Semi (${m.count} lame)</span>
        <span class="chrono-prob-pill ${probTone}">Impatto: ${m.probability}%</span>
      </div>
      <div class="chrono-grid">
        <div class="chrono-stat">
          <span class="chrono-label">Finestra Temporale</span>
          <strong class="chrono-val">${escapeHtml(m.windowLabel)}</strong>
        </div>
        <div class="chrono-stat">
          <span class="chrono-label">Velocità Semi: ${m.speedIndex}/100</span>
          <div class="chrono-track"><div class="chrono-fill" style="width:${m.speedIndex}%;"></div></div>
        </div>
      </div>
    `;
  }

  function syncSibillaSlotsFromDom() {
    const cfg = SIBILLA_SPREADS[currentSibillaMode] || SIBILLA_SPREADS.piramide10;
    for (let i = 0; i < cfg.count; i++) {
      const sel = document.getElementById(`sibSelect_${i}`);
      const cardBox = document.getElementById(`sibSlot_${i}`);
      if (sel && sel.options.length > 1) {
        const val = sel.value || '';
        sibillaSlots[i] = {
          id: val,
          reversed: cardBox ? cardBox.classList.contains('is-reversed') : Boolean(sibillaSlots[i]?.reversed)
        };
      }
    }
  }

  function getActiveSibillaItems(syncFromDom = false) {
    if (syncFromDom) syncSibillaSlotsFromDom();
    const cfg = SIBILLA_SPREADS[currentSibillaMode] || SIBILLA_SPREADS.piramide10;
    const out = [];
    for (let i = 0; i < cfg.count; i++) {
      const s = sibillaSlots[i];
      if (!s || !s.id) continue;
      const card = getSibillaCard(s.id);
      if (card) {
        out.push({ pos: i + 1, role: cfg.roles[i] || `Carta ${i + 1}`, card, reversed: Boolean(s.reversed) });
      }
    }
    return out;
  }

  function renderSibillaRealTable() {
    const board = document.getElementById('sibillaRealTableView');
    if (!board) return;
    if (!isSibillaRealView) {
      board.classList.add('hidden');
      return;
    }
    board.classList.remove('hidden');

    const cfg = SIBILLA_SPREADS[currentSibillaMode] || SIBILLA_SPREADS.piramide10;
    const modeClass = `sib-layout-${cfg.id}`;

    const rowsHtml = cfg.rows
      .map((row) => {
        const cardsHtml = row.indices
          .map((idx) => {
            const st = sibillaSlots[idx];
            const card = st?.id ? getSibillaCard(st.id) : null;
            const artHtml =
              card && global.NescTarotArt?.renderSibillaCardSvg
                ? global.NescTarotArt.renderSibillaCardSvg(card, Boolean(st.reversed))
                : `<span>${idx + 1}</span>`;
            const cap = card
              ? `${idx + 1}. ${card.name}${st.reversed ? ' (R)' : ''}`
              : `${cfg.roles[idx] || `Pos. ${idx + 1}`}`;
            return `
              <div class="sib-table-cell ${card ? 'nesc-card-flip-in' : ''}" data-sib-board-idx="${idx}">
                <div class="cc-slot-art">${artHtml}</div>
                <div class="cc-slot-caption">${escapeHtml(cap)}</div>
              </div>`;
          })
          .join('');
        return `<div class="sib-table-row" style="--cols:${row.indices.length};">${cardsHtml}</div>`;
      })
      .join('');

    const schemaCaption =
      cfg.id === 'piramide10'
        ? 'Piramide Rovesciata 10 Lame • Dall’alto: 4 – 3 – 2 – 1'
        : cfg.id === 'piramide15'
          ? 'Piramide Rovesciata 15 Lame • Dall’alto: 5 – 4 – 3 – 2 – 1'
          : cfg.id === 'sibilla369'
            ? 'Sibilla 369 • Disposizione in linea 1 – 2 – 3'
            : 'Sibilla 3x3 • Griglia 9 Lame (1-2-3 / 4-5-6 / 7-8-9)';

    board.innerHTML = `
      <div class="sib-table-caption">${escapeHtml(schemaCaption)}</div>
      <div class="sib-table-canvas ${modeClass}">${rowsHtml}</div>
    `;

    if (!board.dataset.delegated) {
      board.dataset.delegated = '1';
      board.addEventListener('click', (e) => {
        const el = e.target.closest('[data-sib-board-idx]');
        if (!el) return;
        const idx = Number(el.dataset.sibBoardIdx);
        const st = sibillaSlots[idx];
        if (!st?.id) {
          if (isSibillaRealView) {
            document.getElementById('btnToggleSibillaView')?.click();
          }
          const sel = document.getElementById(`sibSelect_${idx}`);
          if (sel) {
            requestAnimationFrame(() => {
              sel.scrollIntoView({ behavior: 'auto', block: 'center' });
              sel.focus();
              try { sel.showPicker?.(); } catch (_) {}
            });
          }
          return;
        }
        const card = getSibillaCard(st.id);
        if (card) {
          const all52 = SIBILLA_CARDS.map((c) => ({ ...c, isSibilla: true }));
          global.NescBridge?.openCardModal?.({ ...card, isSibilla: true }, st.reversed, all52);
        }
      });
    }
  }

  function buildSibillaBoardUi() {
    const board = document.getElementById('sibillaBoardHost');
    if (!board) return;
    const cfg = SIBILLA_SPREADS[currentSibillaMode] || SIBILLA_SPREADS.piramide10;

    const titleEl = document.getElementById('sibillaSpreadTitle');
    if (titleEl) {
      titleEl.textContent = SIBILLA_MODE_TITLES[currentSibillaMode] || cfg.label;
    }

    const optionsHtml =
      '<option value="">— Scegli carta —</option>' +
      SIBILLA_CARDS.map((c) => `<option value="${c.id}">${escapeHtml(c.name)} (${c.suit})</option>`).join('');

    board.innerHTML = cfg.rows
      .map(
        (row) => `
      <div class="sibilla-pyramid-level">
        <div class="phase-group-title">${escapeHtml(row.label)}</div>
        <div class="celtic-slots-grid">
          ${row.indices
            .map((idx) => {
              const role = cfg.roles[idx] || `Posizione ${idx + 1}`;
              return `
              <div class="celtic-slot" id="sibSlot_${idx}">
                <div class="celtic-slot-thumb" id="sibThumb_${idx}" title="Tocca per dettagli carta">❖</div>
                <div class="celtic-slot-controls">
                  <div class="celtic-slot-head">
                    <span class="celtic-pos-title">${escapeHtml(role)}</span>
                    <button type="button" class="rev-toggle-btn" data-sib-rev="${idx}">▲ Dritta</button>
                  </div>
                  <select class="m3-input" id="sibSelect_${idx}" data-sib-idx="${idx}">
                    ${optionsHtml}
                  </select>
                </div>
              </div>`;
            })
            .join('')}
        </div>
      </div>`
      )
      .join('');

    if (!board.dataset.delegated) {
      board.dataset.delegated = '1';
      board.addEventListener('change', (e) => {
        const sel = e.target.closest('select[data-sib-idx]');
        if (!sel) return;
        const idx = Number(sel.dataset.sibIdx);
        sibillaSlots[idx].id = sel.value;
        syncSibillaSlotVisual(idx);
      });
      board.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-sib-rev]');
        if (btn) {
          const idx = Number(btn.dataset.sibRev);
          sibillaSlots[idx].reversed = !sibillaSlots[idx].reversed;
          syncSibillaSlotVisual(idx);
          return;
        }
        const thumb = e.target.closest('.celtic-slot-thumb');
        if (thumb && thumb.id && thumb.id.startsWith('sibThumb_')) {
          const idx = Number(thumb.id.replace('sibThumb_', ''));
          const st = sibillaSlots[idx];
          if (!st?.id) return;
          const card = getSibillaCard(st.id);
          if (card) {
            const all52 = SIBILLA_CARDS.map((c) => ({ ...c, isSibilla: true }));
            global.NescBridge?.openCardModal?.({ ...card, isSibilla: true }, st.reversed, all52);
          }
        }
      });
    }

    for (let i = 0; i < cfg.count; i++) {
      syncSibillaSlotVisual(i, true);
    }
    updateSibillaHuds();
    renderSibillaRealTable();
  }

  function syncSibillaSlotVisual(idx, skipHud = false) {
    const slot = sibillaSlots[idx];
    const sel = document.getElementById(`sibSelect_${idx}`);
    const thumb = document.getElementById(`sibThumb_${idx}`);
    const btn = document.querySelector(`button[data-sib-rev="${idx}"]`);
    const cardBox = document.getElementById(`sibSlot_${idx}`);

    if (sel) sel.value = slot.id || '';
    if (cardBox) cardBox.classList.toggle('is-reversed', Boolean(slot.reversed));
    if (btn) btn.textContent = slot.reversed ? '▼ Rev' : '▲ Dritta';

    if (slot.id && thumb) {
      const cardObj = getSibillaCard(slot.id);
      if (cardObj && global.NescTarotArt?.renderSibillaSlotImg) {
        thumb.innerHTML = global.NescTarotArt.renderSibillaSlotImg(cardObj, slot.reversed);
      } else if (cardObj && global.NescTarotArt?.renderSibillaCardSvg) {
        thumb.innerHTML = global.NescTarotArt.renderSibillaCardSvg(cardObj, slot.reversed);
      } else {
        thumb.innerHTML = `<span>${escapeHtml(cardObj?.rank || '❖')}</span>`;
      }
      if (!skipHud) {
        thumb.classList.remove('nesc-card-flip');
        requestAnimationFrame(() => thumb.classList.add('nesc-card-flip'));
      }
    } else if (thumb) {
      thumb.innerHTML = '❖';
    }
    if (!skipHud) {
      updateSibillaHuds();
      renderSibillaRealTable();
    }
  }

  function updateSibillaHuds() {
    const active = getActiveSibillaItems();
    global.NescBridge?.renderCardsHud?.(
      'sibillaLiveHud',
      active.map((x) => ({ card: x.card, reversed: x.reversed }))
    );
    renderBallisticChronometer(
      'sibillaChronoHud',
      active.map((x) => ({ card: x.card, reversed: x.reversed }))
    );
  }

  function drawRandomSibilla() {
    const cfg = SIBILLA_SPREADS[currentSibillaMode] || SIBILLA_SPREADS.piramide10;
    const deck = [...SIBILLA_CARDS];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    const allowRev = document.getElementById('chkSibillaReversed')?.checked ?? false;
    for (let i = 0; i < 15; i++) {
      if (i < cfg.count) {
        sibillaSlots[i] = {
          id: deck[i].id,
          reversed: allowRev ? Math.random() < 0.3 : false
        };
      } else {
        sibillaSlots[i] = { id: '', reversed: false };
      }
    }
    buildSibillaBoardUi();
    const sibReal = document.getElementById('sibillaRealTableView');
    const sibHost = document.getElementById('sibillaBoardHost');
    [sibReal, sibHost].forEach((b) => {
      if (!b) return;
      global.NescBridge?.triggerGlitch?.(b);
      if (global.NescBridge?.replayAnim) global.NescBridge.replayAnim(b, 'nesc-deck-shuffle');
      else {
        b.classList.remove('nesc-deck-shuffle');
        requestAnimationFrame(() => b.classList.add('nesc-deck-shuffle'));
      }
    });
    document.querySelectorAll('#sibillaRealTableView .sib-table-cell .cc-slot-art, #sibillaBoardHost .celtic-slot-thumb').forEach((el) => {
      if (global.NescBridge?.replayAnim) {
        global.NescBridge.replayAnim(el, 'nesc-card-flip');
      } else {
        el.classList.remove('nesc-card-flip');
        requestAnimationFrame(() => el.classList.add('nesc-card-flip'));
      }
    });
    const dailyFrame = document.getElementById('sibillaDailyFrame');
    if (dailyFrame) {
      dailyFrame.classList.remove('tarot-glitch-pulse');
      requestAnimationFrame(() => dailyFrame.classList.add('tarot-glitch-pulse'));
    }
  }

  function runSibillaOffline() {
    const active = getActiveSibillaItems(true);
    const cfg = SIBILLA_SPREADS[currentSibillaMode] || SIBILLA_SPREADS.piramide10;
    if (active.length < cfg.count) {
      global.NescBridge?.toast(`Completa o estrai tutte le ${cfg.count} lame della ${cfg.label}.`, 'err');
      return null;
    }

    const q = document.getElementById('inputSibillaQuestion')?.value.trim() || 'Radiografia situazione attuale';
    const chrono = computeUniversalBallisticMetrics(active.map((x) => ({ card: x.card, reversed: x.reversed })));
    const apex = active[active.length - 1];

    const activeByPos = new Map(active.map((it) => [it.pos - 1, it]));
    const orderedRoster = active
      .map((it) => `${it.pos}. **${it.card.name}**${it.reversed ? ' (Rev)' : ''}`)
      .join(' • ');
    const levelSummaries = cfg.rows.map((row) => {
      const rowCards = row.indices.map((idx) => activeByPos.get(idx)).filter(Boolean);
      const desc = rowCards
        .map((it) => `${it.role}: **${it.card.name}** (${it.card.suit}${it.reversed ? ', Rev' : ''}) — ${it.reversed ? it.card.shadow : it.card.open}`)
        .join(' • ');
      return `• ${row.label}: ${desc}`;
    });

    const apexMeaning = apex.reversed ? apex.card.shadow : apex.card.open;
    const report =
      `🃏 ${cfg.label} — Quesito: "${q}"\n• Lame lette: ${orderedRoster}\n\n` +
      `📐 Scomposizione dei livelli\n${levelSummaries.join('\n')}\n\n` +
      `⏱️ Cronometro Balistico\n• Finestra temporale: ${chrono.windowLabel}\n• Velocità semi: ${chrono.speedIndex}/100 • Probabilità di impatto: ${chrono.probability}%\n\n` +
      `🎯 Punta della stesa & Verdetto secco\nLa stesa converge su **${apex.card.name}** (${apex.card.suit}${apex.reversed ? ' Rovesciata' : ''}): ${apexMeaning}. Taglia le dispersioni dei livelli esterni e agisci sul nodo indicato dalla punta.`;

    const outBox = document.getElementById('sibillaOutputPanel');
    const outBody = document.getElementById('sibillaNarrative');
    if (outBox) outBox.classList.remove('hidden');
    if (outBody) {
      global.NescBridge?.renderText(outBody, report);
      global.NescBridge?.renderLockedCardsBanner?.(outBody, active, 'Lame Vera Sibilla');
    }
    if (outBox) global.NescBridge?.scrollToPane?.(outBox);
    global.NescBridge?.setActiveCase?.(`Vera Sibilla (${cfg.label})`, q, report);
    global.NescBridge?.saveDossier?.({
      type: 'sibilla',
      title: `[${cfg.label}] ${q}`,
      question: q,
      spreadMode: cfg.id,
      slots: JSON.parse(JSON.stringify(sibillaSlots.slice(0, cfg.count))),
      plainText: report,
      outputText: report
    });
    return { active, cfg, q, chrono, report };
  }

  /* ==========================================================================
     MODULO OLISTICA — ANALISTA BIOLOGICO D'ASSALTO & SRADICATORE DI FUFFA
     ========================================================================== */
  const OLISTICA_PROTOCOLS = {
    cortisolo: {
      label: 'Sovraccarico adrenergico / Cortisolo alto',
      biology: 'Sistema simpatico inchiodato in modalità allerta continua: vasocostrizione periferica, respiro corto alto e consumo rapido di magnesio e glicogeno nervoso.',
      bullshit: 'Smetti di bere tisane rilassanti sperando che spengano l’adrenalina mentre continui a fissare notifiche o rimuginare sui conflitti.',
      protocol: '1) Scarico meccanico: 6 cicli di sospiro fisiologico (doppia inspirazione dal naso + espirazione lenta da 6 secondi). 2) Taglio stimolanti dopo le 14:00 e 20 minuti di camminata senza telefono per smaltire le catecolamine.'
    },
    nebbia: {
      label: 'Nebbia cognitiva / Calo dopaminergico',
      biology: 'Recettori dopaminergici saturati da micro-stimoli continui e frammentazione dell’attenzione: la corteccia prefrontale va in risparmio energetico.',
      bullshit: 'Via integratori miracolosi, playlist "frequenze quantiche" e multi-tasking: aggiungere stimoli su un cervello saturo peggiora il blocco.',
      protocol: '1) Digiuno da schermi e input per 45 minuti netti + idratazione con pizzico di sale integrale. 2) Attacca un solo blocco operativo meccanico da 25 minuti per riaccendere il circuito della ricompensa.'
    },
    somatico: {
      label: 'Tensione somatica / Infiammazione da stress',
      biology: 'Armatura muscolare difensiva su diaframma, trapezio e mandibola: il corpo trattiene una risposta di attacco/fuga mai scaricata sul piano fisico.',
      bullshit: 'Taglia via auto-diagnosi emotive fumose o "blocchi chakra" astratti: qui c’è tensione meccanica e accumulo metabolico reale.',
      protocol: '1) Decompressione diaframmatica a terra per 5 minuti + rilascio forzato della mandibola. 2) Contrasto termico (doccia fredda finale 45 secondi) o sforzo isometrico breve per resettare il tono vagale.'
    },
    sonno: {
      label: 'Sonno frammentato / Recupero bloccato',
      biology: 'Curva melatonina-cortisolo invertita: temperatura corporea serale troppo alta e iper-attività mentale che impedisce l’ingresso nelle fasi profonde.',
      bullshit: 'Basta recuperare ore a caso al mattino o usare lo smartphone a letto "per stancarti gli occhi": la luce blu azzera il segnale notturno.',
      protocol: '1) Buio netto e zero schermi 45 minuti prima di dormire; abbassa la temperatura della stanza. 2) Scarica su carta in 3 righe i task di domani prima di coricarti per togliere il carico dalla RAM mentale.'
    }
  };

  function runOlisticaOffline() {
    const stateKey = document.getElementById('selectOlisticaState')?.value || 'cortisolo';
    const notes = document.getElementById('inputOlisticaNotes')?.value.trim() || '';
    const proto = OLISTICA_PROTOCOLS[stateKey] || OLISTICA_PROTOCOLS.cortisolo;

    const contextLine = notes ? `
• Segnale specifico rilevato: "${notes}".` : '';
    const report =
      `🧬 Diagnosi biologica nuda (${proto.label})
${proto.biology}${contextLine}

` +
      `🗑️ Fuffa sradicata (cosa NON fare)
${proto.bullshit}

` +
      `⚡ Protocollo d'assalto mente-corpo (24h)
${proto.protocol}`;

    const outBox = document.getElementById('olisticaOutputPanel');
    const outBody = document.getElementById('olisticaNarrative');
    if (outBox) {
      outBox.classList.remove('hidden');
      global.NescBridge?.scrollToPane?.(outBox);
    }
    if (outBody) global.NescBridge?.renderText(outBody, report);
    global.NescBridge?.refreshCard('calendario', notes || proto.label, 'M14', false, 'Assetto biologico Olistica');
    global.NescBridge?.setActiveCase?.('Olistica • Mente-Corpo', proto.label, report);
    global.NescBridge?.saveDossier?.({
      type: 'consiglio',
      title: `[Olistica] ${proto.label}`,
      question: notes || proto.label,
      plainText: report,
      outputText: report
    });
    return { proto, notes, report };
  }


  function renderSibillaGallery(filterSuit = 'all') {
    const grid = document.getElementById('sibillaGalleryGrid');
    if (!grid) return;
    sibillaGalleryRendered = true;

    document.querySelectorAll('[data-sibilla-filter]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-sibilla-filter') === filterSuit);
    });

    const all52 = SIBILLA_CARDS.map((c) => ({ ...c, isSibilla: true }));
    currentSibillaGalleryFiltered = filterSuit === 'all' ? all52 : all52.filter((c) => c.suit === filterSuit);

    grid.innerHTML = currentSibillaGalleryFiltered
      .map(
        (c) => `
        <div class="arcana-gallery-item" data-sib-gal-id="${escapeHtml(c.id)}">
          ${global.NescTarotArt?.renderSibillaCardGalleryImg ? global.NescTarotArt.renderSibillaCardGalleryImg(c) : (global.NescTarotArt?.renderSibillaCardSvg ? global.NescTarotArt.renderSibillaCardSvg(c, false) : '')}
          <div class="arcana-gallery-label">${escapeHtml(c.name)}</div>
        </div>`
      )
      .join('');

    if (!grid.dataset.delegated) {
      grid.dataset.delegated = '1';
      grid.addEventListener('click', (e) => {
        const item = e.target.closest('[data-sib-gal-id]');
        if (!item) return;
        const id = item.getAttribute('data-sib-gal-id');
        const found = currentSibillaGalleryFiltered.find((x) => x.id === id);
        if (found) global.NescBridge?.openCardModal?.(found, false, currentSibillaGalleryFiltered);
      });
    }
  }

  function activateSibillaSpreadPane(modeKey) {
    const nextMode = SIBILLA_SPREADS[modeKey] ? modeKey : currentSibillaMode || 'piramide10';
    const prefs = global.NescBridge?.getAppPrefs?.();
    if (nextMode !== currentSibillaMode && prefs?.autoResetBoards !== false) {
      const qEl = document.getElementById('inputSibillaQuestion');
      if (qEl) qEl.value = '';
    }
    currentSibillaMode = nextMode;
    sibillaSlots = Array.from({ length: 15 }, () => ({ id: '', reversed: false }));
    global.NescBridge?.setLameDeckMode?.('sibilla');
    const menuTarocchi = document.getElementById('menu-tarocchi');
    if (menuTarocchi) {
      menuTarocchi.querySelectorAll('[data-subtab], [data-sibilla-nav]').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-sibilla-nav') === currentSibillaMode);
        b.classList.toggle('is-active', b.getAttribute('data-sibilla-nav') === currentSibillaMode);
      });
      document.getElementById('sibillaMainTabs')?.classList.add('hidden');
      global.NescBridge?.renderSibillaDetailBar?.(currentSibillaMode);
      menuTarocchi.querySelectorAll('.sub-pane').forEach((pane) => {
        const match = pane.id === 'sub-tar-sibilla';
        pane.classList.toggle('hidden', !match);
        pane.classList.toggle('active', match);
        if (match) {
          const firstCard = pane.querySelector('.m3-card');
          if (firstCard) global.NescBridge?.triggerGlitch?.(firstCard);
        }
      });
      const activeTile = menuTarocchi.querySelector(`.m3-seg-btn[data-sibilla-nav="${currentSibillaMode}"]`);
      if (activeTile) global.NescBridge?.triggerGlitch?.(activeTile);
    }
    const dailyFrame = document.getElementById('sibillaDailyFrame');
    if (dailyFrame) {
      dailyFrame.classList.remove('tarot-glitch-pulse');
      requestAnimationFrame(() => dailyFrame.classList.add('tarot-glitch-pulse'));
    }
    buildSibillaBoardUi();
    document.getElementById('sibillaOutputPanel')?.classList.add('hidden');
  }

  function clearAllCardBoards() {
    const qEl = document.getElementById('inputSibillaQuestion');
    if (qEl) qEl.value = '';
    sibillaSlots = Array.from({ length: 15 }, () => ({ id: '', reversed: false }));
    buildSibillaBoardUi();
    document.getElementById('sibillaOutputPanel')?.classList.add('hidden');
  }
  global.NescBoardRegistry?.register?.('tar-sibilla', clearAllCardBoards, { respectAutoResetPref: true });
  function init() {
    renderSibillaDailyCard();
    document.getElementById('btnSibillaDailyCard')?.addEventListener('click', () => {
      const all52 = SIBILLA_CARDS.map((c) => ({ ...c, isSibilla: true }));
      global.NescBridge?.openCardModal?.({ ...currentDailySibillaCard, isSibilla: true }, false, all52);
    });

    document.addEventListener('click', (e) => {
      const sibTab = e.target.closest('[data-subtab="tar-sibilla-galleria"]');
      if (sibTab && !sibillaGalleryRendered) renderSibillaGallery('all');
      const sibFilter = e.target.closest('[data-sibilla-filter]');
      if (sibFilter) renderSibillaGallery(sibFilter.getAttribute('data-sibilla-filter') || 'all');
    });

    // Sibilla top menu selector gestito direttamente da app.js tramite NescSibillaAndOlistica.activateSpread(mode)

    document.getElementById('btnToggleSibillaView')?.addEventListener('click', (e) => {
      isSibillaRealView = !isSibillaRealView;
      e.currentTarget.textContent = isSibillaRealView ? '☰ Vista Lista Slot' : '⟁ Vista Tavolo Reale';
      document.getElementById('sibillaBoardHost')?.classList.toggle('hidden', isSibillaRealView);
      renderSibillaRealTable();
    });

    applySibillaPrefs(global.NescBridge?.getAppPrefs?.());
    buildSibillaBoardUi();

    document.getElementById('btnDrawSibilla')?.addEventListener('click', () => {
      drawRandomSibilla();
      document.getElementById('sibillaOutputPanel')?.classList.add('hidden');
    });

    document.getElementById('btnClearSibilla')?.addEventListener('click', () => {
      sibillaSlots = Array.from({ length: 15 }, () => ({ id: '', reversed: false }));
      buildSibillaBoardUi();
      document.getElementById('sibillaOutputPanel')?.classList.add('hidden');
    });

    document.getElementById('btnRunSibillaOffline')?.addEventListener('click', () => {
      if (global.NescBridge?.isAiActive?.()) global.NescBridge.triggerAi('btnAiRunSibilla');
      else runSibillaOffline();
    });

    document.getElementById('btnTtsSibilla')?.addEventListener('click', (e) => {
      global.NescBridge?.speak(document.getElementById('sibillaNarrative')?.innerText || '', e.currentTarget);
    });
    document.getElementById('btnSendSibillaToPanel')?.addEventListener('click', () => {
      global.NescBridge?.sendToPanel(document.getElementById('sibillaNarrative')?.innerText || '');
    });
    document.getElementById('btnSendSibillaToOracle')?.addEventListener('click', () => {
      global.NescBridge?.sendToOracle(document.getElementById('sibillaNarrative')?.innerText || '');
    });

    document.getElementById('btnAiRunSibilla')?.addEventListener('click', (e) => {
      const active = getActiveSibillaItems(true);
      const cfg = SIBILLA_SPREADS[currentSibillaMode] || SIBILLA_SPREADS.piramide10;
      if (active.length < cfg.count) {
        global.NescBridge?.toast(`Estrai o seleziona tutte le ${cfg.count} lame della ${cfg.label}.`, 'err');
        return;
      }
      const q = document.getElementById('inputSibillaQuestion')?.value.trim() || 'Lettura situazione attuale';
      const chrono = computeUniversalBallisticMetrics(active.map((x) => ({ card: x.card, reversed: x.reversed })));
      const cardsList = active
        .map((it) => `${it.role} [ID ${it.card.id}]: ${it.card.name} (${it.card.suit}${it.reversed ? ' - Rovesciata' : ' - Dritta'})`)
        .join('\n');

      document.getElementById('sibillaOutputPanel')?.classList.remove('hidden');
      const prof = global.NescBridge?.getProfile?.();
      const userName = global.NescSessionPrompts?.getUserCallName?.(prof) || "l'utente";
      const genderRule = prof?.gender === 'f' ? 'rivolgiti sempre al femminile' : 'rivolgiti sempre al maschile';
      const sysPrompt = `Sei Nesc, analista implacabile della Vera Sibilla Italiana (mazzo da 52 carte), e ti rivolgi direttamente a ${userName} (${genderRule}).
VINCOLO FERREO DI FEDELTÀ ALLE LAME ESTRATTE:
- Usa ESCLUSIVAMENTE le ${cfg.count} carte della Vera Sibilla ELENCATE QUI SOTTO, rispettando posizione esatta, nome esatto e verso (Dritta / Rovesciata).
- È SEVERAMENTE VIETATO nominare, sostituire, aggiungere o inventare qualsiasi altra carta non presente nell'elenco sottostante.
- Cita nel testo TUTTE e SOLE le ${cfg.count} carte estratte con il loro nome esatto in **grassetto**.
- Basati solo sulla stesa attuale e sulla domanda: divieto assoluto di alludere a dati biografici esterni.
Stesa attiva: ${cfg.label}.
Niente cancelletti (#) nei titoli: usa emoji + Titolo con prima lettera maiuscola e nomi carte in **grassetto**.
<calcolo_balistico>
  Calcolo verificato sui semi della stesa (peso DOPPIO x2 sulla punta finale):
  - Quadri = Fascia Rapida (Giorni) | Fiori = Fascia Media (Settimane) | Cuori = Fascia Lenta (Mesi) | Picche/Rovesciate = Fascia Ostacolo (Oltre 6 mesi / Blocco).
  - Vietato usare "1-3 mesi" come stima standard.
  - Finestra dominante calcolata: ${chrono.windowLabel}
  - Probabilità di impatto (Spinta vs Zavorra con peso x2 sulla punta): ${chrono.probability}%
</calcolo_balistico>
Struttura obbligatoria in 3 blocchi:
📐 Scomposizione dei livelli (dalla superficie esterna fino al nucleo nascosto)
⏱️ Cronometro Balistico (⏱️ Tempistica balistica: ${chrono.windowLabel} • 🎯 Probabilità di impatto: ${chrono.probability}%)
🎯 Punta della stesa & Verdetto secco (risposta netta e mossa pratica)`;

      global.NescBridge?.runCustomAi(
        e.currentTarget,
        document.getElementById('sibillaNarrative'),
        sysPrompt,
        `Domanda: ${q}
Conteggio esatto lame: ${cfg.count} (usa SOLO queste, in questo ordine esatto):

${cardsList}`,
        0.72,
        false,
        (reply) => {
          global.NescBridge?.setActiveCase?.(`Vera Sibilla (${cfg.label})`, q, reply);
          global.NescBridge?.saveDossier?.({
            type: 'sibilla',
            title: `[Vera Sibilla AI • ${cfg.label}] ${q}`,
            question: q,
            slots: active.map((a) => ({ id: a.card.id, reversed: Boolean(a.reversed) })),
            plainText: reply,
            outputText: reply
          });
        },
        active
      );
    });

    // Olistica listeners
    document.getElementById('btnRunOlisticaOffline')?.addEventListener('click', () => {
      if (global.NescBridge?.isAiActive?.()) global.NescBridge.triggerAi('btnAiRunOlistica');
      else runOlisticaOffline();
    });
    document.getElementById('btnTtsOlistica')?.addEventListener('click', (e) => {
      global.NescBridge?.speak(document.getElementById('olisticaNarrative')?.innerText || '', e.currentTarget);
    });
    document.getElementById('btnSendOlisticaToPanel')?.addEventListener('click', () => {
      global.NescBridge?.sendToPanel(document.getElementById('olisticaNarrative')?.innerText || '');
    });
    document.getElementById('btnSendOlisticaToOracle')?.addEventListener('click', () => {
      global.NescBridge?.sendToOracle(document.getElementById('olisticaNarrative')?.innerText || '');
    });

    document.getElementById('btnAiRunOlistica')?.addEventListener('click', (e) => {
      const stateKey = document.getElementById('selectOlisticaState')?.value || 'cortisolo';
      const notes = document.getElementById('inputOlisticaNotes')?.value.trim() || '';
      const proto = OLISTICA_PROTOCOLS[stateKey] || OLISTICA_PROTOCOLS.cortisolo;
      document.getElementById('olisticaOutputPanel')?.classList.remove('hidden');

      const prof = global.NescBridge?.getProfile?.();
      const userName = global.NescSessionPrompts?.getUserCallName?.(prof) || "l'utente";
      const genderRule = prof?.gender === 'f' ? 'rivolgiti sempre al femminile' : 'rivolgiti sempre al maschile';
      const sysPrompt = `Sei Nesc in assetto Olistica: analista biologico d'assalto, stratega mente-corpo e sradicatore di fuffa per ${userName} (${genderRule}).
Parli in italiano vivo, diretto, chirurgico, zero paternalismo e zero frasi consolatorie.
Niente cancelletti (#): usa esattamente questi 3 blocchi:
🧬 Diagnosi biologica nuda (cosa sta succedendo davvero al sistema nervoso, ormonale o energetico)
🗑️ Fuffa sradicata (quali rimedi inutili, abitudini o alibi tagliare subito)
⚡ Protocollo d'assalto mente-corpo (24h) (azioni fisiche e comportamentali concrete ed eseguibili oggi)`;

      global.NescBridge?.runCustomAi(
        e.currentTarget,
        document.getElementById('olisticaNarrative'),
        sysPrompt,
        `Assetto dichiarato: ${proto.label}
Dettagli / Sintomi concreti: ${notes || 'Nessuna nota aggiuntiva'}`,
        0.65,
        false,
        (reply) => {
          global.NescBridge?.setActiveCase?.('Olistica • Mente-Corpo', proto.label, reply);
          global.NescBridge?.saveDossier?.({
            type: 'consiglio',
            title: `[Olistica AI] ${proto.label}`,
            question: notes || proto.label,
            plainText: reply,
            outputText: reply
          });
        }
      );
    });
  }

  function applySibillaPrefs(prefs) {
    if (!prefs || typeof prefs !== 'object') return;
    isSibillaRealView = prefs.defaultSpreadView !== 'list';
    const toggleBtn = document.getElementById('btnToggleSibillaView');
    if (toggleBtn) {
      toggleBtn.textContent = isSibillaRealView ? '☰ Vista Lista Slot' : '⟁ Vista Tavolo Reale';
    }
    document.getElementById('sibillaBoardHost')?.classList.toggle('hidden', isSibillaRealView);
    const chkRev = document.getElementById('chkSibillaReversed');
    if (chkRev && prefs.defaultReversed !== undefined) {
      chkRev.checked = Boolean(prefs.defaultReversed);
    }
    renderSibillaRealTable();
  }

  global.NescSibillaAndOlistica = {
    init,
    activateSpread: activateSibillaSpreadPane,
    renderSibillaDailyCard,
    renderSibillaGallery,
    renderBallisticChronometer,
    computeUniversalBallisticMetrics,
    clearAllCardBoards,
    applyPrefs: applySibillaPrefs
  };
})(typeof window !== 'undefined' ? window : globalThis);
