/* ==========================================================================
   NESC // QUADRANTE 24H & ORE PLANETARIE (modules/planetary-hours.js)
   Striscia orizzontale scrollabile centrata sull'ora attuale + tendina
   espandibile con spiegazione pratica (Motore Interno immediato + AI
   automatica con cache giornaliera).
   ========================================================================== */
(function (global) {
  'use strict';

  const AI_CACHE_KEY = 'nesc_ore_ai_cache_v2';
  const MAX_CACHE_ENTRIES = 36;

  const PLANET_COLORS = {
    sole: '#ffc857',
    giove: '#39ff88',
    mercurio: '#00f0ff',
    venere: '#ff7ae5',
    marte: '#ff4d6d',
    saturno: '#8b95a8',
    luna: '#b8a4ff'
  };

  const GOALS = [
    { id: 'all', label: 'Tutte (24h)', keys: null },
    { id: 'money', label: '💼 Soldi & Firme', keys: ['giove', 'sole'] },
    { id: 'talk', label: '💬 Messaggi & Accordi', keys: ['mercurio', 'venere'] },
    { id: 'action', label: '⚔️ Azione & Sblocco', keys: ['marte'] },
    { id: 'close', label: '🧱 Limiti & Chiusure', keys: ['saturno', 'luna'] }
  ];

  // Guide pratiche locali dettagliate per tutti i 7 pianeti × Diurna / Notturna
  const LOCAL_GUIDES = {
    sole: {
      day: {
        meaning: 'Finestra di massima chiarezza e autorevolezza: è il momento in cui la tua presenza pesa di più e conviene esporsi in prima persona senza nasconderti dietro intermediari.',
        doList: [
          'Prendi decisioni centrali, firma accordi o presenta proposte importanti.',
          'Parla direttamente con chi ha potere decisionale (capi, clienti, partner).',
          'Metti ordine nelle priorità della giornata scegliendo un solo obiettivo chiave.'
        ],
        avoidList: [
          'Agire per puro ego, imporre la tua linea senza ascoltare fatti concreti.',
          'Disperdere energia in micro-compiti secondari o burocrazia minore.'
        ]
      },
      night: {
        meaning: 'Energia solare rivolta all’interno: invece di cercare visibilità esterna, è l’ora giusta per fare chiarezza personale su ciò che vuoi davvero dirigere domani.',
        doList: [
          'Rivedi i tuoi obiettivi principali e prepara la mossa chiave del mattino.',
          'Scrivi una bozza lucida di una decisione o di un messaggio importante.',
          'Riconosci i risultati già ottenuti senza autocritica sterile.'
        ],
        avoidList: [
          'Inviare ultimatum o prendere decisioni impulsive sotto stanchezza.',
          'Ruminare su orgoglio ferito o mancate conferme altrui.'
        ]
      }
    },
    giove: {
      day: {
        meaning: 'Clima di apertura, respiro e opportunità: favorisce trattative ampie, accordi vantaggiosi per entrambe le parti e passi che allargano il tuo raggio d’azione.',
        doList: [
          'Negozia compensi, collaborazioni, preventivi o condizioni migliorative.',
          'Chiedi supporto, contatta persone influenti o proponi una visione più grande.',
          'Investi tempo in formazione, pianificazione economica o crescita.'
        ],
        avoidList: [
          'Promettere più di quanto puoi mantenere o sottovalutare i dettagli pratici.',
          'Spese impulsive dettate da eccesso di ottimismo.'
        ]
      },
      night: {
        meaning: 'Espansione mentale e visione lunga: nelle ore notturne Giove aiuta a staccare dall’urgenza del momento e guardare i problemi da una prospettiva più ampia.',
        doList: [
          'Pianifica i prossimi passi settimanali o mensili con calma.',
          'Rifletti su opportunità che stai rimandando per eccesso di cautela.',
          'Dedica spazio a letture, idee o scenari di crescita.'
        ],
        avoidList: [
          'Fare acquisti online d’impulso o prendere impegni frettolosi a tarda ora.',
          'Rimuginare in modo esagerato amplificando piccoli intoppi.'
        ]
      }
    },
    mercurio: {
      day: {
        meaning: 'Velocità mentale, scambio e precisione tecnica: tutto ciò che passa per parole, numeri, messaggi e organizzazione scorre con meno attrito.',
        doList: [
          'Manda email, fai chiamate operative, chiudi pratiche e controlla contratti.',
          'Analizza dati, conti, scadenze o bug tecnici che richiedono lucidità.',
          'Chiarisci un malinteso con frasi corte, oggettive e verificabili.'
        ],
        avoidList: [
          'Saltare da un compito all’altro lasciando dieci cose a metà.',
          'Parlare troppo velocemente o inviare messaggi senza rileggere il tono.'
        ]
      },
      night: {
        meaning: 'Mente ancora attiva e analitica: ottima per mettere nero su bianco pensieri sparsi, ma va incanalata per non trasformarla in overthinking.',
        doList: [
          'Scarica su carta o note le idee e la lista cose da fare per domani.',
          'Prepara bozze di email o risposte delicate (da rileggere e inviare di giorno).',
          'Riordina file, appunti o piani pratici.'
        ],
        avoidList: [
          'Iniziare discussioni infinite via chat a tarda ora.',
          'Fissarti su dubbi o scenari ipotetici impossibili da verificare adesso.'
        ]
      }
    },
    venere: {
      day: {
        meaning: 'Clima disteso, diplomazia e attrazione: le persone sono più ricettive e gli spigoli si smussano. Ideale per costruire alleanze e accordi morbidi.',
        doList: [
          'Affronta mediazioni, chiarimenti relazionali o trattative dove conta il tatto.',
          'Cura l’estetica, la presentazione di un lavoro o un incontro piacevole.',
          'Fai un gesto di apertura verso qualcuno con cui vuoi migliorare il rapporto.'
        ],
        avoidList: [
          'Accettare compromessi sfavorevoli pur di evitare un piccolo attrito.',
          'Rimandare un confine necessario per paura di dispiacere.'
        ]
      },
      night: {
        meaning: 'Distensione emotiva, intimità e recupero: “accordi e clima disteso” di notte significa abbassare le difese, cercare armonia interiore e relazioni calme.',
        doList: [
          'Concediti ascolto, conversazioni morbide o tempo di qualità senza pressioni.',
          'Riconciliati con te stesso o prepara un messaggio gentile per ricucire un rapporto.',
          'Dedica l’ora al riposo, alla musica o a qualcosa che rigenera l’umore.'
        ],
        avoidList: [
          'Forzare chiarimenti pesanti o riaprire vecchie ferite nel cuore della notte.',
          'Cercare conferme affettive immediate da persone non disponibili.'
        ]
      }
    },
    marte: {
      day: {
        meaning: 'Spinta diretta, coraggio e taglio netto: energia ad alta intensità, utile per rompere l’inerzia su compiti rimandati o affrontare nodi che richiedono fermezza.',
        doList: [
          'Attacca subito il compito più scomodo o rimandato della giornata.',
          'Metti un confine chiaro, sblocca una trattativa ferma o prendi l’iniziativa.',
          'Scarica tensione con attività fisica o esecuzione rapida.'
        ],
        avoidList: [
          'Rispondere d’impulso, alzare i toni o trasformare un confronto in scontro.',
          'Agire senza aver verificato un minimo piano d’uscita.'
        ]
      },
      night: {
        meaning: 'Tensione residua o impazienza: nelle ore notturne Marte non trova sfogo pratico all’esterno e può trasformarsi facilmente in irritabilità o fretta.',
        doList: [
          'Definisci in 3 righe la mossa decisa che eseguirai domani mattina.',
          'Scarica lo stress fisico/mentale con respirazione o distacco dagli schermi.',
          'Trasforma la frustrazione in una decisione lucida, non in una reazione.'
        ],
        avoidList: [
          'Scrivere messaggi arrabbiati, provocatori o definitivi a quest’ora.',
          'Prendere decisioni drastiche sotto pressione emotiva.'
        ]
      }
    },
    saturno: {
      day: {
        meaning: 'Rigore, struttura e realtà nuda: fascia ottima per il lavoro solitario di precisione, i tagli netti al superfluo e la chiusura di pendenze.',
        doList: [
          'Chiudi compiti arretrati, taglia spese o impegni inutili, fai ordine.',
          'Lavora in autonomia su attività che richiedono disciplina e pazienza.',
          'Valuta i rischi reali di un progetto senza illusioni.'
        ],
        avoidList: [
          'Avviare nuovi progetti che richiedono entusiasmo o leggerezza immediata.',
          'Farti schiacciare dal pessimismo: Saturno chiede metodo, non resa.'
        ]
      },
      night: {
        meaning: 'Silenzio, chiusura e protezione dei confini: energia sobria che invita a spegnere il rumore esterno e proteggere le tue energie.',
        doList: [
          'Chiudi mentalmente la giornata separando ciò che dipende da te dal resto.',
          'Metti ordine essenziale per domani senza appesantirti.',
          'Rispetta il bisogno di silenzio, recupero e limiti chiari.'
        ],
        avoidList: [
          'Rimuginare su colpe passate o scenari catastrofici.',
          'Forzare contatti sociali quando senti il bisogno di staccare.'
        ]
      }
    },
    luna: {
      day: {
        meaning: 'Sensibilità alta, ascolto e retroscena: si colgono sfumature e non-detti meglio dei numeri freddi. Ottima per osservare prima di muovere.',
        doList: [
          'Ascolta tra le righe, osserva le reazioni altrui e raccogli segnali.',
          'Segui un’intuizione verificandola poi con i fatti concreti.',
          'Cura ambienti, casa, benessere personale e ritmi sostenibili.'
        ],
        avoidList: [
          'Prendere decisioni irreversibili guidato solo dall’umore del momento.',
          'Assorbire ansie o tensioni di altre persone come se fossero tue.'
        ]
      },
      night: {
        meaning: 'Massima ricettività e intuizione profonda: la fascia naturale della Luna, ideale per decantare emozioni, sogni e intuizioni silenziose.',
        doList: [
          'Annota intuizioni, sensazioni o sogni senza giudicarli subito.',
          'Rallenta il ritmo, proteggi il sonno e lascia decantare i dubbi.',
          'Ascolta cosa ti pesa davvero prima di decidere come reagire domani.'
        ],
        avoidList: [
          'Cercare certezze razionali immediate su questioni emotive.',
          'Farti trascinare da nostalgia o preoccupazioni notturne.'
        ]
      }
    }
  };

  let selectedHour = null;
  let drawerOpen = true;
  let goalFilter = 'all';
  let countdownTimer = null;
  let savedStripScrollLeft = null;
  let shouldCenterOnActive = true;
  const inflightAiKeys = new Set();

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  function ensureStyles() {
    if (document.getElementById('nescPlanetaryHoursStyles')) return;
    const style = document.createElement('style');
    style.id = 'nescPlanetaryHoursStyles';
    style.textContent = `
      @keyframes nescOreGlitchText {
        0%, 88%, 100% { text-shadow: 0 0 6px rgba(0, 240, 255, 0.45); transform: translate(0, 0); }
        90% { text-shadow: -1.5px 0 #ff2bd6, 1.5px 0 #00f0ff; transform: translate(-0.8px, 0.4px); }
        93% { text-shadow: 1.5px 0 #ff2bd6, -1.5px 0 #00f0ff; transform: translate(0.8px, -0.4px); }
        96% { text-shadow: -1px 0 #00f0ff, 1px 0 #ff2bd6; transform: translate(0, 0); }
      }
      @keyframes nescOreScan {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(220%); }
      }
      @keyframes nescOrePulse {
        0%, 100% { opacity: 0.45; }
        50% { opacity: 0.9; }
      }
      .nesc-ore-ai-glitch {
        animation: nescOreGlitchText 2.8s infinite;
        border: 1px solid rgba(0, 240, 255, 0.35);
        color: #00f0ff !important;
      }
      .nesc-ore-loader-wrap {
        position: relative;
        overflow: hidden;
        padding: 0.7rem 0.75rem;
        border-radius: 12px;
        background: rgba(0, 240, 255, 0.04);
        border: 1px dashed rgba(0, 240, 255, 0.28);
      }
      .nesc-ore-loader-scan {
        position: absolute;
        top: 0;
        left: 0;
        width: 45%;
        height: 2px;
        background: linear-gradient(90deg, transparent, #00f0ff, #ff2bd6, transparent);
        animation: nescOreScan 1.35s linear infinite;
      }
      .nesc-ore-loader-title {
        font-family: 'Roboto Mono', monospace;
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.05em;
        color: #00f0ff;
        animation: nescOreGlitchText 1.6s infinite;
        margin-bottom: 0.55rem;
      }
      .nesc-ore-skel-line {
        height: 10px;
        border-radius: 6px;
        background: linear-gradient(90deg, rgba(255,255,255,0.06), rgba(0,240,255,0.16), rgba(255,43,214,0.1), rgba(255,255,255,0.06));
        margin-bottom: 0.4rem;
        animation: nescOrePulse 1.25s ease-in-out infinite;
      }
    `;
    document.head.appendChild(style);
  }

  function renderAiPreloaderHtml(slot) {
    return `
      <div class="nesc-ore-loader-wrap">
        <div class="nesc-ore-loader-scan"></div>
        <div class="nesc-ore-loader-title">⚡ DECODIFICA NESC AI • ${esc(slot.planet.name.toUpperCase())} (${esc(slot.label)})...</div>
        <div class="nesc-ore-skel-line" style="width:92%;"></div>
        <div class="nesc-ore-skel-line" style="width:74%;margin-bottom:0.65rem;"></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0.55rem;">
          <div class="m3-surface-box" style="margin:0;padding:0.55rem 0.65rem;border-left:3px solid rgba(57,255,136,0.45);">
            <div class="nesc-ore-skel-line" style="width:55%;"></div>
            <div class="nesc-ore-skel-line" style="width:88%;"></div>
            <div class="nesc-ore-skel-line" style="width:78%;margin-bottom:0;"></div>
          </div>
          <div class="m3-surface-box" style="margin:0;padding:0.55rem 0.65rem;border-left:3px solid rgba(255,77,109,0.45);">
            <div class="nesc-ore-skel-line" style="width:50%;"></div>
            <div class="nesc-ore-skel-line" style="width:84%;"></div>
            <div class="nesc-ore-skel-line" style="width:70%;margin-bottom:0;"></div>
          </div>
        </div>
      </div>
    `;
  }

  function buildSpeakableGuideText(slot, guide) {
    if (!slot || !guide) return '';
    const parts = [
      `Fascia ${slot.label}, ora di ${slot.planet.name}, ${slot.isDay ? 'diurna' : 'notturna'}.`,
      guide.meaning ? `In pratica: ${guide.meaning}` : '',
      Array.isArray(guide.doList) && guide.doList.length ? `Cosa conviene fare: ${guide.doList.join('. ')}` : '',
      Array.isArray(guide.avoidList) && guide.avoidList.length ? `Cosa evitare: ${guide.avoidList.join('. ')}` : ''
    ].filter(Boolean);
    return parts.join(' ');
  }

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getProfileKey() {
    return global.NescAuthSync?.getActiveProfileKey?.() || '__default__';
  }

  function loadAiCache() {
    try {
      const raw = localStorage.getItem(AI_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_) {}
    return {};
  }

  function saveAiCache(cache) {
    try {
      const today = todayIso();
      const entries = Object.entries(cache).filter(([, v]) => v && v.dateIso >= today);
      const trimmed = Object.fromEntries(entries.slice(-MAX_CACHE_ENTRIES));
      localStorage.setItem(AI_CACHE_KEY, JSON.stringify(trimmed));
    } catch (_) {}
  }

  function makeCacheKey(dateIso, hour) {
    return `${dateIso}|${hour}|${getProfileKey()}`;
  }

  function buildOrderedHours(hours, isToday, nowHour) {
    if (!isToday) return hours.map((h) => ({ ...h, status: 'day' }));
    return hours.map((h) => ({
      ...h,
      status: h.hour === nowHour ? 'now' : h.hour < nowHour ? 'past' : 'upcoming'
    }));
  }

  function renderStructuredGuideHtml(guide, res) {
    const meaning = String(guide?.meaning || '').trim();
    const doList = Array.isArray(guide?.doList) ? guide.doList.filter(Boolean) : [];
    const avoidList = Array.isArray(guide?.avoidList) ? guide.avoidList.filter(Boolean) : [];
    const gpLine = res.calc
      ? `<div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-bottom:0.45rem;">Incrocio profilo: Giorno Personale <strong>${esc(res.calc.personalDay.value)}</strong> • Mese <strong>${esc(res.calc.personalMonth.value)}</strong></div>`
      : '';
    return `
      ${gpLine}
      ${meaning ? `<div style="font-size:0.86rem;line-height:1.5;margin-bottom:0.55rem;"><strong>In pratica:</strong> ${esc(meaning)}</div>` : ''}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:0.55rem;">
        <div class="m3-surface-box" style="margin:0;padding:0.55rem 0.65rem;border-left:3px solid #39ff88;">
          <div style="font-size:0.76rem;font-weight:700;color:#39ff88;margin-bottom:0.3rem;">✅ COSA CONVIENE FARE</div>
          <ul style="margin:0;padding-left:1.05rem;font-size:0.82rem;line-height:1.45;">
            ${doList.map((item) => `<li style="margin-bottom:0.2rem;">${esc(item)}</li>`).join('')}
          </ul>
        </div>
        <div class="m3-surface-box" style="margin:0;padding:0.55rem 0.65rem;border-left:3px solid #ff4d6d;">
          <div style="font-size:0.76rem;font-weight:700;color:#ff8fa3;margin-bottom:0.3rem;">⛔ COSA EVITARE</div>
          <ul style="margin:0;padding-left:1.05rem;font-size:0.82rem;line-height:1.45;">
            ${avoidList.map((item) => `<li style="margin-bottom:0.2rem;">${esc(item)}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  }

  function renderLocalGuideHtml(slot, res) {
    const pGuide = LOCAL_GUIDES[slot.planet.key] || LOCAL_GUIDES.sole;
    const guide = slot.isDay ? pGuide.day : pGuide.night;
    return renderStructuredGuideHtml(guide, res);
  }

  function parseAiGuideReply(rawReply, fallbackSlot) {
    const raw = String(rawReply || '').trim();
    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        const obj = JSON.parse(cleaned.slice(start, end + 1));
        if (obj && typeof obj === 'object' && (obj.meaning || Array.isArray(obj.doList))) {
          const pGuide = LOCAL_GUIDES[fallbackSlot.planet.key] || LOCAL_GUIDES.sole;
          const fb = fallbackSlot.isDay ? pGuide.day : pGuide.night;
          return {
            meaning: String(obj.meaning || fb.meaning).trim(),
            doList: Array.isArray(obj.doList) && obj.doList.length ? obj.doList.slice(0, 4).map((x) => String(x).trim()) : fb.doList,
            avoidList: Array.isArray(obj.avoidList) && obj.avoidList.length ? obj.avoidList.slice(0, 3).map((x) => String(x).trim()) : fb.avoidList
          };
        }
      } catch (_) {}
    }

    // Fallback parser se il modello risponde con testo strutturato invece di JSON
    const pGuide = LOCAL_GUIDES[fallbackSlot.planet.key] || LOCAL_GUIDES.sole;
    const fb = fallbackSlot.isDay ? pGuide.day : pGuide.night;
    const lines = raw.replace(/^#{1,6}\s*/gm, '').split('\n').map((l) => l.trim()).filter(Boolean);
    let mode = 'meaning';
    const meaningParts = [];
    const doList = [];
    const avoidList = [];
    for (const line of lines) {
      if (/cosa\s+(?:conviene\s+)?fare/i.test(line)) { mode = 'do'; continue; }
      if (/cosa\s+evitare/i.test(line)) { mode = 'avoid'; continue; }
      const stripped = line.replace(/^(?:📌\s*)?(?:in\s+pratica\s*:\s*)?/i, '').replace(/^[-•*✅⛔\d.)\s]+/, '').trim();
      if (!stripped) continue;
      if (mode === 'do') doList.push(stripped);
      else if (mode === 'avoid') avoidList.push(stripped);
      else meaningParts.push(stripped);
    }
    return {
      meaning: meaningParts.join(' ') || fb.meaning,
      doList: doList.length ? doList.slice(0, 4) : fb.doList,
      avoidList: avoidList.length ? avoidList.slice(0, 3) : fb.avoidList
    };
  }

  async function ensureAiExplanationForSlot(slot, res, targetIso) {
    if (!global.NescBridge?.isAiActive?.() || typeof global.NescBridge?.callAiRaw !== 'function') return;
    const cacheKey = makeCacheKey(targetIso, slot.hour);
    const cache = loadAiCache();
    if (cache[cacheKey]?.guide) return;
    if (inflightAiKeys.has(cacheKey)) return;

    inflightAiKeys.add(cacheKey);
    const profile = global.NescBridge?.getProfile?.();
    const profTxt = profile
      ? `Soggetto: ${profile.callName} (Cammino ${profile.lifePath?.label || '—'}, Giorno Personale ${res.calc?.personalDay?.value || '—'}, Mese Personale ${res.calc?.personalMonth?.value || '—'}).`
      : 'Nessun profilo attivo.';

    const sysPrompt = `Sei Nesc, consulente operativo di tempismo e ore planetarie.
Spiega in italiano concreto, diretto e senza misticismo vago cosa significa la fascia oraria richiesta (${slot.isDay ? 'Diurna' : 'Notturna'}).
Rispondi ESCLUSIVAMENTE con JSON valido, senza testo extra né markdown:
{"meaning":"2 frasi chiare su cosa significa in pratica questa fascia in questo orario","doList":["azione concreta 1","azione concreta 2","azione concreta 3"],"avoidList":["cosa evitare 1","cosa evitare 2"]}`;

    const userPrompt = `Data: ${targetIso} (Giorno governato da ${res.dayRuler.name}).
Fascia: ${slot.label} — Pianeta: ${slot.planet.name} (${slot.isDay ? 'Diurna' : 'Notturna'}).
Formula sintetica: "${slot.planet.role}".
Da evitare base: "${slot.planet.avoid}".
${profTxt}
Genera il JSON operativo personalizzato per questa fascia.`;

    try {
      const reply = await global.NescBridge.callAiRaw(sysPrompt, userPrompt, 0.5);
      if (reply && reply.trim()) {
        const parsedGuide = parseAiGuideReply(reply, slot);
        const latestCache = loadAiCache();
        latestCache[cacheKey] = {
          dateIso: targetIso,
          guide: parsedGuide,
          savedAt: Date.now()
        };
        saveAiCache(latestCache);
        // Aggiorna la tendina solo se l'utente ha ancora aperta questa fascia
        if (drawerOpen && selectedHour === slot.hour) {
          const bodyEl = $('oreDrawerContent');
          const badgeEl = $('oreDrawerSourceBadge');
          if (bodyEl) bodyEl.innerHTML = renderStructuredGuideHtml(parsedGuide, res);
          if (badgeEl) {
            badgeEl.textContent = 'Nesc AI ✓';
            badgeEl.classList.remove('is-offline-glitch');
            badgeEl.classList.add('is-ai-ready');
            badgeEl.disabled = true;
          }
          const ttsBtn = $('btnOreDrawerTts');
          if (ttsBtn) ttsBtn.disabled = false;
        }
      }
    } catch (_) {
      // In caso di errore rete/API ripiega sulla guida locale senza bloccare l'utente
      if (drawerOpen && selectedHour === slot.hour) {
        const bodyEl = $('oreDrawerContent');
        const badgeEl = $('oreDrawerSourceBadge');
        if (bodyEl) bodyEl.innerHTML = renderLocalGuideHtml(slot, res);
        if (badgeEl) {
          badgeEl.textContent = 'Nesc AI ✓';
          badgeEl.classList.remove('is-offline-glitch');
          badgeEl.classList.add('is-ai-ready');
          badgeEl.disabled = true;
        }
        const ttsBtn = $('btnOreDrawerTts');
        if (ttsBtn) ttsBtn.disabled = false;
      }
    } finally {
      inflightAiKeys.delete(cacheKey);
    }
  }

  function render(explicitIso) {
    ensureStyles();
    const engine = global.NescEngine;
    if (!engine?.buildPlanetaryHours) return;
    const inp = $('inputOreDate');
    const targetIso = explicitIso || (inp?.value ? inp.value : todayIso());
    if (inp && !inp.value) inp.value = targetIso;

    const currentProfile = global.NescBridge?.getProfile?.() || null;
    const res = engine.buildPlanetaryHours(currentProfile, targetIso);
    const isToday = targetIso === todayIso();
    const nowHour = new Date().getHours();
    const activeHour = selectedHour !== null ? selectedHour : (isToday ? nowHour : res.currentSlot.hour);
    const activeSlot = res.hours[activeHour] || res.currentSlot;
    const goalDef = GOALS.find((g) => g.id === goalFilter) || GOALS[0];
    const matchesGoal = (h) => !goalDef.keys || goalDef.keys.includes(h.planet.key);

    if ($('oreDayRulerBadge')) {
      $('oreDayRulerBadge').textContent = `${res.dayRuler.icon} Giorno di ${res.dayRuler.name}`;
    }

    // 1. Quadrante Circolare 24h Interattivo
    const dialHost = $('oreDialHost');
    if (dialHost) {
      const cx = 120;
      const cy = 120;
      const rOuter = 104;
      const rInner = 58;
      const slicesSvg = res.hours.map((h) => {
        const a0 = ((h.hour - 6) * 15 - 7.5) * (Math.PI / 180);
        const a1 = ((h.hour - 6) * 15 + 7.5) * (Math.PI / 180);
        const x1 = cx + rOuter * Math.cos(a0);
        const y1 = cy + rOuter * Math.sin(a0);
        const x2 = cx + rOuter * Math.cos(a1);
        const y2 = cy + rOuter * Math.sin(a1);
        const x3 = cx + rInner * Math.cos(a1);
        const y3 = cy + rInner * Math.sin(a1);
        const x4 = cx + rInner * Math.cos(a0);
        const y4 = cy + rInner * Math.sin(a0);
        const col = PLANET_COLORS[h.planet.key] || '#00f0ff';
        const isSel = h.hour === activeSlot.hour;
        const isNow = isToday && h.hour === nowHour;
        const dimmed = !matchesGoal(h);
        const op = dimmed ? 0.16 : isSel ? 0.95 : 0.62;
        const stroke = isSel ? '#ffffff' : isNow ? '#00f0ff' : '#0a0e17';
        const sw = isSel ? 2.2 : isNow ? 1.8 : 1;
        return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOuter} ${rOuter} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rInner} ${rInner} 0 0 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z" fill="${col}" fill-opacity="${op}" stroke="${stroke}" stroke-width="${sw}" data-ore-slice="${h.hour}" style="cursor:pointer;transition:fill-opacity 0.18s ease;" />`;
      }).join('');

      const markers = [
        { h: 0, lbl: '00' },
        { h: 6, lbl: '06' },
        { h: 12, lbl: '12' },
        { h: 18, lbl: '18' }
      ].map((m) => {
        const ang = ((m.h - 6) * 15) * (Math.PI / 180);
        const tx = cx + 114 * Math.cos(ang);
        const ty = cy + 114 * Math.sin(ang) + 3.5;
        return `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" fill="var(--md-on-surface-variant)" font-size="9" font-family="Roboto Mono, monospace">${m.lbl}</text>`;
      }).join('');

      const centerCol = PLANET_COLORS[activeSlot.planet.key] || '#00f0ff';
      const centerTag = isToday && activeSlot.hour === nowHour ? 'ORA ATTUALE' : 'FASCIA SCELTA';

      dialHost.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;gap:0.35rem;width:100%;">
          <svg viewBox="0 0 240 240" width="236" height="236" style="max-width:100%;user-select:none;" aria-label="Quadrante 24 ore planetarie">
            ${slicesSvg}
            ${markers}
            <circle cx="${cx}" cy="${cy}" r="53" fill="var(--md-surface-container)" stroke="${centerCol}" stroke-width="1.6" />
            <text x="${cx}" y="${cy - 18}" text-anchor="middle" fill="${centerCol}" font-size="8.5" font-weight="700" letter-spacing="0.06em">${centerTag}</text>
            <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="var(--md-on-surface)" font-size="20" font-weight="700">${activeSlot.planet.icon} ${esc(activeSlot.planet.name)}</text>
            <text x="${cx}" y="${cy + 22}" text-anchor="middle" fill="var(--md-on-surface-variant)" font-size="10.5" font-family="Roboto Mono, monospace">${esc(activeSlot.label)}</text>
          </svg>
          <div style="font-size:0.74rem;color:var(--md-on-surface-variant);display:flex;align-items:center;gap:0.5rem;">
            <span>Tocca uno spicchio o una fascia sotto per aprire la guida</span>
            ${selectedHour !== null && (!isToday || selectedHour !== nowHour) ? `<button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnOreResetNow" style="min-height:26px;padding:0.15rem 0.55rem;font-size:0.72rem;">Torna a ORA</button>` : ''}
          </div>
        </div>
      `;

      dialHost.querySelectorAll('[data-ore-slice]').forEach((el) => {
        el.addEventListener('click', () => {
          selectedHour = Number(el.getAttribute('data-ore-slice'));
          drawerOpen = true;
          shouldCenterOnActive = true;
          render(targetIso);
        });
      });
      dialHost.querySelector('#btnOreResetNow')?.addEventListener('click', () => {
        selectedHour = null;
        drawerOpen = true;
        shouldCenterOnActive = true;
        render(targetIso);
      });
    }

    // 2. Box Fascia Attuale / Selezionata + Countdown Live
    const curBox = $('oreCurrentSlotBox');
    if (curBox) {
      const c = activeSlot;
      const gpTxt = res.calc ? ` • Giorno Pers. <strong>${esc(res.calc.personalDay.value)}</strong>` : '';
      let countdownHtml = '';
      if (isToday && c.hour === nowHour) {
        const now = new Date();
        const minsLeft = Math.max(1, 60 - now.getMinutes());
        const pct = Math.round((now.getMinutes() / 60) * 100);
        const nextSlot = res.hours[(nowHour + 1) % 24];
        countdownHtml = `
          <div style="margin-top:0.55rem;padding-top:0.5rem;border-top:1px solid var(--md-outline-variant);">
            <div style="display:flex;justify-content:space-between;font-size:0.76rem;margin-bottom:0.3rem;gap:0.4rem;flex-wrap:wrap;">
              <span>⏳ Mancano <strong>${minsLeft} min</strong> alla prossima ora</span>
              <span style="color:var(--glitch-cyan);">Prossima: ${nextSlot.planet.icon} ${esc(nextSlot.planet.name)} (${esc(nextSlot.label.slice(0, 5))})</span>
            </div>
            <div style="height:5px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;">
              <div style="height:100%;width:${pct}%;background:var(--glitch-cyan);transition:width 0.3s ease;"></div>
            </div>
          </div>
        `;
      }
      const nextUseful = res.hours.find((h) => h.hour > nowHour && matchesGoal(h)) || res.hours.find((h) => matchesGoal(h));
      curBox.innerHTML = `
        <div class="m3-helper-text">
          ⏱️ <strong>${esc(c.label)} • ${c.planet.icon} ${esc(c.planet.name)}</strong>${gpTxt}<br/>
          ✅ ${esc(c.planet.role)}<br/>
          ⛔ ${esc(c.planet.avoid)}
          ${nextUseful && isToday ? `<br/>🌟 <strong>Prossima Ora utile (${esc(goalDef.label)}):</strong> ${esc(nextUseful.label)} (${nextUseful.planet.icon} ${esc(nextUseful.planet.name)})` : ''}
        </div>
        ${countdownHtml}
      `;
    }

    // 3. Chip Filtro Rapido "Cosa devo fare?"
    const chipsHost = $('oreGoalChips');
    if (chipsHost) {
      chipsHost.innerHTML = GOALS.map((g) => `
        <button type="button" class="m3-btn ${g.id === goalFilter ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-ore-goal="${g.id}">${g.label}</button>
      `).join('');
      chipsHost.querySelectorAll('[data-ore-goal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextGoal = btn.getAttribute('data-ore-goal') || 'all';
          goalFilter = nextGoal;
          savedStripScrollLeft = null;
          shouldCenterOnActive = true;
          if (nextGoal === 'all') {
            selectedHour = null;
            drawerOpen = true;
          } else {
            const gDef = GOALS.find((g) => g.id === nextGoal);
            const matching = res.hours.filter((h) => !gDef?.keys || gDef.keys.includes(h.planet.key));
            const targetH = matching.find((h) => h.hour >= nowHour) || matching[matching.length - 1] || null;
            selectedHour = targetH ? targetH.hour : null;
            drawerOpen = false;
          }
          render(targetIso);
        });
      });
    }

    // 4. Striscia Orizzontale Scrollabile 24h (ordine cronologico 00→23, posizionata subito su ORA) + Tendina Spiegazione sotto
    const listHost = $('oreHoursList');
    if (listHost) {
      const prevStrip = $('oreHoursStrip');
      if (prevStrip && !shouldCenterOnActive) {
        savedStripScrollLeft = prevStrip.scrollLeft;
      }
      const ordered = buildOrderedHours(res.hours, isToday, nowHour).filter(matchesGoal);
      const colActive = PLANET_COLORS[activeSlot.planet.key] || 'var(--glitch-cyan)';
      const aiActive = Boolean(global.NescBridge?.isAiActive?.());
      const cacheKey = makeCacheKey(targetIso, activeSlot.hour);
      const cachedAi = loadAiCache()[cacheKey];

      const stripCardsHtml = ordered.map((h) => {
        const isNow = h.status === 'now';
        const isPast = h.status === 'past';
        const isSel = h.hour === activeSlot.hour;
        const col = PLANET_COLORS[h.planet.key] || 'var(--glitch-cyan)';
        const statusPill = isNow
          ? `<span style="font-size:0.68rem;font-weight:700;color:#00f0ff;">● ORA</span>`
          : isPast
            ? `<span style="font-size:0.68rem;color:var(--md-on-surface-variant);opacity:0.75;">Passata</span>`
            : `<span style="font-size:0.68rem;color:var(--md-on-surface-variant);">${h.isDay ? '☀️' : '🌙'}</span>`;

        return `
          <button type="button" class="m3-surface-box" data-ore-row="${h.hour}" ${isNow ? 'data-ore-current="1"' : ''}
            style="flex:0 0 156px;text-align:left;cursor:pointer;scroll-snap-align:start;margin:0;padding:0.55rem 0.65rem;border-top:3px solid ${col};${isSel ? `border-color:${col};box-shadow:0 0 12px ${col}44;` : ''}${isPast && !isSel ? 'opacity:0.62;' : ''}transition:transform 0.14s ease,border-color 0.14s ease;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.3rem;margin-bottom:0.2rem;">
              <span style="font-family:Roboto Mono,monospace;font-size:0.76rem;font-weight:700;color:var(--md-on-surface);">${esc(h.label)}</span>
              ${statusPill}
            </div>
            <div style="font-size:0.86rem;font-weight:700;color:var(--md-on-surface);margin-bottom:0.22rem;">
              ${h.planet.icon} ${esc(h.planet.name)}
            </div>
            <div style="font-size:0.73rem;line-height:1.32;color:var(--md-on-surface-variant);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
              ${esc(h.planet.role)}
            </div>
            <div style="margin-top:0.35rem;font-size:0.69rem;color:${isSel && drawerOpen ? col : 'var(--md-on-surface-variant)'};font-weight:600;">
              ${isSel && drawerOpen ? '▴ Guida aperta' : '▾ Apri guida'}
            </div>
          </button>
        `;
      }).join('');

      let drawerBodyHtml = '';
      let aiBtnText = aiActive ? 'Nesc AI ✓' : 'Nesc AI';
      let aiBtnClass = aiActive ? 'is-ai-ready' : 'is-offline-glitch';
      let isAiLoading = false;
      if (drawerOpen) {
        if (cachedAi?.guide) {
          drawerBodyHtml = renderStructuredGuideHtml(cachedAi.guide, res);
        } else if (aiActive) {
          drawerBodyHtml = renderAiPreloaderHtml(activeSlot);
          aiBtnText = 'Nesc AI...';
          isAiLoading = true;
        } else {
          drawerBodyHtml = renderLocalGuideHtml(activeSlot, res);
        }
      }

      const drawerHtml = drawerOpen
        ? `
          <div id="oreDetailDrawer" class="m3-surface-box" style="margin-top:0.65rem;padding:0.75rem 0.85rem;border-left:3px solid ${colActive};animation:fadeIn 0.18s ease;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;margin-bottom:0.55rem;flex-wrap:wrap;">
              <div>
                <div style="font-size:0.92rem;font-weight:700;color:var(--md-on-surface);">
                  ${activeSlot.planet.icon} ${esc(activeSlot.label)} — ${esc(activeSlot.planet.name)} • ${activeSlot.isDay ? '☀️ Diurna' : '🌙 Notturna'}
                </div>
                <div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-top:0.1rem;">${esc(activeSlot.planet.role)}</div>
              </div>
              <div style="display:flex;align-items:center;gap:0.4rem;">
                <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnOreDrawerTts" ${isAiLoading ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">🔊 Ascolta</button>
                <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm nesc-ai-badge ${aiBtnClass}" id="oreDrawerSourceBadge" ${aiActive ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">${aiBtnText}</button>
              </div>
            </div>
            <div id="oreDrawerContent">${drawerBodyHtml}</div>
          </div>
        `
        : `
          <div class="m3-helper-text" style="margin-top:0.45rem;font-size:0.78rem;text-align:center;">
            Tocca una fascia nella striscia sopra per aprire la tendina con la spiegazione pratica (cosa fare e cosa evitare).
          </div>
        `;

      listHost.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.4rem;">
          <span style="font-size:0.74rem;color:var(--md-on-surface-variant);">
            ${isToday ? '← Scorri a sinistra per le ore passate • a destra per le prossime →' : `Tutte le 24 ore del ${esc(targetIso)}`}
          </span>
          <div style="display:flex;gap:0.3rem;">
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnOreStripPrev" aria-label="Scorri indietro" style="min-height:26px;padding:0.1rem 0.45rem;">‹</button>
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnOreStripNext" aria-label="Scorri avanti" style="min-height:26px;padding:0.1rem 0.45rem;">›</button>
          </div>
        </div>
        <div id="oreHoursStrip" style="position:relative;display:flex;gap:0.55rem;overflow-x:auto;scroll-snap-type:x proximity;padding:0.15rem 0.05rem 0.45rem;-webkit-overflow-scrolling:touch;">
          ${stripCardsHtml}
        </div>
        ${drawerHtml}
      `;

      const strip = $('oreHoursStrip');
      if (strip) {
        const computeTargetScroll = () => {
          let targetCard = null;
          if (goalFilter !== 'all') {
            const cards = Array.from(strip.querySelectorAll('[data-ore-row]'));
            targetCard =
              cards.find((c) => Number(c.getAttribute('data-ore-row')) >= nowHour) ||
              cards[cards.length - 1] ||
              cards[0] ||
              null;
          } else {
            targetCard =
              strip.querySelector(`[data-ore-row="${activeSlot.hour}"]`) ||
              strip.querySelector('[data-ore-current="1"]');
          }
          if (!targetCard || targetCard.offsetWidth <= 0) return null;
          return Math.max(0, targetCard.offsetLeft - 2);
        };

        const alignStrip = (finalize) => {
          if (strip.clientWidth <= 0) return;
          if (shouldCenterOnActive) {
            const pos = computeTargetScroll();
            if (pos !== null) {
              strip.scrollLeft = pos;
              if (finalize) shouldCenterOnActive = false;
            }
          } else if (typeof savedStripScrollLeft === 'number') {
            strip.scrollLeft = savedStripScrollLeft;
          }
        };

        alignStrip(false);
        requestAnimationFrame(() => alignStrip(true));
      }

      $('btnOreDrawerTts')?.addEventListener('click', (e) => {
        const latestCached = loadAiCache()[makeCacheKey(targetIso, activeSlot.hour)];
        const pGuide = LOCAL_GUIDES[activeSlot.planet.key] || LOCAL_GUIDES.sole;
        const activeGuide = latestCached?.guide || (activeSlot.isDay ? pGuide.day : pGuide.night);
        const speakText = buildSpeakableGuideText(activeSlot, activeGuide);
        if (speakText) {
          global.NescBridge?.speak?.(speakText, e.currentTarget);
        }
      });

      $('oreDrawerSourceBadge')?.addEventListener('click', () => {
        if (!aiActive) global.NescBridge?.openAiKeys?.();
      });

      $('btnOreStripPrev')?.addEventListener('click', () => {
        strip?.scrollBy({ left: -320, behavior: 'smooth' });
      });
      $('btnOreStripNext')?.addEventListener('click', () => {
        strip?.scrollBy({ left: 320, behavior: 'smooth' });
      });

      listHost.querySelectorAll('[data-ore-row]').forEach((card) => {
        card.addEventListener('click', () => {
          const clickedHour = Number(card.getAttribute('data-ore-row'));
          if (activeSlot.hour === clickedHour && drawerOpen) {
            drawerOpen = false;
          } else {
            selectedHour = clickedHour;
            drawerOpen = true;
          }
          shouldCenterOnActive = false;
          render(targetIso);
        });
      });

      // Se la scheda è visibile, la tendina è aperta e l'AI è attiva (non ancora in cache), avvia generazione automatica
      const orePane = $('sub-cal-ore');
      const isPaneVisible = Boolean(orePane && !orePane.classList.contains('hidden'));
      if (isPaneVisible && drawerOpen && aiActive && !cachedAi?.guide) {
        if (selectedHour === null) selectedHour = activeSlot.hour;
        ensureAiExplanationForSlot(activeSlot, res, targetIso);
      }
    }

    if (!countdownTimer) {
      countdownTimer = setInterval(() => {
        const pane = $('sub-cal-ore');
        const calMenu = $('menu-calendario');
        if (!document.hidden && pane && !pane.classList.contains('hidden') && calMenu && !calMenu.classList.contains('hidden')) {
          render();
        }
      }, 30000);
    }
  }

  global.NescPlanetaryHours = {
    render,
    resetSelection: () => {
      selectedHour = null;
      drawerOpen = true;
      shouldCenterOnActive = true;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
