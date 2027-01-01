/* ==========================================================================
   NESC // MODULO MEMORIA PERSONALE PER PROFILO (v2 — STILE LLM)
   100% locale su dispositivo, separata per profilo Identità, aggiornamento
   silenzioso automatico via LLM (con fallback locale pulito offline).
   ========================================================================== */
(function (global) {
  'use strict';

  const LEGACY_STORAGE_KEY = 'nesc_user_memory_v1';
  const STORAGE_KEY = 'nesc_user_memory_v2';
  const CATEGORIES = ['Identità', 'Persone', 'Progetti', 'Preferenze', 'Vincoli', 'Eventi'];
  const MAX_ITEMS_PER_PROFILE = 100;

  const IT_STOPWORDS = new Set([
    'a', 'ad', 'al', 'alla', 'alle', 'allo', 'anche', 'avere', 'che', 'chi', 'ci', 'col', 'come',
    'con', 'cosa', 'cui', 'da', 'dal', 'dalla', 'dalle', 'dallo', 'degli', 'dei', 'del', 'della',
    'delle', 'dello', 'di', 'dove', 'e', 'ed', 'era', 'essere', 'fa', 'fai', 'fare', 'fra', 'gli',
    'ha', 'hai', 'hanno', 'ho', 'i', 'il', 'in', 'io', 'la', 'le', 'lei', 'li', 'lo', 'loro', 'lui',
    'ma', 'me', 'mi', 'mia', 'mie', 'miei', 'mio', 'molto', 'ne', 'negli', 'nei', 'nel', 'nella',
    'nelle', 'nello', 'noi', 'non', 'o', 'oggi', 'per', 'perche', 'perché', 'piu', 'più', 'poi',
    'puo', 'può', 'quale', 'quando', 'quasi', 'quella', 'quelle', 'quelli', 'quello', 'questa',
    'queste', 'questi', 'questo', 'qui', 'se', 'sei', 'si', 'sì', 'sia', 'siamo', 'sono', 'su',
    'sua', 'sue', 'sui', 'sul', 'sulla', 'sulle', 'sullo', 'suo', 'suoi', 'te', 'ti', 'tra', 'tu',
    'tua', 'tue', 'tuo', 'tuoi', 'tutti', 'tutto', 'un', 'una', 'uno', 'va', 'vai', 'vi', 'voi'
  ]);

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  // Pulizia definitiva della vecchia memoria v1 al primo avvio di v2
  function purgeLegacyMemoryOnce() {
    try {
      if (localStorage.getItem(LEGACY_STORAGE_KEY) !== null) {
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      }
    } catch (_) {}
  }
  purgeLegacyMemoryOnce();

  function makeProfileKey(profileObj) {
    if (!profileObj || typeof profileObj !== 'object') return '__default__';
    const name = String(profileObj.fullName || '').trim().toLowerCase();
    const dob = String(profileObj.birthDateStr || profileObj.birthDateIt || '').trim();
    if (!name) return '__default__';
    return `${name}_${dob}`;
  }

  function getActiveProfileInfo() {
    try {
      const live = global.NescBridge?.getProfile?.();
      if (live && live.fullName) {
        return {
          key: makeProfileKey(live),
          label: String(live.callName || live.fullName).trim(),
          fullName: String(live.fullName).trim()
        };
      }
    } catch (_) {}
    try {
      const raw = localStorage.getItem('nesc_active_profile_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.fullName) {
          return {
            key: makeProfileKey(parsed),
            label: String(parsed.callName || parsed.fullName).trim(),
            fullName: String(parsed.fullName).trim()
          };
        }
      }
    } catch (_) {}
    return { key: '__default__', label: 'Profilo predefinito', fullName: '' };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.version === 2) {
          return {
            version: 2,
            enabled: parsed.enabled !== false,
            profiles: parsed.profiles && typeof parsed.profiles === 'object' ? parsed.profiles : {}
          };
        }
      }
    } catch (_) {}
    return { version: 2, enabled: true, profiles: {} };
  }

  function saveStore(store) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (_) {}
  }

  function ensureProfileBucket(store, profileInfo) {
    const info = profileInfo || getActiveProfileInfo();
    if (!store.profiles[info.key] || !Array.isArray(store.profiles[info.key].items)) {
      store.profiles[info.key] = { label: info.fullName || info.label, items: [] };
    } else if (info.fullName) {
      store.profiles[info.key].label = info.fullName;
    }
    return store.profiles[info.key];
  }

  function loadState(profileKeyOverride) {
    const store = loadStore();
    const info = profileKeyOverride
      ? { key: profileKeyOverride, label: profileKeyOverride, fullName: '' }
      : getActiveProfileInfo();
    const bucket = store.profiles[info.key];
    return {
      enabled: store.enabled,
      profileKey: info.key,
      profileLabel: bucket?.label || info.fullName || info.label,
      items: Array.isArray(bucket?.items) ? bucket.items : []
    };
  }

  function tokenize(text) {
    return String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !IT_STOPWORDS.has(w));
  }

  function jaccardSimilarity(tokensA, tokensB) {
    if (!tokensA.length || !tokensB.length) return 0;
    const setA = new Set(tokensA);
    const setB = new Set(tokensB);
    let inter = 0;
    setA.forEach((t) => {
      if (setB.has(t)) inter++;
    });
    const union = setA.size + setB.size - inter;
    return union > 0 ? inter / union : 0;
  }

  function normalizeCategory(cat) {
    const raw = String(cat || '').trim().toLowerCase();
    if (raw.startsWith('ident') || raw.startsWith('contesto') || raw.startsWith('lavoro')) return 'Identità';
    if (raw.startsWith('pers') || raw.startsWith('relaz')) return 'Persone';
    if (raw.startsWith('prog') || raw.startsWith('obiet')) return 'Progetti';
    if (raw.startsWith('pref') || raw.startsWith('stile')) return 'Preferenze';
    if (raw.startsWith('vinc') || raw.startsWith('fren') || raw.startsWith('limit')) return 'Vincoli';
    if (raw.startsWith('even') || raw.startsWith('data') || raw.startsWith('storia')) return 'Eventi';
    return CATEGORIES.includes(cat) ? cat : 'Identità';
  }

  function addItem(text, category = 'Identità', opts = {}) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    if (clean.length < 4) return false;
    const store = loadStore();
    const bucket = ensureProfileBucket(store, opts.profileInfo);
    const cat = normalizeCategory(category);
    const today = new Date().toISOString().slice(0, 10);
    const newTokens = tokenize(clean);

    // Deduplicazione esatta o quasi-identica
    for (let i = 0; i < bucket.items.length; i++) {
      const existing = bucket.items[i];
      if (existing.text.toLowerCase() === clean.toLowerCase()) return false;
      if (newTokens.length >= 3 && jaccardSimilarity(newTokens, tokenize(existing.text)) >= 0.72) {
        existing.text = clean;
        existing.category = cat;
        existing.updatedAt = today;
        if (opts.importance) existing.importance = Math.max(existing.importance || 1, opts.importance);
        saveStore(store);
        return true;
      }
    }

    bucket.items.unshift({
      id: `mem_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      category: cat,
      text: clean,
      importance: opts.importance === 2 ? 2 : 1,
      pinned: Boolean(opts.pinned),
      source: opts.source || 'manual',
      createdAt: today,
      updatedAt: today
    });

    if (bucket.items.length > MAX_ITEMS_PER_PROFILE) {
      // Mantiene sempre i pinned, poi i più importanti/recenti
      const pinned = bucket.items.filter((it) => it.pinned);
      const rest = bucket.items.filter((it) => !it.pinned).slice(0, Math.max(0, MAX_ITEMS_PER_PROFILE - pinned.length));
      bucket.items = [...pinned, ...rest];
    }

    saveStore(store);
    return true;
  }

  function updateItem(id, text, category, opts = {}) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!id || clean.length < 4) return false;
    const store = loadStore();
    const bucket = ensureProfileBucket(store, opts.profileInfo);
    const target = bucket.items.find((it) => it.id === id);
    if (!target) return false;
    target.text = clean;
    if (category) target.category = normalizeCategory(category);
    if (opts.importance === 1 || opts.importance === 2) target.importance = opts.importance;
    target.updatedAt = new Date().toISOString().slice(0, 10);
    saveStore(store);
    return true;
  }

  function removeItem(id, profileInfo) {
    const store = loadStore();
    const bucket = ensureProfileBucket(store, profileInfo);
    const before = bucket.items.length;
    bucket.items = bucket.items.filter((it) => it.id !== id);
    if (bucket.items.length !== before) {
      saveStore(store);
      return true;
    }
    return false;
  }

  function togglePin(id) {
    const store = loadStore();
    const bucket = ensureProfileBucket(store);
    const target = bucket.items.find((it) => it.id === id);
    if (!target) return false;
    target.pinned = !target.pinned;
    saveStore(store);
    return true;
  }

  function clearAll() {
    const store = loadStore();
    const bucket = ensureProfileBucket(store);
    bucket.items = [];
    saveStore(store);
  }

  function setEnabled(flag) {
    const store = loadStore();
    store.enabled = Boolean(flag);
    saveStore(store);
  }

  function getCount() {
    return loadState().items.length;
  }

  function selectRelevantItems(items, queryText = '', maxItems = 24) {
    if (!Array.isArray(items) || !items.length) return [];
    if (items.length <= maxItems) return items;

    const queryTokens = tokenize(queryText);
    const scored = items.map((it, idx) => {
      let score = 0;
      if (it.pinned) score += 100;
      if (it.importance >= 2) score += 15;
      score += Math.max(0, 10 - idx * 0.2);
      if (queryTokens.length) {
        const itTokens = tokenize(it.text);
        let hits = 0;
        const setIt = new Set(itTokens);
        queryTokens.forEach((qt) => {
          if (setIt.has(qt)) hits++;
        });
        score += hits * 18;
      }
      return { it, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, maxItems).map((x) => x.it);
  }

  function buildPromptBlock(queryText = '', maxItems = 24) {
    const state = loadState();
    if (!state.enabled || !state.items.length) return '';
    const picked = selectRelevantItems(state.items, queryText, maxItems);
    return picked.map((it) => `• [${it.category}] ${it.text}`).join('\n');
  }

  /* ==========================================================================
     ESTRAZIONE AUTOMATICA SILENZIOSA (LLM + FALLBACK LOCALE PULITO)
     ========================================================================== */
  let extractionChain = Promise.resolve();

  function isTrivialChatMessage(text) {
    const raw = String(text || '').trim();
    if (!raw || raw.startsWith('/')) return true;
    if (/^(?:ricorda(?:ti)?|memorizza|dimentica|cancella)\b/i.test(raw)) return false;
    if (raw.length < 12) return true;
    if (/^(?:ciao|salve|buongiorno|buonasera|ehi|hey|ok|okay|va bene|grazie|perfetto|capito|sì|si|no|forse)[\s!?.]*$/i.test(raw)) {
      return true;
    }
    return false;
  }

  function parseExtractorJson(rawReply) {
    const text = String(rawReply || '').trim();
    if (!text) return null;
    const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) return null;
    try {
      const obj = JSON.parse(cleaned.slice(start, end + 1));
      if (obj && Array.isArray(obj.ops)) return obj.ops;
    } catch (_) {}
    return null;
  }

  function captureLocalFromChat(userText, profileInfo) {
    const raw = String(userText || '').trim();
    if (!raw || raw.startsWith('/')) return false;

    // 1. Comando esplicito di dimenticanza
    const forgetMatch = raw.match(/^(?:dimentica|cancella(?:\s+il\s+ricordo)?)\s+(?:che\s+|di\s+)?(.{3,160})$/i);
    if (forgetMatch) {
      const targetTokens = tokenize(forgetMatch[1]);
      if (!targetTokens.length) return false;
      const state = loadState(profileInfo?.key);
      let removed = false;
      state.items.forEach((it) => {
        const itTokens = tokenize(it.text);
        const hits = targetTokens.filter((t) => itTokens.includes(t)).length;
        if (hits >= Math.min(2, targetTokens.length)) {
          if (removeItem(it.id, profileInfo)) removed = true;
        }
      });
      if (removed && document.getElementById('memoryItemsList')) renderPanel();
      return removed;
    }

    // 2. Comando esplicito di salvataggio
    const explicit = raw.match(/^(?:ricorda(?:ti)?|memorizza)\s+(?:che\s+)?(.{4,180})$/i);
    if (explicit) {
      const saved = addItem(explicit[1], 'Identità', { importance: 2, source: 'local', profileInfo });
      if (saved && document.getElementById('memoryItemsList')) renderPanel();
      return saved;
    }

    // 3. Offline: mai salvare domande o richieste sulle carte/stese
    if (raw.includes('?')) return false;
    if (/\b(tarocch|carta|carte|stesa|sibill|arcano|arcani|oracolo|dossier|lettura)\b/i.test(raw)) return false;

    const strictPatterns = [
      { cat: 'Identità', imp: 2, re: /\b(?:lavoro come|faccio il|faccio la|mi occupo di|vivo a|abito a|mi sono trasferit[oa] a)\s+([^.!?\n]{4,120})/i },
      { cat: 'Persone', imp: 2, re: /\b(?:mio marito|mia moglie|il mio compagno|la mia compagna|il mio ragazzo|la mia ragazza|mio figlio|mia figlia|mio fratello|mia sorella|il mio socio|la mia socia)\s+(?:si chiama\s+)?([^.!?\n]{4,120})/i },
      { cat: 'Progetti', imp: 2, re: /\b(?:il mio obiettivo principale è|sto costruendo|sto sviluppando|sto lanciando|sto aprendo)\s+([^.!?\n]{5,120})/i },
      { cat: 'Preferenze', imp: 1, re: /\b(?:preferisco che tu|con me parla|rispondimi sempre)\s+([^.!?\n]{5,120})/i },
      { cat: 'Vincoli', imp: 1, re: /\b(?:non posso mai|il mio limite è|soffro di)\s+([^.!?\n]{5,120})/i }
    ];

    for (const p of strictPatterns) {
      const m = raw.match(p.re);
      if (m && m[0]) {
        const saved = addItem(m[0].trim(), p.cat, { importance: p.imp, source: 'local', profileInfo });
        if (saved && document.getElementById('memoryItemsList')) renderPanel();
        return saved;
      }
    }
    return false;
  }

  async function runLlmMemoryExtraction(userMsg, assistantReply, recentTurns, profileInfo) {
    if (!global.NescBridge?.isAiActive?.() || typeof global.NescBridge?.callAiRaw !== 'function') {
      captureLocalFromChat(userMsg, profileInfo);
      return;
    }

    const state = loadState(profileInfo.key);
    if (!state.enabled) return;

    const refMap = new Map();
    const existingBlock = state.items.length
      ? state.items
          .slice(0, 45)
          .map((it, idx) => {
            const ref = `M${idx + 1}`;
            refMap.set(ref, it.id);
            return `${ref} [${it.category}] ${it.text}`;
          })
          .join('\n')
      : '(nessun ricordo salvato)';

    const sysPrompt = `Sei il modulo di Memoria a lungo termine per il profilo "${profileInfo.label}".
Il tuo compito è estrarre SOLO fatti personali duraturi sull'utente, come la memoria di ChatGPT/Gemini.

REGOLE RIGIDE:
1. Salva SOLO fatti stabili e utili nel tempo: identità, lavoro, città, persone importanti e relazioni, progetti/obiettivi concreti, preferenze di comunicazione, vincoli reali, eventi di vita importanti.
2. NON salvare MAI: domande temporanee, letture di carte/tarocchi/sibille, titoli di dossier, previsioni del giorno, saluti o richieste momentanee (es. "cosa farò oggi", "spiegami questa carta").
3. Scrivi ogni fatto in italiano, in terza persona concisa e pulita (max 140 caratteri), es. "Vive a Milano", "Sviluppa un'app chiamata NESC", "Preferisce risposte dirette e sintetiche".
4. Se un fatto aggiorna o corregge un ricordo già presente nella lista (es. cambio lavoro, città o stato), usa "update" con il suo ref (es. "M3") invece di creare un duplicato.
5. Se l'utente chiede di dimenticare qualcosa o smentisce un ricordo esistente, usa "delete" con il suo ref.
6. Se non c'è nulla di duraturo da ricordare, restituisci {"ops":[]}.
7. Categorie ammesse: Identità, Persone, Progetti, Preferenze, Vincoli, Eventi.

Rispondi ESCLUSIVAMENTE con JSON valido, senza testo extra:
{"ops":[{"op":"add","category":"Progetti","text":"...","importance":2},{"op":"update","ref":"M2","category":"Identità","text":"...","importance":2},{"op":"delete","ref":"M5"}]}`;

    const historyStr = Array.isArray(recentTurns) && recentTurns.length
      ? recentTurns.slice(-4).map((t) => `${t.role === 'user' ? 'Utente' : 'Nesc'}: ${String(t.text || '').slice(0, 220)}`).join('\n')
      : '';

    const userPrompt = `[RICORDI ATTUALI DEL PROFILO]
${existingBlock}

${historyStr ? `[CONTESTO RECENTE]\n${historyStr}\n\n` : ''}[ULTIMO SCAMBIO]
Utente: ${String(userMsg || '').slice(0, 700)}
Nesc: ${String(assistantReply || '').slice(0, 450)}

Analizza lo scambio e restituisci solo il JSON delle operazioni di memoria.`;

    try {
      const raw = await global.NescBridge.callAiRaw(sysPrompt, userPrompt, 0.15);
      const ops = parseExtractorJson(raw);
      if (!ops || !ops.length) return;

      let changed = false;
      for (const opObj of ops.slice(0, 6)) {
        if (!opObj || typeof opObj !== 'object') continue;
        const action = String(opObj.op || '').toLowerCase();
        if (action === 'add' && opObj.text) {
          if (addItem(opObj.text, opObj.category, { importance: opObj.importance === 2 ? 2 : 1, source: 'ai', profileInfo })) {
            changed = true;
          }
        } else if (action === 'update' && opObj.ref && opObj.text) {
          const realId = refMap.get(String(opObj.ref).trim().toUpperCase());
          if (realId && updateItem(realId, opObj.text, opObj.category, { importance: opObj.importance === 2 ? 2 : 1, profileInfo })) {
            changed = true;
          }
        } else if (action === 'delete' && opObj.ref) {
          const realId = refMap.get(String(opObj.ref).trim().toUpperCase());
          if (realId && removeItem(realId, profileInfo)) {
            changed = true;
          }
        }
      }

      if (changed && document.getElementById('memoryItemsList')) {
        renderPanel();
      }
    } catch (_) {
      // Silenzioso per design: in caso di errore rete/API non disturba l'utente
    }
  }

  function extractFromChatTurn(userMsg, assistantReply = '', recentTurns = []) {
    const store = loadStore();
    if (!store.enabled) return;
    if (isTrivialChatMessage(userMsg)) return;
    const profileInfo = getActiveProfileInfo();

    extractionChain = extractionChain
      .then(() => runLlmMemoryExtraction(userMsg, assistantReply, recentTurns, profileInfo))
      .catch(() => {});
  }

  // Alias retrocompatibili (non inquinano più la memoria con dossier o regex)
  function maybeCaptureFromChat() { return false; }
  function learnFromEntry() { return false; }
  function learnFromOutcome() { return false; }

  /* ==========================================================================
     UI PANNELLO SISTEMA → MEMORIA
     ========================================================================== */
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
              <span class="m3-overline">Memoria Personale • 100% Locale</span>
              <h3>Cosa ricorda Nesc</h3>
              <div class="m3-helper-text" id="memoryActiveProfileLabel" style="margin-top:0.15rem;"></div>
            </div>
            <label style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.86rem;cursor:pointer;">
              <input type="checkbox" id="chkMemoryEnabled" /> Attiva
            </label>
          </div>
          <p class="m3-helper-text" style="margin-bottom:0.85rem;">
            Ogni profilo salvato in Identità ha la sua memoria separata. Nesc la aggiorna automaticamente e in silenzio mentre parli con lui in chat (usando l'AI collegata o il motore interno), senza mescolare le letture delle carte.
          </p>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.7rem;">
            <select id="selectMemoryCategory" class="m3-select" style="flex:0 0 135px;">
              ${CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join('')}
            </select>
            <input type="text" id="inputMemoryText" class="m3-input" style="flex:1;min-width:180px;" placeholder="Aggiungi un fatto manuale (es. Lavoro come designer a Milano)..." />
            <button type="button" class="m3-btn m3-btn-filled" id="btnAddMemory">Salva</button>
          </div>
          <div class="m3-actions-row">
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnClearMemory">Svuota memoria profilo</button>
          </div>
        </section>
        <section class="m3-card">
          <div class="card-header-row" style="margin-bottom:0.55rem;">
            <span class="m3-overline">Ricordi del profilo attivo</span>
            <span class="m3-badge-tonal" id="memoryCountBadge">0</span>
          </div>
          <div id="memoryItemsList"></div>
        </section>
      </div>
    `;
    menu.appendChild(pane);

    document.getElementById('chkMemoryEnabled')?.addEventListener('change', (e) => {
      setEnabled(e.target.checked);
      global.NescBridge?.toast?.(e.target.checked ? 'Memoria attivata.' : 'Memoria in pausa.', 'ok');
    });

    document.getElementById('btnAddMemory')?.addEventListener('click', () => {
      const inp = document.getElementById('inputMemoryText');
      const cat = document.getElementById('selectMemoryCategory')?.value || 'Identità';
      if (!inp || !inp.value.trim()) {
        global.NescBridge?.toast?.('Scrivi prima qualcosa da ricordare.', 'err');
        return;
      }
      if (addItem(inp.value, cat, { importance: 2, source: 'manual' })) {
        inp.value = '';
        renderPanel();
        global.NescBridge?.toast?.('Ricordo salvato nel profilo attivo.', 'ok');
      } else {
        global.NescBridge?.toast?.('Ricordo già presente.', 'info');
      }
    });

    document.getElementById('btnClearMemory')?.addEventListener('click', () => {
      clearAll();
      renderPanel();
      global.NescBridge?.toast?.('Memoria del profilo svuotata.', 'ok');
    });

    document.getElementById('memoryItemsList')?.addEventListener('click', (e) => {
      const pinBtn = e.target.closest('[data-pin-memory]');
      if (pinBtn) {
        togglePin(pinBtn.getAttribute('data-pin-memory'));
        renderPanel();
        return;
      }
      const del = e.target.closest('[data-del-memory]');
      if (del) {
        removeItem(del.getAttribute('data-del-memory'));
        renderPanel();
      }
    });
  }

  function renderPanel() {
    ensurePanel();
    const state = loadState();
    const profEl = document.getElementById('memoryActiveProfileLabel');
    if (profEl) {
      profEl.innerHTML = `Profilo attivo: <strong>${esc(state.profileLabel)}</strong>`;
    }
    const chk = document.getElementById('chkMemoryEnabled');
    if (chk) chk.checked = state.enabled;
    const badge = document.getElementById('memoryCountBadge');
    if (badge) badge.textContent = `${state.items.length} ricordi`;
    const listEl = document.getElementById('memoryItemsList');
    if (!listEl) return;

    if (!state.items.length) {
      listEl.innerHTML = '<div class="m3-helper-text">Nessun ricordo ancora per questo profilo. Parla normalmente con Nesc in chat: ricorderà in automatico i fatti importanti su di te.</div>';
      return;
    }

    const sorted = [...state.items].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
    listEl.innerHTML = sorted.map((it) => `
      <div class="m3-surface-box" style="display:flex;align-items:flex-start;justify-content:space-between;gap:0.65rem;margin-bottom:0.45rem;${it.pinned ? 'border-color:rgba(0,240,255,0.45);' : ''}">
        <div style="min-width:0;flex:1;">
          <span class="m3-badge-tonal" style="margin-bottom:0.25rem;display:inline-block;">${it.pinned ? '📌 ' : ''}${esc(it.category)} · ${esc(it.updatedAt || it.createdAt || '')}</span>
          <div style="font-size:0.88rem;line-height:1.42;">${esc(it.text)}</div>
        </div>
        <div style="display:flex;gap:0.35rem;flex-shrink:0;">
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-pin-memory="${esc(it.id)}" title="${it.pinned ? 'Rimuovi fissaggio' : 'Fissa ricordo'}" aria-label="Fissa ricordo">${it.pinned ? '★' : '☆'}</button>
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-del-memory="${esc(it.id)}" aria-label="Elimina ricordo">✕</button>
        </div>
      </div>
    `).join('');
  }

  global.NescMemory = {
    STORAGE_KEY,
    loadState,
    loadStore,
    addItem,
    updateItem,
    removeItem,
    togglePin,
    clearAll,
    setEnabled,
    getCount,
    buildPromptBlock,
    extractFromChatTurn,
    maybeCaptureFromChat,
    learnFromEntry,
    learnFromOutcome,
    ensurePanel,
    renderPanel
  };
})(typeof window !== 'undefined' ? window : globalThis);
