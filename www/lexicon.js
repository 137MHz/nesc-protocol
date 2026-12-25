/* ==========================================================================
   NESC // DIZIONARIO ESPANSO & MOTORE COMBINATORIO ANTI-RIPETIZIONE (v78)
   Oltre 500 varianti strutturate + grammatica combinatoria a 3 stadi +
   memoria anti-ripetizione per sessione + espansioni per tutti i 5 pilastri
   ========================================================================== */

(function (global) {
  'use strict';

  let sessionRoll = 0;
  const recentPickMemory = new Map();
  const STORAGE_REMOTE_LEXICON = 'nesc_remote_lexicon_v1';
  const DEFAULT_REMOTE_LEXICON_URL = 'https://raw.githubusercontent.com/137MHz/nesc-protocol/main/www/lexicon.json';

  function hashStr(str) {
    const s = String(str || '');
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function pick(list, seed, salt = '') {
    if (!Array.isArray(list) || list.length === 0) return '';
    if (list.length === 1) return list[0];
    const bucketKey = `${salt}|${list.length}`;
    const lastIdx = recentPickMemory.has(bucketKey) ? recentPickMemory.get(bucketKey) : -1;
    const h = hashStr(`${seed}|${salt}|${sessionRoll}`);
    let idx = h % list.length;
    if (idx === lastIdx) {
      idx = (idx + 1 + (sessionRoll % Math.max(1, list.length - 1))) % list.length;
    }
    recentPickMemory.set(bucketKey, idx);
    if (recentPickMemory.size > 400) {
      const firstKey = recentPickMemory.keys().next().value;
      recentPickMemory.delete(firstKey);
    }
    return list[idx];
  }

  function composeTriad(openers, pivots, closers, seed, salt = '', vars = {}) {
    const o = pick(openers, seed, `${salt}_o`);
    const p = pick(pivots, seed, `${salt}_p`);
    const c = pick(closers, seed, `${salt}_c`);
    return applyVars(`${o} ${p} ${c}`.replace(/\s+/g, ' ').trim(), vars);
  }

  function bumpRoll() {
    sessionRoll += 1;
    return sessionRoll;
  }

  function getRoll() {
    return sessionRoll;
  }

  function applyVars(template, vars) {
    return String(template || '').replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) =>
      vars && vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : ''
    );
  }

  /* ==========================================================================
     1. TAROCCHI BALISTICI (1-3 CARTE RWS)
     ========================================================================== */
  const BALLISTIC = {
    domainOpeners: {
      soldi: [
        'Sul terreno concreto dei conti, della liquidità e dei margini materiali',
        'Guardando dritto alla cassa, ai costi e a quello che resta davvero in tasca',
        'Dentro il perimetro freddo dei numeri economici e delle entrate reali',
        'Sul piano nudo del denaro, degli incassi e degli equilibri finanziari',
        'Dove si pesano cifre vere, uscite di cassa e resa materiale',
        'Sulla bilancia reale tra entrate incassabili, uscite fisse e margine netto',
        'Nel perimetro asciutto degli accordi economici e della tenuta di cassa',
        'Senza raccontarsi favole sui bilanci, guardando solo ciò che entra ed esce'
      ],
      lavoro: [
        'Sul fronte operativo del lavoro, del metodo e dei rapporti di esecuzione',
        'Nel vivo della routine professionale, tra priorità, carichi e scadenze',
        'Sul tavolo concreto del mestiere, dove contano consegna, ruoli e tenuta',
        'Sulla linea operativa tra progetto, attriti di squadra e risultato tangibile',
        'Nel cantiere quotidiano del lavoro, dove le promesse si scontrano coi fatti',
        'Dove si misurano disciplina operativa, tempi di consegna e gerarchie reali',
        'Sul piano pratico dell’esecuzione, tagliando via riunioni inutili e fumo',
        'Nel punto esatto in cui il progetto chiede metodo, confini e risultati verificabili'
      ],
      salute: [
        'Sul piano simbolico dell’energia vitale, della tenuta nervosa e dei ritmi di recupero',
        'Osservando la riserva fisica ed emotiva, lo stress accumulato e la qualità del riposo',
        'Sul fronte funzionale della carica quotidiana, delle tensioni somatiche e della tenuta',
        'Nel bilancio tra sforzo sostenuto, consumo nervoso e capacità reale di ricarica',
        'Misurando la pressione interna, il respiro dei ritmi e la sostenibilità del carico',
        'Sul livello della batteria psicofisica, tra recupero profondo e sovraccarico',
        'Leggendo i segnali di tenuta del sistema nervoso prima di andare in riserva',
        'Nel rapporto diretto tra disciplina dei ritmi, scarico dello stress e lucidità'
      ],
      sesso: [
        'Nella dinamica magnetica del desiderio, della presenza fisica e dell’attrazione reale',
        'Sul piano diretto della chimica corporea, dell’impulso e della tensione erotica',
        'Nel gioco scoperto tra slancio fisico, complicità e confini del desiderio',
        'Dove parlano l’istinto, la presenza reciproca e il calore senza filtri',
        'Nella scossa viva tra attrazione immediata, vulnerabilità e presa reciproca',
        'Sul terreno crudo dell’intesa fisica, dove cadono le maschere verbali',
        'Tra tensione magnetica, iniziativa scoperta e capacità di reggere il contatto',
        'Dove l’impulso fisico chiede presenza vera invece di calcoli mentali'
      ],
      decisione: [
        'Dentro il perimetro pratico della decisione messa sul tavolo',
        'Davanti al bivio operativo che chiede una scelta netta senza rinvii',
        'Nel nodo concreto tra opzioni, rischi e direzione da imboccare',
        'Sulla linea d’impatto dove serve scegliere un solo binario e reggerlo',
        'Guardando in faccia la scelta attuale senza filtri né alibi',
        'Al punto di snodo in cui rimandare costa più che tagliare subito',
        'Sul piano asciutto delle conseguenze reali di ogni mossa sul campo',
        'Dove contano solo i fatti verificabili e il peso effettivo di ogni opzione'
      ]
    },

    questionBridges: [
      'Rispetto al quesito posto ("{q}"), {domLower}',
      'Sulla domanda messa sul tavolo ("{q}"), {domLower}',
      'Tagliando corto sul punto che chiedi ("{q}"), {domLower}',
      'Mirando dritto al bersaglio ("{q}"), {domLower}',
      'Per rispondere senza giri di parole a "{q}", {domLower}',
      'Andando dritti al midollo di "{q}", {domLower}',
      'Senza girare intorno al nodo ("{q}"), {domLower}',
      'Mettendo sotto lente "{q}", {domLower}'
    ],

    elementPairs: {
      same: [
        'la doppia frequenza di {el} amplifica la spinta senza filtri intermedi',
        'il raddoppio di {el} concentra tutta la scena sulla stessa corda, zero dispersioni',
        'due carte di {el} in fila caricano al massimo lo stesso vettore: o sfondi o ti saturi',
        'l’eco diretta di {el} non ammette mezze misure e accelera la natura della stesa',
        'la risonanza doppia di {el} spinge l’acceleratore sullo stesso piano fino in fondo',
        'due lame di {el} consecutive moltiplicano la pressione sullo stesso asse operativo'
      ],
      'Aria+Fuoco': [
        'Fuoco e Aria si alimentano a vicenda trasformando l’intenzione in taglio rapido e manovra incisiva',
        'la scintilla tra Fuoco e Aria accende lucidità e scatto: l’idea diventa subito azione',
        'Aria soffia sul Fuoco alzando ritmo, decisione netta e voglia di chiudere senza trascinarsi',
        'la combinazione Fuoco–Aria dà benzina alla strategia e accelera ogni passaggio',
        'mente tagliente e impulso d’azione marciano insieme senza freni a mano',
        'l’alleanza tra Aria e Fuoco trasforma una decisione mentale in colpo rapido sul campo'
      ],
      'Acqua+Terra': [
        'Acqua e Terra si fecondano dando radice concreta e continuità materiale all’intuizione',
        'l’incontro tra Terra e Acqua stabilizza l’emozione trasformandola in fatti verificabili',
        'Acqua nutre la Terra: quello che si sente dentro trova finalmente terreno solido su cui crescere',
        'la chimica Terra–Acqua lavora piano ma mette mattoni veri e legami resistenti',
        'intuizione e concretezza si agganciano producendo risultati che durano nel tempo',
        'la sinergia tra Acqua e Terra trasforma un’intesa latente in struttura materiale solida'
      ],
      'Acqua+Fuoco': [
        'l’impatto tra Fuoco e Acqua alza vapore e attrito drammatico tra urgenza d’azione e reazione emotiva',
        'Fuoco e Acqua si scontrano di petto: l’impulso vuole correre, la pancia frena o brucia',
        'la frizione Acqua–Fuoco crea scosse brusche, parole calde e sbalzi tra slancio e suscettibilità',
        'tra Fuoco e Acqua non c’è neutralità: o governi il vapore con freddezza o perdi quota in reazioni di pancia',
        'la tensione tra spinta operativa e carico emotivo genera scintille da raffreddare subito',
        'Fuoco e Acqua entrano in rotta di collisione: l’urgenza di fare sbatte contro ciò che brucia sotto pelle'
      ],
      'Aria+Terra': [
        'lo scontro tra Aria e Terra mette a nudo la frizione secca tra calcolo mentale e resistenza dei fatti materiali',
        'Aria e Terra parlano lingue diverse: la testa corre avanti, la realtà concreta chiede tempi e prove',
        'la tensione Aria–Terra ti obbliga a far quadrare la teoria con ciò che regge davvero sul campo',
        'tra Aria e Terra vince chi smette di discutere in astratto e verifica i conti pezzo per pezzo',
        'il piano mentale si scontra con i vincoli pratici: zero spazio per castelli teorici',
        'Aria taglia ma la Terra pesa: serve tradurre subito l’analisi in numeri e scadenze reali'
      ],
      'Fuoco+Terra': [
        'il Fuoco spinge sull’inerzia della Terra chiedendo disciplina pratica per non bruciare a vuoto',
        'la coppia Fuoco–Terra unisce fame di risultato e fatica concreta: rende se tieni costante il passo',
        'l’energia del Fuoco sblocca la Terra, ma guai a saltare i passaggi pratici pur di far presto',
        'tra spinta ignea e peso materiale serve trazione ordinata, zero strappi teatrali',
        'la volontà spinge contro un terreno denso: avanzamento garantito solo se rispetti i tempi tecnici',
        'Fuoco e Terra lavorano in trazione pesante: meno fumo scenico, più mattoni posati in fila'
      ],
      'Aria+Acqua': [
        'Aria e Acqua incrociano analisi fredda e sottocorrenti sensibili richiedendo lucidità senza irrigidimento',
        'la mescola Aria–Acqua mette a confronto ciò che pensi e ciò che temi davvero sotto pelle',
        'mente ed emozione si toccano senza fondersi del tutto: serve chiarezza onesta, non cinismo difensivo',
        'tra pensiero tagliente e reazione emotiva il vantaggio sta nel nominare i fatti senza farsene travolgere',
        'la lama logica dell’Aria incide la nebbia dell’Acqua portando a galla ciò che restava taciuto',
        'razionalità e percezione si bilanciano se separi i dati verificabili dalle proiezioni emotive'
      ]
    },

    singleLight: [
      '{prefix}, **{c1}** ({el1}) apre un vettore pulito di luce operativa ({open1}), piantando il baricentro della scena su {res1}. La chiave sta tutta in una mossa secca: {lev1}.',
      '{prefix}, **{c1}** ({el1}) parla senza giri di parole: il campo è attivo su {open1} e spinge dritto verso {res1}. Chiudi il cerchio scegliendo di {lev1}, zero esitazioni laterali.',
      '{prefix}, la scena si accende con **{c1}** ({el1}): trazione chiara su {open1}, con esito concreto orientato a {res1}. Non disperdere la spinta — la leva giusta è {lev1}.',
      '{prefix}, basta guardare **{c1}** ({el1}) per leggere il polso del momento: {open1} apre lo spazio utile a {res1}. Per incassare davvero ti serve {lev1}.',
      '{prefix}, il segnale di **{c1}** ({el1}) è netto e privo di ambiguità: domina {open1} e prepara {res1}. Affonda il colpo scegliendo di {lev1}.',
      '{prefix}, **{c1}** ({el1}) mette sul tavolo un margine reale legato a {open1}, con caduta pratica su {res1}. Resta sul binario e applica subito: {lev1}.'
    ],

    singleShadow: [
      '{prefix}, **{c1}** ({el1}) espone subito una polarità d’ombra da governare ({fric1}), inchiodando il nodo critico attorno a {res1}. Qui vince chi riesce a {lev1} invece di forzare il muro.',
      '{prefix}, con **{c1}** ({el1}) emerge attrito scoperto: {fric1} frena il flusso e colora il quadro di {res1}. Non alimentare il cortocircuito; la manovra pulita è {lev1}.',
      '{prefix}, **{c1}** ({el1}) accende una spia gialla secca: sotto la superficie pesa {fric1}, e senza correzione resti agganciato a {res1}. Taglia la tensione scegliendo di {lev1}.',
      '{prefix}, la lettura unica su **{c1}** ({el1}) è asciutta: non è terreno da corsa cieca perché comanda {fric1} in direzione di {res1}. Riporta ordine con {lev1}.',
      '{prefix}, **{c1}** ({el1}) segnala resistenza attiva ({fric1}) che rallenta la chiusura verso {res1}. Invece di spingere di testa, usa la leva: {lev1}.',
      '{prefix}, il nodo mostrato da **{c1}** ({el1}) riguarda {fric1}, con impatto diretto su {res1}. Disinnesca il blocco scegliendo di {lev1}.'
    ],

    double: [
      '{prefix}, la radice parte da **{c1}**, che imposta il terreno su {open1}, mentre {pair12} conducendo l’impatto dritto su **{c2}**, dove {end2}. Il verdetto pratico chiede di {lev2} senza concedere spazio a mosse dispersive.',
      '{prefix}, l’innesco nasce con **{c1}** ({open1}); poi {pair12} spostando il peso su **{c2}**, che porta in primo piano {end2}. Qui si chiude bene solo scegliendo di {lev2}.',
      '{prefix}, **{c1}** fissa il punto di partenza su {open1}, ma il passaggio verso **{c2}** cambia passo perché {pair12}, fissando la prova concreta su {end2}. La risposta operativa è secca: {lev2}.',
      '{prefix}, prima si muove **{c1}** con {open1}; subito dopo {pair12} scaricando la traiettoria su **{c2}**, dove resta sul tavolo {end2}. Per raddrizzare o consolidare la mossa devi {lev2}.',
      '{prefix}, tra la base di **{c1}** ({open1}) e il punto di arrivo di **{c2}** si attiva una dinamica precisa: {pair12}, così da mettere a fuoco {end2}. Regola pratica: {lev2}.',
      '{prefix}, il movimento parte da **{c1}** ({open1}) e scarica tutta la tensione su **{c2}**: qui {pair12} e mette al centro {end2}. La mossa vincente consiste nel {lev2}.'
    ],

    triple: [
      '{prefix}, l’innesco nasce con **{c1}**, che fissa la causa reale su {open1}, ma {pair12} quando entra in gioco **{c2}**, portando al centro della scena {mid2}. Nella transizione finale {pair23} fino al punto di caduta governato da **{c3}**, che sigilla la traiettoria su {end3}. La manovra concreta si chiude a tuo vantaggio nel momento esatto in cui scegli di {lev3}.',
      '{prefix}, la catena parte da **{c1}** ({open1}) e accelera o sbatte contro **{c2}**, perché {pair12}, accendendo {mid2}. Da lì {pair23} spingendo tutto verso **{c3}**: è qui che la partita si pesa davvero su {end3}. Il colpo pulito consiste nel {lev3}, tagliando il resto.',
      '{prefix}, alla radice c’è **{c1}**, segno netto di {open1}. Il movimento prende corpo con **{c2}** — dove {pair12} e mette in primo piano {mid2} — prima che il quadro arrivi al nodo finale di **{c3}**: qui {pair23}, lasciandoti in mano {end3}. Per non buttare via il margine devi {lev3}.',
      '{prefix}, tutto si apre sulla spinta di **{c1}** ({open1}), ma la vera prova passa per **{c2}**, poiché {pair12} e carica la scena di {mid2}. Nell’ultimo tratto {pair23} conducendo al verdetto di **{c3}**, che cristallizza {end3}. Non girarci intorno: adesso serve {lev3}.',
      '{prefix}, prima si impianta **{c1}** con {open1}; in mezzo si infila **{c2}** a spostare gli equilibri su {mid2} ({pair12}). La chiusura cade su **{c3}**, dove {pair23} e definisce {end3}. La mossa intelligente è una sola: {lev3}.',
      '{prefix}, leggendo il filo da sinistra a destra, **{c1}** accende la causa ({open1}), **{c2}** diventa lo snodo attivo ({mid2}, mentre {pair12}) e **{c3}** mette il timbro finale su {end3} ({pair23}). A bocce ferme decide chi sa {lev3}.',
      '{prefix}, la sequenza non lascia dubbi: **{c1}** imposta il quadro ({open1}), **{c2}** sposta l’asse su {mid2} ({pair12}) e **{c3}** chiude il cerchio su {end3} ({pair23}). Taglia ogni dispersione e punta su {lev3}.'
    ],

    timing: {
      blocked: [
        'Stallo operativo o rinvio cronico oltre 6 mesi finché non cambia l’assetto attuale.',
        'Blocco netto dei tempi: nessun sblocco prima di 6 mesi senza un taglio radicale sul nodo.',
        'Tempi morti e resistenza attiva: orizzonte oltre i 6 mesi se mantieni la posizione presente.',
        'Paralisi operativa: finestra bloccata oltre 6 mesi finché non rimuovi la zavorra dominante.'
      ],
      suspended: [
        'Stallo operativo oltre 6 mesi finché non sciogli il blocco centrale.',
        'Tempi congelati oltre i 6 mesi: serve una rottura netta per riaprire la finestra.',
        'Rinvio strutturale oltre 6 mesi finché l’assetto non viene ribaltato.',
        'Blocco attivo oltre 6 mesi: forzare ora produce solo attrito a vuoto.'
      ],
      flash: [
        'Scatto rapido entro 3-12 giorni, con assestamento operativo nelle 2 settimane successive.',
        'Finestra ravvicinata e nervosa: impatto concreto in 4-10 giorni, poi consolidamento rapido.',
        'Accelerazione netta nel giro di 1-2 settimane: chi resta fermo viene superato dai fatti.',
        'Impatto immediato tra 48 ore e 10 giorni: finestra stretta che premia chi agisce subito.'
      ],
      fast: [
        'Movimenti rapidi e svolta netta entro 7-21 giorni.',
        'Cadenza veloce: i nodi si sciolgono o si rompono nell’arco di 1-3 settimane.',
        'Finestra agile di 10-20 giorni, buona per chiarimenti e prese di posizione secche.',
        'Evoluzione visibile entro 2-3 settimane senza lunghe attese preliminari.'
      ],
      progressive: [
        'Sviluppo progressivo entro 2-4 settimane, con consolidamento pratico nel mese successivo.',
        'Traiettoria regolare: primi segnali tangibili in 15-30 giorni e tenuta stabile a seguire.',
        'Crescita a gradini su 2-5 settimane: premi costanti, zero scorciatoie.',
        'Avanzamento graduale nell’arco di 3-5 settimane con verifiche intermedie.'
      ],
      slow: [
        'Maturazione medio-lenta distribuita su 4-8 settimane; forzare i tempi adesso genera solo attrito.',
        'Ciclo paziente di 1-2 mesi: serve lasciar sedimentare mosse e reazioni prima di stringere.',
        'Tempo di assestamento medio lungo (4-8 settimane), adatto a consolidare invece che correre.',
        'Ritmo cadenzato su 5-8 settimane: risultati solidi solo rispettando la sequenza.'
      ],
      seasonal: [
        'Ciclo emotivo o stagionale lento: tra 2 e 5 mesi per la maturazione completa.',
        'Orizzonte solido e graduale: i frutti veri maturano tra 8 e 12 settimane.',
        'Costruzione di fondo su 2-3 mesi: poca scena immediata, molta sostanza a regime.',
        'Ciclo lungo trimestrale (9-12 settimane): radicamento progressivo su base concreta.'
      ]
    },

    energy: {
      high: [
        'Spinta alta — energia pulita e traiettoria aperta; affronta subito il nodo decisivo e fissa confini scritti mentre hai trazione.',
        'Spinta alta — riserva lucida e motore in temperatura; attacca la pratica più pesante senza rimandare a domani.',
        'Spinta alta — buona tenuta nervosa e direzione chiara; sfrutta la finestra per trattare o chiudere accordi chiave.',
        'Spinta alta — campo libero da zavorre pesanti; porta a casa il risultato principale e poi gestisci il resto.',
        'Spinta alta — massima resa cognitiva e operativa; concentrati sul bersaglio primario evitando dispersioni.'
      ],
      mid: [
        'Regime controllato — tenuta discreta ma attriti laterali attivi; consolida l’ordinario, chiudi le falle e non aprire fronti superflui.',
        'Regime controllato — carburante sufficiente per avanzare con metodo, vietati strappi inutili o promesse affrettate.',
        'Regime controllato — tieni un passo costante, rifinisci i dettagli e lascia fuori dalla porta le distrazioni esterne.',
        'Regime controllato — buona stabilità se dosi le energie: una priorità vera per volta senza bruciare il serbatoio.',
        'Regime controllato — avanza per blocchi ordinati e verifica ogni passaggio prima di impegnare risorse.'
      ],
      low: [
        'Scarico e recupero — sistema sotto pressione o bloccato; taglia il superfluo, rimanda forzature irreversibili e ripristina margine vitale.',
        'Scarico e recupero — batteria in riserva; smaltisci solo micro-attività leggere e proteggi sonno, nervi e attenzione.',
        'Scarico e recupero — troppe frizioni simultanee; frena gli scontri non urgenti e ripulisci il carico prima di spingere ancora.',
        'Scarico e recupero — giornata da manutenzione, non da assalto: riduci il rumore e rimetti ordine nelle riserve.',
        'Scarico e recupero — stop ai carichi pesanti non indispensabili; recupera lucidità prima di riaprire il tavolo.'
      ]
    }
  };

  /* ==========================================================================
     2. LETTURE DEL GIORNO / ANNO / REGISTRO (STILE NESC)
     ========================================================================== */
  const DAY = {
    debtPersonal: [
      '⚠️ {name}, suona la tua mina personale sul {where}: {hit}',
      '⚠️ Occhio {name}, oggi si riaccende proprio il tuo debito storico sul {where}: {hit}',
      '⚠️ Allarme rosso sul {where}, {name}: torna a galla il nodo che conosci già bene. {hit}',
      '⚠️ {name}, giornata ad alta vigilanza sul {where}: il tuo debito personale chiede disciplina secca. {hit}',
      '⚠️ Semaforo rosso personale sul {where}, {name}: qui il registro non concede sconti né scorciatoie. {hit}'
    ],
    debtOther: [
      '⚠️ {hit}',
      '⚠️ Frizione attiva nel calendario: {hit}',
      '⚠️ Oggi gira un conto karmico esterno: {hit}',
      '⚠️ Campo sotto pressione karmica esterna: {hit}'
    ],
    missingHit: [
      'Il giorno personale {pd} picchia dritto sulla tua lezione mancante {s}: {txt}',
      'Oggi il calendario tocca uno dei tuoi nervi scoperti: il {pd} attiva la lezione mancante {s}. {txt}',
      'Terreno d’esame: il giorno {pd} va a schiantarsi sulla tua casella vuota {s}. {txt}',
      'Attrito mirato sul {pd}: nel tuo nome il {s} manca, quindi qui serve testa fredda. {txt}',
      'Giornata di verifica sul {pd}: tocca esattamente la frequenza {s} assente nel tuo registro. {txt}'
    ],
    clashFastSlow: [
      'Scontro tra fuori e dentro: il mondo spinge col {ud}, ma il tuo giorno personale {pd} ti impone freno e verifica. Se corri dietro alla fretta altrui, vai fuori strada.',
      'Velocità opposte: fuori domina la spinta del {ud}, dentro il tuo {pd} chiede misura e controllo. Non farti trascinare dal caos degli altri.',
      'Attrito di ritmo: la giornata universale {ud} accelera, il tuo numero personale {pd} rallenta per farti vedere meglio i dettagli. Usa il freno, non l’acceleratore.',
      'Asse sfasato: fuori tutti corrono sul {ud}, mentre il tuo {pd} premia chi osserva, controlla i conti e aspetta il varco pulito.'
    ],
    clashSlowFast: [
      'Tu hai spinta da giorno {pd}, ma fuori domina il {ud}: gente lenta, attese e porte gommose. Muoviti sui fatti tuoi senza aspettare sponde.',
      'Energia personale alta ({pd}) contro un clima esterno frenato ({ud}): inutile bussare due volte alle porte chiuse, avanza sul tuo perimetro.',
      'Mentre il mondo mastica piano sul {ud}, tu hai motore sul {pd}. Taglia la dipendenza dai tempi altrui e porta avanti la tua fetta.',
      'Motore personale acceso sul {pd} in mezzo a un ambiente lento ({ud}): spingi sui compiti autonomi invece di incastrarti nelle attese.'
    ],
    doubleFreq: [
      'Giorno universale e giorno personale coincidono sul {s}: frequenza raddoppiata, niente mezze misure.',
      'Doppio colpo sul {s}: fuori e dentro battono sullo stesso tamburo, quindi ogni mossa pesa il doppio.',
      'Risonanza piena sul numero {s}: quello che funziona oggi spinge forte, quello che scricchiola si rompe subito.',
      'Allineamento diretto sul {s} tra calendario collettivo e ciclo personale: amplificazione totale su questo terreno.'
    ],
    noDirectHit: [
      'Nessun impatto diretto sui tuoi buchi anagrafici; l’attrito del giorno {pd} sta qui: {risk}',
      'Oggi il calendario non morde le tue lezioni mancanti, ma sorveglia comunque il vizio del {pd}: {risk}',
      'Struttura personale relativamente pulita oggi: il vero rischio del {pd} resta {risk}',
      'Nessuna mina anagrafica scoperta oggi; tieni gli occhi aperti solo sulla trappola tipica del {pd}: {risk}'
    ],
    homeTerrain: [
      'Terreno di casa: il {pd} parla la stessa lingua del tuo Cammino di vita. Qui hai presa concreta.',
      'Frequenza familiare: col {pd} in asse col tuo Cammino di nascita, ti muovi con piedi piantati e lucidità naturale.',
      'Sponda piena: il numero {pd} rispecchia la tua ossatura di base, ottimo momento per costruire sul serio.',
      'Vento in poppa strutturale: il {pd} risuona con la tua matrice primaria, zero dispersioni.'
    ],
    pinnacleAlign: [
      'Allineamento col tuo Picco attuale {p}: quello che chiudi oggi regge nel tempo.',
      'In sintonia col Picco {p} che stai attraversando: una mossa ben fatta oggi vale più del solito.',
      'Il giorno si aggancia al tuo Picco di vita {p}: consolida ora i risultati che vuoi duraturi.',
      'Trampolino sul Picco {p}: ogni passo concreto fatto oggi costruisce struttura stabile.'
    ],
    debt167Warn: [
      'Col debito 16/7 nel registro, ti fai male appena irrigidisci il collo per salvare l’immagine invece di guardare la realtà nuda.',
      'Il tuo 16/7 punisce le pose d’orgoglio: se reciti la parte dell’intoccabile, il terreno si apre sotto i piedi.',
      'Attento alla trappola del 16/7: difendere una facciata rigida costa molto più che ammettere un limite subito.',
      'Con il 16/7 attivo, ogni testardaggine d’ego diventa un bersaglio facile: restare lucidi e flessibili disinnesca la Torre.'
    ]
  };

  /* ==========================================================================
     3. CROCE CELTICA A 10 CARTE (Muro Tagliafuoco)
     ========================================================================== */
  const CELTIC = {
    heartOpeners: [
      'Al centro del tavolo la questione si pianta su {c1}, che fotografa il presente senza filtri: {o1}.',
      'Il baricentro della stesa batte su {c1}: oggi la scena reale gira attorno a {o1}.',
      'Partendo dal cuore del problema, {c1} mette subito in chiaro lo stato attuale: {o1}.',
      'Senza giri di parole, il presente è governato da {c1}, dove emerge {o1}.',
      'Il nucleo immediato della situazione porta la firma di {c1}: {o1}.'
    ],
    crossConnectors: [
      'A mettersi di traverso direttamente sul baricentro c’è però {c2}, ed è qui il vero nodo d’attrito immediato: {f2}.',
      'Lo scontro frontale lo accende {c2}, che incrocia il presente portando {f2}.',
      'A complicare o sfidare la postura di partenza entra {c2}: lì brucia {f2}.',
      'Il vero ostacolo sul tavolo porta la firma di {c2}, ovvero {f2}.',
      'Sul baricentro pesa l’incrocio diretto di {c2}, che introduce {f2}.'
    ],
    rootBridges: [
      'Sotto la superficie, dove spesso non si guarda, la radice vera della dinamica è governata da {c3} ({o3}), figlia diretta di ciò che ti stai lasciando alle spalle nel passato recente con {c4} ({r4}).',
      'Scavando sotto la crosta, tutto poggia su {c3} ({o3}), alimentata dalle scorie o dai risultati lasciati dal passaggio recente di {c4} ({r4}).',
      'Il motore nascosto sta in {c3} ({o3}), che raccoglie l’eredità immediata di {c4} ({r4}).',
      'Alle spalle del presente operano in profondità {c3} ({o3}) e la coda recente di {c4} ({r4}).'
    ],
    envBridges: [
      'Dall’altra parte del tavolo, l’ambiente e le persone coinvolte rispondono con {c8}: fuori trovi {o8}, con il rischio concreto di {f8}.',
      'Sul fronte esterno, chi hai davanti si muove secondo {c8} — {o8} — tenendo acceso il nodo di {f8}.',
      'Il contesto intorno a te porta l’impronta di {c8}: l’aria esterna dice {o8}, ma va sorvegliato {f8}.',
      'Fuori dal tuo perimetro, la controparte reagisce attraverso {c8} ({o8}), esponendo il fianco su {f8}.'
    ],
    outcomeLight: [
      'Il punto di caduta su {c10} parla chiaro: {r10}. La traiettoria che parte dal nodo tra {c1} e {c2} e passa per l’ingresso ravvicinato di {c6} porta verso questo sbocco concreto, a patto di reggere l’impatto con l’ambiente mostrato da {c8}.',
      'In cima all’asta, {c10} indica un esito leggibile e tangibile: {r10}. Se tieni la barra dritta tra la spinta di {c6} e il contesto di {c8}, porti a casa il punto senza sbandare.',
      'La chiusura si condensa in {c10}, orientando l’intera stesa su {r10}. Il margine per riuscirci esiste davvero, purché non ignori il peso pratico di {c2}.',
      'L’approdo finale su {c10} conferma {r10}: la strada è percorribile se governi con lucidità il passaggio ravvicinato di {c6}.'
    ],
    outcomeShadow: [
      'Con {c10} in polarità d’ombra al vertice dell’asta, se le forze continuano a muoversi sugli attuali binari senza correzioni la traiettoria va a impattare su {s10}. Non è una condanna scritta nella pietra, ma il segnale netto che l’attrito centrale di {c2} e la postura di {c7} stanno frenando o distorcendo la chiusura.',
      'L’esito segnato da {c10} rovesciata accende un avviso secco: insistendo così si scivola verso {s10}. Per ribaltare il finale serve correggere subito {c7} e tagliare l’attrito di {c2}.',
      'In chiusura {c10} in ombra mostra dove il sistema rischia di incepparsi: {s10}. Qui non basta aspettare che passi, va cambiata la postura prima dell’impatto.',
      'La caduta su {c10} rovesciata avverte che l’attuale inerzia porta verso {s10}: serve una correzione di rotta immediata su {c7}.'
    ]
  };

  /* ==========================================================================
     4. CONSIGLIO DEGLI ESPERTI (PIÙ PROSPETTIVE)
     ========================================================================== */
  const PANEL = {
    operatorNo: [
      "Sulla carta suona bene, ma l'Oracolo mostra un terreno pieno di attrito operativo su {domain}. Se parti adesso a testa bassa ti incastri nell'esecuzione al primo imprevisto: ferma le macchine finché non hai i passaggi tecnici blindati.",
      "Dal lato pratico non ci siamo ancora: troppe variabili scoperte su {domain}. Manca la sequenza minima per eseguire senza spaccarti i denti a metà percorso.",
      "Te lo dico da chi fa le cose sul campo: in questa configurazione l'attrito operativo ti mangia il doppio del tempo previsto. Prima metti in fila i passaggi, poi dai gas.",
      "Sul piano esecutivo ci sono ancora troppi colli di bottiglia aperti su {domain}: partire ora significa rallentare a metà strada."
    ],
    operatorGo: [
      "L'operazione è fattibile sul campo, ma solo se smetti di improvvisare e concentri l'esecuzione attorno a {bestDate}. Spezza la mossa in un singolo passo verificabile{avoidClause}.",
      "Si può eseguire, ma con disciplina chirurgica: punta su {bestDate}, riduci la manovra all'osso e non aprire fronti paralleli{avoidClause}.",
      "Sul piano pratico la porta è apribile. Prepara tutto prima di {bestDate} ed esegui un blocco concreto per volta senza fare salti al buio{avoidClause}.",
      "Esecuzione possibile se tagli gli orpelli: usa la finestra del {bestDate} per chiudere il primo tassello verificabile{avoidClause}."
    ],
    skepticNo: [
      "Tutti guardano a cosa puoi vincere, io guardo a quanto ti costa se l'Oracolo ha ragione sugli attriti.{debtWarn} Alle condizioni attuali il rischio di scoprire il fianco supera il guadagno: per me è no finché non hai una via d'uscita scritta.",
      "Troppa fiducia e pochi freni di sicurezza.{debtWarn} Se una sola ipotesi salta su {domain}, paghi il conto pieno: meglio fermarsi qui e chiedere prove vere.",
      "Non compro lo scenario ottimista.{debtWarn} Il lato negativo è sproporzionato rispetto al beneficio immediato: senza paracadute, voto contrario.",
      "Il margine d'errore è troppo stretto.{debtWarn} Prima di esporre risorse su {domain}, voglio vedere coperture scritte e un piano B reale."
    ],
    skepticCond: [
      "Non mi fido dell'entusiasmo facile: anche con semaforo verde, il punto cieco resta scoperto.{debtWarn} Approvo solo se metti un tetto massimo alle perdite prima ancora di sederti al tavolo.",
      "Si può tentare, ma non a occhi chiusi.{debtWarn} Metti per iscritto il punto di arresto: se i fatti non tornano subito, esci senza ostinazione.",
      "Via libera solo con cintura allacciata.{debtWarn} Fissa un limite massimo di esposizione prima di muovere il primo passo."
    ],
    visionary: [
      "Stai ragionando troppo in piccolo, come se dovessi solo sopravvivere alla settimana prossima. L'incrocio dell'Oracolo su {domain} apre una leva che nei prossimi 2-3 anni ti cambia posizione: usa la finestra del {bestDate} per prenderti spazio strategico invece di giocare in difesa.",
      "Se aspetti condizioni perfette non parti mai. Questa mossa su {domain} ti sblocca un livello superiore di controllo: muoviti attorno a {bestDate} prima che lo spazio si richiuda.",
      "La vera perdita qui non è il piccolo attrito del breve periodo, ma restare fermo mentre la finestra su {domain} è viva. Punta al salto di scala sfruttando il {bestDate}.",
      "Non farti intrappolare dal rumore di giornata: su {domain} si intravede una leva rara. Punta alla finestra del {bestDate} per allargare il tuo spazio."
    ],
    customer: [
      "Ti sei chiesto cosa vuole davvero chi hai dall'altra parte del tavolo o stai ascoltando solo la tua urgenza? Nelle dinamiche su {domain} la controparte compra chiarezza e affidabilità, non pressione: verifica l'interesse reale con una domanda secca prima di impegnarti.",
      "Smetti per un minuto di guardare solo il tuo lato della scrivania. Su {domain} decide se l'altro percepisce valore concreto e fiducia pulita: testa la reazione reale prima di forzare la chiusura.",
      "Le persone non firmano perché spingi tu, ma perché si sentono coperte. Chiedi conferma esplicita sulle priorità della controparte e misura se i fatti seguono le parole.",
      "Verifica cosa muove davvero l'interlocutore su {domain}: se non vedi reciprocità concreta, stai spingendo da solo."
    ],
    financeNo: [
      "Mostrami i numeri veri: tra tempo bruciato, energia mentale e rischio di stallo segnalato dall'Oracolo, oggi il ritorno sull'investimento non ripaga l'esposizione. Proteggi cassa e margini, non muovere un euro finché il quadro non si pulisce.",
      "I conti non reggono: alto costo di attrito, rendimento incerto. Adesso la mossa finanziariamente lucida è conservare liquidità e aspettare un ingresso pulito.",
      "Rapporto rischio/rendimento sfavorevole: congela le uscite e non immobilizzare capitale finché i margini non sono garantiti."
    ],
    financeGo: [
      "I conti possono tornare solo se proteggi il margine e non svendi le tue condizioni pur di chiudere in fretta. Muoviti su {bestDate} fissando cifre e scadenze nette in anticipo: se i numeri non reggono nero su bianco, ci si alza dal tavolo.",
      "Sostenibile solo a costi controllati e ROI misurabile. Definisci budget, tetto di rischio e scadenza di ritorno prima del {bestDate}: zero spese sull'onda dell'entusiasmo.",
      "Ok ai numeri ma con disciplina ferrea: chiudi su {bestDate} solo con pagamenti e scadenze tracciati nero su bianco."
    ],
    legal: [
      "Le strette di mano e le promesse verbali su {domain} valgono zero quando l'aria gira. Procedi esclusivamente con clausole scritte, responsabilità delimitate e nessuna firma nei giorni segnati in rosso dall'Oracolo{avoidShort}.",
      "Metti un muro legale prima di esporti: tutto ciò che non è scritto non esiste. Verifica penali, tempi di recesso e condizioni chiare prima di qualunque ok{avoidShort}."
    ],
    pragmatist: [
      "Inutile paralizzarsi tra massimi sistemi: fai un test piccolo, reversibile e a costo quasi zero il {bestDate}. Se la porta si apre allarghi il passo, se trovi muro hai speso pochissimo e hai il dato reale in mano.",
      "Riduci la scelta a un esperimento rapido su {bestDate}: poco rischio, risposta immediata della realtà e zero drammi inutili."
    ],
    customDefault: [
      "Valutando dal punto di vista di {role}, i segnali dell'Oracolo su {domain} impongono una scelta netta senza mezze misure. Sfrutta la finestra di trazione ({bestDate}) solo tenendo sotto controllo stretto i rischi evidenziati nel tuo registro.",
      "Dalla lente di {role}, questa decisione su {domain} richiede pragmatismo: avanza sulla finestra del {bestDate} solo con metriche chiare e punti di verifica precisi."
    ],
    consensusMixed: [
      "Il Consiglio raccomanda di procedere con una mossa mirata e controllata (puntando sulla finestra attorno a {bestDate}), ma rifiuta qualsiasi passo al buio senza garanzie preliminari.",
      "Via libera condizionato: sfrutta la trazione di {bestDate} con una mossa circoscritta, proteggendoti prima dagli attriti evidenziati dai contrari."
    ],
    consensusNo: [
      "Il Consiglio frena l'operazione alle condizioni attuali: troppi attriti tra carte e calendario, serve mettere in sicurezza i punti scoperti prima di esporsi.",
      "Maggioranza per lo stop tattico: non forzare il passo ora, riduci il rischio e ripresenta la mossa a quadro più pulito."
    ],
    consensusYes: [
      "Raro accordo unanime a procedere — o la strada indicata dall'Oracolo è nettamente quella giusta, oppure stai sottovalutando un angolo cieco esterno.",
      "Consenso pieno sul tavolo — controlla comunque un'ultima volta eventuali ipotesi date per scontate prima di schiacciare sull'acceleratore."
    ]
  };

  /* ==========================================================================
     5. VARIANTI LESSICALI ESTESE PER I 22 ARCANI MAGGIORI
     ========================================================================== */
  const CARD_VARIANTS = {
    M00: {
      open: ['partenza a foglio bianco, zero paracadute ma massima libertà', 'inizio fuori dagli schemi, senza garanzie scritte né catene', 'salto lucido nel nuovo terreno prima che gli altri capiscano il gioco'],
      lever: ['muoverti leggero senza difendere ruoli vecchi', 'sfruttare l’imprevedibilità come vantaggio tattico']
    },
    M01: {
      open: ['tutti gli strumenti sono già sul tavolo, devi solo impugnarli', 'hai iniziativa, tecnica e voce per dettare l’avvio', 'condizione favorevole per aprire la partita alle tue regole'],
      lever: ['iniziare subito con le risorse già disponibili invece di rimandare', 'trasformare un’idea in un primo gesto verificabile']
    },
    M02: {
      open: ['carte coperte, attesa vigile e dati ancora sotto la superficie', 'momento di osservazione silenziosa senza scoprire la mano', 'informazioni non ancora dichiarate che pesano più di ciò che vedi'],
      lever: ['ascoltare in silenzio e raccogliere prove prima di parlare', 'tenere riservate le tue mosse finché il quadro si apre']
    },
    M03: {
      open: ['terreno fertile, produzione viva e dialogo fluido che porta frutti', 'espansione naturale delle risorse quando nutri ciò che funziona', 'chiarezza comunicativa e crescita concreta sul piano pratico'],
      lever: ['coltivare la pista più produttiva senza disperdere energie', 'usare la parola chiara per far avanzare l’accordo']
    },
    M04: {
      open: ['confini netti, struttura rigida e comando diretto della posizione', 'terreno che premia regole chiare, metodo e presidio concreto', 'assetto stabile costruito su disciplina e controllo dei passaggi'],
      lever: ['mettere regole e scadenze nero su bianco senza cedere sulla forma', 'difendere il perimetro con fermezza fredda']
    },
    M05: {
      open: ['canale ufficiale, patto regolato e mediazione istituzionale', 'cornice formale che richiede rispetto delle procedure', 'accordo legittimato da regole condivise e garanzie terze'],
      lever: ['appoggiarti a regole formali e accordi trasparenti', 'usare un mediatore autorevole per sbloccare lo stallo']
    },
    M06: {
      open: ['bivio netto che impone di scegliere un solo campo con coerenza', 'alleanza da definire senza tenere il piede in due scarpe', 'decisione di campo che separa ciò che vuoi da ciò che trascini'],
      lever: ['tagliare l’ambiguità e schierarti su un’unica opzione', 'chiarire subito i termini del patto con l’altra parte']
    },
    M07: {
      open: ['spinta frontale decisa e marcia innestata verso l’obiettivo', 'volontà compatta che forza lo stallo e prende terreno', 'direzione netta: vince chi tiene le redini dritte senza sbandare'],
      lever: ['allineare tutte le risorse su un unico bersaglio alla volta', 'mantenere velocità costante senza litigare coi lati']
    },
    M08: {
      open: ['alta pressione governata con nervi freddi e zero reazioni scomposte', 'prova di tenuta dove vince la fermezza calma sopra la rabbia', 'energia forte da domare con lucidità invece che con la forza bruta'],
      lever: ['reggere l’urto senza scattare di nervi', 'usare disciplina calma per disinnescare la provocazione']
    },
    M09: {
      open: ['verifica lenta, ritiro utile dal rumore e luce accesa sul dettaglio', 'tempo di analisi autonoma senza ascoltare il coro esterno', 'pausa lucida che serve a capire dove poggiano davvero i piedi'],
      lever: ['rallentare quel tanto che basta per verificare ogni dato da solo', 'staccare il rumore esterno e riflettere con freddezza']
    },
    M10: {
      open: ['cambio di vento già in corso, finestra mobile che premia chi è pronto', 'giro di ciclo che rimette in movimento ciò che era fermo', 'fase di transizione veloce dove le vecchie certezze scorrono'],
      lever: ['cogliere il momento giusto senza pretendere che tutto resti immobile', 'adattarti al giro nuovo prima di restarci sotto']
    },
    M11: {
      open: ['conti sul tavolo, cause ed effetti pesati al millimetro', 'giudizio freddo basato solo su fatti dimostrabili e impegni presi', 'clausole, equilibri e responsabilità che chiedono simmetria reale'],
      lever: ['mettere sul tavolo solo fatti documentati e cifre chiare', 'pretendere patti proporzionati senza zone grigie']
    },
    M12: {
      open: ['fermo macchina utile a ribaltare il punto di vista', 'sospensione forzata che impedisce di muoversi al buio', 'pausa strategica per lasciare che sia l’altro a scoprire il gioco'],
      lever: ['smettere di tirare la corda e osservare da un’angolazione opposta', 'comprare tempo invece di forzare una risposta acerba']
    },
    M13: {
      open: ['chiusura netta di un ciclo già esaurito, taglio senza anestesia', 'fine necessaria di un assetto vecchio per liberare spazio vivo', 'svolta irreversibile che archivia ciò che non regge più'],
      lever: ['chiudere definitivamente ciò che è finito invece di rattopparlo', 'accettare il taglio rapido per ripartire pulito']
    },
    M14: {
      open: ['dosaggio calibrato, ricomposizione paziente e misura negli scambi', 'equilibrio progressivo ottenuto evitando estremi e strappi', 'sintesi graduale che armonizza tempi diversi senza forzature'],
      lever: ['calibrare concessioni e tempi con il contagocce', 'mantenere sangue freddo e continuità senza strappi']
    },
    M15: {
      open: ['interessi materiali forti, vincoli stretti e leve di potere scoperte', 'presa concreta sul tavolo ma con un prezzo o guinzaglio da sorvegliare', 'magnetismo intenso che mette a nudo dipendenze e tornaconti'],
      lever: ['individuare chi tiene il guinzaglio e rovesciare la leva', 'non cedere a ricatti impliciti o fame di risultato immediato']
    },
    M16: {
      open: ['rottura brusca di ciò che si reggeva su tensioni o facciate rigide', 'scossa improvvisa che butta giù la sovrastruttura e mostra l’osso', 'imprevisto diretto che costringe a ricostruire su base vera'],
      lever: ['lasciar crollare ciò che era già crepato per salvare le fondamenta', 'guardare in faccia la verità nuda senza salvare l’apparenza']
    },
    M17: {
      open: ['trasparenza piena, direzione limpida e respiro lungo sul progetto', 'campo risanato dove la chiarezza apre prospettive durature', 'fiducia lucida ancorata a una rotta pulita e verificabile'],
      lever: ['puntare sulla trasparenza totale e su una visione a medio raggio', 'seguire la rotta chiara senza farsi sporcare dal rumore']
    },
    M18: {
      open: ['visibilità ridotta, non detti e percezioni che vanno filtrate', 'clima ambiguo dove immaginazione e realtà tendono a mescolarsi', 'zona d’ombra che sconsiglia mosse definitive al buio'],
      lever: ['pretendere prove concrete prima di firmare o credere alle impressioni', 'muoverti piano finché la nebbia non si alza']
    },
    M19: {
      open: ['piena luce, chiarezza scoperta e intesa leggibile davanti a tutti', 'slancio vitale pulito e terreno finalmente privo di ombre', 'situazione trasparente dove la verità gioca a tuo favore'],
      lever: ['portare tutto allo scoperto senza lasciare angoli nascosti', 'capitalizzare la chiarezza attuale per consolidare il risultato']
    },
    M20: {
      open: ['chiamata decisiva, verità che affiora e verdetto che sblocca lo stallo', 'resa dei conti liberatoria che chiude i sospesi del passato', 'svolta netta che impone una risposta immediata e definitiva'],
      lever: ['rispondere subito alla chiamata chiudendo il conto col passato', 'prendere posizione netta davanti alla verità emersa']
    },
    M21: {
      open: ['chiusura piena di un ciclo maturo e risultato consolidato', 'sintesi riuscita di tutti i pezzi messi in moto fin qui', 'traguardo solido che ti lascia libero di aprire il capitolo successivo'],
      lever: ['incassare e sigillare il risultato senza riaprire tavoli già chiusi', 'chiudere l’ultimo miglio con ordine']
    }
  };


  /* ==========================================================================
     ESPANSIONE MASSIVA DIZIONARIO (+450 VARIANTI ADDIZIONALI)
     ========================================================================== */
  const EXTRA_PACK = {
    BALLISTIC: {
      domainOpeners: {
        soldi: [
          'Guardando i numeri freddi del portafoglio e i ritorni reali',
          'Sul tavolo concreto delle entrate, dei margini e dei costi fissi',
          'Dove contano solo i bonifici incassati e le spese tagliate',
          'Nel bilancio asciutto tra rischio economico e guadagno netto',
          'Senza fumo negli occhi sui conti, pesando solo cassa e garanzie',
          'Sul terreno materiale dove ogni firma sposta soldi veri'
        ],
        lavoro: [
          'Sulla scrivania operativa tra consegne, priorità e rapporti di forza',
          'Nel concreto del cantiere lavorativo, dove contano fatti e scadenze',
          'Guardando alla tenuta reale del progetto e a chi esegue davvero',
          'Sul piano pratico del lavoro, tagliando via riunioni e chiacchiere',
          'Dove si misurano risultati tangibili, ruoli chiari e disciplina',
          'Nel vivo dell’esecuzione quotidiana, tra carichi reali e colli di bottiglia'
        ],
        salute: [
          'Misurando la riserva vitale, la tenuta del sistema nervoso e il recupero',
          'Sul piano funzionale della carica fisica, dello stress e del riposo',
          'Guardando al consumo energetico reale prima di andare in riserva',
          'Nel rapporto diretto tra carico sostenuto e capacità di scarico',
          'Osservando il ritmo biologico, la lucidità mentale e la tenuta fisica',
          'Dove il corpo e i nervi chiedono equilibrio tra spinta e recupero'
        ],
        sesso: [
          'Sul piano scoperto dell’attrazione fisica, della presenza e dell’intesa',
          'Nella dinamica diretta del desiderio, senza filtri né giri di parole',
          'Dove parlano chimica corporea, slancio reciproco e confini chiari',
          'Nel contatto reale tra istinto, tensione magnetica e complicità',
          'Senza maschere razionali, osservando la presa fisica ed emotiva',
          'Nella scossa autentica tra desiderio dichiarato e presenza al tavolo'
        ],
        decisione: [
          'Davanti alla scelta secca che non permette più di tenere il piede in due scarpe',
          'Sul punto di snodo dove ogni rinvio aumenta il costo dell’indecisione',
          'Guardando ai fatti nudi per scegliere un solo binario e reggerlo',
          'Nel perimetro concreto delle conseguenze pratiche della tua mossa',
          'Tagliando via gli alibi per fissare una direzione netta e verificabile',
          'Dove conta solo la mossa che sposta davvero gli equilibri sul campo'
        ]
      },
      questionBridges: [
        'Entrando a gamba tesa su "{q}", {domLower}',
        'Rispondendo al millimetro a "{q}", {domLower}',
        'Mettendo sotto la lente il quesito "{q}", {domLower}',
        'Senza girarci intorno su "{q}", {domLower}',
        'Andando dritto all’osso di "{q}", {domLower}',
        'Guardando in faccia la domanda "{q}", {domLower}'
      ],
      singleLight: [
        '{prefix}, **{c1}** ({el1}) accende luce piena su {open1}, portando l’ago della bilancia verso {res1}. La mossa pulita è {lev1}.',
        '{prefix}, con **{c1}** ({el1}) hai strada aperta su {open1} e trazione diretta verso {res1}. Chiudi il punto scegliendo di {lev1}.',
        '{prefix}, **{c1}** ({el1}) conferma margine operativo su {open1}, con ricaduta concreta su {res1}. Non esitare: {lev1}.',
        '{prefix}, il responso di **{c1}** ({el1}) è limpido: domina {open1} e prepara {res1}. Affonda subito su {lev1}.'
      ],
      singleShadow: [
        '{prefix}, **{c1}** ({el1}) mette in guardia su {fric1}, trascinando il quadro verso {res1}. Raddrizza il tiro scegliendo di {lev1}.',
        '{prefix}, sotto **{c1}** ({el1}) cova attrito scoperto ({fric1}) che frena {res1}. Invece di forzare, applica: {lev1}.',
        '{prefix}, **{c1}** ({el1}) segnala un freno preciso legato a {fric1}, con impatto su {res1}. Disinnesca tutto con {lev1}.',
        '{prefix}, la lama **{c1}** ({el1}) mostra resistenza su {fric1} in direzione di {res1}. La contromossa giusta è {lev1}.'
      ],
      double: [
        '{prefix}, il quadro si apre con **{c1}** ({open1}), mentre {pair12} spingendo la scena verso **{c2}**, dove {end2}. Chiudi bene scegliendo di {lev2}.',
        '{prefix}, **{c1}** imposta la base su {open1}; subito dopo {pair12} e scarica l’esito su **{c2}** ({end2}). Punta tutto su {lev2}.',
        '{prefix}, dalla spinta iniziale di **{c1}** ({open1}) si passa a **{c2}** perché {pair12}, fissando il nodo su {end2}. La mossa esatta è {lev2}.',
        '{prefix}, tra **{c1}** ({open1}) e **{c2}** corre una linea diretta: {pair12} e porta in primo piano {end2}. Regola operativa: {lev2}.'
      ],
      triple: [
        '{prefix}, la causa parte da **{c1}** ({open1}), attraversa lo snodo di **{c2}** — dove {pair12} e mette al centro {mid2} — e atterra su **{c3}**, che chiude la partita su {end3} ({pair23}). La mossa decisiva è {lev3}.',
        '{prefix}, si parte dal terreno di **{c1}** ({open1}), si passa per l’attrito o la spinta di **{c2}** ({mid2}, poiché {pair12}) e si arriva al verdetto di **{c3}** su {end3} ({pair23}). Porta a casa il risultato scegliendo di {lev3}.',
        '{prefix}, **{c1}** accende l’innesco ({open1}), **{c2}** sposta il baricentro ({mid2}, mentre {pair12}) e **{c3}** fissa la caduta materiale su {end3} ({pair23}). Taglia ogni dispersione e applica {lev3}.',
        '{prefix}, dalla radice di **{c1}** ({open1}) il movimento entra in **{c2}** ({mid2}, dato che {pair12}) fino alla chiusura netta di **{c3}** su {end3} ({pair23}). Qui vince chi sa {lev3}.'
      ]
    },
    DAY: {
      debtPersonal: [
        '⚠️ {name}, oggi batte proprio la tua mina personale sul {where}: {hit}',
        '⚠️ Attenzione massima sul {where}, {name}: si riattiva il tuo debito di nascita. {hit}',
        '⚠️ {name}, semaforo rosso sul {where}: qui il tuo registro presenta il conto senza sconti. {hit}',
        '⚠️ Occhi aperti sul {where}, {name}: oggi il tuo nodo karmico storico chiede disciplina totale. {hit}'
      ],
      missingHit: [
        'Il giorno personale {pd} va a toccare la tua lezione mancante {s}: {txt}',
        'Calendario puntato sul tuo punto scoperto {s} attraverso il giorno {pd}: {txt}',
        'Oggi il {pd} sollecita direttamente la frequenza {s} assente nel tuo nome: {txt}',
        'Giornata di prova mirata: il giorno personale {pd} accende la casella vuota {s}. {txt}'
      ],
      noDirectHit: [
        'Nessuna mina anagrafica diretta oggi; tieni sotto controllo solo il punto debole tipico del {pd}: {risk}',
        'Struttura personale libera da urti frontali oggi, ma non cascare nella trappola del {pd}: {risk}',
        'Oggi il calendario non morde i tuoi buchi di nascita; sorveglia comunque il rischio del {pd}: {risk}',
        'Terreno relativamente pulito sul piano anagrafico: l’unico attrito del {pd} resta {risk}'
      ],
      homeTerrain: [
        'Frequenza di casa: il {pd} vibra in pieno accordo col tuo Cammino di vita, ottima presa sui fatti.',
        'Terreno amico: col {pd} allineato alla tua matrice di nascita, avanzare costa metà fatica.',
        'Sponda naturale: il numero {pd} parla la tua stessa lingua operativa, sfrutta il varco.'
      ],
      pinnacleAlign: [
        'Aggancio diretto al tuo Picco attuale {p}: ciò che imposti oggi mette radici solide.',
        'Risonanza col Picco di fase {p}: una mossa ben calibrata oggi produce effetto leva.',
        'Il giorno sostiene il tuo Picco {p}: consolida i risultati concreti senza disperdere.'
      ]
    },
    CELTIC: {
      heartOpeners: [
        'Il cuore della stesa batte su {c1}, che fotografa senza filtri la situazione attuale: {o1}.',
        'Al centro del tavolo domina {c1}: oggi l’asse reale della vicenda gira intorno a {o1}.',
        'Partendo dal baricentro, {c1} mette subito sul tavolo lo stato dei fatti: {o1}.',
        'La fotografia immediata del presente porta la firma di {c1}, dove agisce {o1}.'
      ],
      crossConnectors: [
        'A incrociare direttamente il presente entra {c2}, portando l’attrito principale: {f2}.',
        'Di traverso sul baricentro si pianta {c2}, che accende la frizione su {f2}.',
        'L’ostacolo immediato da governare porta il nome di {c2}, ovvero {f2}.',
        'A mettere alla prova la postura centrale interviene {c2} con {f2}.'
      ],
      outcomeLight: [
        'In cima all’asta, {c10} indica un approdo concreto e leggibile: {r10}. Tenendo la barra dritta tra {c6} e {c8}, il risultato è alla portata.',
        'La chiusura su {c10} orienta l’intera stesa verso {r10}, a patto di non farsi distrarre dall’attrito di {c2}.',
        'Il punto di caduta governato da {c10} conferma {r10}: la traiettoria regge se governi con freddezza il passaggio di {c6}.'
      ],
      outcomeShadow: [
        'Con {c10} in polarità d’ombra al vertice, proseguire senza correzioni porta verso {s10}: serve intervenire subito su {c7} e tagliare {c2}.',
        'La chiusura su {c10} rovesciata avverte che l’attuale inerzia scivola verso {s10}; cambia postura su {c7} prima dell’impatto.',
        'In esito {c10} in ombra mostra il punto di inceppamento ({s10}): non subire la corrente, correggi subito la rotta di {c7}.'
      ]
    },
    PANEL: {
      operatorNo: [
        "Dal lato pratico mancano ancora le basi minime su {domain}: partire adesso significa bloccarsi a metà strada.",
        "L'esecuzione oggi presenta troppi colli di bottiglia su {domain}: prima sistema i passaggi, poi muoviti."
      ],
      operatorGo: [
        "Sul piano operativo la mossa regge se concentri tutto attorno a {bestDate} con un unico obiettivo verificabile{avoidClause}.",
        "Esecuzione fattibile: prepara i dettagli prima di {bestDate} e chiudi un blocco concreto alla volta{avoidClause}."
      ],
      skepticNo: [
        "Il rapporto tra rischio e guadagno oggi è sbilanciato.{debtWarn} Senza garanzie scritte su {domain}, voto contrario.",
        "Troppi punti scoperti e poche tutele.{debtWarn} Meglio fermarsi ora che pagare il conto dopo."
      ],
      visionary: [
        "Non limitarti a difendere il fortino: su {domain} la finestra del {bestDate} ti permette di allargare il raggio d'azione.",
        "Guarda alla leva di medio periodo: usare bene il {bestDate} su {domain} ti mette in una posizione di forza superiore."
      ],
      customer: [
        "Verifica l'interesse reale dell'altra parte su {domain}: senza fatti concreti dall'altro lato del tavolo, non scoprire le tue carte.",
        "Metti al centro la chiarezza dello scambio: chiedi conferma esplicita sulle condizioni prima di impegnarti su {domain}."
      ],
      financeNo: [
        "I numeri non giustificano l'esposizione attuale: proteggi la cassa e rimanda ogni uscita finché il quadro non è pulito.",
        "Costo d'attrito troppo alto rispetto al ritorno atteso: tieni ferma la liquidità."
      ],
      financeGo: [
        "I conti reggono solo se blindi margini e scadenze nero su bianco entro il {bestDate}: zero concessioni verbali.",
        "Operazione sostenibile con budget delimitato e verifica puntuale dei ritorni nella finestra del {bestDate}."
      ]
    }
  };

  mergeRemotePack(EXTRA_PACK);

  function getCardVariant(card, field, seed) {
    if (!card) return '';
    const baseVal = card[field] || '';
    const bank = CARD_VARIANTS[card.id]?.[field];
    if (Array.isArray(bank) && bank.length > 0) {
      return pick([baseVal, ...bank].filter(Boolean), seed, `cv_${card.id}_${field}`);
    }
    return baseVal;
  }

  /* ==========================================================================
     6. SYNC REMOTO OPZIONALE (lexicon.json da GitHub — zero rebuild APK!)
     ========================================================================== */
  function mergeRemotePack(pack) {
    if (!pack || typeof pack !== 'object') return { ok: false, added: 0 };
    let added = 0;
    const mergeArrayMap = (target, incoming) => {
      if (!target || !incoming || typeof incoming !== 'object') return;
      Object.keys(incoming).forEach((k) => {
        if (!Array.isArray(incoming[k])) return;
        if (Array.isArray(target[k])) {
          const seen = new Set(target[k]);
          incoming[k].forEach((s) => {
            if (typeof s === 'string' && s.trim() && !seen.has(s)) {
              target[k].push(s.trim());
              seen.add(s);
              added += 1;
            }
          });
        } else if (target[k] && typeof target[k] === 'object') {
          mergeArrayMap(target[k], incoming[k]);
        }
      });
    };
    const mergeSection = (target, incoming) => {
      if (!target || !incoming || typeof incoming !== 'object') return;
      Object.keys(incoming).forEach((k) => {
        if (Array.isArray(incoming[k]) && Array.isArray(target[k])) {
          const seen = new Set(target[k]);
          incoming[k].forEach((s) => {
            if (typeof s === 'string' && s.trim() && !seen.has(s)) {
              target[k].push(s.trim());
              seen.add(s);
              added += 1;
            }
          });
        } else if (incoming[k] && typeof incoming[k] === 'object' && target[k] && typeof target[k] === 'object') {
          mergeArrayMap(target[k], incoming[k]);
        }
      });
    };

    mergeSection(BALLISTIC, pack.BALLISTIC);
    mergeSection(DAY, pack.DAY);
    mergeSection(CELTIC, pack.CELTIC);
    mergeSection(PANEL, pack.PANEL);
    if (pack.CARD_VARIANTS && typeof pack.CARD_VARIANTS === 'object') {
      Object.keys(pack.CARD_VARIANTS).forEach((cid) => {
        if (!CARD_VARIANTS[cid]) CARD_VARIANTS[cid] = {};
        mergeArrayMap(CARD_VARIANTS[cid], pack.CARD_VARIANTS[cid]);
      });
    }
    return { ok: true, added };
  }

  function loadCachedRemoteLexicon() {
    try {
      const raw = localStorage.getItem(STORAGE_REMOTE_LEXICON);
      if (raw) {
        const parsed = JSON.parse(raw);
        mergeRemotePack(parsed);
      }
    } catch (_) {}
  }

  async function syncRemoteLexicon(customUrl) {
    if (typeof fetch !== 'function') {
      return { updated: false, added: 0, reason: 'Fetch non disponibile.' };
    }
    const candidates = customUrl
      ? [customUrl]
      : [DEFAULT_REMOTE_LEXICON_URL, './lexicon.json'];
    let lastError = 'Offline o repository non raggiungibile';

    for (const url of candidates) {
      try {
        const res = await fetch(`${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) {
          lastError = res.status === 404
            ? 'File lexicon.json non trovato (o repository GitHub privato)'
            : `Errore server HTTP ${res.status}`;
          continue;
        }
        const pack = await res.json();
        const mergeRes = mergeRemotePack(pack);
        if (mergeRes.ok) {
          try {
            localStorage.setItem(STORAGE_REMOTE_LEXICON, JSON.stringify(pack));
          } catch (_) {}
          const source = url.startsWith('http') ? 'GitHub' : 'Locale';
          return {
            updated: true,
            added: mergeRes.added,
            total: getPhraseStats().total,
            version: pack.version || 'remote',
            source
          };
        }
      } catch (err) {
        lastError = err?.message || lastError;
      }
    }

    return { updated: false, added: 0, total: getPhraseStats().total, reason: lastError };
  }

  function getPhraseStats() {
    const countObj = (o) =>
      Object.values(o || {}).reduce((acc, v) => acc + (Array.isArray(v) ? v.length : typeof v === 'object' ? countObj(v) : 0), 0);
    return {
      total: countObj(BALLISTIC) + countObj(DAY) + countObj(CELTIC) + countObj(PANEL) + countObj(CARD_VARIANTS),
      cardsWithVariants: Object.keys(CARD_VARIANTS).length
    };
  }

  /* Espansione varianti v92: arricchisce i bucket principali per ridurre le ripetizioni offline */
  const EXTRA_OPENERS_WORK = [
    'Guardando ai fatti nudi di lavoro, consegne e responsabilità sul tavolo',
    'Senza girarci intorno: qui si misura chi produce risultati e chi fa solo rumore',
    'Nel punto in cui la teoria finisce e restano solo tempi, costi e qualità del lavoro',
    'Mettendo sul tavolo scadenze, priorità e margini di manovra reali'
  ];
  const EXTRA_OPENERS_MONEY = [
    'Conti alla mano, guardando solo ciò che porta margine netto e ciò che drena cassa',
    'Sul piano freddo dei soldi, degli incassi sicuri e delle spese da tagliare',
    'Dove ogni promessa si pesa in euro reali, tempi di pagamento e rischio',
    'Senza illusioni sui numeri: conta solo quello che entra davvero sul conto'
  ];
  const EXTRA_OPENERS_DECISION = [
    'Davanti al bivio attuale, togliendo di mezzo alibi e mezze misure',
    'Con lucidità chirurgica: una scelta netta vale più di dieci compromessi zoppi',
    'Sul tavolo della decisione, dove ogni rinvio ha già un costo nascosto',
    'Guardando le conseguenze concrete di ogni mossa prima di muovere un dito'
  ];
  if (BALLISTIC?.domainOpeners) {
    BALLISTIC.domainOpeners.lavoro.push(...EXTRA_OPENERS_WORK);
    BALLISTIC.domainOpeners.soldi.push(...EXTRA_OPENERS_MONEY);
    if (Array.isArray(BALLISTIC.domainOpeners.decisione)) {
      BALLISTIC.domainOpeners.decisione.push(...EXTRA_OPENERS_DECISION);
    }
  }
  if (Array.isArray(CELTIC?.verdicts)) {
    CELTIC.verdicts.push(
      'Il tavolo è chiaro: meno parole, più taglio netto sul nodo che frena.',
      'La direzione regge, ma devi proteggere i confini prima di accelerare.',
      'Non cercare conferme fuori: la leva decisiva è già nelle tue mani.'
    );
  }

  loadCachedRemoteLexicon();

  global.NescLexicon = {
    version: 'v105',
    pick,
    composeTriad,
    applyVars,
    bumpRoll,
    getRoll,
    getCardVariant,
    syncRemoteLexicon,
    getPhraseStats,
    BALLISTIC,
    DAY,
    CELTIC,
    PANEL,
    CARD_VARIANTS
  };
})(typeof window !== 'undefined' ? window : globalThis);
