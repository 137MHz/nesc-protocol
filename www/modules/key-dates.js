/* ==========================================================================
   NESC // LE MIE DATE CHIAVE — AGENDA STRATEGICA (modules/key-dates.js)
   Salva date reali importanti per profilo (colloqui, firme, viaggi, esami)
   e mostra automaticamente countdown, Semaforo (🟢/🟡/🔴), GP, Bioritmi
   e collegamenti rapidi a Ore Planetarie 24h e Radar 5 Assi.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'nesc_key_dates_v1';
  const CATEGORIES = [
    { id: 'lavoro', label: '💼 Lavoro & Firme' },
    { id: 'relazioni', label: '💬 Relazioni' },
    { id: 'viaggi', label: '✈️ Viaggi' },
    { id: 'salute', label: '🏥 Salute' },
    { id: 'altro', label: '🎯 Altro' }
  ];

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatIt(iso) {
    const p = String(iso || '').split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
  }

  function diffDays(isoA, isoB) {
    const a = new Date(`${isoA}T00:00:00`);
    const b = new Date(`${isoB}T00:00:00`);
    return Math.round((b - a) / 86400000);
  }

  function getProfileKey() {
    return global.NescAuthSync?.getActiveProfileKey?.() || '__default__';
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.profiles) return parsed;
      }
    } catch (_) {}
    return { version: 1, profiles: {} };
  }

  function saveStore(store) {
    try {
      if (global.NescAuthSync?.persistSet) {
        global.NescAuthSync.persistSet(STORAGE_KEY, JSON.stringify(store));
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      }
    } catch (_) {}
  }

  function loadList() {
    const store = loadStore();
    const arr = store.profiles[getProfileKey()];
    return Array.isArray(arr) ? arr : [];
  }

  function saveList(items) {
    const store = loadStore();
    store.profiles[getProfileKey()] = items.slice(0, 60);
    saveStore(store);
  }

  function addDate({ dateIso, title, category = 'lavoro' }) {
    const cleanTitle = String(title || '').trim().slice(0, 80);
    const cleanDate = String(dateIso || '').trim();
    if (!cleanTitle || !/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) return false;
    const list = loadList();
    list.push({
      id: `kd_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      dateIso: cleanDate,
      title: cleanTitle,
      category: CATEGORIES.some((c) => c.id === category) ? category : 'altro',
      createdAt: new Date().toISOString().slice(0, 10)
    });
    list.sort((a, b) => a.dateIso.localeCompare(b.dateIso));
    saveList(list);
    global.NescTileCache?.invalidateAll?.();
    return true;
  }

  function removeDate(id) {
    const next = loadList().filter((it) => it.id !== id);
    saveList(next);
    global.NescTileCache?.invalidateAll?.();
  }

  function getNextUpcoming() {
    const t = todayIso();
    return loadList().find((it) => it.dateIso >= t) || null;
  }

  function getCount() {
    return loadList().length;
  }

  function evaluateDateMetrics(iso) {
    const engine = global.NescEngine;
    const profile = global.NescBridge?.getProfile?.() || null;
    if (!engine) return { level: 'yellow', icon: '🟡', gpLabel: '—', reason: '', bioTxt: '' };
    const [y, m] = iso.split('-').map(Number);
    const sem = engine.buildMonthlyTrafficLight ? engine.buildMonthlyTrafficLight(profile, y, m) : null;
    const dayObj = sem?.days?.find((d) => d.iso === iso) || null;
    const level = dayObj?.level || 'yellow';
    const icon = level === 'green' ? '🟢' : level === 'red' ? '🔴' : '🟡';
    const gpLabel = profile ? (dayObj?.pdLabel || '—') : (dayObj?.guLabel || '—');
    const reason = dayObj?.reason || '';

    let bioTxt = '';
    if (profile && engine.buildBiorhythms) {
      const bio = engine.buildBiorhythms(profile, iso, 1);
      if (bio?.today) {
        bioTxt = `F:${bio.today.phys}% E:${bio.today.emot}% M:${bio.today.ment}%${bio.today.isCritical ? ' ⚡' : ''}`;
      }
    }
    return { level, icon, gpLabel, reason, bioTxt };
  }

  let activeOpts = {};

  function ensurePane(opts = {}) {
    if (opts && Object.keys(opts).length) activeOpts = { ...activeOpts, ...opts };
    const menu = $('menu-calendario');
    if (!menu || $('sub-cal-agenda')) return;
    const pane = document.createElement('div');
    pane.className = 'sub-pane hidden';
    pane.id = 'sub-cal-agenda';
    pane.innerHTML = `
      <div class="nesc-settings-stack">
        <section class="m3-card">
          <div class="card-header-row" style="margin-bottom:0.55rem;">
            <div>
              <span class="m3-overline">Agenda Strategica • Per Profilo</span>
              <h3>Le Mie Date Chiave</h3>
            </div>
            <span class="m3-badge-tonal" id="keyDatesCountBadge">0 date</span>
          </div>
          <p class="m3-helper-text" style="margin-bottom:0.75rem;">
            Segna i tuoi appuntamenti reali (colloqui, firme, viaggi, esami): Nesc calcola subito countdown, Semaforo (🟢/🟡/🔴), Giorno Personale e Bioritmi.
          </p>
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;margin-bottom:0.5rem;">
            <input type="date" id="inputKeyDateIso" class="m3-input" style="flex:0 0 155px;" />
            <select id="selectKeyDateCat" class="m3-select" style="flex:0 0 155px;">
              ${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}
            </select>
            <input type="text" id="inputKeyDateTitle" class="m3-input" style="flex:1;min-width:170px;" placeholder="Es. Colloquio, firma contratto, partenza..." />
            <button type="button" class="m3-btn m3-btn-filled" id="btnAddKeyDate">Aggiungi</button>
          </div>
        </section>
        <section class="m3-card">
          <div class="card-header-row" style="margin-bottom:0.55rem;">
            <span class="m3-overline">Date Salvate &amp; Valutazione</span>
          </div>
          <div id="keyDatesListHost"></div>
        </section>
      </div>
    `;
    menu.appendChild(pane);

    const dateInp = $('inputKeyDateIso');
    if (dateInp && !dateInp.value) dateInp.value = todayIso();

    const submitAdd = () => {
      const iso = $('inputKeyDateIso')?.value || '';
      const title = $('inputKeyDateTitle')?.value || '';
      const cat = $('selectKeyDateCat')?.value || 'lavoro';
      if (!iso || !title.trim()) {
        global.NescBridge?.toast?.('Inserisci data e titolo dell’appuntamento.', 'err');
        return;
      }
      if (addDate({ dateIso: iso, title, category: cat })) {
        if ($('inputKeyDateTitle')) $('inputKeyDateTitle').value = '';
        render(activeOpts);
        global.NescBridge?.toast?.('Data chiave salvata nel profilo.', 'ok');
      }
    };

    $('btnAddKeyDate')?.addEventListener('click', submitAdd);
    $('inputKeyDateTitle')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitAdd();
      }
    });
  }

  function render(opts = {}) {
    if (opts && Object.keys(opts).length) activeOpts = { ...activeOpts, ...opts };
    ensurePane(activeOpts);
    const list = loadList();
    const today = todayIso();
    if ($('keyDatesCountBadge')) $('keyDatesCountBadge').textContent = `${list.length} ${list.length === 1 ? 'data' : 'date'}`;

    const host = $('keyDatesListHost');
    if (!host) return;

    if (!list.length) {
      host.innerHTML = '<div class="m3-helper-text">Nessuna data salvata per questo profilo. Aggiungi un impegno qui sopra per vedere subito il suo Semaforo e i Bioritmi.</div>';
      return;
    }

    const upcoming = list.filter((it) => it.dateIso >= today);
    const past = list.filter((it) => it.dateIso < today).reverse();
    const ordered = [...upcoming, ...past];

    host.innerHTML = ordered.map((it) => {
      const delta = diffDays(today, it.dateIso);
      const isPast = delta < 0;
      const countdown = delta === 0
        ? '● OGGI'
        : delta === 1
          ? 'DOMANI'
          : delta > 1
            ? `Tra ${delta} giorni`
            : `${Math.abs(delta)}g fa`;
      const catLabel = CATEGORIES.find((c) => c.id === it.category)?.label || '🎯 Altro';
      const m = evaluateDateMetrics(it.dateIso);
      const borderCol = m.level === 'green' ? '#39ff88' : m.level === 'red' ? '#ff3b5c' : '#ffc857';

      return `
        <div class="m3-surface-box" style="margin-bottom:0.55rem;padding:0.65rem 0.75rem;border-left:3px solid ${borderCol};${isPast ? 'opacity:0.62;' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;flex-wrap:wrap;">
            <div style="min-width:0;flex:1;">
              <div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.2rem;">
                <span class="m3-badge-tonal" style="font-size:0.7rem;color:${delta === 0 ? '#00f0ff' : 'var(--md-on-surface)'};">${countdown}</span>
                <span style="font-size:0.74rem;color:var(--md-on-surface-variant);">${esc(catLabel)}</span>
              </div>
              <div style="font-size:0.92rem;font-weight:700;color:var(--md-on-surface);">
                ${m.icon} ${esc(formatIt(it.dateIso))} — ${esc(it.title)}
              </div>
              <div style="font-size:0.78rem;color:var(--md-on-surface-variant);margin-top:0.18rem;">
                GP <strong>${esc(m.gpLabel)}</strong>${m.reason ? ` • ${esc(m.reason)}` : ''}${m.bioTxt ? ` • Bioritmi ${esc(m.bioTxt)}` : ''}
              </div>
            </div>
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-kd-del="${esc(it.id)}" aria-label="Elimina data" style="min-height:28px;padding:0.15rem 0.45rem;">✕</button>
          </div>
          <div class="bar-btns" style="margin-top:0.5rem;gap:0.4rem;flex-wrap:wrap;">
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" data-kd-ore="${esc(it.dateIso)}">🕒 Ore 24h</button>
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-kd-radar="${esc(it.dateIso)}" data-kd-title="${esc(it.title)}">🎯 Confronta su Radar 5 Assi</button>
          </div>
        </div>
      `;
    }).join('');

    host.querySelectorAll('[data-kd-del]').forEach((b) => {
      b.addEventListener('click', () => {
        removeDate(b.getAttribute('data-kd-del'));
        render(activeOpts);
        global.NescBridge?.toast?.('Data rimossa.', 'ok');
      });
    });

    host.querySelectorAll('[data-kd-ore]').forEach((b) => {
      b.addEventListener('click', () => {
        const iso = b.getAttribute('data-kd-ore');
        if (!iso) return;
        if ($('inputOreDate')) $('inputOreDate').value = iso;
        global.NescPlanetaryHours?.resetSelection?.();
        if (typeof activeOpts.onOpenOre === 'function') activeOpts.onOpenOre(iso);
      });
    });

    host.querySelectorAll('[data-kd-radar]').forEach((b) => {
      b.addEventListener('click', () => {
        const iso = b.getAttribute('data-kd-radar');
        const title = b.getAttribute('data-kd-title') || '';
        if (!iso) return;
        if ($('inputRadarDateA')) $('inputRadarDateA').value = todayIso();
        if ($('inputRadarDateB')) $('inputRadarDateB').value = iso;
        if (typeof activeOpts.onOpenRadar === 'function') activeOpts.onOpenRadar(iso, title);
      });
    });
  }

  global.NescKeyDates = {
    STORAGE_KEY,
    ensurePane,
    render,
    loadList,
    addDate,
    removeDate,
    getNextUpcoming,
    getCount
  };
})(typeof window !== 'undefined' ? window : globalThis);
