/* ==========================================================================
   NESC // RADAR 5 ASSI (modules/radar5-panel.js)
   Confronto Data A vs Data B con scheda operativa strutturata (stessa
   grafica di Quadrante 24h / Semaforo / Panorama 12 Mesi), pulsante Nesc AI
   ufficiale, Auto-Scanner 30g, evento opzionale, assi cliccabili e Dossier.
   ========================================================================== */
(function (global) {
  'use strict';

  const AI_CACHE_KEY = 'nesc_radar5_ai_cache_v1';
  const MAX_CACHE_ENTRIES = 36;

  const GOALS = [
    { id: 'balanced', label: 'Equilibrato', w: [1, 1, 1, 1, 1] },
    { id: 'money', label: '💼 Firme & Materia', w: [1.6, 1.0, 0.8, 1.8, 1.0] },
    { id: 'talk', label: '💬 Trattative', w: [0.8, 1.7, 1.7, 0.8, 1.0] },
    { id: 'defense', label: '🛡️ Tenuta', w: [0.7, 1.6, 0.9, 1.0, 1.8] }
  ];

  const AXIS_META = [
    { name: 'Azione', desc: 'Capacità di sbloccare, partire e portare avanti decisioni rapide senza esitazioni.' },
    { name: 'Lucidità', desc: 'Chiarezza mentale, lettura dei dettagli, analisi e controllo su errori o clausole.' },
    { name: 'Relazioni', desc: 'Sintonia, mediazione, ascolto e capacità di trovare accordi con altre persone.' },
    { name: 'Materia', desc: 'Concretezza economica, firme, risorse pratiche, lavoro e ritorno tangibile.' },
    { name: 'Tenuta', desc: 'Resistenza allo stress, stabilità emotiva e capacità di reggere attriti o imprevisti.' }
  ];

  let radar5Goal = 'balanced';
  let selectedAxisIdx = null;
  let eventContextText = '';
  let activeRenderKey = '';
  const inflightKeys = new Set();

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function addDaysIso(baseIso, deltaDays) {
    const parts = String(baseIso || todayIso()).split('-').map(Number);
    const dt = new Date(parts[0], (parts[1] || 1) - 1, (parts[2] || 1) + Number(deltaDays || 0));
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function getProfileKey() {
    return global.NescAuthSync?.getActiveProfileKey?.() || '__default__';
  }

  function ensureStyles() {
    if (document.getElementById('nescRadar5Styles')) return;
    const style = document.createElement('style');
    style.id = 'nescRadar5Styles';
    style.textContent = `
      @keyframes nescR5Scan {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(220%); }
      }
      @keyframes nescR5Pulse {
        0%, 100% { opacity: 0.45; }
        50% { opacity: 0.9; }
      }
      .nesc-r5-loader-wrap {
        position: relative;
        overflow: hidden;
        padding: 0.7rem 0.75rem;
        border-radius: 12px;
        background: rgba(0, 240, 255, 0.04);
        border: 1px dashed rgba(0, 240, 255, 0.28);
      }
      .nesc-r5-loader-scan {
        position: absolute;
        top: 0;
        left: 0;
        width: 45%;
        height: 2px;
        background: linear-gradient(90deg, transparent, #00f0ff, #ff2bd6, transparent);
        animation: nescR5Scan 1.35s linear infinite;
      }
      .nesc-r5-loader-title {
        font-family: 'Roboto Mono', monospace;
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.05em;
        color: #00f0ff;
        margin-bottom: 0.55rem;
      }
      .nesc-r5-skel-line {
        height: 10px;
        border-radius: 6px;
        background: linear-gradient(90deg, rgba(255,255,255,0.06), rgba(0,240,255,0.16), rgba(255,43,214,0.1), rgba(255,255,255,0.06));
        margin-bottom: 0.4rem;
        animation: nescR5Pulse 1.25s ease-in-out infinite;
      }
    `;
    document.head.appendChild(style);
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(AI_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_) {}
    return {};
  }

  function saveCache(cacheObj) {
    try {
      const entries = Object.entries(cacheObj).slice(-MAX_CACHE_ENTRIES);
      localStorage.setItem(AI_CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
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

  function renderAiPreloaderHtml(titleText) {
    return `
      <div class="nesc-r5-loader-wrap">
        <div class="nesc-r5-loader-scan"></div>
        <div class="nesc-r5-loader-title">⚡ DECODIFICA NESC AI • ${esc(titleText)}...</div>
        <div class="nesc-r5-skel-line" style="width:92%;"></div>
        <div class="nesc-r5-skel-line" style="width:74%;margin-bottom:0.65rem;"></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0.55rem;">
          <div class="m3-surface-box" style="margin:0;padding:0.55rem 0.65rem;border-left:3px solid rgba(57,255,136,0.45);">
            <div class="nesc-r5-skel-line" style="width:55%;"></div>
            <div class="nesc-r5-skel-line" style="width:88%;"></div>
            <div class="nesc-r5-skel-line" style="width:78%;margin-bottom:0;"></div>
          </div>
          <div class="m3-surface-box" style="margin:0;padding:0.55rem 0.65rem;border-left:3px solid rgba(255,77,109,0.45);">
            <div class="nesc-r5-skel-line" style="width:50%;"></div>
            <div class="nesc-r5-skel-line" style="width:84%;"></div>
            <div class="nesc-r5-skel-line" style="width:70%;margin-bottom:0;"></div>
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
    return fallbackGuide;
  }

  function buildLocalComparisonGuide(ctx) {
    const { winLabel, loseLabel, winScore, loseScore, bestAxis, weakAxis, winDebt, loseDebt, goalLabel, eventTxt } = ctx;
    const margin = Math.abs(winScore - loseScore);
    const evPrefix = eventTxt ? `Per "${eventTxt}" (${goalLabel}): ` : `Con focus ${goalLabel}: `;
    const marginTxt = margin >= 12
      ? `il vantaggio di ${winLabel} è netto (+${margin} punti).`
      : margin >= 5
        ? `${winLabel} parte avanti con un margine utile (+${margin} punti).`
        : `le due date sono molto vicine (${winScore}% vs ${loseScore}%): fa la differenza il singolo asse forte.`;

    const debtNote = winDebt
      ? ' Attenzione: anche la data vincente ha un debito karmico attivo, quindi muoviti con doppia verifica.'
      : loseDebt
        ? ` ${loseLabel} ha un debito karmico attivo: meglio evitarla per mosse definitive.`
        : '';

    const meaning = `${evPrefix}${marginTxt} Il punto di forza è ${bestAxis.name} (${bestAxis.val}%), mentre l’asse più scoperto resta ${weakAxis.name} (${weakAxis.val}%).${debtNote}`;
    const doList = [
      `Sposta la mossa principale o la decisione chiave su ${winLabel}, sfruttando l’asse ${bestAxis.name} (${bestAxis.val}%).`,
      `Usa ${loseLabel} come giornata di preparazione, raccolta dati o bozze senza forzare la chiusura.`,
      `Prima di agire su ${winLabel}, controlla le Ore Planetarie per centrare la fascia oraria migliore.`
    ];
    const avoidList = [
      `Evita di forzare proprio sul lato ${weakAxis.name} (${weakAxis.val}%), dove il margine d’errore è più alto.`,
      winDebt || loseDebt
        ? 'Evita firme frettolose o promesse definitive sotto debito karmico.'
        : `Non rimandare la preparazione all’ultimo minuto contando solo sul punteggio alto di ${winLabel}.`
    ];
    return { meaning, doList, avoidList };
  }

  function buildSpeakableText(header, guide) {
    if (!guide) return '';
    return [
      header,
      guide.meaning ? `In pratica: ${guide.meaning}` : '',
      Array.isArray(guide.doList) && guide.doList.length ? `Cosa conviene fare: ${guide.doList.join('. ')}` : '',
      Array.isArray(guide.avoidList) && guide.avoidList.length ? `Cosa evitare: ${guide.avoidList.join('. ')}` : ''
    ].filter(Boolean).join(' ');
  }

  async function ensureRadarAi(cacheKey, ctx, fallbackGuide, metaLineHtml) {
    if (!global.NescBridge?.isAiActive?.() || typeof global.NescBridge?.callAiRaw !== 'function') return;
    if (loadCache()[cacheKey]?.guide || inflightKeys.has(cacheKey)) return;

    inflightKeys.add(cacheKey);
    const profile = global.NescBridge?.getProfile?.();
    const profTxt = profile
      ? `Soggetto: ${profile.callName} (Cammino ${profile.lifePath?.label || '—'}).`
      : 'Profilo non impostato.';
    const axesLine = AXIS_META.map((ax, i) => `${ax.name}: A=${ctx.axesA[i]}% vs B=${ctx.axesB[i]}%`).join(' | ');

    const sysPrompt = `Sei Nesc, consulente operativo di tempismo e confronto date.
Confronta Data A e Data B in italiano diretto, concreto e senza misticismo vago.
Rispondi ESCLUSIVAMENTE con JSON valido, senza testo extra né markdown:
{"meaning":"2 frasi chiare su perché conviene una data rispetto all'altra per l'obiettivo/evento","doList":["mossa concreta 1","mossa concreta 2","mossa concreta 3"],"avoidList":["cosa evitare 1","cosa evitare 2"]}`;

    const userPrompt = `Obiettivo: ${ctx.goalLabel}.
${ctx.eventTxt ? `Evento specifico indicato dall'utente: "${ctx.eventTxt}".` : 'Confronto generale tra due date.'}
Data A: ${ctx.dateItA} (Indice ${ctx.avgA}%, Debito: ${ctx.debtA ? 'SI' : 'NO'}).
Data B: ${ctx.dateItB} (Indice ${ctx.avgB}%, Debito: ${ctx.debtB ? 'SI' : 'NO'}).
Dettaglio 5 assi: ${axesLine}.
${profTxt}
Genera il JSON operativo personalizzato.`;

    try {
      const reply = await global.NescBridge.callAiRaw(sysPrompt, userPrompt, 0.5);
      if (reply && reply.trim()) {
        const parsed = parseAiGuideReply(reply, fallbackGuide);
        const cache = loadCache();
        cache[cacheKey] = { guide: parsed, savedAt: Date.now() };
        saveCache(cache);
        if (activeRenderKey === cacheKey) {
          const bodyEl = $('r5DrawerContent');
          const badgeEl = $('r5DrawerSourceBadge');
          const ttsBtn = $('btnR5DrawerTts');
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
      if (activeRenderKey === cacheKey) {
        const bodyEl = $('r5DrawerContent');
        const badgeEl = $('r5DrawerSourceBadge');
        const ttsBtn = $('btnR5DrawerTts');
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
      inflightKeys.delete(cacheKey);
    }
  }

  function findBestDateInNext30Days(engine, profile, gDef) {
    const start = todayIso();
    const wSum = gDef.w.reduce((x, y) => x + y, 0);
    let bestIso = addDaysIso(start, 1);
    let bestScore = -1;
    let bestHasDebt = true;

    for (let d = 1; d <= 30; d++) {
      const iso = addDaysIso(start, d);
      const s = engine.scoreDateAxes(profile, iso);
      const weighted = Math.round(s.axes.reduce((acc, v, i) => acc + v * gDef.w[i], 0) / wSum);
      const better =
        weighted > bestScore ||
        (weighted === bestScore && !s.isDebt && bestHasDebt);
      if (better) {
        bestScore = weighted;
        bestIso = iso;
        bestHasDebt = Boolean(s.isDebt);
      }
    }
    return { iso: bestIso, score: bestScore };
  }

  function render(opts = {}) {
    ensureStyles();
    const engine = global.NescEngine;
    if (!engine?.scoreDateAxes) return;

    const currentProfile = global.NescBridge?.getProfile?.() || null;
    const inpA = $('inputRadarDateA');
    const inpB = $('inputRadarDateB');
    const isoA = inpA?.value || todayIso();
    const isoB = inpB?.value || addDaysIso(todayIso(), 7);
    if (inpA && !inpA.value) inpA.value = isoA;
    if (inpB && !inpB.value) inpB.value = isoB;

    const gDef = GOALS.find((g) => g.id === radar5Goal) || GOALS[0];

    const presetsHost = $('radar5Presets');
    if (presetsHost && !presetsHost.dataset.boundRadarPresetsV2) {
      presetsHost.dataset.boundRadarPresetsV2 = '1';
      // Aggiunge il bottone Auto-Scanner 30g se non già presente
      if (!presetsHost.querySelector('[data-radar-preset="auto-top-30"]')) {
        const autoBtn = document.createElement('button');
        autoBtn.type = 'button';
        autoBtn.className = 'm3-btn m3-btn-tonal m3-btn-sm';
        autoBtn.setAttribute('data-radar-preset', 'auto-top-30');
        autoBtn.textContent = '🔎 Trova Data Top (30g)';
        presetsHost.appendChild(autoBtn);
      }
      presetsHost.querySelectorAll('[data-radar-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = btn.getAttribute('data-radar-preset');
          const t = todayIso();
          if (p === 'today-tmr') {
            if ($('inputRadarDateA')) $('inputRadarDateA').value = t;
            if ($('inputRadarDateB')) $('inputRadarDateB').value = addDaysIso(t, 1);
          } else if (p === 'today-7') {
            if ($('inputRadarDateA')) $('inputRadarDateA').value = t;
            if ($('inputRadarDateB')) $('inputRadarDateB').value = addDaysIso(t, 7);
          } else if (p === 'today-14') {
            if ($('inputRadarDateA')) $('inputRadarDateA').value = t;
            if ($('inputRadarDateB')) $('inputRadarDateB').value = addDaysIso(t, 14);
          } else if (p === 'swap') {
            const curA = $('inputRadarDateA')?.value || t;
            const curB = $('inputRadarDateB')?.value || addDaysIso(t, 7);
            if ($('inputRadarDateA')) $('inputRadarDateA').value = curB;
            if ($('inputRadarDateB')) $('inputRadarDateB').value = curA;
          } else if (p === 'auto-top-30') {
            const activeGoal = GOALS.find((g) => g.id === radar5Goal) || GOALS[0];
            const prof = global.NescBridge?.getProfile?.() || null;
            const best = findBestDateInNext30Days(engine, prof, activeGoal);
            if ($('inputRadarDateA')) $('inputRadarDateA').value = t;
            if ($('inputRadarDateB')) $('inputRadarDateB').value = best.iso;
            global.NescBridge?.toast?.(`Data Top trovata (${best.iso} • ${best.score}%) per ${activeGoal.label}.`, 'ok');
          }
          render(opts);
        });
      });
    }

    const goalChipsHost = $('radar5GoalChips');
    if (goalChipsHost) {
      goalChipsHost.innerHTML = GOALS.map((g) => `
        <button type="button" class="m3-btn ${g.id === radar5Goal ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-radar-goal="${g.id}">${g.label}</button>
      `).join('');
      goalChipsHost.querySelectorAll('[data-radar-goal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          radar5Goal = btn.getAttribute('data-radar-goal') || 'balanced';
          render(opts);
        });
      });
    }

    const wSum = gDef.w.reduce((x, y) => x + y, 0);
    const a = engine.scoreDateAxes(currentProfile, isoA);
    const b = engine.scoreDateAxes(currentProfile, isoB);
    const avgA = Math.round(a.axes.reduce((acc, v, i) => acc + v * gDef.w[i], 0) / wSum);
    const avgB = Math.round(b.axes.reduce((acc, v, i) => acc + v * gDef.w[i], 0) / wSum);

    if ($('radar5WinnerBadge')) {
      $('radar5WinnerBadge').textContent = avgA >= avgB ? `Vince Data A (${avgA}%)` : `Vince Data B (${avgB}%)`;
    }

    const labels = AXIS_META.map((x) => x.name);
    const cx = 150, cy = 140, R = 92;
    const pt = (idx, pct) => {
      const ang = (idx * 72 - 90) * Math.PI / 180;
      const rad = (pct / 100) * R;
      return `${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`;
    };
    const gridPolys = [25, 50, 75, 100].map((lv) => `<polygon points="${[0, 1, 2, 3, 4].map((i) => pt(i, lv)).join(' ')}" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>`).join('');
    const axisLines = [0, 1, 2, 3, 4].map((i) => {
      const [x, y] = pt(i, 100).split(',');
      const [lx, ly] = pt(i, 118).split(',');
      const isSelAx = selectedAxisIdx === i;
      return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${isSelAx ? '#00f0ff' : 'rgba(255,255,255,0.15)'}" stroke-width="${isSelAx ? '1.8' : '1'}"/>
        <text x="${lx}" y="${ly}" text-anchor="middle" fill="${isSelAx ? '#00f0ff' : '#eaf6ff'}" font-weight="${isSelAx ? '700' : '400'}" font-size="10" font-family="Roboto Mono, monospace" data-radar-axis="${i}" style="cursor:pointer;">${labels[i]}</text>`;
    }).join('');
    const polyA = `<polygon points="${a.axes.map((v, i) => pt(i, v)).join(' ')}" fill="rgba(0,240,255,0.22)" stroke="#00f0ff" stroke-width="2.2"/>`;
    const polyB = `<polygon points="${b.axes.map((v, i) => pt(i, v)).join(' ')}" fill="rgba(255,43,214,0.18)" stroke="#ff2bd6" stroke-width="2.2"/>`;

    if ($('radar5ChartHost')) {
      $('radar5ChartHost').innerHTML = `<svg viewBox="0 0 300 280" style="width:100%;max-width:300px;height:auto;background:rgba(6,8,16,0.65);border-radius:12px;border:1px solid var(--md-outline-variant);">${gridPolys}${axisLines}${polyB}${polyA}</svg>`;
      $('radar5ChartHost').querySelectorAll('[data-radar-axis]').forEach((el) => {
        el.addEventListener('click', () => {
          const idx = Number(el.getAttribute('data-radar-axis'));
          selectedAxisIdx = selectedAxisIdx === idx ? null : idx;
          render(opts);
        });
      });
    }

    const summaryHost = $('radar5SummaryBox');
    if (!summaryHost) return;

    const winIsA = avgA >= avgB;
    const winIso = winIsA ? isoA : isoB;
    const winAxes = winIsA ? a.axes : b.axes;
    const winLabel = winIsA ? `Data A (${a.dateIt})` : `Data B (${b.dateIt})`;
    const loseLabel = winIsA ? `Data B (${b.dateIt})` : `Data A (${a.dateIt})`;
    const winCol = winIsA ? '#00f0ff' : '#ff2bd6';

    let bestIdx = 0, weakIdx = 0;
    winAxes.forEach((v, idx) => {
      if (v > winAxes[bestIdx]) bestIdx = idx;
      if (v < winAxes[weakIdx]) weakIdx = idx;
    });

    const moonA = engine.calculateMoonPhase ? engine.calculateMoonPhase(isoA) : null;
    const moonB = engine.calculateMoonPhase ? engine.calculateMoonPhase(isoB) : null;
    const dayA = currentProfile && engine.calculateDay ? engine.calculateDay(currentProfile, isoA) : null;
    const dayB = currentProfile && engine.calculateDay ? engine.calculateDay(currentProfile, isoB) : null;

    const compCtx = {
      winLabel,
      loseLabel,
      winScore: Math.max(avgA, avgB),
      loseScore: Math.min(avgA, avgB),
      bestAxis: { name: labels[bestIdx], val: winAxes[bestIdx] },
      weakAxis: { name: labels[weakIdx], val: winAxes[weakIdx] },
      winDebt: winIsA ? a.isDebt : b.isDebt,
      loseDebt: winIsA ? b.isDebt : a.isDebt,
      goalLabel: gDef.label,
      eventTxt: eventContextText.trim(),
      dateItA: a.dateIt,
      dateItB: b.dateIt,
      avgA,
      avgB,
      debtA: a.isDebt,
      debtB: b.isDebt,
      axesA: a.axes,
      axesB: b.axes
    };

    const localGuide = buildLocalComparisonGuide(compCtx);
    const metaLineHtml = `<div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-bottom:0.45rem;">Focus: <strong>${esc(gDef.label)}</strong>${compCtx.eventTxt ? ` • Evento: <strong>${esc(compCtx.eventTxt)}</strong>` : ''} • Asse top: <strong>${labels[bestIdx]} (${winAxes[bestIdx]}%)</strong></div>`;

    const aiActive = Boolean(global.NescBridge?.isAiActive?.());
    const cacheKey = `${isoA}|${isoB}|${radar5Goal}|${compCtx.eventTxt.toLowerCase().slice(0, 48)}|${getProfileKey()}`;
    activeRenderKey = cacheKey;
    const cachedAi = loadCache()[cacheKey];

    let bodyHtml = '';
    let aiBtnText = aiActive ? 'Nesc AI ✓' : 'Nesc AI';
    let aiBtnClass = aiActive ? 'is-ai-ready' : 'is-offline-glitch';
    let isLoading = false;

    if (cachedAi?.guide) {
      bodyHtml = renderStructuredGuideHtml(cachedAi.guide, metaLineHtml);
    } else if (aiActive) {
      bodyHtml = renderAiPreloaderHtml(`${a.dateIt} VS ${b.dateIt}`);
      aiBtnText = 'Nesc AI...';
      isLoading = true;
    } else {
      bodyHtml = renderStructuredGuideHtml(localGuide, metaLineHtml);
    }

    const barsHtml = AXIS_META.map((ax, i) => {
      const va = a.axes[i], vb = b.axes[i];
      const diff = va - vb;
      const diffTxt = diff === 0 ? '=' : diff > 0 ? `+${diff}% A` : `+${Math.abs(diff)}% B`;
      const diffCol = diff === 0 ? '#94a3b8' : diff > 0 ? '#00f0ff' : '#ff2bd6';
      const isOpenAx = selectedAxisIdx === i;
      const winnerAxisTxt = diff === 0
        ? 'Parità esatta tra Data A e Data B su questo asse.'
        : diff > 0
          ? `Data A (${a.dateIt}) domina di +${diff}% su ${ax.name}.`
          : `Data B (${b.dateIt}) domina di +${Math.abs(diff)}% su ${ax.name}.`;

      return `<div data-radar-axis="${i}" style="margin-bottom:0.55rem;cursor:pointer;padding:0.3rem 0.4rem;border-radius:8px;${isOpenAx ? 'background:rgba(0,240,255,0.07);border:1px solid rgba(0,240,255,0.3);' : 'border:1px solid transparent;'}">
        <div style="display:flex;justify-content:space-between;align-items:baseline;font-size:0.86rem;margin-bottom:0.2rem;">
          <strong>${ax.name} ${isOpenAx ? '▴' : '▾'}</strong>
          <span><span style="color:#00f0ff;font-weight:700;">${va}%</span> vs <span style="color:#ff2bd6;font-weight:700;">${vb}%</span> <span style="color:${diffCol};font-size:0.78rem;margin-left:0.3rem;">(${diffTxt})</span></span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.35rem;">
          <div class="nesc-v2-bar-track"><div class="nesc-v2-bar-fill" style="width:${va}%;background:#00f0ff;"></div></div>
          <div class="nesc-v2-bar-track"><div class="nesc-v2-bar-fill" style="width:${vb}%;background:#ff2bd6;"></div></div>
        </div>
        ${isOpenAx ? `<div style="margin-top:0.35rem;font-size:0.77rem;line-height:1.4;color:var(--md-on-surface-variant);">${esc(ax.desc)} <strong style="color:var(--md-on-surface);">${esc(winnerAxisTxt)}</strong></div>` : ''}
      </div>`;
    }).join('');

    summaryHost.innerHTML = `
      <div class="m3-surface-box" style="margin-bottom:0.75rem;padding:0.55rem 0.7rem;">
        <div style="display:flex;gap:0.45rem;align-items:center;flex-wrap:wrap;">
          <input type="text" id="inputRadar5Event" class="m3-input" value="${esc(eventContextText)}" placeholder="Per quale evento? (es. Colloquio, firma contratto, chiarimento...)" style="flex:1;min-width:190px;min-height:36px;font-size:0.84rem;" />
          <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnRadar5ApplyEvent" style="min-height:36px;">Calibra</button>
        </div>
      </div>

      <div id="radar5DetailCard" class="m3-surface-box" style="margin-bottom:0.8rem;padding:0.75rem 0.85rem;border-left:3px solid ${winCol};">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;margin-bottom:0.55rem;flex-wrap:wrap;">
          <div>
            <div style="font-size:0.94rem;font-weight:700;color:var(--md-on-surface);">
              🏆 Vince ${esc(winLabel)} (${Math.max(avgA, avgB)}% vs ${Math.min(avgA, avgB)}%)
            </div>
            <div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-top:0.1rem;">
              🚀 Asse forte: <strong>${labels[bestIdx]} (${winAxes[bestIdx]}%)</strong> · ⚠️ Punto debole: <strong>${labels[weakIdx]} (${winAxes[weakIdx]}%)</strong>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnR5DrawerTts" ${isLoading ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">🔊 Ascolta</button>
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm nesc-ai-badge ${aiBtnClass}" id="r5DrawerSourceBadge" ${aiActive ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">${aiBtnText}</button>
          </div>
        </div>
        <div id="r5DrawerContent">${bodyHtml}</div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:0.55rem;margin-bottom:0.85rem;">
        <div class="m3-surface-box" style="border-color:rgba(0,240,255,0.35);">
          <div class="nesc-v2-overline" style="color:#00f0ff;">Data A • ${esc(a.dateIt)}</div>
          <div style="font-size:0.86rem;">GP: <strong>${esc(dayA?.personalDay?.label || '—')}</strong> · 🌙 ${moonA ? `${moonA.illumination}%` : '—'}</div>
          ${a.isDebt ? '<div style="color:#ff3b5c;font-size:0.8rem;font-weight:700;margin-top:0.2rem;">⚠️ Debito Karmico attivo</div>' : '<div style="color:#39ff88;font-size:0.8rem;margin-top:0.2rem;">✓ Nessun debito</div>'}
        </div>
        <div class="m3-surface-box" style="border-color:rgba(255,43,214,0.35);">
          <div class="nesc-v2-overline" style="color:#ff2bd6;">Data B • ${esc(b.dateIt)}</div>
          <div style="font-size:0.86rem;">GP: <strong>${esc(dayB?.personalDay?.label || '—')}</strong> · 🌙 ${moonB ? `${moonB.illumination}%` : '—'}</div>
          ${b.isDebt ? '<div style="color:#ff3b5c;font-size:0.8rem;font-weight:700;margin-top:0.2rem;">⚠️ Debito Karmico attivo</div>' : '<div style="color:#39ff88;font-size:0.8rem;margin-top:0.2rem;">✓ Nessun debito</div>'}
        </div>
      </div>

      <div class="m3-helper-text" style="font-size:0.75rem;margin-bottom:0.35rem;">Tocca un asse per vedere cosa misura e chi domina:</div>
      ${barsHtml}

      <div class="bar-btns" style="margin-top:0.65rem;gap:0.45rem;flex-wrap:wrap;">
        <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnRadarWinToOre" data-ore-iso="${esc(winIso)}">🕒 Ore Planetarie data vincente (${esc(winIsA ? a.dateIt : b.dateIt)})</button>
        <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnRadarSaveDossier">💾 Salva in Dossier</button>
      </div>
    `;

    const applyEvent = () => {
      eventContextText = ($('inputRadar5Event')?.value || '').trim();
      render(opts);
    };
    $('btnRadar5ApplyEvent')?.addEventListener('click', applyEvent);
    $('inputRadar5Event')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyEvent();
      }
    });

    $('btnR5DrawerTts')?.addEventListener('click', (e) => {
      const latest = loadCache()[cacheKey];
      const guide = latest?.guide || localGuide;
      const header = `Confronto Radar 5 Assi: vince ${winLabel} con ${Math.max(avgA, avgB)} percento contro ${Math.min(avgA, avgB)} percento.`;
      const txt = buildSpeakableText(header, guide);
      if (txt) global.NescBridge?.speak?.(txt, e.currentTarget);
    });

    $('r5DrawerSourceBadge')?.addEventListener('click', () => {
      if (!aiActive) global.NescBridge?.openAiKeys?.();
    });

    summaryHost.querySelectorAll('[data-radar-axis]').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = Number(el.getAttribute('data-radar-axis'));
        selectedAxisIdx = selectedAxisIdx === idx ? null : idx;
        render(opts);
      });
    });

    summaryHost.querySelector('#btnRadarWinToOre')?.addEventListener('click', (e) => {
      const tIso = e.currentTarget.getAttribute('data-ore-iso');
      if (!tIso) return;
      if ($('inputOreDate')) $('inputOreDate').value = tIso;
      global.NescPlanetaryHours?.resetSelection?.();
      if (typeof opts.onOpenOre === 'function') opts.onOpenOre(tIso);
    });

    summaryHost.querySelector('#btnRadarSaveDossier')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const latest = loadCache()[cacheKey];
      const guide = latest?.guide || localGuide;
      const title = `[Radar 5 Assi] ${a.dateIt} vs ${b.dateIt}${compCtx.eventTxt ? ` (${compCtx.eventTxt.slice(0, 28)})` : ''}`;
      const plain = [
        `Vince ${winLabel} (${Math.max(avgA, avgB)}% vs ${Math.min(avgA, avgB)}%) — Focus: ${gDef.label}`,
        `In pratica: ${guide.meaning}`,
        `Cosa conviene fare: ${guide.doList.join(' • ')}`,
        `Cosa evitare: ${guide.avoidList.join(' • ')}`
      ].join('\n');
      global.NescBridge?.saveDossier?.({
        type: 'tattica',
        title,
        question: compCtx.eventTxt || `Confronto ${a.dateIt} vs ${b.dateIt}`,
        readingDate: winIso,
        plainText: plain,
        outputText: plain
      });
      btn.textContent = '✓ Salvato in Dossier';
      btn.disabled = true;
      global.NescBridge?.toast?.('Confronto Radar 5 Assi salvato nei Dossier.', 'ok');
    });

    const r5Pane = $('sub-cal-radar5');
    const isVisible = Boolean(r5Pane && !r5Pane.classList.contains('hidden'));
    if (isVisible && aiActive && !cachedAi?.guide) {
      ensureRadarAi(cacheKey, compCtx, localGuide, metaLineHtml);
    }
  }

  global.NescRadar5Panel = { render };
})(typeof window !== 'undefined' ? window : globalThis);
