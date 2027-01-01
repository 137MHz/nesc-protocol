/* ==========================================================================
   NESC // MODULI TEMPO AVANZATI (modules/tempo-panels.js)
   1. Curva Bioritmi (grafico interattivo giorno per giorno + Picco Top / Critico)
   2. Linea Svolte & Picchi (4 Picchi cliccabili + barra progresso + salto Anno)
   3. Anno Personale (striscia Ciclo 9 Anni + scheda unificata + salto Panorama 12M + Dossier)
   Stessa grafica strutturata, pulsante ufficiale Nesc AI, precaricamento glitch e cache.
   ========================================================================== */
(function (global) {
  'use strict';

  const BIO_CACHE_KEY = 'nesc_bio_ai_cache_v1';
  const PICCHI_CACHE_KEY = 'nesc_picchi_ai_cache_v1';
  const YEAR_CACHE_KEY = 'nesc_year_ai_cache_v1';
  const MAX_CACHE = 36;

  let bioSelectedIdx = 0;
  let bioActiveKey = '';
  let picchiActiveKey = '';
  let yearActiveKey = '';
  const inflight = new Set();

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
    if (document.getElementById('nescTempoPanelsStyles')) return;
    const style = document.createElement('style');
    style.id = 'nescTempoPanelsStyles';
    style.textContent = `
      @keyframes nescTpScan {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(220%); }
      }
      @keyframes nescTpPulse {
        0%, 100% { opacity: 0.45; }
        50% { opacity: 0.9; }
      }
      .nesc-tp-loader-wrap {
        position: relative;
        overflow: hidden;
        padding: 0.7rem 0.75rem;
        border-radius: 12px;
        background: rgba(0, 240, 255, 0.04);
        border: 1px dashed rgba(0, 240, 255, 0.28);
      }
      .nesc-tp-loader-scan {
        position: absolute;
        top: 0;
        left: 0;
        width: 45%;
        height: 2px;
        background: linear-gradient(90deg, transparent, #00f0ff, #ff2bd6, transparent);
        animation: nescTpScan 1.35s linear infinite;
      }
      .nesc-tp-loader-title {
        font-family: 'Roboto Mono', monospace;
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.05em;
        color: #00f0ff;
        margin-bottom: 0.55rem;
      }
      .nesc-tp-skel-line {
        height: 10px;
        border-radius: 6px;
        background: linear-gradient(90deg, rgba(255,255,255,0.06), rgba(0,240,255,0.16), rgba(255,43,214,0.1), rgba(255,255,255,0.06));
        margin-bottom: 0.4rem;
        animation: nescTpPulse 1.25s ease-in-out infinite;
      }
    `;
    document.head.appendChild(style);
  }

  function loadCache(k) {
    try {
      const raw = localStorage.getItem(k);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') return p;
      }
    } catch (_) {}
    return {};
  }

  function saveCache(k, obj) {
    try {
      localStorage.setItem(k, JSON.stringify(Object.fromEntries(Object.entries(obj).slice(-MAX_CACHE))));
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
      <div class="nesc-tp-loader-wrap">
        <div class="nesc-tp-loader-scan"></div>
        <div class="nesc-tp-loader-title">⚡ DECODIFICA NESC AI • ${esc(titleText)}...</div>
        <div class="nesc-tp-skel-line" style="width:92%;"></div>
        <div class="nesc-tp-skel-line" style="width:74%;margin-bottom:0.65rem;"></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0.55rem;">
          <div class="m3-surface-box" style="margin:0;padding:0.55rem 0.65rem;border-left:3px solid rgba(57,255,136,0.45);">
            <div class="nesc-tp-skel-line" style="width:55%;"></div>
            <div class="nesc-tp-skel-line" style="width:88%;"></div>
            <div class="nesc-tp-skel-line" style="width:78%;margin-bottom:0;"></div>
          </div>
          <div class="m3-surface-box" style="margin:0;padding:0.55rem 0.65rem;border-left:3px solid rgba(255,77,109,0.45);">
            <div class="nesc-tp-skel-line" style="width:50%;"></div>
            <div class="nesc-tp-skel-line" style="width:84%;"></div>
            <div class="nesc-tp-skel-line" style="width:70%;margin-bottom:0;"></div>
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

  function buildSpeakableText(header, guide) {
    if (!guide) return '';
    return [
      header,
      guide.meaning ? `In pratica: ${guide.meaning}` : '',
      Array.isArray(guide.doList) && guide.doList.length ? `Cosa conviene fare: ${guide.doList.join('. ')}` : '',
      Array.isArray(guide.avoidList) && guide.avoidList.length ? `Cosa evitare: ${guide.avoidList.join('. ')}` : ''
    ].filter(Boolean).join(' ');
  }

  async function runCachedAiGuide({ cacheStorageKey, cacheKey, activeKeyGetter, sysPrompt, userPrompt, fallbackGuide, metaLineHtml, contentId, badgeId, ttsId }) {
    if (!global.NescBridge?.isAiActive?.() || typeof global.NescBridge?.callAiRaw !== 'function') return;
    if (loadCache(cacheStorageKey)[cacheKey]?.guide || inflight.has(`${cacheStorageKey}:${cacheKey}`)) return;

    inflight.add(`${cacheStorageKey}:${cacheKey}`);
    try {
      const reply = await global.NescBridge.callAiRaw(sysPrompt, userPrompt, 0.5);
      if (reply && reply.trim()) {
        const parsed = parseAiGuideReply(reply, fallbackGuide);
        const cache = loadCache(cacheStorageKey);
        cache[cacheKey] = { guide: parsed, savedAt: Date.now() };
        saveCache(cacheStorageKey, cache);
        if (activeKeyGetter() === cacheKey) {
          const bodyEl = $(contentId);
          const badgeEl = $(badgeId);
          const ttsBtn = $(ttsId);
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
      if (activeKeyGetter() === cacheKey) {
        const bodyEl = $(contentId);
        const badgeEl = $(badgeId);
        const ttsBtn = $(ttsId);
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
      inflight.delete(`${cacheStorageKey}:${cacheKey}`);
    }
  }

  /* ==========================================================================
     1. CURVA BIORITMI (INTERATTIVA GIORNO PER GIORNO)
     ========================================================================== */
  function buildLocalBioGuide(pt) {
    const { phys, emot, ment, isCritical, critList } = pt;
    const avg = Math.round((phys + emot + ment) / 3);
    const critNote = isCritical && critList?.length
      ? `Attenzione: giorno critico con attraversamento zero su ${critList.join(', ')} (instabilità temporanea).`
      : avg >= 40
        ? 'Curva combinata in fase alta: hai margine per spingere e chiudere compiti impegnativi.'
        : avg <= -30
          ? 'Curva combinata in fase di recupero: riduci il carico e lavora sul mantenimento.'
          : 'Curva intermedia: dosare lo sforzo sull’asse più alto fa la differenza.';

    const doList = [];
    const avoidList = [];

    if (phys >= 45) doList.push('Sfrutta l’energia fisica alta per lavoro pratico, sport o giornate intense.');
    else if (phys <= -25) doList.push('Dai priorità al recupero fisico, pause brevi e sonno regolare.');
    else doList.push('Mantieni un ritmo fisico regolare senza picchi inutili.');

    if (ment >= 45) doList.push('Ottimo momento per analisi, decisioni complesse, studio e calcoli.');
    else if (ment <= -25) doList.push('Rileggi due volte email, numeri e contratti prima di inviarli.');
    else doList.push('Affronta compiti mentali organizzati a blocchi corti.');

    if (emot >= 45) doList.push('Clima favorevole per relazioni, mediazioni e conversazioni aperte.');
    else doList.push('Mantieni toni neutri e pratici nelle interazioni delicate.');

    if (isCritical && critList?.length) {
      avoidList.push(`Evita scelte impulsive o sforzi estremi lato ${critList.join(' / ')} durante il passaggio critico.`);
    }
    if (emot <= -20) avoidList.push('Evita discussioni personali o confronti accesi: la tenuta emotiva è bassa.');
    if (ment <= -20) avoidList.push('Evita firme frettolose o decisioni tecniche sotto stanchezza mentale.');
    if (!avoidList.length) avoidList.push('Non sprecare una giornata stabile in attività dispersive o secondarie.');

    return {
      meaning: `Fisico ${phys}%, Emotivo ${emot}%, Mentale ${ment}% (media ${avg}%). ${critNote}`,
      doList: doList.slice(0, 3),
      avoidList: avoidList.slice(0, 3)
    };
  }

  function renderBiorhythms(daysCount = 14) {
    ensureStyles();
    const engine = global.NescEngine;
    if (!engine?.buildBiorhythms) return;

    if ($('bioFeatureCard') && global.NescTarotArt?.renderTempoFeatureCardSvg) {
      $('bioFeatureCard').innerHTML = global.NescTarotArt.renderTempoFeatureCardSvg('bioritmi', `${daysCount} GIORNI`);
    }

    const currentProfile = global.NescBridge?.getProfile?.() || null;
    if (!currentProfile) {
      if ($('bioTodayBadge')) $('bioTodayBadge').textContent = 'PROFILO RICHIESTO';
      if ($('bioChartHost')) $('bioChartHost').innerHTML = '';
      if ($('bioSummaryBox')) $('bioSummaryBox').innerHTML = '<div class="m3-helper-text">Inserisci nome e data di nascita in Identità per calcolare i tuoi bioritmi.</div>';
      return;
    }

    const res = engine.buildBiorhythms(currentProfile, todayIso(), daysCount);
    if (!res || !Array.isArray(res.series) || !res.series.length) return;

    if (bioSelectedIdx < 0 || bioSelectedIdx >= res.series.length) bioSelectedIdx = 0;
    const selPt = res.series[bioSelectedIdx] || res.today;

    if ($('bioTodayBadge')) {
      $('bioTodayBadge').textContent = `${bioSelectedIdx === 0 ? 'OGGI' : selPt.dateIt.slice(0, 5)} • F:${selPt.phys}% E:${selPt.emot}% M:${selPt.ment}%`;
    }

    // Trova Giorno Picco Top e Prossimo Giorno Critico
    let topIdx = 0;
    let topScore = -999;
    res.series.forEach((pt, i) => {
      const sc = pt.phys + pt.emot + pt.ment - (pt.isCritical ? 40 : 0);
      if (sc > topScore) { topScore = sc; topIdx = i; }
    });
    const nextCritIdx = res.series.findIndex((pt, i) => i >= 0 && pt.isCritical);

    // Grafico SVG interattivo con colonne cliccabili + cursore bianco sul giorno selezionato
    const w = 520, h = 185, padX = 24, padY = 18;
    const innerW = w - padX * 2;
    const innerH = h - padY * 2;
    const midY = padY + innerH / 2;
    const xOf = (i) => padX + (i / Math.max(1, res.series.length - 1)) * innerW;
    const toPath = (key) => res.series.map((pt, i) => {
      const x = xOf(i);
      const y = midY - (pt[key] / 100) * (innerH / 2);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');

    const critDots = res.series.map((pt, i) => {
      if (!pt.isCritical) return '';
      const x = xOf(i);
      return `<line x1="${x.toFixed(1)}" y1="${padY}" x2="${x.toFixed(1)}" y2="${h - padY}" stroke="#ff3b5c" stroke-width="1" stroke-dasharray="3 3" opacity="0.65"/>`;
    }).join('');

    const selX = xOf(bioSelectedIdx);
    const selCursor = `<line x1="${selX.toFixed(1)}" y1="${padY}" x2="${selX.toFixed(1)}" y2="${h - padY}" stroke="#ffffff" stroke-width="1.8" opacity="0.9"/>
      <circle cx="${selX.toFixed(1)}" cy="${(midY - (selPt.phys / 100) * (innerH / 2)).toFixed(1)}" r="3.6" fill="#00f0ff" stroke="#fff" stroke-width="1"/>
      <circle cx="${selX.toFixed(1)}" cy="${(midY - (selPt.emot / 100) * (innerH / 2)).toFixed(1)}" r="3.6" fill="#ff2bd6" stroke="#fff" stroke-width="1"/>
      <circle cx="${selX.toFixed(1)}" cy="${(midY - (selPt.ment / 100) * (innerH / 2)).toFixed(1)}" r="3.6" fill="#ffc857" stroke="#fff" stroke-width="1"/>`;

    const stepW = innerW / Math.max(1, res.series.length - 1);
    const hitRects = res.series.map((pt, i) => {
      const rx = Math.max(0, xOf(i) - stepW / 2);
      return `<rect x="${rx.toFixed(1)}" y="${padY}" width="${Math.max(12, stepW).toFixed(1)}" height="${innerH}" fill="transparent" data-bio-idx="${i}" style="cursor:pointer;"><title>${esc(pt.dateIt)} • F:${pt.phys}% E:${pt.emot}% M:${pt.ment}%</title></rect>`;
    }).join('');

    if ($('bioChartHost')) {
      $('bioChartHost').innerHTML = `
        <svg viewBox="0 0 ${w} ${h}" style="width:100%;min-width:320px;height:auto;background:rgba(6,8,16,0.65);border-radius:10px;border:1px solid var(--md-outline-variant);">
          <line x1="${padX}" y1="${midY}" x2="${w - padX}" y2="${midY}" stroke="rgba(255,255,255,0.22)" stroke-width="1" stroke-dasharray="4 4"/>
          ${critDots}
          <path d="${toPath('phys')}" fill="none" stroke="#00f0ff" stroke-width="2.2"/>
          <path d="${toPath('emot')}" fill="none" stroke="#ff2bd6" stroke-width="2.2"/>
          <path d="${toPath('ment')}" fill="none" stroke="#ffc857" stroke-width="2.2"/>
          ${selCursor}
          ${hitRects}
        </svg>
        <div class="m3-helper-text" style="display:flex;gap:0.85rem;justify-content:center;margin-top:0.35rem;flex-wrap:wrap;font-size:0.78rem;">
          <span style="color:#00f0ff;">● Fisico (${selPt.phys}%)</span>
          <span style="color:#ff2bd6;">● Emotivo (${selPt.emot}%)</span>
          <span style="color:#ffc857;">● Mentale (${selPt.ment}%)</span>
          <span style="color:#ff3b5c;">┆ Critici</span>
        </div>
        <div class="bar-btns" style="justify-content:center;margin-top:0.45rem;gap:0.4rem;flex-wrap:wrap;">
          <button type="button" class="m3-btn ${bioSelectedIdx === 0 ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-bio-jump="0">📍 Oggi</button>
          <button type="button" class="m3-btn ${bioSelectedIdx === topIdx ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-bio-jump="${topIdx}" style="border-color:rgba(57,255,136,0.45);color:#39ff88;">🔥 Giorno Picco Top (${esc(res.series[topIdx].dateIt.slice(0, 5))})</button>
          ${nextCritIdx !== -1 ? `<button type="button" class="m3-btn ${bioSelectedIdx === nextCritIdx ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-bio-jump="${nextCritIdx}" style="border-color:rgba(255,59,92,0.45);color:#ff5c7c;">⚡ Prossimo Critico (${esc(res.series[nextCritIdx].dateIt.slice(0, 5))})</button>` : ''}
        </div>
      `;

      $('bioChartHost').querySelectorAll('[data-bio-idx], [data-bio-jump]').forEach((el) => {
        el.addEventListener('click', () => {
          bioSelectedIdx = Number(el.getAttribute('data-bio-idx') ?? el.getAttribute('data-bio-jump') ?? 0);
          renderBiorhythms(daysCount);
        });
      });
    }

    const sumHost = $('bioSummaryBox');
    if (!sumHost) return;

    const bioState = (v) => {
      if (Math.abs(v) <= 12) return { lbl: '⚡ Critico', col: '#ff3b5c' };
      if (v >= 65) return { lbl: '🔥 Picco', col: '#39ff88' };
      if (v > 0) return { lbl: '📈 In salita', col: '#00f0ff' };
      return { lbl: '🔋 Recupero', col: '#ffc857' };
    };
    const cardsData = [
      ['Fisico', selPt.phys, '#00f0ff'],
      ['Emotivo', selPt.emot, '#ff2bd6'],
      ['Mentale', selPt.ment, '#ffc857']
    ];
    const liveCardsHtml = `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0.5rem;margin-bottom:0.75rem;">
      ${cardsData.map(([name, val, col]) => {
        const st = bioState(val);
        return `<div class="m3-surface-box" style="padding:0.55rem 0.6rem;text-align:center;border-top:2px solid ${col};">
          <div class="m3-overline" style="font-size:0.62rem;">${name}</div>
          <div style="font-size:1.15rem;font-weight:800;color:${col};margin:0.15rem 0;">${val}%</div>
          <div style="font-size:0.7rem;font-weight:700;color:${st.col};">${st.lbl}</div>
        </div>`;
      }).join('')}
    </div>`;

    const localGuide = buildLocalBioGuide(selPt);
    const borderCol = selPt.isCritical ? '#ff3b5c' : (selPt.phys + selPt.emot + selPt.ment) / 3 >= 35 ? '#39ff88' : '#00f0ff';
    const metaLineHtml = `<div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-bottom:0.45rem;">Data: <strong>${esc(selPt.dateIt)}</strong>${bioSelectedIdx === 0 ? ' (Oggi)' : ''} • Giorno Pers. <strong>${esc(selPt.pd || '—')}</strong>${selPt.isCritical ? ` • ⚡ Critico: ${esc(selPt.critList.join(', '))}` : ''}</div>`;

    const aiActive = Boolean(global.NescBridge?.isAiActive?.());
    const cacheKey = `${selPt.iso}|${getProfileKey()}`;
    bioActiveKey = cacheKey;
    const cachedAi = loadCache(BIO_CACHE_KEY)[cacheKey];

    let bodyHtml = '';
    let aiBtnText = aiActive ? 'Nesc AI ✓' : 'Nesc AI';
    let aiBtnClass = aiActive ? 'is-ai-ready' : 'is-offline-glitch';
    let isLoading = false;

    if (cachedAi?.guide) {
      bodyHtml = renderStructuredGuideHtml(cachedAi.guide, metaLineHtml);
    } else if (aiActive) {
      bodyHtml = renderAiPreloaderHtml(`BIORITMI ${selPt.dateIt}`);
      aiBtnText = 'Nesc AI...';
      isLoading = true;
    } else {
      bodyHtml = renderStructuredGuideHtml(localGuide, metaLineHtml);
    }

    const critListHtml = res.criticalDays.length
      ? res.criticalDays.slice(0, 5).map((c) => {
          const idx = res.series.findIndex((s) => s.iso === c.iso);
          return `<button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-bio-crit="${idx}" style="font-size:0.74rem;border-color:rgba(255,59,92,0.4);color:#ff8fa3;">⚡ ${esc(c.dateIt.slice(0, 5))} (${esc(c.critList.join(', '))})</button>`;
        }).join('')
      : '<span class="m3-helper-text">Nessun giorno critico nell’intervallo selezionato.</span>';

    sumHost.innerHTML = `
      ${liveCardsHtml}
      <div id="bioDetailCard" class="m3-surface-box" style="margin-bottom:0.75rem;padding:0.75rem 0.85rem;border-left:3px solid ${borderCol};">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;margin-bottom:0.55rem;flex-wrap:wrap;">
          <div>
            <div style="font-size:0.94rem;font-weight:700;color:var(--md-on-surface);">
              📈 Bioritmi • ${esc(selPt.dateIt)}${bioSelectedIdx === 0 ? ' (Oggi)' : ''}
            </div>
            <div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-top:0.1rem;">
              ${selPt.isCritical ? `⚡ Giorno critico (${esc(selPt.critList.join(', '))})` : `Fisico ${selPt.phys}% · Emotivo ${selPt.emot}% · Mentale ${selPt.ment}%`}
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnBioDrawerTts" ${isLoading ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">🔊 Ascolta</button>
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm nesc-ai-badge ${aiBtnClass}" id="bioDrawerSourceBadge" ${aiActive ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">${aiBtnText}</button>
          </div>
        </div>
        <div id="bioDrawerContent">${bodyHtml}</div>
      </div>
      <div class="m3-helper-text" style="margin-bottom:0.35rem;font-size:0.76rem;"><strong>⚠️ Giorni Critici nei prossimi ${res.daysCount} giorni</strong> (tocca per ispezionare):</div>
      <div class="bar-btns" style="gap:0.35rem;flex-wrap:wrap;">${critListHtml}</div>
    `;

    $('btnBioDrawerTts')?.addEventListener('click', (e) => {
      const latest = loadCache(BIO_CACHE_KEY)[cacheKey];
      const guide = latest?.guide || localGuide;
      const txt = buildSpeakableText(`Bioritmi del ${selPt.dateIt}.`, guide);
      if (txt) global.NescBridge?.speak?.(txt, e.currentTarget);
    });
    $('bioDrawerSourceBadge')?.addEventListener('click', () => {
      if (!aiActive) global.NescBridge?.openAiKeys?.();
    });
    sumHost.querySelectorAll('[data-bio-crit]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.getAttribute('data-bio-crit'));
        if (idx >= 0) {
          bioSelectedIdx = idx;
          renderBiorhythms(daysCount);
        }
      });
    });

    const pane = $('sub-cal-bioritmi');
    if (pane && !pane.classList.contains('hidden') && aiActive && !cachedAi?.guide) {
      runCachedAiGuide({
        cacheStorageKey: BIO_CACHE_KEY,
        cacheKey,
        activeKeyGetter: () => bioActiveKey,
        sysPrompt: `Sei Nesc, consulente operativo di bioritmi e gestione dell'energia.
Spiega in italiano concreto, diretto e pratico come gestire la giornata in base ai 3 bioritmi.
Rispondi ESCLUSIVAMENTE con JSON valido, senza testo extra né markdown:
{"meaning":"2 frasi chiare sulla combinazione di Fisico, Emotivo e Mentale oggi","doList":["azione concreta 1","azione concreta 2","azione concreta 3"],"avoidList":["cosa evitare 1","cosa evitare 2"]}`,
        userPrompt: `Soggetto: ${currentProfile.callName}. Data: ${selPt.dateIt}.
Fisico: ${selPt.phys}% | Emotivo: ${selPt.emot}% | Mentale: ${selPt.ment}%.
Giorno critico: ${selPt.isCritical ? `SI (${selPt.critList.join(', ')})` : 'NO'}. Giorno Personale: ${selPt.pd || '—'}.`,
        fallbackGuide: localGuide,
        metaLineHtml,
        contentId: 'bioDrawerContent',
        badgeId: 'bioDrawerSourceBadge',
        ttsId: 'btnBioDrawerTts'
      });
    }
  }

  /* ==========================================================================
     2. LINEA SVOLTE & PICCHI (4 PICCHI CLICCABILI + PROGRESSO + SALTO ANNO)
     ========================================================================== */
  function buildLocalPicchiGuide(p, ch, engine, age, nextSwitchAge) {
    const pVal = p?.num?.value;
    const chVal = ch?.value;
    const pMeaning = pVal && engine.getMeaningForNumber ? engine.getMeaningForNumber(pVal) : null;
    const chMeaning = chVal !== undefined && engine.getMeaningForNumber ? engine.getMeaningForNumber(chVal) : null;
    const pArcana = pVal && engine.getArcanaForNumber ? engine.getArcanaForNumber(pVal) : '';

    const meaning = `In questa fase (età ${age} anni) lavori sul Picco ${pVal || '-'}${pArcana ? ` (${pArcana})` : ''}: ${pMeaning?.favor || 'fase di costruzione strutturale'}. La Sfida ${chVal ?? '-'} mette alla prova ${chMeaning?.risk || chMeaning?.short || 'la tenuta delle scelte'}.`;
    const doList = [
      pMeaning?.doAction || `Allinea le scelte principali al tema del Picco ${pVal}.`,
      `Trasforma la Sfida ${chVal ?? '-'} in allenamento pratico invece di subirla.`,
      nextSwitchAge ? `Prepara con anticipo il cambio di ciclo previsto a ${nextSwitchAge} anni.` : 'Consolida i risultati costruiti nei cicli precedenti.'
    ];
    const avoidList = [
      pMeaning?.avoidAction || 'Evita scelte che vanno contro la direzione naturale del Picco attivo.',
      chMeaning?.avoidAction || `Non ignorare i segnali ripetitivi legati alla Sfida ${chVal ?? '-'}.`
    ];
    return { meaning, doList, avoidList };
  }

  function renderPicchi(explicitIso, opts = {}) {
    ensureStyles();
    const engine = global.NescEngine;
    if (!engine?.buildLifeTimeline) return;

    const inp = $('inputPicchiDate');
    const targetIso = explicitIso || (inp?.value ? inp.value : todayIso());
    if (inp && !inp.value) inp.value = targetIso;

    if ($('picchiFeatureCard') && global.NescTarotArt?.renderTempoFeatureCardSvg) {
      $('picchiFeatureCard').innerHTML = global.NescTarotArt.renderTempoFeatureCardSvg('picchi', '4 PICCHI');
    }

    const currentProfile = global.NescBridge?.getProfile?.() || null;
    if (!currentProfile) {
      if ($('picchiAgeBadge')) $('picchiAgeBadge').textContent = 'PROFILO RICHIESTO';
      if ($('picchiChartHost')) $('picchiChartHost').innerHTML = '';
      if ($('picchiSummaryBox')) $('picchiSummaryBox').innerHTML = '<div class="m3-helper-text">Inserisci nome e data di nascita in Identità per generare la timeline dei Picchi.</div>';
      return;
    }

    const res = engine.buildLifeTimeline(currentProfile, targetIso);
    if (!res) return;
    if ($('picchiAgeBadge')) $('picchiAgeBadge').textContent = `Età ${res.age} • Picco ${res.activePinnacle?.num?.value || ''}`;

    const jumpToAge = (ageVal) => {
      if (!currentProfile?.birth) return;
      const yr = currentProfile.birth.year + Math.max(0, Number(ageVal) || 0);
      const iso = `${yr}-${String(currentProfile.birth.month).padStart(2, '0')}-${String(currentProfile.birth.day).padStart(2, '0')}`;
      if ($('inputPicchiDate')) $('inputPicchiDate').value = iso;
      renderPicchi(iso, opts);
    };

    const nextSwitchBtn = $('btnPicchiNextSwitch');
    if (nextSwitchBtn) {
      nextSwitchBtn.disabled = !res.nextSwitchAge;
      nextSwitchBtn.onclick = () => {
        if (res.nextSwitchAge) jumpToAge(res.nextSwitchAge);
      };
    }

    const w = 520, h = 175, padX = 24, maxAge = 80;
    const toX = (age) => padX + (Math.min(maxAge, Math.max(0, age)) / maxAge) * (w - padX * 2);
    const colors = ['#00f0ff', '#ffc857', '#39ff88', '#ff2bd6'];
    const pBlocks = res.pinnacles.map((p, i) => {
      const x1 = toX(p.from);
      const x2 = toX(Math.min(maxAge, p.to));
      const bw = Math.max(12, x2 - x1);
      const y = 110 - (p.num.single * 7);
      const col = colors[i % colors.length];
      const isAct = res.activePinnacle && p.from === res.activePinnacle.from && p.to === res.activePinnacle.to;
      const midAge = p.to >= 99 ? Math.max(p.from + 2, 55) : Math.round((p.from + p.to) / 2);
      return `<g data-picchi-age="${midAge}" style="cursor:pointer;">
        <rect x="${x1.toFixed(1)}" y="${y}" width="${bw.toFixed(1)}" height="${138 - y}" fill="${col}" fill-opacity="${isAct ? '0.36' : '0.18'}" stroke="${isAct ? '#ffffff' : col}" stroke-width="${isAct ? '2.2' : '1.4'}"/>
        <text x="${(x1 + bw / 2).toFixed(1)}" y="${y - 5}" text-anchor="middle" fill="${col}" font-weight="${isAct ? '700' : '400'}" font-size="10" font-family="Roboto Mono, monospace">P${i + 1}:${p.num.value}</text>
        <text x="${x1.toFixed(1)}" y="155" fill="#94a3b8" font-size="8.5" font-family="Roboto Mono, monospace">${p.from}a</text>
      </g>`;
    }).join('');
    const cx = toX(res.age);
    const cursor = `<line x1="${cx.toFixed(1)}" y1="16" x2="${cx.toFixed(1)}" y2="145" stroke="#ffffff" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="${cx.toFixed(1)}" cy="20" r="4" fill="#ff2bd6"/>`;

    if ($('picchiChartHost')) {
      $('picchiChartHost').innerHTML = `<div class="ch-scroll-x"><svg viewBox="0 0 ${w} ${h}" class="ch-svg ch-wide" style="background:rgba(6,8,16,0.65);border-radius:10px;border:1px solid var(--md-outline-variant);">${pBlocks}${cursor}</svg></div>
      <div class="m3-helper-text" style="text-align:center;font-size:0.74rem;margin-top:0.3rem;">Tocca uno dei 4 Picchi sulla timeline o qui sotto per esplorare ogni fase</div>`;
      $('picchiChartHost').querySelectorAll('[data-picchi-age]').forEach((el) => {
        el.addEventListener('click', () => jumpToAge(Number(el.getAttribute('data-picchi-age'))));
      });
    }

    const sumHost = $('picchiSummaryBox');
    if (!sumHost) return;

    const p = res.activePinnacle;
    const ch = res.activeChallenge;
    const pIdx = Math.max(0, (res.pinnacles || []).findIndex((pk) => p && pk.from === p.from && pk.to === p.to));
    const pCol = colors[pIdx % colors.length];
    const pVal = p?.num?.value;
    const chVal = ch?.value;
    const pArcana = pVal && engine.getArcanaForNumber ? engine.getArcanaForNumber(pVal) : '';
    const yearsLeft = res.nextSwitchAge ? Math.max(0, res.nextSwitchAge - res.age) : null;

    let progressBarHtml = '';
    if (p && p.to < 100) {
      const span = Math.max(1, p.to - p.from);
      const pct = Math.min(100, Math.max(2, Math.round(((res.age - p.from) / span) * 100)));
      progressBarHtml = `
        <div style="margin-bottom:0.65rem;">
          <div style="display:flex;justify-content:space-between;font-size:0.75rem;margin-bottom:0.25rem;color:var(--md-on-surface-variant);">
            <span>⏳ Progresso nel Picco ${pIdx + 1} (${p.from}–${p.to} anni)</span>
            <span><strong>${pct}%</strong> • mancano <strong>${yearsLeft} anni</strong> alla svolta</span>
          </div>
          <div style="height:5px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;">
            <div style="height:100%;width:${pct}%;background:${pCol};"></div>
          </div>
        </div>
      `;
    }

    const localGuide = buildLocalPicchiGuide(p, ch, engine, res.age, res.nextSwitchAge);
    const metaLineHtml = `<div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-bottom:0.45rem;">Data: <strong>${esc(res.dateIt)}</strong> (Età ${res.age} anni) • Picco <strong>${esc(pVal || '-')}</strong>${pArcana ? ` (${esc(pArcana)})` : ''} • Sfida <strong>${esc(chVal ?? '-')}</strong></div>`;

    const aiActive = Boolean(global.NescBridge?.isAiActive?.());
    const cacheKey = `P${pIdx + 1}|${pVal}|${chVal}|${getProfileKey()}`;
    picchiActiveKey = cacheKey;
    const cachedAi = loadCache(PICCHI_CACHE_KEY)[cacheKey];

    let bodyHtml = '';
    let aiBtnText = aiActive ? 'Nesc AI ✓' : 'Nesc AI';
    let aiBtnClass = aiActive ? 'is-ai-ready' : 'is-offline-glitch';
    let isLoading = false;

    if (cachedAi?.guide) {
      bodyHtml = renderStructuredGuideHtml(cachedAi.guide, metaLineHtml);
    } else if (aiActive) {
      bodyHtml = renderAiPreloaderHtml(`PICCO ${pIdx + 1} (N° ${pVal})`);
      aiBtnText = 'Nesc AI...';
      isLoading = true;
    } else {
      bodyHtml = renderStructuredGuideHtml(localGuide, metaLineHtml);
    }

    const switchYear = res.nextSwitchAge && currentProfile.birth ? currentProfile.birth.year + res.nextSwitchAge : null;
    const pinnaclesListHtml = (res.pinnacles || []).map((pk, idx) => {
      const isAct = idx === pIdx;
      const col = colors[idx % colors.length];
      const chItem = res.challenges?.[idx];
      const midAge = pk.to >= 99 ? Math.max(pk.from + 2, 55) : Math.round((pk.from + pk.to) / 2);
      return `<button type="button" class="m3-surface-box" data-picchi-age="${midAge}" style="width:100%;text-align:left;cursor:pointer;margin-bottom:0.42rem;padding:0.55rem 0.65rem;${isAct ? `border-color:${col};box-shadow:0 0 12px ${col}26;` : ''}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
          <strong style="color:${col};font-size:0.88rem;">Picco ${idx + 1} (${pk.from}–${pk.to >= 100 ? '100+' : pk.to} anni)</strong>
          <span class="m3-badge-tonal" style="${isAct ? `color:${col};border-color:${col}66;` : ''}">${isAct ? 'SELEZIONATO • ' : ''}N° ${pk.num.value}${chItem ? ` · Sfida ${chItem.value}` : ''}</span>
        </div>
      </button>`;
    }).join('');

    sumHost.innerHTML = `
      <div id="picchiDetailCard" class="m3-surface-box" style="margin-bottom:0.75rem;padding:0.75rem 0.85rem;border-left:3px solid ${pCol};">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;margin-bottom:0.55rem;flex-wrap:wrap;">
          <div>
            <div style="font-size:0.94rem;font-weight:700;color:var(--md-on-surface);">
              🏔️ Picco ${pIdx + 1} • N° ${esc(pVal || '-')} · Sfida ${esc(chVal ?? '-')}
            </div>
            <div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-top:0.1rem;">Età ${res.age} anni (${esc(res.dateIt)})${pArcana ? ` • ${esc(pArcana)}` : ''}</div>
          </div>
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnPicchiDrawerTts" ${isLoading ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">🔊 Ascolta</button>
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm nesc-ai-badge ${aiBtnClass}" id="picchiDrawerSourceBadge" ${aiActive ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">${aiBtnText}</button>
          </div>
        </div>
        ${progressBarHtml}
        <div id="picchiDrawerContent">${bodyHtml}</div>
        <div class="bar-btns" style="margin-top:0.65rem;gap:0.45rem;flex-wrap:wrap;">
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnPicchiBackToday">📍 Torna a Oggi</button>
          ${switchYear ? `<button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnPicchiToYear" data-yr="${switchYear}">📅 Apri Anno Personale della Svolta (${switchYear})</button>` : ''}
        </div>
      </div>
      <div class="nesc-v2-overline" style="margin-bottom:0.4rem;">Mappa Completa dei 4 Picchi (tocca per ispezionare)</div>
      ${pinnaclesListHtml}
    `;

    $('btnPicchiDrawerTts')?.addEventListener('click', (e) => {
      const latest = loadCache(PICCHI_CACHE_KEY)[cacheKey];
      const guide = latest?.guide || localGuide;
      const txt = buildSpeakableText(`Picco ${pIdx + 1}, numero ${pVal}, sfida ${chVal}.`, guide);
      if (txt) global.NescBridge?.speak?.(txt, e.currentTarget);
    });
    $('picchiDrawerSourceBadge')?.addEventListener('click', () => {
      if (!aiActive) global.NescBridge?.openAiKeys?.();
    });
    $('btnPicchiBackToday')?.addEventListener('click', () => {
      const t = todayIso();
      if ($('inputPicchiDate')) $('inputPicchiDate').value = t;
      renderPicchi(t, opts);
    });
    $('btnPicchiToYear')?.addEventListener('click', (e) => {
      const yr = Number(e.currentTarget.getAttribute('data-yr'));
      if (yr && typeof opts.onOpenYear === 'function') opts.onOpenYear(yr);
    });
    sumHost.querySelectorAll('[data-picchi-age]').forEach((el) => {
      el.addEventListener('click', () => jumpToAge(Number(el.getAttribute('data-picchi-age'))));
    });

    const pane = $('sub-cal-picchi');
    if (pane && !pane.classList.contains('hidden') && aiActive && !cachedAi?.guide) {
      runCachedAiGuide({
        cacheStorageKey: PICCHI_CACHE_KEY,
        cacheKey,
        activeKeyGetter: () => picchiActiveKey,
        sysPrompt: `Sei Nesc, consulente operativo di cicli di vita (Picchi e Sfide numerologiche).
Spiega in italiano diretto, concreto e senza misticismo vago la fase di vita attiva.
Rispondi ESCLUSIVAMENTE con JSON valido, senza testo extra né markdown:
{"meaning":"2 frasi chiare su cosa chiede questo Picco insieme alla sua Sfida","doList":["leva concreta 1","leva concreta 2","leva concreta 3"],"avoidList":["trappola 1","trappola 2"]}`,
        userPrompt: `Soggetto: ${currentProfile.callName} (Cammino ${currentProfile.lifePath?.label || '—'}).
Fase: Picco ${pIdx + 1} (${p?.from}–${p?.to >= 100 ? '100+' : p?.to} anni), Numero Picco: ${pVal}, Sfida: ${chVal}, Età ispezionata: ${res.age}.`,
        fallbackGuide: localGuide,
        metaLineHtml,
        contentId: 'picchiDrawerContent',
        badgeId: 'picchiDrawerSourceBadge',
        ttsId: 'btnPicchiDrawerTts'
      });
    }
  }

  /* ==========================================================================
     3. ANNO PERSONALE (CICLO NOVENNALE 9 ANNI + SCHEDA UNIFICATA + SALTI)
     ========================================================================== */
  function buildLocalYearGuide(pyVal, cycVal, pikVal, sfVal, engine, year) {
    const base = engine.getMeaningForNumber ? engine.getMeaningForNumber(pyVal) : null;
    const meaning = `Nel ${year} sei in Anno Personale ${pyVal} (Ciclo ${cycVal}, Picco ${pikVal}, Sfida ${sfVal}): ${base?.favor || base?.short || 'anno di sviluppo strategico mirato'}.`;
    const doList = [
      base?.doAction || `Imposta i tuoi obiettivi principali del ${year} in sintonia con l’Anno Personale ${pyVal}.`,
      `Sfrutta il Picco ${pikVal} come direzione di fondo per le decisioni importanti dell’anno.`,
      `Verifica su Panorama 12 Mesi quali trimestri del ${year} offrono il miglior margine di spinta.`
    ];
    const avoidList = [
      base?.avoidAction || `Evita di forzare ritmi contrari all’Anno Personale ${pyVal}.`,
      `Non sottovalutare gli attriti ricorrenti legati alla Sfida ${sfVal}.`
    ];
    return { meaning, doList, avoidList };
  }

  function enhanceYearView(year, age, calc, opts = {}) {
    ensureStyles();
    const engine = global.NescEngine;
    const stripHost = $('yearSummaryStrip');
    const currentProfile = global.NescBridge?.getProfile?.() || null;
    if (!stripHost || !currentProfile || !calc) return;

    let extraHost = $('yearUnifiedExtraHost');
    if (!extraHost) {
      extraHost = document.createElement('div');
      extraHost.id = 'yearUnifiedExtraHost';
      extraHost.style.marginTop = '0.7rem';
      stripHost.insertAdjacentElement('afterend', extraHost);
    }

    const pyVal = calc.personalYear.value;
    const pySingle = calc.personalYear.single || parseInt(String(pyVal), 10) || 1;
    const pyArcana = engine?.getArcanaForNumber ? engine.getArcanaForNumber(pyVal) : '';
    const cycVal = calc.activePhase?.cycle?.num?.value ?? '—';
    const pikVal = calc.activePhase?.pinnacle?.num?.value ?? '—';
    const sfVal = calc.activePhase?.challenge?.value ?? '—';

    // Striscia Ciclo Novennale (AP 1 → AP 9 centrata sul ciclo dell'anno selezionato)
    const cycleStartYear = year - (pySingle - 1);
    const curRealYear = new Date().getFullYear();
    const nineYearsHtml = Array.from({ length: 9 }, (_, i) => {
      const yItem = cycleStartYear + i;
      const apNum = i + 1;
      const isSel = yItem === year;
      const isCur = yItem === curRealYear;
      return `<button type="button" class="m3-btn ${isSel ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-year-cycle="${yItem}" style="flex:0 0 auto;min-height:30px;padding:0.2rem 0.55rem;font-size:0.74rem;${isCur && !isSel ? 'border-color:rgba(0,240,255,0.55);color:#00f0ff;' : ''}">
        ${yItem} · AP ${apNum}${isCur ? ' •' : ''}
      </button>`;
    }).join('');

    const localGuide = buildLocalYearGuide(pyVal, cycVal, pikVal, sfVal, engine, year);
    const metaLineHtml = `<div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-bottom:0.45rem;">Anno <strong>${year}</strong> (Età ${age} anni) • AP <strong>${esc(pyVal)}</strong>${pyArcana ? ` (${esc(pyArcana)})` : ''} • Ciclo ${esc(cycVal)} · Picco ${esc(pikVal)} · Sfida ${esc(sfVal)}</div>`;

    const aiActive = Boolean(global.NescBridge?.isAiActive?.());
    const cacheKey = `${year}|${pyVal}|${getProfileKey()}`;
    yearActiveKey = cacheKey;
    const cachedAi = loadCache(YEAR_CACHE_KEY)[cacheKey];

    let bodyHtml = '';
    let aiBtnText = aiActive ? 'Nesc AI ✓' : 'Nesc AI';
    let aiBtnClass = aiActive ? 'is-ai-ready' : 'is-offline-glitch';
    let isLoading = false;

    if (cachedAi?.guide) {
      bodyHtml = renderStructuredGuideHtml(cachedAi.guide, metaLineHtml);
    } else if (aiActive) {
      bodyHtml = renderAiPreloaderHtml(`ANNO PERSONALE ${year}`);
      aiBtnText = 'Nesc AI...';
      isLoading = true;
    } else {
      bodyHtml = renderStructuredGuideHtml(localGuide, metaLineHtml);
    }

    extraHost.innerHTML = `
      <div style="margin-bottom:0.65rem;">
        <div style="font-size:0.73rem;color:var(--md-on-surface-variant);margin-bottom:0.3rem;">Ciclo Novennale (${cycleStartYear}–${cycleStartYear + 8}) — tocca un anno per saltare:</div>
        <div style="display:flex;gap:0.38rem;overflow-x:auto;padding-bottom:0.25rem;-webkit-overflow-scrolling:touch;">
          ${nineYearsHtml}
        </div>
      </div>

      <div id="yearDetailCard" class="m3-surface-box" style="padding:0.75rem 0.85rem;border-left:3px solid #00f0ff;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;margin-bottom:0.55rem;flex-wrap:wrap;">
          <div>
            <div style="font-size:0.94rem;font-weight:700;color:var(--md-on-surface);">
              🗓️ Anno ${year} — Anno Personale ${esc(pyVal)}
            </div>
            <div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-top:0.1rem;">Età ${age} anni${pyArcana ? ` • Arcano: ${esc(pyArcana)}` : ''}</div>
          </div>
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnYearDrawerTts" ${isLoading ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">🔊 Ascolta</button>
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm nesc-ai-badge ${aiBtnClass}" id="yearDrawerSourceBadge" ${aiActive ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">${aiBtnText}</button>
          </div>
        </div>
        <div id="yearDrawerContent">${bodyHtml}</div>
        <div class="bar-btns" style="margin-top:0.65rem;gap:0.45rem;flex-wrap:wrap;">
          <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnYearCardToAnno12">📊 Apri Panorama 12 Mesi del ${year}</button>
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnYearSaveDossier">💾 Salva in Dossier</button>
        </div>
      </div>
    `;

    extraHost.querySelectorAll('[data-year-cycle]').forEach((b) => {
      b.addEventListener('click', () => {
        const targetY = Number(b.getAttribute('data-year-cycle'));
        if (targetY && typeof opts.onSelectYear === 'function') opts.onSelectYear(targetY);
      });
    });

    $('btnYearDrawerTts')?.addEventListener('click', (e) => {
      const latest = loadCache(YEAR_CACHE_KEY)[cacheKey];
      const guide = latest?.guide || localGuide;
      const txt = buildSpeakableText(`Anno ${year}, Anno Personale ${pyVal}.`, guide);
      if (txt) global.NescBridge?.speak?.(txt, e.currentTarget);
    });
    $('yearDrawerSourceBadge')?.addEventListener('click', () => {
      if (!aiActive) global.NescBridge?.openAiKeys?.();
    });
    $('btnYearCardToAnno12')?.addEventListener('click', () => {
      if (typeof opts.onOpenAnno12 === 'function') opts.onOpenAnno12(year);
    });
    $('btnYearSaveDossier')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const latest = loadCache(YEAR_CACHE_KEY)[cacheKey];
      const guide = latest?.guide || localGuide;
      const plain = [
        `Anno ${year} (Età ${age}) — Anno Personale ${pyVal} • Ciclo ${cycVal} • Picco ${pikVal} • Sfida ${sfVal}`,
        `In pratica: ${guide.meaning}`,
        `Cosa conviene fare: ${guide.doList.join(' • ')}`,
        `Cosa evitare: ${guide.avoidList.join(' • ')}`
      ].join('\n');
      global.NescBridge?.saveDossier?.({
        type: 'oracolo',
        title: `[Anno Personale] ${year} (AP ${pyVal})`,
        question: `Sintesi Anno ${year} (Età ${age})`,
        readingDate: `${year}-01-01`,
        plainText: plain,
        outputText: plain
      });
      btn.textContent = '✓ Salvato in Dossier';
      btn.disabled = true;
      global.NescBridge?.toast?.(`Anno Personale ${year} salvato nei Dossier.`, 'ok');
    });

    const pane = $('sub-cal-anno');
    if (pane && !pane.classList.contains('hidden') && aiActive && !cachedAi?.guide) {
      runCachedAiGuide({
        cacheStorageKey: YEAR_CACHE_KEY,
        cacheKey,
        activeKeyGetter: () => yearActiveKey,
        sysPrompt: `Sei Nesc, consulente strategico di cicli annuali.
Spiega in italiano concreto, diretto e senza misticismo vago cosa porta questo Anno Personale.
Rispondi ESCLUSIVAMENTE con JSON valido, senza testo extra né markdown:
{"meaning":"2 frasi chiare sul tema portante dell'anno e come si incrocia con Picco e Sfida","doList":["priorità annuale 1","priorità annuale 2","priorità annuale 3"],"avoidList":["errore da evitare 1","errore da evitare 2"]}`,
        userPrompt: `Soggetto: ${currentProfile.callName} (Cammino ${currentProfile.lifePath?.label || '—'}).
Anno: ${year} (Età ${age}). Anno Personale: ${pyVal} | Ciclo: ${cycVal} | Picco: ${pikVal} | Sfida: ${sfVal}.`,
        fallbackGuide: localGuide,
        metaLineHtml,
        contentId: 'yearDrawerContent',
        badgeId: 'yearDrawerSourceBadge',
        ttsId: 'btnYearDrawerTts'
      });
    }
  }

  global.NescTempoPanels = {
    renderBiorhythms,
    renderPicchi,
    enhanceYearView,
    resetBioDay: () => { bioSelectedIdx = 0; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
