/* ==========================================================================
   NESC // SCHEDA UNIFICATA LUNA & PIANETI (modules/moon-panel.js)
   Uniforma il verdetto di Luna & Pianeti alla grafica strutturata di
   Quadrante 24h / Semaforo / Radar 5 Assi (In pratica / Cosa conviene fare /
   Cosa evitare, 🔊 Ascolta, pulsante ufficiale Nesc AI, precaricamento glitch
   senza flash locale e cache per profilo+data).
   ========================================================================== */
(function (global) {
  'use strict';

  const CACHE_KEY = 'nesc_moon_ai_cache_v1';
  const MAX_CACHE = 36;
  let activeKey = '';
  const inflight = new Set();

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  function getProfileKey() {
    return global.NescAuthSync?.getActiveProfileKey?.() || '__default__';
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') return p;
      }
    } catch (_) {}
    return {};
  }

  function saveCache(obj) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(Object.entries(obj).slice(-MAX_CACHE))));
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

  function parseAiReply(rawReply, fallbackGuide) {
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

  async function ensureMoonAi(cacheKey, res, targetIso, fallbackGuide, metaLineHtml) {
    if (!global.NescBridge?.isAiActive?.() || typeof global.NescBridge?.callAiRaw !== 'function') return;
    if (loadCache()[cacheKey]?.guide || inflight.has(cacheKey)) return;

    inflight.add(cacheKey);
    const profile = global.NescBridge?.getProfile?.();
    const { moon, calc, alignment } = res;
    const profTxt = profile
      ? `Soggetto: ${profile.callName} (Cammino ${profile.lifePath?.label || '—'}, GP ${calc?.personalDay?.value || '—'}, MP ${calc?.personalMonth?.value || '—'}).`
      : 'Profilo non impostato.';

    const sysPrompt = `Sei Nesc, consulente operativo di cicli lunari e planetari.
Spiega in italiano concreto, diretto e senza misticismo vago come sfruttare la fase lunare e l'allineamento di questa data.
Rispondi ESCLUSIVAMENTE con JSON valido, senza testo extra né markdown:
{"meaning":"2 frasi chiare su cosa porta in pratica questa Luna incrociata coi numeri del giorno","doList":["azione concreta 1","azione concreta 2","azione concreta 3"],"avoidList":["cosa evitare 1","cosa evitare 2"]}`;

    const userPrompt = `Data: ${moon.dateIt} (${targetIso}).
Fase lunare: ${moon.phaseName} (${moon.illumination}%, ${moon.isWaxing ? 'Crescente' : 'Calante'}, giorno ${moon.ageDays}/29.5).
Allineamento: ${alignment.label} — ${alignment.reason}.
${profTxt}`;

    try {
      const reply = await global.NescBridge.callAiRaw(sysPrompt, userPrompt, 0.5);
      if (reply && reply.trim()) {
        const parsed = parseAiReply(reply, fallbackGuide);
        const cache = loadCache();
        cache[cacheKey] = { guide: parsed, savedAt: Date.now() };
        saveCache(cache);
        if (activeKey === cacheKey) {
          const bodyEl = $('moonDrawerContent');
          const badgeEl = $('moonDrawerSourceBadge');
          const ttsBtn = $('btnMoonDrawerTts');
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
      if (activeKey === cacheKey) {
        const bodyEl = $('moonDrawerContent');
        const badgeEl = $('moonDrawerSourceBadge');
        const ttsBtn = $('btnMoonDrawerTts');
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
      inflight.delete(cacheKey);
    }
  }

  function renderAdviceCard(res, targetIso) {
    const host = $('moonAdviceOutput');
    if (!host || !res) return;

    const aiOutEl = $('moonAiOutputBox');
    if (aiOutEl) aiOutEl.classList.add('hidden');

    const { moon, calc, alignment, doList, avoidList } = res;
    const localGuide = {
      meaning: `${moon.energyDesc} ${alignment.reason}`,
      doList: Array.isArray(doList) ? doList : [],
      avoidList: Array.isArray(avoidList) ? avoidList : []
    };
    const metaLineHtml = `<div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-bottom:0.45rem;">🌙 ${esc(moon.phaseName)} (${moon.illumination}%) • ${calc ? `GP <strong>${esc(calc.personalDay.value)}</strong>` : esc(moon.dateIt)} • ${esc(alignment.label)}</div>`;

    const aiActive = Boolean(global.NescBridge?.isAiActive?.());
    const cacheKey = `${targetIso}|${getProfileKey()}`;
    activeKey = cacheKey;
    const cachedAi = loadCache()[cacheKey];

    let bodyHtml = '';
    let aiBtnText = aiActive ? 'Nesc AI ✓' : 'Nesc AI';
    let aiBtnClass = aiActive ? 'is-ai-ready' : 'is-offline-glitch';
    let isLoading = false;

    if (cachedAi?.guide) {
      bodyHtml = renderStructuredGuideHtml(cachedAi.guide, metaLineHtml);
    } else if (aiActive) {
      bodyHtml = renderPreloaderHtml(`LUNA ${moon.dateIt}`);
      aiBtnText = 'Nesc AI...';
      isLoading = true;
    } else {
      bodyHtml = renderStructuredGuideHtml(localGuide, metaLineHtml);
    }

    host.innerHTML = `
      <div id="moonDetailCard" class="m3-surface-box" style="padding:0.75rem 0.85rem;border-left:3px solid #ffc857;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;margin-bottom:0.55rem;flex-wrap:wrap;">
          <div>
            <div style="font-size:0.94rem;font-weight:700;color:var(--md-on-surface);">
              🌙 ${esc(moon.phaseName)} • ${esc(moon.dateIt)}
            </div>
            <div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-top:0.1rem;">Illuminazione ${moon.illumination}% (${moon.isWaxing ? 'Crescente' : 'Calante'})</div>
          </div>
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnMoonDrawerTts" ${isLoading ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">🔊 Ascolta</button>
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm nesc-ai-badge ${aiBtnClass}" id="moonDrawerSourceBadge" ${aiActive ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">${aiBtnText}</button>
          </div>
        </div>
        <div id="moonDrawerContent">${bodyHtml}</div>
      </div>
    `;

    $('btnMoonDrawerTts')?.addEventListener('click', (e) => {
      const latest = loadCache()[cacheKey];
      const g = latest?.guide || localGuide;
      const txt = [
        `${moon.phaseName} del ${moon.dateIt}.`,
        `In pratica: ${g.meaning}`,
        `Cosa conviene fare: ${(g.doList || []).join('. ')}`,
        `Cosa evitare: ${(g.avoidList || []).join('. ')}`
      ].join(' ');
      global.NescBridge?.speak?.(txt, e.currentTarget);
    });

    $('moonDrawerSourceBadge')?.addEventListener('click', () => {
      if (!aiActive) global.NescBridge?.openAiKeys?.();
    });

    const pane = $('sub-cal-luna');
    if (pane && !pane.classList.contains('hidden') && aiActive && !cachedAi?.guide) {
      ensureMoonAi(cacheKey, res, targetIso, localGuide, metaLineHtml);
    }
  }

  global.NescMoonPanel = { renderAdviceCard };
})(typeof window !== 'undefined' ? window : globalThis);
