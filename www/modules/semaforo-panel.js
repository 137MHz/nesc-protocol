/* ==========================================================================
   NESC // SEMAFORO MENSILE & PANORAMA 12 MESI (modules/semaforo-panel.js)
   Stessa grafica strutturata di Quadrante 24h (In pratica / Cosa conviene
   fare / Cosa evitare), tasto 🔊 Ascolta, badge ✨ Nesc AI con glitch,
   precaricamento glitch senza flash locale e cache per profilo.
   ========================================================================== */
(function (global) {
  'use strict';

  const SEMAFORO_CACHE_KEY = 'nesc_semaforo_ai_cache_v1';
  const ANNO12_CACHE_KEY = 'nesc_anno12_ai_cache_v1';
  const MAX_CACHE_ENTRIES = 45;

  const FULL_MONTHS = [
    'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
    'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
  ];

  const NUMBER_GUIDES = {
    1: {
      meaning: 'Energia di avvio, iniziativa personale e autonomia: conta fare la prima mossa concreta invece di aspettare segnali esterni.',
      doList: [
        'Apri un progetto, invia una proposta o prendi una decisione che rimandi.',
        'Muoviti in prima persona con obiettivi chiari e misurabili.',
        'Imposta nuove regole o priorità senza disperdere il focus.'
      ],
      avoidList: [
        'Agire d’impulso per puro orgoglio o bruciare le tappe senza verifica.',
        'Aspettare approvazione dagli altri prima di partire.'
      ]
    },
    2: {
      meaning: 'Energia di ascolto, diplomazia e pazienza strategica: i risultati arrivano più dalla mediazione e dai dettagli che dalla spinta frontale.',
      doList: [
        'Coltiva alleanze, chiarisci accordi delicati e ascolta tra le righe.',
        'Cura i dettagli pratici e rifinisci ciò che è già in corso.',
        'Dai tempo alle situazioni di maturare prima di forzare una risposta.'
      ],
      avoidList: [
        'Prendere sul personale silenzi o ritardi altrui.',
        'Dire sì a tutto per evitare piccoli attriti.'
      ]
    },
    3: {
      meaning: 'Energia espressiva, creativa e sociale: ottima per comunicare, farti notare, vendere idee e alleggerire tensioni bloccate.',
      doList: [
        'Scrivi, presenta, negozia o riattiva contatti utili con tono brillante.',
        'Sblocca un problema cercando una soluzione creativa fuori dagli schemi.',
        'Concediti spazio per socialità e leggerezza costruttiva.'
      ],
      avoidList: [
        'Disperdere energie su troppe idee senza chiuderne nessuna.',
        'Promettere più del necessario sull’onda dell’entusiasmo.'
      ]
    },
    4: {
      meaning: 'Energia di struttura, metodo e concretezza: premiati ordine, disciplina, conti in regola e basi solide che reggono nel tempo.',
      doList: [
        'Metti in ordine scadenze, budget, documenti e processi di lavoro.',
        'Completa compiti pratici rimandati procedendo un passo alla volta.',
        'Verifica clausole, numeri e fattibilità reale prima di impegnarti.'
      ],
      avoidList: [
        'Cercare scorciatoie facili o improvvisare senza piano.',
        'Irrigidirti su dettagli minori bloccando l’avanzamento.'
      ]
    },
    5: {
      meaning: 'Energia di movimento, cambio passo e imprevisti utili: favorisce adattamento rapido, contatti nuovi e rottura della routine.',
      doList: [
        'Sfrutta aperture improvvise, spostamenti, trattative dinamiche o test rapidi.',
        'Rivedi un piano bloccato cambiando approccio o canale.',
        'Esplora opzioni alternative invece di restare su una sola strada.'
      ],
      avoidList: [
        'Firme definitive o vincoli lunghi presi nella fretta del momento.',
        'Cedere a nervosismo, distrazioni o spese impulsive.'
      ]
    },
    6: {
      meaning: 'Energia di responsabilità, cura e accordi equilibrati: al centro ci sono casa, persone vicine, qualità del lavoro e impegni presi.',
      doList: [
        'Chiudi accordi equi, ricuci rapporti e cura chi conta davvero.',
        'Migliora qualità, estetica e affidabilità di ciò che consegni.',
        'Affronta con calma una responsabilità pratica rimasta in sospeso.'
      ],
      avoidList: [
        'Farti carico dei problemi di tutti dimenticando i tuoi confini.',
        'Controllare eccessivamente le scelte degli altri.'
      ]
    },
    7: {
      meaning: 'Energia di analisi, lucidità e passo indietro strategico: meglio studiare, verificare e osservare in silenzio che esporsi nel rumore.',
      doList: [
        'Studia dati, rileggi contratti, approfondisci una scelta prima di firmare.',
        'Ritaglia tempo di concentrazione solitaria senza interruzioni.',
        'Ascolta le intuizioni e verificane subito la tenuta sui fatti.'
      ],
      avoidList: [
        'Forzare trattative aggressive o decisioni sotto pressione sociale.',
        'Chiuderti nel sospetto o nel rimuginio isolato.'
      ]
    },
    8: {
      meaning: 'Energia materiale, potere decisionale e risultati tangibili: finestra forte per soldi, carriera, accordi solidi e leadership pratica.',
      doList: [
        'Tratta compensi, obiettivi economici, ruoli e responsabilità chiare.',
        'Taglia il superfluo e punta su ciò che porta ritorno concreto.',
        'Gestisci con fermezza una situazione che richiede autorità.'
      ],
      avoidList: [
        'Bracci di ferro inutili o rigidità puramente di potere.',
        'Trascurare l’equilibrio tra sforzo e recupero.'
      ]
    },
    9: {
      meaning: 'Energia di chiusura, bilancio e pulizia: serve lasciare andare ciò che ha fatto il suo tempo per liberare spazio al ciclo successivo.',
      doList: [
        'Chiudi pendenze, archivia progetti esauriti e fai pulizia reale.',
        'Tira le somme di ciò che ha funzionato e di ciò che va tagliato.',
        'Usa empatia e visione ampia per chiudere questioni aperte senza strascichi.'
      ],
      avoidList: [
        'Avviare grandi progetti da zero senza aver chiuso quelli vecchi.',
        'Trattenere rapporti, abitudini o spese ormai svuotate.'
      ]
    },
    11: {
      meaning: 'Numero Maestro 11: intuizione altissima e forte sensibilità ai segnali, ma anche tensione nervosa da gestire con piedi per terra.',
      doList: [
        'Trasforma un’intuizione forte in un passo pratico verificabile oggi.',
        'Usa la tua visione per ispirare, mediare o sbloccare un’impasse.',
        'Proteggi la calma mentale riducendo stimoli e distrazioni.'
      ],
      avoidList: [
        'Sovraccaricarti di ansia o aspettative irrealistiche.',
        'Reagire di pancia a provocazioni o segnali ambigui.'
      ]
    },
    22: {
      meaning: 'Numero Maestro 22: grande capacità costruttiva e visione concreta. Ideale per strutturare progetti ambiziosi con metodo reale.',
      doList: [
        'Imposta la struttura portante di un progetto importante a medio-lungo termine.',
        'Unisci visione ampia e numeri precisi (tempi, risorse, ruoli).',
        'Fai un passo tangibile che consolidi la tua posizione.'
      ],
      avoidList: [
        'Voler costruire tutto subito andando in sovraccarico.',
        'Restare sulla teoria senza tradurre la visione in azioni.'
      ]
    }
  };

  let semaforoFilter = 'all';
  let semaforoSelectedIso = null;
  let anno12SelectedMonth = null;
  let anno12Filter = 'all';
  const inflightKeys = new Set();

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getProfileKey() {
    return global.NescAuthSync?.getActiveProfileKey?.() || '__default__';
  }

  function ensureStyles() {
    if (document.getElementById('nescCyclesSharedStyles')) return;
    const style = document.createElement('style');
    style.id = 'nescCyclesSharedStyles';
    style.textContent = `
      @keyframes nescCycGlitchText {
        0%, 88%, 100% { text-shadow: 0 0 6px rgba(0, 240, 255, 0.45); transform: translate(0, 0); }
        90% { text-shadow: -1.5px 0 #ff2bd6, 1.5px 0 #00f0ff; transform: translate(-0.8px, 0.4px); }
        93% { text-shadow: 1.5px 0 #ff2bd6, -1.5px 0 #00f0ff; transform: translate(0.8px, -0.4px); }
        96% { text-shadow: -1px 0 #00f0ff, 1px 0 #ff2bd6; transform: translate(0, 0); }
      }
      @keyframes nescCycScan {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(220%); }
      }
      @keyframes nescCycPulse {
        0%, 100% { opacity: 0.45; }
        50% { opacity: 0.9; }
      }
      .nesc-cyc-ai-glitch {
        animation: nescCycGlitchText 2.8s infinite;
        border: 1px solid rgba(0, 240, 255, 0.35);
        color: #00f0ff !important;
      }
      .nesc-cyc-loader-wrap {
        position: relative;
        overflow: hidden;
        padding: 0.7rem 0.75rem;
        border-radius: 12px;
        background: rgba(0, 240, 255, 0.04);
        border: 1px dashed rgba(0, 240, 255, 0.28);
      }
      .nesc-cyc-loader-scan {
        position: absolute;
        top: 0;
        left: 0;
        width: 45%;
        height: 2px;
        background: linear-gradient(90deg, transparent, #00f0ff, #ff2bd6, transparent);
        animation: nescCycScan 1.35s linear infinite;
      }
      .nesc-cyc-loader-title {
        font-family: 'Roboto Mono', monospace;
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.05em;
        color: #00f0ff;
        animation: nescCycGlitchText 1.6s infinite;
        margin-bottom: 0.55rem;
      }
      .nesc-cyc-skel-line {
        height: 10px;
        border-radius: 6px;
        background: linear-gradient(90deg, rgba(255,255,255,0.06), rgba(0,240,255,0.16), rgba(255,43,214,0.1), rgba(255,255,255,0.06));
        margin-bottom: 0.4rem;
        animation: nescCycPulse 1.25s ease-in-out infinite;
      }
    `;
    document.head.appendChild(style);
  }

  function loadCache(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_) {}
    return {};
  }

  function saveCache(key, cacheObj) {
    try {
      const entries = Object.entries(cacheObj).slice(-MAX_CACHE_ENTRIES);
      localStorage.setItem(key, JSON.stringify(Object.fromEntries(entries)));
    } catch (_) {}
  }

  function parsePrimaryNumber(labelStr) {
    const raw = String(labelStr || '');
    const m = raw.match(/\b(11|22|13|14|16|19|[1-9])\b/);
    if (!m) return 1;
    const n = Number(m[1]);
    if (n === 13) return 4;
    if (n === 14) return 5;
    if (n === 16) return 7;
    if (n === 19) return 1;
    return n;
  }

  function buildLocalGuide(numLabel, level, extraReason, scopeLabel) {
    const keyNum = parsePrimaryNumber(numLabel);
    const base = NUMBER_GUIDES[keyNum] || NUMBER_GUIDES[1];
    const toneHint =
      level === 'green'
        ? `Il semaforo è Verde (${scopeLabel} in spinta): hai margine per osare e chiudere.`
        : level === 'red'
          ? `Il semaforo è Rosso (${scopeLabel} di cautela): proteggi le energie, evita forzature e verifica ogni passaggio.`
          : `Il semaforo è Giallo (${scopeLabel} neutro/operativo): procedi con ritmo regolare senza strappi.`;

    const meaning = `${base.meaning} ${toneHint}${extraReason ? ` (${extraReason})` : ''}`;
    const doList = [...base.doList];
    const avoidList = [...base.avoidList];
    if (level === 'red') {
      avoidList.unshift('Evita firme impulsive, ultimatum o mosse irreversibili.');
    }
    return { meaning, doList: doList.slice(0, 3), avoidList: avoidList.slice(0, 3) };
  }

  function renderStructuredGuideHtml(guide, metaLineHtml = '') {
    const meaning = String(guide?.meaning || '').trim();
    const doList = Array.isArray(guide?.doList) ? guide.doList.filter(Boolean) : [];
    const avoidList = Array.isArray(guide?.avoidList) ? guide.avoidList.filter(Boolean) : [];
    return `
      ${metaLineHtml}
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

  function renderAiPreloaderHtml(titleText) {
    return `
      <div class="nesc-cyc-loader-wrap">
        <div class="nesc-cyc-loader-scan"></div>
        <div class="nesc-cyc-loader-title">⚡ DECODIFICA NESC AI • ${esc(titleText)}...</div>
        <div class="nesc-cyc-skel-line" style="width:92%;"></div>
        <div class="nesc-cyc-skel-line" style="width:74%;margin-bottom:0.65rem;"></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0.55rem;">
          <div class="m3-surface-box" style="margin:0;padding:0.55rem 0.65rem;border-left:3px solid rgba(57,255,136,0.45);">
            <div class="nesc-cyc-skel-line" style="width:55%;"></div>
            <div class="nesc-cyc-skel-line" style="width:88%;"></div>
            <div class="nesc-cyc-skel-line" style="width:78%;margin-bottom:0;"></div>
          </div>
          <div class="m3-surface-box" style="margin:0;padding:0.55rem 0.65rem;border-left:3px solid rgba(255,77,109,0.45);">
            <div class="nesc-cyc-skel-line" style="width:50%;"></div>
            <div class="nesc-cyc-skel-line" style="width:84%;"></div>
            <div class="nesc-cyc-skel-line" style="width:70%;margin-bottom:0;"></div>
          </div>
        </div>
      </div>
    `;
  }

  function parseAiGuideReply(rawReply, fallbackGuide) {
    const raw = String(rawReply || '').trim();
    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        const obj = JSON.parse(cleaned.slice(start, end + 1));
        if (obj && typeof obj === 'object' && (obj.meaning || Array.isArray(obj.doList))) {
          return {
            meaning: String(obj.meaning || fallbackGuide.meaning).trim(),
            doList: Array.isArray(obj.doList) && obj.doList.length ? obj.doList.slice(0, 4).map((x) => String(x).trim()) : fallbackGuide.doList,
            avoidList: Array.isArray(obj.avoidList) && obj.avoidList.length ? obj.avoidList.slice(0, 3).map((x) => String(x).trim()) : fallbackGuide.avoidList
          };
        }
      } catch (_) {}
    }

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
      meaning: meaningParts.join(' ') || fallbackGuide.meaning,
      doList: doList.length ? doList.slice(0, 4) : fallbackGuide.doList,
      avoidList: avoidList.length ? avoidList.slice(0, 3) : fallbackGuide.avoidList
    };
  }

  function buildSpeakableText(headerTitle, guide) {
    if (!guide) return '';
    return [
      headerTitle,
      guide.meaning ? `In pratica: ${guide.meaning}` : '',
      Array.isArray(guide.doList) && guide.doList.length ? `Cosa conviene fare: ${guide.doList.join('. ')}` : '',
      Array.isArray(guide.avoidList) && guide.avoidList.length ? `Cosa evitare: ${guide.avoidList.join('. ')}` : ''
    ].filter(Boolean).join(' ');
  }

  /* ==========================================================================
     1. SEMAFORO MENSILE
     ========================================================================== */
  async function ensureSemaforoAi(found, fallbackGuide, metaLineHtml) {
    if (!global.NescBridge?.isAiActive?.() || typeof global.NescBridge?.callAiRaw !== 'function') return;
    const cacheKey = `${found.iso}|${getProfileKey()}`;
    if (loadCache(SEMAFORO_CACHE_KEY)[cacheKey]?.guide || inflightKeys.has(`sem:${cacheKey}`)) return;

    inflightKeys.add(`sem:${cacheKey}`);
    const profile = global.NescBridge?.getProfile?.();
    const profTxt = profile
      ? `Soggetto: ${profile.callName} (Cammino ${profile.lifePath?.label || '—'}, Giorno Personale ${found.pdLabel}).`
      : `Giorno Universale ${found.guLabel}.`;
    const levelLabel = found.level === 'green' ? 'VERDE (spinta)' : found.level === 'red' ? 'ROSSO (cautela)' : 'GIALLO (neutro/operativo)';

    const sysPrompt = `Sei Nesc, consulente operativo di tempismo e cicli giornalieri.
Spiega in italiano concreto, diretto e senza misticismo vago come gestire al meglio la giornata indicata.
Rispondi ESCLUSIVAMENTE con JSON valido, senza testo extra né markdown:
{"meaning":"2 frasi chiare su cosa significa in pratica questa giornata","doList":["azione concreta 1","azione concreta 2","azione concreta 3"],"avoidList":["cosa evitare 1","cosa evitare 2"]}`;

    const userPrompt = `Data: ${found.dateIt} (${found.iso}).
Semaforo del giorno: ${levelLabel}.
Sintesi motore: "${found.reason}".
${profTxt}
Genera il JSON operativo personalizzato per questa giornata.`;

    try {
      const reply = await global.NescBridge.callAiRaw(sysPrompt, userPrompt, 0.5);
      if (reply && reply.trim()) {
        const parsed = parseAiGuideReply(reply, fallbackGuide);
        const cache = loadCache(SEMAFORO_CACHE_KEY);
        cache[cacheKey] = { guide: parsed, savedAt: Date.now() };
        saveCache(SEMAFORO_CACHE_KEY, cache);
        if (semaforoSelectedIso === found.iso) {
          const bodyEl = $('semDrawerContent');
          const badgeEl = $('semDrawerSourceBadge');
          const ttsBtn = $('btnSemDrawerTts');
          if (bodyEl) bodyEl.innerHTML = renderStructuredGuideHtml(parsed, metaLineHtml);
          if (badgeEl) {
            badgeEl.textContent = 'Nesc AI ✓';
            badgeEl.classList.remove('is-offline-glitch');
            badgeEl.classList.add('is-ai-ready');
            badgeEl.disabled = true;
          }
          if (ttsBtn) ttsBtn.disabled = false;
        }
      }
    } catch (_) {
      if (semaforoSelectedIso === found.iso) {
        const bodyEl = $('semDrawerContent');
        const badgeEl = $('semDrawerSourceBadge');
        const ttsBtn = $('btnSemDrawerTts');
        if (bodyEl) bodyEl.innerHTML = renderStructuredGuideHtml(fallbackGuide, metaLineHtml);
        if (badgeEl) {
          badgeEl.textContent = 'Nesc AI ✓';
          badgeEl.classList.remove('is-offline-glitch');
          badgeEl.classList.add('is-ai-ready');
          badgeEl.disabled = true;
        }
        if (ttsBtn) ttsBtn.disabled = false;
      }
    } finally {
      inflightKeys.delete(`sem:${cacheKey}`);
    }
  }

  function renderSemaforoDayDetail(found, opts = {}) {
    const box = $('semaforoDayDetail');
    if (!box || !found) return;

    const currentProfile = global.NescBridge?.getProfile?.() || null;
    const icon = found.level === 'green' ? '🟢' : found.level === 'red' ? '🔴' : '🟡';
    const borderCol = found.level === 'green' ? '#39ff88' : found.level === 'red' ? '#ff3b5c' : '#ffc857';
    const numStr = currentProfile ? found.pdLabel : found.guLabel;
    const localGuide = buildLocalGuide(numStr, found.level, found.reason, 'giorno');
    const metaLineHtml = `<div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-bottom:0.45rem;">${currentProfile ? `Giorno Personale <strong>${esc(found.pdLabel)}</strong>` : `Giorno Universale <strong>${esc(found.guLabel)}</strong>`} • ${esc(found.reason)}</div>`;

    const aiActive = Boolean(global.NescBridge?.isAiActive?.());
    const cacheKey = `${found.iso}|${getProfileKey()}`;
    const cachedAi = loadCache(SEMAFORO_CACHE_KEY)[cacheKey];

    let bodyHtml = '';
    let aiBtnText = aiActive ? 'Nesc AI ✓' : 'Nesc AI';
    let aiBtnClass = aiActive ? 'is-ai-ready' : 'is-offline-glitch';
    let isLoading = false;

    if (cachedAi?.guide) {
      bodyHtml = renderStructuredGuideHtml(cachedAi.guide, metaLineHtml);
    } else if (aiActive) {
      bodyHtml = renderAiPreloaderHtml(found.dateIt);
      aiBtnText = 'Nesc AI...';
      isLoading = true;
    } else {
      bodyHtml = renderStructuredGuideHtml(localGuide, metaLineHtml);
    }

    box.innerHTML = `
      <div id="semaforoDetailCard" style="border-left:3px solid ${borderCol};padding-left:0.7rem;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;margin-bottom:0.55rem;flex-wrap:wrap;">
          <div>
            <div style="font-size:0.94rem;font-weight:700;color:var(--md-on-surface);">
              ${icon} ${esc(found.dateIt)} — ${currentProfile ? `GP ${esc(found.pdLabel)}` : `GU ${esc(found.guLabel)}`}
            </div>
            <div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-top:0.1rem;">${esc(found.reason)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnSemDrawerTts" ${isLoading ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">🔊 Ascolta</button>
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm nesc-ai-badge ${aiBtnClass}" id="semDrawerSourceBadge" ${aiActive ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">${aiBtnText}</button>
          </div>
        </div>
        <div id="semDrawerContent">${bodyHtml}</div>
        <div class="bar-btns" style="margin-top:0.65rem;gap:0.45rem;flex-wrap:wrap;">
          <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnSemaforoToOre" data-ore-iso="${esc(found.iso)}">🕒 Ore Planetarie</button>
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-subtab="tar-taglio">🃏 Taglio Secco</button>
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-subtab="tav-pipeline">🧭 Tavolo 3 Livelli</button>
        </div>
      </div>
    `;

    $('btnSemDrawerTts')?.addEventListener('click', (e) => {
      const latest = loadCache(SEMAFORO_CACHE_KEY)[cacheKey];
      const guide = latest?.guide || localGuide;
      const header = `${found.dateIt}, ${currentProfile ? `Giorno Personale ${found.pdLabel}` : `Giorno Universale ${found.guLabel}`}.`;
      const txt = buildSpeakableText(header, guide);
      if (txt) global.NescBridge?.speak?.(txt, e.currentTarget);
    });

    $('semDrawerSourceBadge')?.addEventListener('click', () => {
      if (!aiActive) global.NescBridge?.openAiKeys?.();
    });

    box.querySelector('#btnSemaforoToOre')?.addEventListener('click', (e) => {
      const targetIso = e.currentTarget.getAttribute('data-ore-iso');
      if (!targetIso) return;
      if ($('inputOreDate')) $('inputOreDate').value = targetIso;
      global.NescPlanetaryHours?.resetSelection?.();
      if (typeof opts.onOpenOre === 'function') opts.onOpenOre(targetIso);
    });

    const semPane = $('sub-cal-semaforo');
    const isVisible = Boolean(semPane && !semPane.classList.contains('hidden'));
    if (isVisible && aiActive && !cachedAi?.guide) {
      ensureSemaforoAi(found, localGuide, metaLineHtml);
    }
  }

  function renderSemaforo(state, opts = {}) {
    ensureStyles();
    const engine = global.NescEngine;
    if (!engine?.buildMonthlyTrafficLight) return;

    const currentProfile = global.NescBridge?.getProfile?.() || null;
    const res = engine.buildMonthlyTrafficLight(currentProfile, state.year, state.month);
    if ($('semaforoMonthLabel')) $('semaforoMonthLabel').textContent = `${FULL_MONTHS[res.month - 1]} ${res.year}`;
    if ($('semaforoSummaryBadge')) $('semaforoSummaryBadge').textContent = `🟢 ${res.greenCount} • 🔴 ${res.redCount}`;

    const todayStr = todayIso();
    if (!semaforoSelectedIso || !res.days.some((d) => d.iso === semaforoSelectedIso)) {
      semaforoSelectedIso = res.days.find((d) => d.iso === todayStr)?.iso || res.days[0]?.iso || null;
    }

    // 1. Striscia Prossime Finestre & Settimana Top
    const stripHost = $('semaforoQuickStrip');
    if (stripHost) {
      const refIso = res.days.some((d) => d.iso === todayStr) ? todayStr : res.days[0]?.iso;
      const nextGreen = res.days.find((d) => d.iso >= refIso && d.level === 'green');
      const nextRed = res.days.find((d) => d.iso >= refIso && d.level === 'red');
      let bestRunLen = 0, bestRunStart = null, bestRunEnd = null;
      let curRunLen = 0, curRunStart = null;
      res.days.forEach((d) => {
        if (d.level === 'green') {
          if (curRunLen === 0) curRunStart = d;
          curRunLen += 1;
          if (curRunLen > bestRunLen) {
            bestRunLen = curRunLen;
            bestRunStart = curRunStart;
            bestRunEnd = d;
          }
        } else {
          curRunLen = 0;
        }
      });
      stripHost.innerHTML = `<div class="bar-btns" style="gap:0.4rem;flex-wrap:wrap;justify-content:center;">
        ${nextGreen ? `<button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-sem-jump="${nextGreen.iso}" style="border-color:rgba(57,255,136,0.45);color:#39ff88;">🟢 Prossimo Verde: ${esc(nextGreen.dateIt.slice(0, 5))}</button>` : ''}
        ${nextRed ? `<button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-sem-jump="${nextRed.iso}" style="border-color:rgba(255,59,92,0.45);color:#ff5c7c;">🔴 Prossimo Rosso: ${esc(nextRed.dateIt.slice(0, 5))}</button>` : ''}
        ${bestRunLen >= 2 && bestRunStart && bestRunEnd ? `<button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-sem-jump="${bestRunStart.iso}">🔥 Serie ${bestRunLen}🟢: ${esc(bestRunStart.dateIt.slice(0, 5))}–${esc(bestRunEnd.dateIt.slice(0, 5))}</button>` : ''}
      </div>
      <div class="m3-helper-text" style="text-align:center;margin-top:0.35rem;font-size:0.78rem;">
        🟢 ${res.greenCount} Verdi · 🟡 ${Math.max(0, res.days.length - res.greenCount - res.redCount)} Gialli · 🔴 ${res.redCount} Rossi — <em>Tocca un giorno nel calendario per la guida operativa.</em>
      </div>`;
      stripHost.querySelectorAll('[data-sem-jump]').forEach((b) => {
        b.addEventListener('click', () => {
          semaforoSelectedIso = b.getAttribute('data-sem-jump');
          renderSemaforo(state, opts);
        });
      });
    }

    // 2. Filtri rapidi a 1 tocco
    const filterHost = $('semaforoFilterChips');
    if (filterHost) {
      const filters = [
        { id: 'all', label: 'Tutti' },
        { id: 'green', label: `🟢 Solo Verdi (${res.greenCount})` },
        { id: 'red', label: `🔴 Solo Rossi (${res.redCount})` },
        { id: 'master', label: '⚡ Maestri 11/22' }
      ];
      filterHost.innerHTML = filters.map((f) => `
        <button type="button" class="m3-btn ${f.id === semaforoFilter ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-sem-filter="${f.id}">${f.label}</button>
      `).join('');
      filterHost.querySelectorAll('[data-sem-filter]').forEach((b) => {
        b.addEventListener('click', () => {
          semaforoFilter = b.getAttribute('data-sem-filter') || 'all';
          renderSemaforo(state, opts);
        });
      });
    }

    const matchesFilter = (d) => {
      if (semaforoFilter === 'all') return true;
      if (semaforoFilter === 'green') return d.level === 'green';
      if (semaforoFilter === 'red') return d.level === 'red';
      if (semaforoFilter === 'master') {
        const lbl = currentProfile ? d.pdLabel : d.guLabel;
        return /\b(11|22)\b/.test(String(lbl || ''));
      }
      return true;
    };

    const host = $('semaforoGridHost');
    if (!host) return;
    const headers = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']
      .map((h) => `<div style="text-align:center;font-size:0.72rem;opacity:0.7;padding:0.2rem 0;">${h}</div>`).join('');
    const blanks = Array.from({ length: res.firstWeekday }, () => '<div></div>').join('');
    const cells = res.days.map((d) => {
      const bg = d.level === 'green'
        ? 'rgba(57,255,136,0.16);border:1px solid rgba(57,255,136,0.55);color:#39ff88'
        : d.level === 'red'
          ? 'rgba(255,59,92,0.16);border:1px solid rgba(255,59,92,0.55);color:#ff5c7c'
          : 'rgba(255,200,87,0.10);border:1px solid rgba(255,200,87,0.32);color:var(--md-on-surface)';
      const isSel = d.iso === semaforoSelectedIso;
      const isToday = d.iso === todayStr;
      const ring = isSel
        ? 'box-shadow:0 0 0 2px #fff;font-weight:800;'
        : isToday
          ? 'box-shadow:0 0 0 2px var(--glitch-cyan);font-weight:800;'
          : '';
      const dim = matchesFilter(d) ? '' : 'opacity:0.22;';
      return `<button type="button" class="sem-day-cell" data-sem-iso="${d.iso}" style="padding:0.42rem 0.15rem;border-radius:8px;cursor:pointer;text-align:center;font-size:0.82rem;transition:opacity 0.15s ease;${bg};${ring}${dim}">
        <div>${d.day}</div>
        <div style="font-size:0.62rem;opacity:0.82;">${currentProfile ? `GP ${d.pdLabel}` : `U ${d.guLabel}`}</div>
      </button>`;
    }).join('');
    host.innerHTML = headers + blanks + cells;

    host.onclick = (e) => {
      const btn = e.target.closest('[data-sem-iso]');
      if (!btn) return;
      semaforoSelectedIso = btn.dataset.semIso;
      renderSemaforo(state, opts);
    };

    const selItem = res.days.find((x) => x.iso === semaforoSelectedIso) || res.days[0];
    if (selItem) renderSemaforoDayDetail(selItem, opts);
  }

  /* ==========================================================================
     2. PANORAMA 12 MESI
     ========================================================================== */
  async function ensureAnno12Ai(sel, year, res, fallbackGuide, metaLineHtml) {
    if (!global.NescBridge?.isAiActive?.() || typeof global.NescBridge?.callAiRaw !== 'function') return;
    const cacheKey = `${year}-${String(sel.month).padStart(2, '0')}|${getProfileKey()}`;
    if (loadCache(ANNO12_CACHE_KEY)[cacheKey]?.guide || inflightKeys.has(`a12:${cacheKey}`)) return;

    inflightKeys.add(`a12:${cacheKey}`);
    const profile = global.NescBridge?.getProfile?.();
    const monthName = FULL_MONTHS[sel.month - 1];
    const profTxt = profile
      ? `Soggetto: ${profile.callName} (Cammino ${profile.lifePath?.label || '—'}, Anno Personale ${res.personalYear}).`
      : `Anno Universale ${res.personalYear}.`;
    const toneLabel = sel.score >= 68 ? 'SPINTA (verde)' : sel.score < 45 ? 'CAUTELA (rosso)' : 'EQUILIBRIO (giallo)';

    const sysPrompt = `Sei Nesc, consulente operativo di cicli mensili e pianificazione annuale.
Spiega in italiano concreto, diretto e senza misticismo vago come impostare al meglio il mese indicato.
Rispondi ESCLUSIVAMENTE con JSON valido, senza testo extra né markdown:
{"meaning":"2 frasi chiare su cosa significa in pratica questo mese","doList":["priorità concreta 1","priorità concreta 2","priorità concreta 3"],"avoidList":["cosa evitare 1","cosa evitare 2"]}`;

    const userPrompt = `Mese: ${monthName} ${year}.
Indice mensile: ${sel.score}% (${toneLabel}) • ${sel.label}${sel.isDebt ? ' • Debito karmico attivo' : ''}.
${profTxt}
Genera il JSON operativo personalizzato per questo mese.`;

    try {
      const reply = await global.NescBridge.callAiRaw(sysPrompt, userPrompt, 0.5);
      if (reply && reply.trim()) {
        const parsed = parseAiGuideReply(reply, fallbackGuide);
        const cache = loadCache(ANNO12_CACHE_KEY);
        cache[cacheKey] = { guide: parsed, savedAt: Date.now() };
        saveCache(ANNO12_CACHE_KEY, cache);
        if (anno12SelectedMonth === sel.month) {
          const bodyEl = $('a12DrawerContent');
          const badgeEl = $('a12DrawerSourceBadge');
          const ttsBtn = $('btnA12DrawerTts');
          if (bodyEl) bodyEl.innerHTML = renderStructuredGuideHtml(parsed, metaLineHtml);
          if (badgeEl) {
            badgeEl.textContent = 'Nesc AI ✓';
            badgeEl.classList.remove('is-offline-glitch');
            badgeEl.classList.add('is-ai-ready');
            badgeEl.disabled = true;
          }
          if (ttsBtn) ttsBtn.disabled = false;
        }
      }
    } catch (_) {
      if (anno12SelectedMonth === sel.month) {
        const bodyEl = $('a12DrawerContent');
        const badgeEl = $('a12DrawerSourceBadge');
        const ttsBtn = $('btnA12DrawerTts');
        if (bodyEl) bodyEl.innerHTML = renderStructuredGuideHtml(fallbackGuide, metaLineHtml);
        if (badgeEl) {
          badgeEl.textContent = 'Nesc AI ✓';
          badgeEl.classList.remove('is-offline-glitch');
          badgeEl.classList.add('is-ai-ready');
          badgeEl.disabled = true;
        }
        if (ttsBtn) ttsBtn.disabled = false;
      }
    } finally {
      inflightKeys.delete(`a12:${cacheKey}`);
    }
  }

  function renderAnno12(explicitYear, opts = {}) {
    ensureStyles();
    const engine = global.NescEngine;
    if (!engine?.buildAnnual12Months) return;

    const inp = $('inputAnno12Year');
    const y = Number(explicitYear || inp?.value) || new Date().getFullYear();
    if (inp) inp.value = y;

    const currentProfile = global.NescBridge?.getProfile?.() || null;
    const res = engine.buildAnnual12Months(currentProfile, y);
    if ($('anno12YearBadge')) $('anno12YearBadge').textContent = `${res.year} • AP ${res.personalYear}`;

    const nowDate = new Date();
    const isCurYear = y === nowDate.getFullYear();
    const curMonth = nowDate.getMonth() + 1;
    if (!anno12SelectedMonth || anno12SelectedMonth < 1 || anno12SelectedMonth > 12) {
      anno12SelectedMonth = isCurYear ? curMonth : (res.best[0]?.month || 1);
    }

    const matchesFilter = (m) => {
      if (anno12Filter === 'green') return m.score >= 68;
      if (anno12Filter === 'red') return m.score < 45;
      if (anno12Filter === 'debt') return Boolean(m.isDebt);
      return true;
    };

    const filterHost = $('anno12FilterChips');
    if (filterHost) {
      const filters = [
        { id: 'all', label: 'Tutti (12)' },
        { id: 'green', label: '🟢 Mesi Spinta' },
        { id: 'red', label: '🔴 Mesi Cautela' },
        { id: 'debt', label: '⚠️ Con Debiti' }
      ];
      filterHost.innerHTML = filters.map((f) => `
        <button type="button" class="m3-btn ${f.id === anno12Filter ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-a12-filter="${f.id}">${f.label}</button>
      `).join('');
      filterHost.querySelectorAll('[data-a12-filter]').forEach((b) => {
        b.addEventListener('click', () => {
          anno12Filter = b.getAttribute('data-a12-filter') || 'all';
          renderAnno12(y, opts);
        });
      });
    }

    if ($('anno12ChartHost')) {
      const w = 520, h = 190, barW = 28, gap = 12, startX = 24, baseY = 152;
      const bars = res.months.map((m, i) => {
        const x = startX + i * (barW + gap);
        const bh = Math.round((m.score / 100) * 116);
        const yPos = baseY - bh;
        const col = m.score >= 68 ? '#39ff88' : m.score < 45 ? '#ff3b5c' : '#ffc857';
        const isSel = m.month === anno12SelectedMonth;
        const isNow = isCurYear && m.month === curMonth;
        const op = matchesFilter(m) ? (isSel ? '0.96' : '0.72') : '0.18';
        const stroke = isSel ? '#ffffff' : isNow ? '#00f0ff' : col;
        const sw = isSel ? 2.2 : isNow ? 1.8 : 1;
        return `<g data-anno12-month="${m.month}" style="cursor:pointer;">
          <rect x="${x}" y="${yPos}" width="${barW}" height="${bh}" rx="4" fill="${col}" fill-opacity="${op}" stroke="${stroke}" stroke-width="${sw}"/>
          <text x="${x + barW / 2}" y="${yPos - 5}" text-anchor="middle" fill="${isSel ? '#ffffff' : '#eaf6ff'}" font-size="9" font-family="Roboto Mono, monospace">${m.score}</text>
          <text x="${x + barW / 2}" y="${baseY + 14}" text-anchor="middle" fill="${isNow ? '#00f0ff' : isSel ? '#ffffff' : '#94a3b8'}" font-weight="${isSel || isNow ? '700' : '400'}" font-size="9" font-family="Roboto Mono, monospace">${m.name}</text>
        </g>`;
      }).join('');
      $('anno12ChartHost').innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;min-width:340px;height:auto;background:rgba(6,8,16,0.65);border-radius:10px;border:1px solid var(--md-outline-variant);">${bars}</svg>`;
      $('anno12ChartHost').querySelectorAll('[data-anno12-month]').forEach((g) => {
        g.addEventListener('click', () => {
          anno12SelectedMonth = Number(g.getAttribute('data-anno12-month'));
          renderAnno12(y, opts);
        });
      });
    }

    const detailHost = $('anno12MonthDetail');
    if (detailHost) {
      const sel = res.months.find((m) => m.month === anno12SelectedMonth) || res.months[0];
      const monthName = FULL_MONTHS[sel.month - 1];
      const level = sel.score >= 68 ? 'green' : sel.score < 45 ? 'red' : 'yellow';
      const toneIcon = level === 'green' ? '🟢' : level === 'red' ? '🔴' : '🟡';
      const borderCol = level === 'green' ? '#39ff88' : level === 'red' ? '#ff3b5c' : '#ffc857';
      const numVal = parsePrimaryNumber(sel.label);
      const arcana = engine.getArcanaForNumber ? engine.getArcanaForNumber(numVal) : '';
      const extraReason = sel.isDebt ? 'Debito karmico attivo nel mese' : '';
      const localGuide = buildLocalGuide(sel.label, level, extraReason, 'mese');
      const metaLineHtml = `<div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-bottom:0.45rem;">Indice <strong>${sel.score}%</strong> • ${esc(sel.label)}${sel.isDebt ? ' • ⚠️ Debito attivo' : ''}${arcana ? ` • Arcano: <strong>${esc(arcana)}</strong>` : ''}</div>`;

      const aiActive = Boolean(global.NescBridge?.isAiActive?.());
      const cacheKey = `${y}-${String(sel.month).padStart(2, '0')}|${getProfileKey()}`;
      const cachedAi = loadCache(ANNO12_CACHE_KEY)[cacheKey];

      let bodyHtml = '';
      let aiBtnText = aiActive ? 'Nesc AI ✓' : 'Nesc AI';
      let aiBtnClass = aiActive ? 'is-ai-ready' : 'is-offline-glitch';
      let isLoading = false;

      if (cachedAi?.guide) {
        bodyHtml = renderStructuredGuideHtml(cachedAi.guide, metaLineHtml);
      } else if (aiActive) {
        bodyHtml = renderAiPreloaderHtml(`${monthName.toUpperCase()} ${y}`);
        aiBtnText = 'Nesc AI...';
        isLoading = true;
      } else {
        bodyHtml = renderStructuredGuideHtml(localGuide, metaLineHtml);
      }

      detailHost.innerHTML = `
        <div id="anno12DetailCard" style="border-left:3px solid ${borderCol};padding-left:0.7rem;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;margin-bottom:0.55rem;flex-wrap:wrap;">
            <div>
              <div style="font-size:0.94rem;font-weight:700;color:var(--md-on-surface);">
                ${toneIcon} ${esc(monthName)} ${y} • ${sel.score}%
              </div>
              <div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-top:0.1rem;">${esc(sel.label)}${sel.isDebt ? ' • ⚠️ Debito attivo' : ''}</div>
            </div>
            <div style="display:flex;align-items:center;gap:0.4rem;">
              <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnA12DrawerTts" ${isLoading ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">🔊 Ascolta</button>
              <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm nesc-ai-badge ${aiBtnClass}" id="a12DrawerSourceBadge" ${aiActive ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">${aiBtnText}</button>
            </div>
          </div>
          <div id="a12DrawerContent">${bodyHtml}</div>
          <div style="margin-top:0.65rem;">
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnAnno12ToSemaforo">📅 Apri Semaforo di ${esc(monthName)}</button>
          </div>
        </div>
      `;

      $('btnA12DrawerTts')?.addEventListener('click', (e) => {
        const latest = loadCache(ANNO12_CACHE_KEY)[cacheKey];
        const guide = latest?.guide || localGuide;
        const header = `${monthName} ${y}, indice ${sel.score} percento, ${sel.label}.`;
        const txt = buildSpeakableText(header, guide);
        if (txt) global.NescBridge?.speak?.(txt, e.currentTarget);
      });

      $('a12DrawerSourceBadge')?.addEventListener('click', () => {
        if (!aiActive) global.NescBridge?.openAiKeys?.();
      });

      detailHost.querySelector('#btnAnno12ToSemaforo')?.addEventListener('click', () => {
        semaforoSelectedIso = null;
        if (typeof opts.onOpenSemaforo === 'function') opts.onOpenSemaforo(y, sel.month);
      });

      const a12Pane = $('sub-cal-anno12');
      const isVisible = Boolean(a12Pane && !a12Pane.classList.contains('hidden'));
      if (isVisible && aiActive && !cachedAi?.guide) {
        ensureAnno12Ai(sel, y, res, localGuide, metaLineHtml);
      }
    }

    if ($('anno12SummaryBox')) {
      const curMObj = res.months.find((m) => m.month === curMonth);
      const podium = [...res.months].sort((a, b) => b.score - a.score).slice(0, 3);
      const podiumTxt = podium.map((m, i) => `${i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'} <strong>${m.name}</strong> (${m.score}%)`).join(' · ');
      const worstTxt = res.worst.map((m) => `🔴 <strong>${m.name}</strong> (${m.score}%)`).join(' · ');
      const curTxt = curMObj ? `📍 <strong>Mese attuale (${curMObj.name}):</strong> ${curMObj.score}% — ${esc(curMObj.label)}` : '';
      $('anno12SummaryBox').innerHTML = `
        <div class="m3-helper-text" style="line-height:1.5;">
          ${curTxt ? `${curTxt}<br/>` : ''}
          <strong>Podio Top 3 Mesi:</strong> ${podiumTxt}<br/>
          <strong>Mese di massima cautela:</strong> ${worstTxt}
        </div>
      `;
    }

    const listHost = $('anno12MonthsList');
    if (listHost) {
      listHost.innerHTML = res.months.filter(matchesFilter).map((m) => `
        <button type="button" class="m3-btn ${m.month === anno12SelectedMonth ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-a12-pill="${m.month}">
          ${m.name} ${m.score}%
        </button>
      `).join('');
      listHost.querySelectorAll('[data-a12-pill]').forEach((b) => {
        b.addEventListener('click', () => {
          anno12SelectedMonth = Number(b.getAttribute('data-a12-pill'));
          renderAnno12(y, opts);
          global.NescBridge?.scrollToPane?.($('anno12ChartHost'));
        });
      });
    }
  }

  global.NescCyclesPanel = {
    renderSemaforo,
    renderAnno12,
    resetSemaforoDay: () => { semaforoSelectedIso = null; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
