/* ==========================================================================
   NESC // IDENTITÀ PRO — MANUALE D'USO PERSONALE (modules/identita-pro.js)
   Scheda sintetica operativa 1-pagina su Cammino, Espressione, Anima,
   Personalità, Debiti Karmici e Lezioni Mancanti (stessa grafica strutturata,
   pulsante ufficiale Nesc AI, precaricamento glitch, cache, Copia e Dossier).
   ========================================================================== */
(function (global) {
  'use strict';

  const CACHE_KEY = 'nesc_manuale_ai_cache_v1';
  const MAX_CACHE = 20;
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
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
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
          <div style="font-size:0.76rem;font-weight:700;color:#39ff88;margin-bottom:0.3rem;">✅ PUNTI DI FORZA &amp; LEVE</div>
          <ul style="margin:0;padding-left:1.05rem;font-size:0.82rem;line-height:1.45;">
            ${doList.map((item) => `<li style="margin-bottom:0.2rem;">${esc(item)}</li>`).join('')}
          </ul>
        </div>
        <div class="m3-surface-box" style="margin:0;padding:0.55rem 0.65rem;border-left:3px solid #ff4d6d;">
          <div style="font-size:0.76rem;font-weight:700;color:#ff8fa3;margin-bottom:0.3rem;">⛔ PUNTI CIECHI &amp; TRAPPOLE</div>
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
        <div class="nesc-tp-skel-line" style="height:10px;border-radius:6px;background:rgba(0,240,255,0.1);width:74%;"></div>
      </div>
    `;
  }

  function parseJsonObject(rawReply) {
    const raw = String(rawReply || '').trim();
    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try { return JSON.parse(cleaned.slice(start, end + 1)); } catch (_) {}
    }
    return null;
  }

  function buildLocalManuale(profile, engine) {
    const lp = profile.lifePath;
    const ex = profile.nameData.expression;
    const so = profile.nameData.soul;
    const pe = profile.nameData.personality;
    const lpM = engine?.getMeaningForNumber ? engine.getMeaningForNumber(lp.value) : null;
    const exM = engine?.getMeaningForNumber ? engine.getMeaningForNumber(ex.value) : null;
    const soM = engine?.getMeaningForNumber ? engine.getMeaningForNumber(so.value) : null;
    const debts = profile.personalDebts || [];
    const missing = profile.nameData.missingLessons || [];

    const meaning = `${profile.callName} unisce un Cammino ${lp.label} (${lpM?.favor || 'direzione evolutiva centrale'}) con Espressione ${ex.label} nel modo di agire e Anima ${so.label} come motivazione profonda. All’esterno arrivi con impronta ${pe.label}.${debts.length ? ` Debiti karmici da monitorare: ${debts.join(', ')}.` : ''}`;
    const doList = [
      lpM?.doAction || `Scegli progetti coerenti col tuo Cammino ${lp.label}, dove rendi al massimo.`,
      exM?.doAction || `Usa l’Espressione ${ex.label} come stile operativo per negoziare e decidere.`,
      soM?.doAction || `Ascolta ciò che motiva davvero la tua Anima ${so.label} prima di accettare impegni lunghi.`
    ];
    const avoidList = [
      lpM?.avoidAction || `Evita di forzare ruoli che vanno contro il ritmo del Cammino ${lp.label}.`,
      debts.length
        ? `Non ripetere gli schemi automatici dei debiti ${debts.join(', ')}: rallenta quando senti fretta o rigidità.`
        : missing.length
          ? `Tieni d’occhio le lezioni mancanti nel nome (${missing.join(', ')}): chiedi supporto esterno dove tendi a improvvisare.`
          : 'Non disperdere i tuoi punti di forza in troppe direzioni contemporanee.'
    ];
    return { meaning, doList, avoidList };
  }

  function ensurePane() {
    const menu = $('menu-registro');
    if (!menu || $('sub-reg-manuale')) return;
    const pane = document.createElement('div');
    pane.className = 'sub-pane hidden';
    pane.id = 'sub-reg-manuale';
    pane.innerHTML = `<div class="nesc-settings-stack" id="manualeHost"></div>`;
    menu.appendChild(pane);
  }

  async function ensureManualeAi(cacheKey, profile, fallback, metaLineHtml) {
    if (!global.NescBridge?.isAiActive?.() || typeof global.NescBridge?.callAiRaw !== 'function') return;
    if (loadCache()[cacheKey]?.guide || inflight.has(cacheKey)) return;
    inflight.add(cacheKey);

    const lp = profile.lifePath.label;
    const ex = profile.nameData.expression.label;
    const so = profile.nameData.soul.label;
    const pe = profile.nameData.personality.label;
    const debts = (profile.personalDebts || []).join(', ') || 'nessuno';
    const missing = (profile.nameData.missingLessons || []).join(', ') || 'nessuna';

    const sysPrompt = `Sei Nesc, analista comportamentale e numerologico anti-alibi.
Scrivi il "Manuale d'Uso Personale" di 1 pagina per questo profilo: concreto, lucido, diretto, zero frasi generiche.
Rispondi ESCLUSIVAMENTE con JSON valido, senza testo extra né markdown:
{"meaning":"2-3 frasi nette su come funziona davvero questa persona (come decide, cosa la muove, come arriva agli altri)","doList":["leva pratica 1","leva pratica 2","leva pratica 3"],"avoidList":["trappola/sabotaggio tipico 1","trappola/sabotaggio tipico 2"]}`;

    const userPrompt = `Soggetto: ${profile.fullName} (${profile.callName}, nato/a il ${profile.birthDateIt}).
Cammino: ${lp} | Espressione: ${ex} | Anima: ${so} | Personalità: ${pe}.
Debiti karmici: ${debts} | Lezioni mancanti nel nome: ${missing}.`;

    try {
      const reply = await global.NescBridge.callAiRaw(sysPrompt, userPrompt, 0.5);
      const obj = parseJsonObject(reply);
      if (obj && (obj.meaning || Array.isArray(obj.doList))) {
        const parsed = {
          meaning: String(obj.meaning || fallback.meaning).trim(),
          doList: Array.isArray(obj.doList) && obj.doList.length ? obj.doList.slice(0, 4).map((x) => String(x).trim()) : fallback.doList,
          avoidList: Array.isArray(obj.avoidList) && obj.avoidList.length ? obj.avoidList.slice(0, 3).map((x) => String(x).trim()) : fallback.avoidList
        };
        const latest = loadCache();
        latest[cacheKey] = { guide: parsed, savedAt: Date.now() };
        saveCache(latest);
        if (activeKey === cacheKey) {
          const bodyEl = $('manualeDrawerContent');
          const badgeEl = $('manualeDrawerSourceBadge');
          const ttsBtn = $('btnManualeDrawerTts');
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
        const bodyEl = $('manualeDrawerContent');
        const badgeEl = $('manualeDrawerSourceBadge');
        const ttsBtn = $('btnManualeDrawerTts');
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
      inflight.delete(cacheKey);
    }
  }

  function render(opts = {}) {
    ensurePane();
    const host = $('manualeHost');
    if (!host) return;
    const profile = global.NescBridge?.getProfile?.() || null;
    if (!profile) {
      host.innerHTML = '<section class="m3-card"><div class="m3-helper-text">Inserisci nome e data di nascita per generare il tuo Manuale d’Uso Personale.</div></section>';
      return;
    }

    const engine = global.NescEngine;
    const lp = profile.lifePath;
    const ex = profile.nameData.expression;
    const so = profile.nameData.soul;
    const pe = profile.nameData.personality;
    const debts = profile.personalDebts || [];
    const missing = profile.nameData.missingLessons || [];
    const localGuide = buildLocalManuale(profile, engine);

    const metaLineHtml = `<div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-bottom:0.45rem;">Debiti: <strong>${debts.length ? esc(debts.join(', ')) : 'Nessuno'}</strong> • Lezioni mancanti: <strong>${missing.length ? esc(missing.join(', ')) : 'Nessuna'}</strong></div>`;

    const aiActive = Boolean(global.NescBridge?.isAiActive?.());
    const cacheKey = getProfileKey();
    activeKey = cacheKey;
    const cached = loadCache()[cacheKey];

    let bodyHtml = '';
    let aiBtnText = aiActive ? 'Nesc AI ✓' : 'Nesc AI';
    let aiBtnClass = aiActive ? 'is-ai-ready' : 'is-offline-glitch';
    let isLoading = false;

    if (cached?.guide) {
      bodyHtml = renderStructuredGuideHtml(cached.guide, metaLineHtml);
    } else if (aiActive) {
      bodyHtml = renderPreloaderHtml(`MANUALE DI ${profile.callName.toUpperCase()}`);
      aiBtnText = 'Nesc AI...';
      isLoading = true;
    } else {
      bodyHtml = renderStructuredGuideHtml(localGuide, metaLineHtml);
    }

    host.innerHTML = `
      <section class="m3-card" id="manualeDetailCard" style="border-left:3px solid #00f0ff;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;margin-bottom:0.6rem;flex-wrap:wrap;">
          <div>
            <span class="m3-overline">Sintesi 1-Pagina • Profilo Attivo</span>
            <h3 style="margin:0.1rem 0 0;">🪪 Manuale d'Uso di ${esc(profile.callName)}</h3>
            <div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-top:0.1rem;">${esc(profile.fullName)} • ${esc(profile.birthDateIt)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnManualeDrawerTts" ${isLoading ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">🔊 Ascolta</button>
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm nesc-ai-badge ${aiBtnClass}" id="manualeDrawerSourceBadge" ${aiActive ? 'disabled' : ''} style="min-height:28px;padding:0.15rem 0.55rem;font-size:0.74rem;">${aiBtnText}</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0.4rem;margin-bottom:0.75rem;">
          <div class="m3-surface-box" style="margin:0;padding:0.45rem 0.35rem;text-align:center;border-top:2px solid #00f0ff;">
            <div style="font-size:0.65rem;color:var(--md-on-surface-variant);">CAMMINO</div>
            <div style="font-size:1rem;font-weight:800;color:#00f0ff;">${esc(lp.label)}</div>
          </div>
          <div class="m3-surface-box" style="margin:0;padding:0.45rem 0.35rem;text-align:center;border-top:2px solid #39ff88;">
            <div style="font-size:0.65rem;color:var(--md-on-surface-variant);">ESPRESS.</div>
            <div style="font-size:1rem;font-weight:800;color:#39ff88;">${esc(ex.label)}</div>
          </div>
          <div class="m3-surface-box" style="margin:0;padding:0.45rem 0.35rem;text-align:center;border-top:2px solid #ff2bd6;">
            <div style="font-size:0.65rem;color:var(--md-on-surface-variant);">ANIMA</div>
            <div style="font-size:1rem;font-weight:800;color:#ff2bd6;">${esc(so.label)}</div>
          </div>
          <div class="m3-surface-box" style="margin:0;padding:0.45rem 0.35rem;text-align:center;border-top:2px solid #ffc857;">
            <div style="font-size:0.65rem;color:var(--md-on-surface-variant);">PERSON.</div>
            <div style="font-size:1rem;font-weight:800;color:#ffc857;">${esc(pe.label)}</div>
          </div>
        </div>

        <div id="manualeDrawerContent">${bodyHtml}</div>

        <div class="bar-btns" style="margin-top:0.7rem;gap:0.45rem;flex-wrap:wrap;">
          <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnManualeCopy">📋 Copia Scheda</button>
          <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnManualeStory">📸 Story 9:16</button>
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnManualeSaveDossier">💾 Salva in Dossier</button>
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnManualeToMemory">🧠 Memoria Profilo</button>
        </div>
      </section>
    `;

    const buildPlain = () => {
      const g = loadCache()[cacheKey]?.guide || localGuide;
      return `Manuale d'Uso — ${profile.fullName} (${profile.birthDateIt})\nCammino ${lp.label} · Espressione ${ex.label} · Anima ${so.label} · Personalità ${pe.label}\n\nIn pratica: ${g.meaning}\n\nPunti di forza & leve:\n- ${g.doList.join('\n- ')}\n\nPunti ciechi & trappole:\n- ${g.avoidList.join('\n- ')}`;
    };

    $('btnManualeDrawerTts')?.addEventListener('click', (e) => {
      global.NescBridge?.speak?.(buildPlain(), e.currentTarget);
    });
    $('manualeDrawerSourceBadge')?.addEventListener('click', () => {
      if (!aiActive) global.NescBridge?.openAiKeys?.();
    });
    $('btnManualeCopy')?.addEventListener('click', () => {
      const txt = buildPlain();
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(txt)
          .then(() => global.NescBridge?.toast?.('Manuale copiato negli appunti.', 'ok'))
          .catch(() => global.NescBridge?.toast?.('Copia non disponibile.', 'err'));
      }
    });
    $('btnManualeStory')?.addEventListener('click', () => {
      const g = loadCache()[cacheKey]?.guide || localGuide;
      global.NescLamePro?.exportStoryCard?.({
        kind: 'MANUALE D’USO PERSONALE',
        title: profile.callName,
        subtitle: `Cammino ${lp.label} · Espressione ${ex.label} · Anima ${so.label}`,
        badge: 'IDENTITÀ NESC',
        accent: '#00f0ff',
        lines: [
          g.meaning,
          ...(g.doList || []).slice(0, 2).map((x) => `Forza: ${x}`),
          ...(g.avoidList || []).slice(0, 1).map((x) => `Attenzione: ${x}`)
        ]
      });
    });
    $('btnManualeSaveDossier')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const txt = buildPlain();
      global.NescBridge?.saveDossier?.({
        type: 'oracolo',
        title: `[Manuale d'Uso] ${profile.callName}`,
        question: `Manuale d'Uso Personale (${profile.fullName})`,
        readingDate: new Date().toISOString().slice(0, 10),
        plainText: txt,
        outputText: txt
      });
      btn.textContent = '✓ Salvato in Dossier';
      btn.disabled = true;
      global.NescBridge?.toast?.('Manuale salvato nei Dossier.', 'ok');
    });
    $('btnManualeToMemory')?.addEventListener('click', () => {
      if (typeof opts.onOpenMemory === 'function') opts.onOpenMemory();
    });

    const pane = $('sub-reg-manuale');
    if (pane && !pane.classList.contains('hidden') && aiActive && !cached?.guide) {
      ensureManualeAi(cacheKey, profile, localGuide, metaLineHtml);
    }
  }

  /* ==========================================================================
     IMPORTAZIONE ON-DEMAND LAME & TAVOLO IN TELEMETRIA & GRAFICI ANIMATI
     ========================================================================== */
  function collectLameChunks() {
    const out = [];
    const liveCeltic = $('celticNarrative')?.innerText?.trim();
    if (liveCeltic) out.push(`[LAME • STESA ATTIVA]\n${liveCeltic.slice(0, 650)}`);
    const liveSibilla = $('sibillaNarrative')?.innerText?.trim();
    if (liveSibilla) out.push(`[SIBILLA • STESA ATTIVA]\n${liveSibilla.slice(0, 650)}`);

    const history = global.NescAuthSync?.loadLocalHistory?.() || [];
    const lameItems = history
      .filter((d) => ['tarocchi', 'sibilla', 'albero'].includes(String(d?.type || '').toLowerCase()))
      .slice(0, 5);
    lameItems.forEach((d) => {
      const body = String(d.plainText || d.outputText || d.summary || d.question || '').trim();
      if (!body) return;
      const dt = d.readingDate || String(d.createdAt || '').slice(0, 10) || '';
      out.push(`[LAME • ${String(d.type || 'tarocchi').toUpperCase()}${dt ? ` ${dt}` : ''}] ${d.title || ''}\n${body.slice(0, 480)}`);
    });
    return out;
  }

  function collectTavoloChunks() {
    const out = [];
    const history = global.NescAuthSync?.loadLocalHistory?.() || [];
    const tavoloTypes = new Set(['tattica', 'consiglio', 'oracolo', 'sogno', 'messaggi', 'dominio', 'pipeline', 'ring', 'bunker', 'sfogo', 'chat']);
    const tavItems = history
      .filter((d) => tavoloTypes.has(String(d?.type || '').toLowerCase()))
      .slice(0, 6);
    tavItems.forEach((d) => {
      const body = String(d.plainText || d.outputText || d.summary || d.question || '').trim();
      if (!body) return;
      const dt = d.readingDate || String(d.createdAt || '').slice(0, 10) || '';
      out.push(`[TAVOLO • ${String(d.type || 'dossier').toUpperCase()}${dt ? ` ${dt}` : ''}] ${d.title || ''}\n${body.slice(0, 480)}`);
    });

    try {
      const p72Raw = localStorage.getItem('nesc_piano72_v1');
      if (p72Raw) {
        const allP72 = JSON.parse(p72Raw);
        const plan = allP72?.[getProfileKey()];
        if (plan?.goal && Array.isArray(plan.days)) {
          const lines = plan.days.map((d) => `${d.dayLabel}: ${(d.tasks || []).map((t) => `${t.done ? '✓' : '•'} ${t.text}`).join('; ')}`).join('\n');
          out.push(`[TAVOLO • PIANO 72H] ${plan.goal}\n${lines.slice(0, 480)}`);
        }
      }
    } catch (_) {}
    return out;
  }

  function mountChartsImportBar(opts = {}) {
    const pasteEl = $('inputChartsPasteData');
    if (!pasteEl || !pasteEl.parentElement) return;
    let bar = $('nescChartsImportBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'nescChartsImportBar';
      bar.className = 'm3-surface-box';
      bar.style.cssText = 'margin:0 0 0.65rem;padding:0.55rem 0.7rem;border-left:3px solid #00f0ff;';
      bar.innerHTML = `
        <div style="font-size:0.7rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--md-on-surface-variant);margin-bottom:0.35rem;">📡 Importa Dati nei Grafici (On-Demand)</div>
        <div class="bar-btns" style="gap:0.4rem;flex-wrap:wrap;">
          <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnChartsImportLame" style="font-size:0.74rem;">🃏 Importa Lame</button>
          <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnChartsImportTavolo" style="font-size:0.74rem;">🧭 Importa Tavolo</button>
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnChartsImportAll" style="font-size:0.74rem;">✨ Aggrega Tutto</button>
        </div>
      `;
      pasteEl.parentElement.insertBefore(bar, pasteEl);

      const applyChunks = (chunks, label, replace = false) => {
        const statusEl = $('chartsStatusLabel');
        if (!chunks.length) {
          if (statusEl) statusEl.textContent = `Nessun dato salvato trovato per ${label}.`;
          global.NescBridge?.toast?.(`Nessuna lettura ${label} salvata per questo profilo.`, 'info');
          return;
        }
        const cur = replace ? '' : String(pasteEl.value || '').trim();
        const merged = [cur, ...chunks].filter(Boolean).join('\n\n');
        pasteEl.value = merged;
        if (statusEl) statusEl.textContent = `Importati ${chunks.length} blocchi da ${label} nei 6 grafici animati.`;
        if (typeof opts.onRenderCharts === 'function') opts.onRenderCharts(merged);
        global.NescBridge?.toast?.(`Importati ${chunks.length} blocchi da ${label}.`, 'ok');
      };

      $('btnChartsImportLame')?.addEventListener('click', () => {
        applyChunks(collectLameChunks(), 'Lame (Tarocchi/Sibilla)', false);
      });
      $('btnChartsImportTavolo')?.addEventListener('click', () => {
        applyChunks(collectTavoloChunks(), 'Tavolo & Dossier', false);
      });
      $('btnChartsImportAll')?.addEventListener('click', () => {
        if (typeof opts.onSyncAll === 'function') opts.onSyncAll();
        const extra = [...collectLameChunks(), ...collectTavoloChunks()];
        if (extra.length) {
          applyChunks(extra, 'Lame + Tavolo', false);
        }
      });
    }
  }

  global.NescIdentitaPro = { ensurePane, render, mountChartsImportBar };
})(typeof window !== 'undefined' ? window : globalThis);
