/* ==========================================================================
   NESC // TAVOLO PRO — MATRICE DECISIONALE & PIANO 72 ORE (modules/tavolo-pro.js)
   1. Matrice Decisionale (Opzione A vs Opzione B + focus + scheda strutturata)
   2. Piano d'Azione 72 Ore (Oggi/Domani/Dopodomani con Semaforo, GP e checklist
      persistente per profilo + Nesc AI opzionale).
   ========================================================================== */
(function (global) {
  'use strict';

  const DEC_CACHE_KEY = 'nesc_dec_ai_cache_v1';
  const PIANO72_STORAGE_KEY = 'nesc_piano72_v1';
  const USAGE_STORAGE_KEY = 'nesc_tavolo_usage_v1';
  const MAX_CACHE = 30;

  const TAVOLO_TOOLS = {
    'tav-dossier': { icon: '💬', label: 'Parla con Nesc' },
    'tav-pipeline': { icon: '🧭', label: '3 Livelli' },
    'tav-decisione': { icon: '⚖️', label: 'Decisione A/B' },
    'tav-piano72': { icon: '🗓️', label: 'Piano 72h' },
    'pan-review': { icon: '🎯', label: 'Prospettive' },
    'tav-azzardo': { icon: '🎲', label: 'Verdetto Lampo' },
    'war-dominio': { icon: '♟️', label: 'Dominio' },
    'war-ring': { icon: '🥊', label: 'Il Ring' },
    'war-messaggi': { icon: '📩', label: 'Messaggi' },
    'war-bunker': { icon: '🛡️', label: 'Bunker' },
    'tav-rancore': { icon: '👥', label: 'Soggetti' },
    'tav-sfogo': { icon: '🎤', label: 'Sfogo Vocale' },
    'war-sogni': { icon: '🌙', label: 'Sogni' },
    'oli-reset': { icon: '🎧', label: 'Frequenze' }
  };
  const DEFAULT_TOP_TOOLS = ['tav-dossier', 'tav-pipeline', 'tav-decisione', 'tav-piano72'];

  const DEC_FOCUSES = [
    { id: 'balanced', label: '⚖️ Equilibrio' },
    { id: 'impact', label: '🚀 Impatto & Crescita' },
    { id: 'safety', label: '🛡️ Sicurezza' },
    { id: 'speed', label: '⚡ Velocità' }
  ];

  let decFocus = 'balanced';
  let decOptA = '';
  let decOptB = '';
  let decActiveKey = '';
  const inflight = new Set();

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function addDaysIso(baseIso, delta) {
    const p = String(baseIso || todayIso()).split('-').map(Number);
    const dt = new Date(p[0], (p[1] || 1) - 1, (p[2] || 1) + Number(delta || 0));
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function fmtIt(iso) {
    const p = String(iso || '').split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
  }

  function getProfileKey() {
    return global.NescAuthSync?.getActiveProfileKey?.() || '__default__';
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, obj) {
    try {
      if (global.NescAuthSync?.persistSet) {
        global.NescAuthSync.persistSet(key, JSON.stringify(obj));
      } else {
        localStorage.setItem(key, JSON.stringify(obj));
      }
    } catch (_) {}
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

  function renderPreloaderHtml(title) {
    return `
      <div class="nesc-tp-loader-wrap" style="position:relative;overflow:hidden;padding:0.7rem 0.75rem;border-radius:12px;background:rgba(0,240,255,0.04);border:1px dashed rgba(0,240,255,0.28);">
        <div class="nesc-tp-loader-scan"></div>
        <div class="nesc-tp-loader-title" style="font-family:Roboto Mono,monospace;font-size:0.78rem;font-weight:700;color:#00f0ff;margin-bottom:0.55rem;">⚡ DECODIFICA NESC AI • ${esc(title)}...</div>
        <div class="nesc-tp-skel-line" style="height:10px;border-radius:6px;background:rgba(0,240,255,0.14);width:90%;margin-bottom:0.4rem;"></div>
        <div class="nesc-tp-skel-line" style="height:10px;border-radius:6px;background:rgba(0,240,255,0.1);width:72%;"></div>
      </div>
    `;
  }

  function parseJsonObject(rawReply) {
    const raw = String(rawReply || '').trim();
    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch (_) {}
    }
    return null;
  }

  /* ==========================================================================
     1. MATRICE DECISIONALE (OPZIONE A vs OPZIONE B)
     ========================================================================== */
  function buildLocalDecisionGuide(optA, optB, focusId, gpLabel) {
    const focusObj = DEC_FOCUSES.find((f) => f.id === focusId) || DEC_FOCUSES[0];
    const hash = (s) => Array.from(String(s || '')).reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const scoreA = 54 + (hash(`${optA}|${focusId}|${gpLabel}`) % 38);
    const scoreB = 54 + (hash(`${optB}|${focusId}|${gpLabel}`) % 38);
    const winA = scoreA >= scoreB;
    const winTxt = winA ? optA : optB;
    const altTxt = winA ? optB : optA;

    const focusHint =
      focusId === 'impact'
        ? 'premiando crescita e ritorno a medio termine'
        : focusId === 'safety'
          ? 'proteggendo margini, tenuta e basso rischio'
          : focusId === 'speed'
            ? 'puntando a sbloccare subito senza trascinare l’incertezza'
            : 'bilanciando rischio, sostenibilità e risultato';

    return {
      winner: winA ? 'A' : 'B',
      scoreA,
      scoreB,
      meaning: `Con focus ${focusObj.label} (GP ${gpLabel}), "${winTxt}" offre un rapporto migliore rispetto a "${altTxt}", ${focusHint}. Prima di chiudere verifica un solo dato reale verificabile.`,
      doList: [
        `Imposta un test concreto o un primo passo reversibile su "${winTxt}" entro 48 ore.`,
        `Definisci una soglia di uscita chiara (tempo o budget) prima di impegnarti in modo definitivo.`,
        `Tieni "${altTxt}" come piano B documentato solo se la prima verifica mostra attrito.`
      ],
      avoidList: [
        `Restare bloccato nel confronto infinito tra "${optA}" e "${optB}" senza testare i fatti.`,
        `Decidere solo per fretta o paura di perdere l’altra opzione.`
      ]
    };
  }

  function ensureDecisionePane() {
    const menu = $('menu-tavolo');
    if (!menu || $('sub-tav-decisione')) return;
    const pane = document.createElement('div');
    pane.className = 'sub-pane hidden';
    pane.id = 'sub-tav-decisione';
    pane.innerHTML = `
      <div class="nesc-settings-stack">
        <section class="m3-card">
          <div class="card-header-row" style="margin-bottom:0.55rem;">
            <div>
              <span class="m3-overline">Decisione Secca • Opzione A vs B</span>
              <h3>⚖️ Matrice Decisionale</h3>
            </div>
            <span class="m3-badge-tonal" id="decGpBadge">GP —</span>
          </div>
          <p class="m3-helper-text" style="margin-bottom:0.75rem;">
            Confronta due strade concrete: scegli il criterio guida e ottieni un verdetto operativo calibrato sul tuo profilo e Giorno Personale.
          </p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:0.55rem;margin-bottom:0.65rem;">
            <div>
              <label style="font-size:0.76rem;color:#00f0ff;font-weight:700;display:block;margin-bottom:0.2rem;">Opzione A</label>
              <input type="text" id="inputDecOptA" class="m3-input" placeholder="Es. Accettare subito l'offerta..." />
            </div>
            <div>
              <label style="font-size:0.76rem;color:#ff2bd6;font-weight:700;display:block;margin-bottom:0.2rem;">Opzione B</label>
              <input type="text" id="inputDecOptB" class="m3-input" placeholder="Es. Rilanciare o aspettare un'altra proposta..." />
            </div>
          </div>
          <div class="bar-btns" id="decFocusChips" style="gap:0.35rem;flex-wrap:wrap;margin-bottom:0.7rem;"></div>
          <div class="bar-btns" style="gap:0.45rem;">
            <button type="button" class="m3-btn m3-btn-filled" id="btnRunDecisione">⚖️ Valuta Opzioni</button>
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnClearDecisione">Pulisci</button>
          </div>
        </section>
        <div id="decResultHost"></div>
      </div>
    `;
    menu.appendChild(pane);

    const run = () => {
      decOptA = ($('inputDecOptA')?.value || '').trim();
      decOptB = ($('inputDecOptB')?.value || '').trim();
      if (!decOptA || !decOptB) {
        global.NescBridge?.toast?.('Inserisci sia Opzione A che Opzione B.', 'err');
        return;
      }
      renderDecisione(true);
    };
    $('btnRunDecisione')?.addEventListener('click', run);
    $('inputDecOptB')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); run(); }
    });
    $('btnClearDecisione')?.addEventListener('click', () => {
      decOptA = '';
      decOptB = '';
      if ($('inputDecOptA')) $('inputDecOptA').value = '';
      if ($('inputDecOptB')) $('inputDecOptB').value = '';
      if ($('decResultHost')) $('decResultHost').innerHTML = '';
    });
  }

  async function ensureDecisioneAi(cacheKey, optA, optB, focusLabel, gpLabel, fallback, metaLineHtml) {
    if (!global.NescBridge?.isAiActive?.() || typeof global.NescBridge?.callAiRaw !== 'function') return;
    const cache = loadJson(DEC_CACHE_KEY, {});
    if (cache[cacheKey]?.guide || inflight.has(`dec:${cacheKey}`)) return;
    inflight.add(`dec:${cacheKey}`);

    const profile = global.NescBridge?.getProfile?.();
    const profTxt = profile ? `Soggetto: ${profile.callName} (Cammino ${profile.lifePath?.label || '—'}, GP oggi ${gpLabel}).` : `GP oggi ${gpLabel}.`;

    const sysPrompt = `Sei Nesc, consulente strategico anti-alibi.
Confronta Opzione A e Opzione B in italiano diretto, concreto e operativo.
Rispondi ESCLUSIVAMENTE con JSON valido, senza testo extra né markdown:
{"winner":"A oppure B","meaning":"2 frasi nette sul perché conviene l'opzione vincente rispetto all'altra","doList":["mossa concreta 1","mossa concreta 2","mossa concreta 3"],"avoidList":["errore da evitare 1","errore da evitare 2"]}`;

    const userPrompt = `Criterio prioritario: ${focusLabel}.
Opzione A: "${optA}"
Opzione B: "${optB}"
${profTxt}`;

    try {
      const reply = await global.NescBridge.callAiRaw(sysPrompt, userPrompt, 0.45);
      const parsedObj = parseJsonObject(reply);
      if (parsedObj && (parsedObj.meaning || Array.isArray(parsedObj.doList))) {
        const merged = {
          winner: String(parsedObj.winner || fallback.winner).toUpperCase().includes('B') ? 'B' : 'A',
          meaning: String(parsedObj.meaning || fallback.meaning).trim(),
          doList: Array.isArray(parsedObj.doList) && parsedObj.doList.length ? parsedObj.doList.slice(0, 4).map((x) => String(x).trim()) : fallback.doList,
          avoidList: Array.isArray(parsedObj.avoidList) && parsedObj.avoidList.length ? parsedObj.avoidList.slice(0, 3).map((x) => String(x).trim()) : fallback.avoidList
        };
        const latest = loadJson(DEC_CACHE_KEY, {});
        latest[cacheKey] = { guide: merged, savedAt: Date.now() };
        saveJson(DEC_CACHE_KEY, Object.fromEntries(Object.entries(latest).slice(-MAX_CACHE)));
        if (decActiveKey === cacheKey) {
          const bodyEl = $('decDrawerContent');
          const badgeEl = $('decDrawerSourceBadge');
          const ttsBtn = $('btnDecDrawerTts');
          const winHead = $('decWinnerHeadline');
          if (winHead) winHead.textContent = `🏆 Verdetto: Opzione ${merged.winner} — ${merged.winner === 'A' ? optA : optB}`;
          if (bodyEl) bodyEl.innerHTML = renderStructuredGuideHtml(merged, metaLineHtml);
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
      if (decActiveKey === cacheKey) {
        const bodyEl = $('decDrawerContent');
        const badgeEl = $('decDrawerSourceBadge');
        const ttsBtn = $('btnDecDrawerTts');
        if (bodyEl) bodyEl.innerHTML = renderStructuredGuideHtml(fallback, metaLineHtml);
        if (badgeEl) {
          badgeEl.textContent = 'Nesc AI ✓';
          badgeEl.classList.remove('is-offline-glitch');
          badgeEl.classList.add('is-ai-ready');
          badgeEl.disabled = true;
        }
        if (ttsBtn) ttsBtn.disabled = false;
      }
    } finally {
      inflight.delete(`dec:${cacheKey}`);
    }
  }

  function renderDecisione(withResult = false) {
    ensureDecisionePane();
    const profile = global.NescBridge?.getProfile?.() || null;
    const calc = profile && global.NescEngine?.calculateDateNumbers ? global.NescEngine.calculateDateNumbers(profile, todayIso()) : null;
    const gpLabel = calc?.personalDay?.label || '—';
    if ($('decGpBadge')) $('decGpBadge').textContent = `Oggi GP ${gpLabel}`;

    const chipsHost = $('decFocusChips');
    if (chipsHost) {
      chipsHost.innerHTML = DEC_FOCUSES.map((f) => `
        <button type="button" class="m3-btn ${f.id === decFocus ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-dec-focus="${f.id}">${f.label}</button>
      `).join('');
      chipsHost.querySelectorAll('[data-dec-focus]').forEach((b) => {
        b.addEventListener('click', () => {
          decFocus = b.getAttribute('data-dec-focus') || 'balanced';
          renderDecisione(Boolean(decOptA && decOptB));
        });
      });
    }

    const resHost = $('decResultHost');
    if (!resHost || !withResult || !decOptA || !decOptB) return;

    const focusObj = DEC_FOCUSES.find((f) => f.id === decFocus) || DEC_FOCUSES[0];
    const localGuide = buildLocalDecisionGuide(decOptA, decOptB, decFocus, gpLabel);
    const metaLineHtml = `<div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-bottom:0.45rem;">Focus: <strong>${esc(focusObj.label)}</strong> • Oggi GP <strong>${esc(gpLabel)}</strong></div>`;

    const aiActive = Boolean(global.NescBridge?.isAiActive?.());
    const cacheKey = `${decOptA.toLowerCase().slice(0, 40)}|${decOptB.toLowerCase().slice(0, 40)}|${decFocus}|${getProfileKey()}`;
    decActiveKey = cacheKey;
    const cached = loadJson(DEC_CACHE_KEY, {})[cacheKey];
    const activeGuide = cached?.guide || localGuide;

    let bodyHtml = '';
    let aiBtnText = aiActive ? 'Nesc AI ✓' : 'Nesc AI';
    let aiBtnClass = aiActive ? 'is-ai-ready' : 'is-offline-glitch';
    let isLoading = false;

    if (cached?.guide) {
      bodyHtml = renderStructuredGuideHtml(cached.guide, metaLineHtml);
    } else if (aiActive) {
      bodyHtml = renderPreloaderHtml('MATRICE DECISIONALE');
      aiBtnText = 'Nesc AI...';
      isLoading = true;
    } else {
      bodyHtml = renderStructuredGuideHtml(localGuide, metaLineHtml);
    }

    const winLabel = activeGuide.winner === 'B' ? decOptB : decOptA;
    resHost.innerHTML = `
      <section class="m3-card" id="decDetailCard" style="border-left:3px solid ${activeGuide.winner === 'B' ? '#ff2bd6' : '#00f0ff'};">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;margin-bottom:0.55rem;flex-wrap:wrap;">
          <div>
            <div id="decWinnerHeadline" style="font-size:0.94rem;font-weight:700;color:var(--md-on-surface);">
              🏆 Verdetto: Opzione ${activeGuide.winner} — ${esc(winLabel)}
            </div>
            <div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-top:0.1rem;">A: ${esc(decOptA)} · B: ${esc(decOptB)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnDecDrawerTts" ${isLoading ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">🔊 Ascolta</button>
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm nesc-ai-badge ${aiBtnClass}" id="decDrawerSourceBadge" ${aiActive ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">${aiBtnText}</button>
          </div>
        </div>
        <div id="decDrawerContent">${bodyHtml}</div>
        <div class="bar-btns" style="margin-top:0.65rem;">
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnDecSaveDossier">💾 Salva in Dossier</button>
        </div>
      </section>
    `;

    $('btnDecDrawerTts')?.addEventListener('click', (e) => {
      const g = loadJson(DEC_CACHE_KEY, {})[cacheKey]?.guide || localGuide;
      const txt = `Verdetto Matrice Decisionale: Opzione ${g.winner}. In pratica: ${g.meaning}. Cosa conviene fare: ${g.doList.join('. ')}. Cosa evitare: ${g.avoidList.join('. ')}`;
      global.NescBridge?.speak?.(txt, e.currentTarget);
    });
    $('decDrawerSourceBadge')?.addEventListener('click', () => {
      if (!aiActive) global.NescBridge?.openAiKeys?.();
    });
    $('btnDecSaveDossier')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const g = loadJson(DEC_CACHE_KEY, {})[cacheKey]?.guide || localGuide;
      const plain = `Opzione A: ${decOptA}\nOpzione B: ${decOptB}\nVerdetto (${focusObj.label}): Opzione ${g.winner}\nIn pratica: ${g.meaning}\nCosa fare: ${g.doList.join(' • ')}\nCosa evitare: ${g.avoidList.join(' • ')}`;
      global.NescBridge?.saveDossier?.({
        type: 'tattica',
        title: `[Decisione] ${decOptA.slice(0, 24)} vs ${decOptB.slice(0, 24)}`,
        question: `${decOptA} vs ${decOptB}`,
        readingDate: todayIso(),
        plainText: plain,
        outputText: plain
      });
      btn.textContent = '✓ Salvato in Dossier';
      btn.disabled = true;
      global.NescBridge?.toast?.('Verdetto salvato nei Dossier.', 'ok');
    });

    if (aiActive && !cached?.guide) {
      ensureDecisioneAi(cacheKey, decOptA, decOptB, focusObj.label, gpLabel, localGuide, metaLineHtml);
    }
  }

  /* ==========================================================================
     2. PIANO D'AZIONE 72 ORE (CHECKLIST TATTICA PERSISTENTE PER PROFILO)
     ========================================================================== */
  function loadPiano72() {
    const store = loadJson(PIANO72_STORAGE_KEY, { version: 1, profiles: {} });
    return store.profiles?.[getProfileKey()] || null;
  }

  function savePiano72(planObj) {
    const store = loadJson(PIANO72_STORAGE_KEY, { version: 1, profiles: {} });
    if (!store.profiles || typeof store.profiles !== 'object') store.profiles = {};
    if (!planObj) delete store.profiles[getProfileKey()];
    else store.profiles[getProfileKey()] = planObj;
    saveJson(PIANO72_STORAGE_KEY, store);
    global.NescTileCache?.invalidateAll?.();
  }

  function getPiano72Stats() {
    const p = loadPiano72();
    if (!p || !Array.isArray(p.days)) return { total: 0, done: 0, goal: '' };
    let total = 0, done = 0;
    p.days.forEach((d) => (d.tasks || []).forEach((t) => { total++; if (t.done) done++; }));
    return { total, done, goal: p.goal || '' };
  }

  function getDayTrafficInfo(iso) {
    const engine = global.NescEngine;
    const profile = global.NescBridge?.getProfile?.() || null;
    if (!engine?.buildMonthlyTrafficLight) return { level: 'yellow', icon: '🟡', gp: '—', reason: '' };
    const [y, m] = iso.split('-').map(Number);
    const sem = engine.buildMonthlyTrafficLight(profile, y, m);
    const d = sem?.days?.find((x) => x.iso === iso);
    const level = d?.level || 'yellow';
    return {
      level,
      icon: level === 'green' ? '🟢' : level === 'red' ? '🔴' : '🟡',
      gp: profile ? (d?.pdLabel || '—') : (d?.guLabel || '—'),
      reason: d?.reason || ''
    };
  }

  function buildLocalPiano72(goal) {
    const t = todayIso();
    const labels = ['Giorno 1 • Oggi', 'Giorno 2 • Domani', 'Giorno 3 • Dopodomani'];
    const days = [0, 1, 2].map((offset) => {
      const iso = addDaysIso(t, offset);
      const info = getDayTrafficInfo(iso);
      let tasks = [];
      if (offset === 0) {
        tasks = info.level === 'red'
          ? [
              { id: `t_${offset}_1`, text: `Prepara dati, bozze e confini su "${goal}" senza forzare firme oggi.`, done: false },
              { id: `t_${offset}_2`, text: 'Taglia una distrazione o un blocco operativo che rallenta il percorso.', done: false }
            ]
          : [
              { id: `t_${offset}_1`, text: `Esegui la prima mossa concreta e visibile su "${goal}" nella fascia oraria migliore.`, done: false },
              { id: `t_${offset}_2`, text: 'Contatta una persona chiave o fissa un passaggio verificabile.', done: false }
            ];
      } else if (offset === 1) {
        tasks = info.level === 'green'
          ? [
              { id: `t_${offset}_1`, text: `Sfrutta il semaforo Verde per spingere, negoziare o consolidare "${goal}".`, done: false },
              { id: `t_${offset}_2`, text: 'Chiedi feedback concreto o conferma scritta sui risultati del Giorno 1.', done: false }
            ]
          : [
              { id: `t_${offset}_1`, text: `Rifinisci i dettagli tecnici e controlla eventuali punti ciechi su "${goal}".`, done: false },
              { id: `t_${offset}_2`, text: 'Prepara il passo finale di chiusura del Giorno 3.', done: false }
            ];
      } else {
        tasks = [
          { id: `t_${offset}_1`, text: `Chiudi il ciclo di 72 ore su "${goal}" con una consegna, firma o decisione netta.`, done: false },
          { id: `t_${offset}_2`, text: 'Valuta cosa ha funzionato e salva l’esito nei Dossier.', done: false }
        ];
      }
      return { iso, dateIt: fmtIt(iso), dayLabel: labels[offset], ...info, tasks };
    });
    return { goal, createdAt: t, source: 'local', days };
  }

  function ensurePiano72Pane() {
    const menu = $('menu-tavolo');
    if (!menu || $('sub-tav-piano72')) return;
    const pane = document.createElement('div');
    pane.className = 'sub-pane hidden';
    pane.id = 'sub-tav-piano72';
    pane.innerHTML = `
      <div class="nesc-settings-stack">
        <section class="m3-card">
          <div class="card-header-row" style="margin-bottom:0.55rem;">
            <div>
              <span class="m3-overline">Checklist Tattica • 3 Giorni</span>
              <h3>🎯 Piano d'Azione 72 Ore</h3>
            </div>
            <span class="m3-badge-tonal" id="piano72ProgressBadge">0/0</span>
          </div>
          <p class="m3-helper-text" style="margin-bottom:0.75rem;">
            Trasforma un obiettivo in 6 mosse concrete distribuite su Oggi, Domani e Dopodomani, calibrate automaticamente sul tuo Semaforo (🟢/🟡/🔴) e Giorno Personale.
          </p>
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
            <input type="text" id="inputPiano72Goal" class="m3-input" style="flex:1;min-width:190px;" placeholder="Es. Chiudere trattativa X, consegnare progetto, preparare colloquio..." />
            <button type="button" class="m3-btn m3-btn-filled" id="btnGenPiano72">🎯 Genera 72h</button>
          </div>
        </section>
        <div id="piano72Host"></div>
      </div>
    `;
    menu.appendChild(pane);

    const generate = async () => {
      const goal = ($('inputPiano72Goal')?.value || '').trim();
      if (!goal) {
        global.NescBridge?.toast?.('Scrivi prima l’obiettivo delle prossime 72 ore.', 'err');
        return;
      }
      const localPlan = buildLocalPiano72(goal);
      const aiActive = Boolean(global.NescBridge?.isAiActive?.() && global.NescBridge?.callAiRaw);
      if (!aiActive) {
        savePiano72(localPlan);
        renderPiano72();
        return;
      }

      const host = $('piano72Host');
      if (host) host.innerHTML = `<section class="m3-card">${renderPreloaderHtml('PIANO 72 ORE')}</section>`;
      const daysSummary = localPlan.days.map((d) => `${d.dayLabel} (${d.dateIt}): Semaforo ${d.level.toUpperCase()}, GP ${d.gp}`).join('\n');
      const profile = global.NescBridge?.getProfile?.();
      const sysPrompt = `Sei Nesc, stratega operativo. Crea un piano d'azione concreto in 3 giorni (2 azioni brevi e pratiche per giorno) rispettando il Semaforo di ogni giorno (Verde=spingi/chiudi, Giallo=costruisci/rifinisci, Rosso=prepara/verifica senza forzature).
Rispondi ESCLUSIVAMENTE con JSON valido, senza testo extra:
{"day1":["azione 1","azione 2"],"day2":["azione 1","azione 2"],"day3":["azione 1","azione 2"]}`;
      const userPrompt = `Obiettivo: "${goal}".\n${profile ? `Soggetto: ${profile.callName}.` : ''}\nCalendario 72h:\n${daysSummary}`;

      try {
        const reply = await global.NescBridge.callAiRaw(sysPrompt, userPrompt, 0.5);
        const obj = parseJsonObject(reply);
        if (obj && (Array.isArray(obj.day1) || Array.isArray(obj.day2))) {
          ['day1', 'day2', 'day3'].forEach((k, idx) => {
            if (Array.isArray(obj[k]) && obj[k].length) {
              localPlan.days[idx].tasks = obj[k].slice(0, 3).map((txt, ti) => ({
                id: `t_${idx}_${ti}`,
                text: String(txt).trim(),
                done: false
              }));
            }
          });
          localPlan.source = 'ai';
        }
      } catch (_) {}
      savePiano72(localPlan);
      renderPiano72();
    };

    $('btnGenPiano72')?.addEventListener('click', generate);
    $('inputPiano72Goal')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); generate(); }
    });
  }

  function renderPiano72() {
    ensurePiano72Pane();
    const plan = loadPiano72();
    const stats = getPiano72Stats();
    if ($('piano72ProgressBadge')) {
      $('piano72ProgressBadge').textContent = stats.total > 0 ? `${stats.done}/${stats.total} fatte` : 'Nessun piano';
    }
    if ($('inputPiano72Goal') && plan?.goal && !$('inputPiano72Goal').value) {
      $('inputPiano72Goal').value = plan.goal;
    }

    const host = $('piano72Host');
    if (!host) return;
    if (!plan || !Array.isArray(plan.days)) {
      host.innerHTML = '<section class="m3-card"><div class="m3-helper-text">Nessun piano attivo per questo profilo. Inserisci un obiettivo sopra e premi <strong>Genera 72h</strong>.</div></section>';
      return;
    }

    const aiActive = Boolean(global.NescBridge?.isAiActive?.());
    const pct = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;

    const daysHtml = plan.days.map((d, di) => {
      const col = d.level === 'green' ? '#39ff88' : d.level === 'red' ? '#ff3b5c' : '#ffc857';
      return `
        <div class="m3-surface-box" style="margin-bottom:0.55rem;padding:0.65rem 0.75rem;border-left:3px solid ${col};">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;margin-bottom:0.4rem;flex-wrap:wrap;">
            <strong style="font-size:0.88rem;">${d.icon} ${esc(d.dayLabel)} (${esc(d.dateIt)})</strong>
            <span class="m3-badge-tonal" style="font-size:0.7rem;">GP ${esc(d.gp)}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:0.35rem;">
            ${(d.tasks || []).map((t, ti) => `
              <label style="display:flex;align-items:flex-start;gap:0.5rem;cursor:pointer;font-size:0.84rem;line-height:1.4;${t.done ? 'opacity:0.55;text-decoration:line-through;' : ''}">
                <input type="checkbox" data-p72-day="${di}" data-p72-task="${ti}" ${t.done ? 'checked' : ''} style="margin-top:0.2rem;" />
                <span>${esc(t.text)}</span>
              </label>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    host.innerHTML = `
      <section class="m3-card" id="piano72DetailCard">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;margin-bottom:0.55rem;flex-wrap:wrap;">
          <div>
            <div style="font-size:0.94rem;font-weight:700;">🎯 ${esc(plan.goal)}</div>
            <div style="font-size:0.76rem;color:var(--md-on-surface-variant);">Avanzamento: <strong>${pct}%</strong> (${stats.done}/${stats.total} mosse completate)</div>
          </div>
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnP72Tts" style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">🔊 Ascolta</button>
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm nesc-ai-badge ${aiActive ? 'is-ai-ready' : 'is-offline-glitch'}" id="p72AiBadge" ${aiActive ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">${aiActive ? 'Nesc AI ✓' : 'Nesc AI'}</button>
          </div>
        </div>
        <div style="height:5px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;margin-bottom:0.75rem;">
          <div style="height:100%;width:${pct}%;background:#39ff88;transition:width 0.25s ease;"></div>
        </div>
        ${daysHtml}
        <div class="bar-btns" style="margin-top:0.65rem;gap:0.45rem;flex-wrap:wrap;">
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnP72SaveDossier">💾 Salva in Dossier</button>
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnP72Reset">Reset piano</button>
        </div>
      </section>
    `;

    host.querySelectorAll('[data-p72-day]').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        const di = Number(e.currentTarget.getAttribute('data-p72-day'));
        const ti = Number(e.currentTarget.getAttribute('data-p72-task'));
        const latest = loadPiano72();
        if (latest?.days?.[di]?.tasks?.[ti]) {
          latest.days[di].tasks[ti].done = e.currentTarget.checked;
          savePiano72(latest);
          renderPiano72();
        }
      });
    });

    $('btnP72Tts')?.addEventListener('click', (e) => {
      const txt = `Piano 72 ore per ${plan.goal}. ` + plan.days.map((d) => `${d.dayLabel}: ${(d.tasks || []).map((t) => t.text).join('. ')}`).join(' ');
      global.NescBridge?.speak?.(txt, e.currentTarget);
    });
    $('p72AiBadge')?.addEventListener('click', () => {
      if (!aiActive) global.NescBridge?.openAiKeys?.();
    });
    $('btnP72SaveDossier')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const plain = `Obiettivo 72h: ${plan.goal}\n` + plan.days.map((d) => `${d.dayLabel} (${d.dateIt} • GP ${d.gp}):\n` + (d.tasks || []).map((t) => `${t.done ? '✓' : '•'} ${t.text}`).join('\n')).join('\n\n');
      global.NescBridge?.saveDossier?.({
        type: 'tattica',
        title: `[Piano 72h] ${plan.goal.slice(0, 42)}`,
        question: plan.goal,
        readingDate: todayIso(),
        plainText: plain,
        outputText: plain
      });
      btn.textContent = '✓ Salvato in Dossier';
      btn.disabled = true;
      global.NescBridge?.toast?.('Piano 72 Ore salvato nei Dossier.', 'ok');
    });
    $('btnP72Reset')?.addEventListener('click', () => {
      savePiano72(null);
      if ($('inputPiano72Goal')) $('inputPiano72Goal').value = '';
      renderPiano72();
      global.NescBridge?.toast?.('Piano 72 Ore azzerato.', 'ok');
    });
  }

  /* ==========================================================================
     3. TELEMETRIA USO STRUMENTI TAVOLO (PIÙ USATI PER PROFILO)
     ========================================================================== */
  function trackUsage(subTabKey) {
    if (!subTabKey || !TAVOLO_TOOLS[subTabKey]) return;
    const all = loadJson(USAGE_STORAGE_KEY, {});
    const pk = getProfileKey();
    const map = (all[pk] && typeof all[pk] === 'object') ? all[pk] : {};
    const prev = map[subTabKey] || { count: 0, lastAt: 0 };
    map[subTabKey] = { count: (Number(prev.count) || 0) + 1, lastAt: Date.now() };
    all[pk] = map;
    saveJson(USAGE_STORAGE_KEY, all);
  }

  function getTopUsed(limit = 4) {
    const all = loadJson(USAGE_STORAGE_KEY, {});
    const map = all[getProfileKey()] || {};
    const ranked = Object.entries(map)
      .filter(([k, v]) => TAVOLO_TOOLS[k] && Number(v?.count) > 0)
      .sort((a, b) => (b[1].count - a[1].count) || ((b[1].lastAt || 0) - (a[1].lastAt || 0)))
      .map(([k, v]) => ({ id: k, ...TAVOLO_TOOLS[k], count: Number(v.count) || 0 }));

    const seen = new Set(ranked.map((x) => x.id));
    for (const defId of DEFAULT_TOP_TOOLS) {
      if (ranked.length >= limit) break;
      if (!seen.has(defId) && TAVOLO_TOOLS[defId]) {
        ranked.push({ id: defId, ...TAVOLO_TOOLS[defId], count: 0 });
        seen.add(defId);
      }
    }
    return ranked.slice(0, limit);
  }

  function getUsageSig() {
    return getTopUsed(4).map((x) => `${x.id}:${x.count}`).join(',');
  }

  global.NescTavoloPro = {
    PIANO72_STORAGE_KEY,
    ensureDecisionePane,
    renderDecisione,
    ensurePiano72Pane,
    renderPiano72,
    getPiano72Stats,
    trackUsage,
    getTopUsed,
    getUsageSig
  };
})(typeof window !== 'undefined' ? window : globalThis);
