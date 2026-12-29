/* ==========================================================================
   NESC // MODULO MEMORIA LOCALE UTENTE (100% ON-DEVICE)
   Salva fatti, obiettivi, preferenze e vincoli in localStorage e li inietta
   nel motore locale e nei prompt AI.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'nesc_user_memory_v1';
  const CATEGORIES = ['Obiettivo', 'Contesto', 'Preferenza', 'Vincolo'];

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            enabled: parsed.enabled !== false,
            items: Array.isArray(parsed.items) ? parsed.items : []
          };
        }
      }
    } catch (_) {}
    return { enabled: true, items: [] };
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function addItem(text, category = 'Contesto') {
    const clean = String(text || '').trim().slice(0, 220);
    if (!clean) return false;
    const state = loadState();
    const exists = state.items.some((it) => it.text.toLowerCase() === clean.toLowerCase());
    if (exists) return false;
    state.items.unshift({
      id: `mem_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      category: CATEGORIES.includes(category) ? category : 'Contesto',
      text: clean,
      createdAt: new Date().toISOString().slice(0, 10)
    });
    if (state.items.length > 40) state.items = state.items.slice(0, 40);
    saveState(state);
    return true;
  }

  function removeItem(id) {
    const state = loadState();
    state.items = state.items.filter((it) => it.id !== id);
    saveState(state);
  }

  function clearAll() {
    const state = loadState();
    state.items = [];
    saveState(state);
  }

  function setEnabled(flag) {
    const state = loadState();
    state.enabled = Boolean(flag);
    saveState(state);
  }

  function getCount() {
    return loadState().items.length;
  }

  function buildPromptBlock() {
    const state = loadState();
    if (!state.enabled || !state.items.length) return '';
    return state.items
      .slice(0, 20)
      .map((it) => `• [${it.category}] ${it.text}`)
      .join('\n');
  }

  function maybeCaptureFromChat(userText) {
    const state = loadState();
    if (!state.enabled) return false;
    const raw = String(userText || '').trim();
    if (!raw || raw.startsWith('/')) return false;

    const explicit = raw.match(/^(?:ricorda(?:ti)?|memorizza)\s+(?:che\s+)?(.{4,200})$/i);
    if (explicit) {
      const saved = addItem(explicit[1], 'Contesto');
      if (saved) {
        global.NescBridge?.toast?.('Ricordo salvato nella Memoria locale.', 'ok');
        renderPanel();
      }
      return saved;
    }

    const patterns = [
      { cat: 'Obiettivo', re: /\b(?:il mio obiettivo è|voglio|vorrei|sto cercando di|punto a|devo decidere se)\s+([^.!?\n]{6,160})/i },
      { cat: 'Vincolo', re: /\b(?:non posso|non voglio|il problema è|ho paura che|il blocco è)\s+([^.!?\n]{6,160})/i },
      { cat: 'Preferenza', re: /\b(?:preferisco|mi trovo meglio|per me è importante)\s+([^.!?\n]{6,160})/i },
      { cat: 'Contesto', re: /\b(?:lavoro come|vivo a|sto affrontando|in questo periodo)\s+([^.!?\n]{6,160})/i }
    ];
    for (const p of patterns) {
      const m = raw.match(p.re);
      if (m && m[0]) {
        const saved = addItem(m[0].trim(), p.cat);
        if (saved) {
          if (document.getElementById('memoryItemsList')) renderPanel();
          return true;
        }
      }
    }
    return false;
  }

  function learnFromEntry(entry) {
    const state = loadState();
    if (!state.enabled || !entry || typeof entry !== 'object') return false;
    const type = String(entry.type || '').toLowerCase();
    if (type === 'chat') return false;

    const rawQ = String(entry.question || '').trim();
    const rawTitle = String(entry.title || '').trim();
    const candidate = rawQ.length >= 8 ? rawQ : rawTitle;
    if (candidate.length < 8) return false;

    const clean = candidate.replace(/\s+/g, ' ').slice(0, 140);
    let cat = 'Contesto';
    if (type === 'sogno' || type === 'messaggi' || type === 'dominio') cat = 'Contesto';
    else if (type === 'tarocchi' || type === 'sibilla' || type === 'albero' || type === 'pipeline' || type === 'tattica') cat = 'Obiettivo';

    const saved = addItem(clean, cat);
    if (saved && document.getElementById('memoryItemsList')) renderPanel();
    return saved;
  }

  function learnFromHistory() {
    const list = global.NescAuthSync?.loadLocalHistory?.() || [];
    if (!list.length) {
      global.NescBridge?.toast?.('Nessun dossier salvato da cui apprendere.', 'err');
      return 0;
    }
    let added = 0;
    const recent = list.slice(0, 8);
    recent.forEach((entry) => {
      if (added >= 3) return;
      const title = String(entry.title || '').trim();
      if (title.length >= 6) {
        const prefix = entry.outcome === 'hit' ? 'Esito centrato: ' : entry.outcome === 'miss' ? 'Esito mancato: ' : 'Tema aperto: ';
        if (addItem(`${prefix}${title.slice(0, 110)}`, 'Obiettivo')) added++;
      }
    });
    renderPanel();
    global.NescBridge?.toast?.(
      added > 0 ? `Appresi ${added} nuovi spunti dai tuoi Dossier.` : 'Nessun nuovo spunto da aggiungere.',
      added > 0 ? 'ok' : 'info'
    );
    return added;
  }

  function learnFromOutcome(entry, outcome) {
    const state = loadState();
    if (!state.enabled || !entry || (outcome !== 'hit' && outcome !== 'miss')) return false;
    const rawTitle = String(entry.title || entry.question || '').trim().slice(0, 110);
    if (rawTitle.length < 4) return false;
    const prefix = outcome === 'hit' ? 'Ha funzionato: ' : 'Attrito / da ricalibrare: ';
    const cat = outcome === 'hit' ? 'Obiettivo' : 'Vincolo';
    return addItem(`${prefix}${rawTitle}`, cat);
  }

  function ensurePanel() {
    const menu = document.getElementById('menu-impostazioni');
    if (!menu || document.getElementById('sub-sys-memoria')) return;
    const pane = document.createElement('div');
    pane.className = 'sub-pane hidden';
    pane.id = 'sub-sys-memoria';
    pane.innerHTML = `
      <div class="nesc-settings-stack">
        <section class="m3-card">
          <div class="card-header-row" style="margin-bottom:0.65rem;">
            <div>
              <span class="m3-overline">Memoria 100% Locale</span>
              <h3>Cosa ricorda Nesc di te</h3>
            </div>
            <label style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.86rem;cursor:pointer;">
              <input type="checkbox" id="chkMemoryEnabled" /> Attiva
            </label>
          </div>
          <p class="m3-helper-text" style="margin-bottom:0.85rem;">
            Questi ricordi restano solo sul tuo dispositivo e vengono letti da Nesc AI e dal motore locale. In chat puoi anche scrivere <strong>"Ricorda che..."</strong>.
          </p>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.7rem;">
            <select id="selectMemoryCategory" class="m3-select" style="flex:0 0 130px;">
              ${CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join('')}
            </select>
            <input type="text" id="inputMemoryText" class="m3-input" style="flex:1;min-width:180px;" placeholder="Es. Sto valutando un cambio lavoro a marzo..." />
            <button type="button" class="m3-btn m3-btn-filled" id="btnAddMemory">Salva</button>
          </div>
          <div class="m3-actions-row">
            <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnLearnMemoryHistory">✨ Apprendi dai Dossier</button>
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnClearMemory">Svuota tutto</button>
          </div>
        </section>
        <section class="m3-card">
          <div class="card-header-row" style="margin-bottom:0.55rem;">
            <span class="m3-overline">Ricordi salvati</span>
            <span class="m3-badge-tonal" id="memoryCountBadge">0</span>
          </div>
          <div id="memoryItemsList"></div>
        </section>
      </div>
    `;
    menu.appendChild(pane);

    document.getElementById('chkMemoryEnabled')?.addEventListener('change', (e) => {
      setEnabled(e.target.checked);
      global.NescBridge?.toast?.(e.target.checked ? 'Memoria locale attivata.' : 'Memoria locale in pausa.', 'ok');
    });

    document.getElementById('btnAddMemory')?.addEventListener('click', () => {
      const inp = document.getElementById('inputMemoryText');
      const cat = document.getElementById('selectMemoryCategory')?.value || 'Contesto';
      if (!inp || !inp.value.trim()) {
        global.NescBridge?.toast?.('Scrivi prima qualcosa da ricordare.', 'err');
        return;
      }
      if (addItem(inp.value, cat)) {
        inp.value = '';
        renderPanel();
        global.NescBridge?.toast?.('Ricordo salvato in locale.', 'ok');
      } else {
        global.NescBridge?.toast?.('Ricordo già presente.', 'info');
      }
    });

    document.getElementById('btnLearnMemoryHistory')?.addEventListener('click', learnFromHistory);

    document.getElementById('btnClearMemory')?.addEventListener('click', () => {
      clearAll();
      renderPanel();
      global.NescBridge?.toast?.('Memoria locale svuotata.', 'ok');
    });

    document.getElementById('memoryItemsList')?.addEventListener('click', (e) => {
      const del = e.target.closest('[data-del-memory]');
      if (!del) return;
      removeItem(del.getAttribute('data-del-memory'));
      renderPanel();
    });
  }

  function renderPanel() {
    ensurePanel();
    const state = loadState();
    const chk = document.getElementById('chkMemoryEnabled');
    if (chk) chk.checked = state.enabled;
    const badge = document.getElementById('memoryCountBadge');
    if (badge) badge.textContent = `${state.items.length} ricordi`;
    const listEl = document.getElementById('memoryItemsList');
    if (!listEl) return;

    if (!state.items.length) {
      listEl.innerHTML = '<div class="m3-helper-text">Nessun ricordo salvato. Aggiungine uno sopra oppure usa "Apprendi dai Dossier".</div>';
      return;
    }

    listEl.innerHTML = state.items.map((it) => `
      <div class="m3-surface-box" style="display:flex;align-items:flex-start;justify-content:space-between;gap:0.65rem;margin-bottom:0.45rem;">
        <div style="min-width:0;flex:1;">
          <span class="m3-badge-tonal" style="margin-bottom:0.25rem;display:inline-block;">${esc(it.category)} · ${esc(it.createdAt || '')}</span>
          <div style="font-size:0.88rem;line-height:1.42;">${esc(it.text)}</div>
        </div>
        <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-del-memory="${esc(it.id)}" aria-label="Elimina ricordo">✕</button>
      </div>
    `).join('');
  }

  global.NescMemory = {
    loadState,
    addItem,
    removeItem,
    clearAll,
    setEnabled,
    getCount,
    buildPromptBlock,
    maybeCaptureFromChat,
    learnFromEntry,
    learnFromHistory,
    learnFromOutcome,
    ensurePanel,
    renderPanel
  };
})(typeof window !== 'undefined' ? window : globalThis);
