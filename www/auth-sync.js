/* ==========================================================================
   N.E.S.C. // PERSISTENZA NATIVA ANDROID (@capacitor/preferences) + BACKUP .JSON
   100% offline & affidabile su Android APK (zero Google Login / zero Firebase).
   La chiave AI NON viene mai inclusa nei file di backup esportati.
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_ACTIVE_PROFILE = 'nesc_active_profile_v1';
  const STORAGE_WORKSPACE_STATE = 'nesc_workspace_state_v2';
  const STORAGE_HISTORY_LEGACY = 'nesc_readings_history_v1';
  const STORAGE_HISTORY_V2 = 'nesc_readings_history_v2';
  const STORAGE_CHAT_V1 = 'nesc_chat_history_v1';
  const STORAGE_ACTIVE_CASE_V2 = 'nesc_active_case_v2';
  const STORAGE_SAVED_PROFILES = 'nesc_saved_profiles_v1';
  const STORAGE_LAST_BACKUP = 'nesc_last_drive_backup_at';
  const STORAGE_PANEL_KEY = 'nesc_advisory_panel_v1';
  const STORAGE_THEME_KEY = 'nesc_m3_theme_v1';
  const STORAGE_MORNING_REMINDER = 'nesc_morning_reminder_v1';
  const STORAGE_AI_KEY = 'nesc_ai_settings_v1';
  const STORAGE_AI_LIVE_MODELS_KEY = 'nesc_ai_live_models_v1';

  const NATIVE_KEYS = [
    STORAGE_ACTIVE_PROFILE,
    STORAGE_WORKSPACE_STATE,
    STORAGE_HISTORY_V2,
    STORAGE_CHAT_V1,
    STORAGE_ACTIVE_CASE_V2,
    STORAGE_SAVED_PROFILES,
    STORAGE_LAST_BACKUP,
    STORAGE_PANEL_KEY,
    STORAGE_THEME_KEY,
    STORAGE_MORNING_REMINDER,
    STORAGE_AI_KEY,
    STORAGE_AI_LIVE_MODELS_KEY,
    'nesc_user_memory_v2',
    'nesc_key_dates_v1',
    'nesc_piano72_v1',
    'nesc_subjects_v1'
  ];

  function getNativePreferences() {
    return (
      (global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.Preferences) ||
      null
    );
  }

  function isCapacitorOrWebView() {
    const isCap = Boolean(global.Capacitor && global.Capacitor.isNativePlatform && global.Capacitor.isNativePlatform());
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    const isWv = /;\s*wv\)/i.test(ua) || (/Android/i.test(ua) && /Version\/\d+\.\d+/i.test(ua) && !/Firefox/i.test(ua));
    return isCap || isWv;
  }

  // Dual-write: localStorage (sincrono) + Android SharedPreferences (persistenza blindata)
  let quotaWarnedAt = 0;
  function persistSet(key, valueStr) {
    try {
      localStorage.setItem(key, valueStr);
    } catch (err) {
      if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
        const now = Date.now();
        if (now - quotaWarnedAt > 15000) {
          quotaWarnedAt = now;
          try {
            global.NescBridge?.toast?.('Spazio locale quasi pieno: esporta un backup o elimina vecchi Dossier.', 'err');
          } catch (_) {}
        }
      }
    }
    const prefs = getNativePreferences();
    if (prefs && typeof prefs.set === 'function') {
      prefs.set({ key, value: String(valueStr) }).catch(() => {});
    }
  }

  function persistRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch (_) {}
    const prefs = getNativePreferences();
    if (prefs && typeof prefs.remove === 'function') {
      prefs.remove({ key }).catch(() => {});
    }
  }

  // All'avvio dell'APK, ripristina in localStorage eventuali chiavi salvate nelle SharedPreferences native
  async function hydrateFromNativePreferences() {
    const prefs = getNativePreferences();
    if (!prefs || typeof prefs.get !== 'function') return { hydrated: false };
    let restoredCount = 0;
    for (const key of NATIVE_KEYS) {
      try {
        const res = await prefs.get({ key });
        const nativeVal = res && typeof res.value === 'string' ? res.value : null;
        if (nativeVal !== null && nativeVal !== '') {
          const curLocal = localStorage.getItem(key);
          if (!curLocal) {
            localStorage.setItem(key, nativeVal);
            restoredCount++;
          }
        }
      } catch (_) {}
    }
    return { hydrated: true, restoredCount };
  }

  function safeReadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  /* ==========================================================================
     PROFILO ATTIVO & MULTI-PROFILO
     ========================================================================== */
  function loadActiveProfileData() {
    const parsed = safeReadJson(STORAGE_ACTIVE_PROFILE, null);
    if (parsed && parsed.fullName && parsed.birthDateStr) return parsed;
    // Fallback: se activeProfile è mancante ma esiste almeno un profilo salvato, recupera il primo
    const list = loadSavedProfiles();
    if (list.length > 0 && list[0].fullName && list[0].birthDateStr) {
      persistSet(STORAGE_ACTIVE_PROFILE, JSON.stringify(list[0]));
      return list[0];
    }
    return null;
  }

  function saveActiveProfileData(profData) {
    if (!profData || !profData.fullName || !profData.birthDateStr) return null;
    const clean = {
      id: `${profData.fullName.trim().toLowerCase()}_${profData.birthDateStr}`,
      fullName: String(profData.fullName).trim(),
      birthDateStr: String(profData.birthDateStr).trim(),
      callName: String(profData.callName || profData.fullName.trim().split(/\s+/)[0]).trim(),
      gender: profData.gender === 'f' ? 'f' : 'm',
      updatedAt: Date.now()
    };
    persistSet(STORAGE_ACTIVE_PROFILE, JSON.stringify(clean));
    upsertSavedProfile(clean);
    return clean;
  }

  function clearActiveProfileData() {
    persistRemove(STORAGE_ACTIVE_PROFILE);
  }

  function loadSavedProfiles() {
    const arr = safeReadJson(STORAGE_SAVED_PROFILES, []);
    return Array.isArray(arr) ? arr : [];
  }

  function upsertSavedProfile(profData) {
    if (!profData || !profData.fullName || !profData.birthDateStr) return [];
    const list = loadSavedProfiles();
    const id = `${String(profData.fullName).trim().toLowerCase()}_${profData.birthDateStr}`;
    const entry = {
      id,
      fullName: String(profData.fullName).trim(),
      birthDateStr: String(profData.birthDateStr).trim(),
      callName: String(profData.callName || String(profData.fullName).trim().split(/\s+/)[0]).trim(),
      gender: profData.gender === 'f' ? 'f' : 'm',
      updatedAt: Date.now()
    };
    const filtered = list.filter((p) => p && p.id !== id);
    const updated = [entry, ...filtered].slice(0, 20);
    persistSet(STORAGE_SAVED_PROFILES, JSON.stringify(updated));
    return updated;
  }

  function deleteSavedProfile(id) {
    const updated = loadSavedProfiles().filter((p) => p && p.id !== id);
    persistSet(STORAGE_SAVED_PROFILES, JSON.stringify(updated));
    return updated;
  }

  /* ==========================================================================
     STATO DI LAVORO (BOZZE & MODULI)
     ========================================================================== */
  function loadLocalWorkspaceState() {
    return safeReadJson(STORAGE_WORKSPACE_STATE, null);
  }

  function saveWorkspaceState(statePatch) {
    const prev = loadLocalWorkspaceState() || {};
    const next = {
      ...prev,
      ...statePatch,
      updatedAt: Date.now()
    };
    persistSet(STORAGE_WORKSPACE_STATE, JSON.stringify(next));
    return next;
  }

  function resetAllModulesData() {
    persistRemove(STORAGE_WORKSPACE_STATE);
    return true;
  }

  /* ==========================================================================
     CRONOLOGIA / DOSSIER, CHAT E CASO ATTIVO — ISOLATI PER PROFILO
     ========================================================================== */
  function getActiveProfileKey() {
    try {
      const live = global.NescBridge?.getProfile?.();
      if (live && live.fullName) {
        const name = String(live.fullName).trim().toLowerCase();
        const dob = String(live.birthDateStr || live.birthDateIt || '').trim();
        if (name) return `${name}_${dob}`;
      }
    } catch (_) {}
    const saved = loadActiveProfileData();
    if (saved && saved.fullName) {
      const name = String(saved.fullName).trim().toLowerCase();
      const dob = String(saved.birthDateStr || '').trim();
      if (name) return `${name}_${dob}`;
    }
    return '__default__';
  }

  function loadHistoryStoreV2() {
    const existing = safeReadJson(STORAGE_HISTORY_V2, null);
    if (existing && typeof existing === 'object' && existing.version === 2 && existing.profiles) {
      return existing;
    }
    const store = { version: 2, profiles: {} };
    // Migrazione una tantum dei vecchi dossier v1 nel profilo attivo
    const legacy = safeReadJson(STORAGE_HISTORY_LEGACY, null);
    if (Array.isArray(legacy) && legacy.length) {
      store.profiles[getActiveProfileKey()] = legacy.slice(0, 50);
      persistSet(STORAGE_HISTORY_V2, JSON.stringify(store));
      persistRemove(STORAGE_HISTORY_LEGACY);
    }
    return store;
  }

  function loadLocalHistory() {
    const store = loadHistoryStoreV2();
    const arr = store.profiles[getActiveProfileKey()];
    return Array.isArray(arr) ? arr : [];
  }

  function addHistoryEntry(entry) {
    const store = loadHistoryStoreV2();
    const key = getActiveProfileKey();
    const list = Array.isArray(store.profiles[key]) ? store.profiles[key] : [];
    const item = {
      id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      ...entry
    };
    const updated = [item, ...list].slice(0, 50);
    store.profiles[key] = updated;
    persistSet(STORAGE_HISTORY_V2, JSON.stringify(store));
    return updated;
  }

  function deleteHistoryEntry(id) {
    const store = loadHistoryStoreV2();
    const key = getActiveProfileKey();
    const list = Array.isArray(store.profiles[key]) ? store.profiles[key] : [];
    const updated = list.filter((x) => x.id !== id);
    store.profiles[key] = updated;
    persistSet(STORAGE_HISTORY_V2, JSON.stringify(store));
    return updated;
  }

  function clearAllHistory() {
    const store = loadHistoryStoreV2();
    store.profiles[getActiveProfileKey()] = [];
    persistSet(STORAGE_HISTORY_V2, JSON.stringify(store));
    return [];
  }

  function updateHistoryOutcome(id, outcome) {
    const valid = ['hit', 'partial', 'miss'].includes(outcome) ? outcome : null;
    const store = loadHistoryStoreV2();
    const key = getActiveProfileKey();
    const list = Array.isArray(store.profiles[key]) ? store.profiles[key] : [];
    const updated = list.map((item) =>
      item.id === id ? { ...item, outcome: valid, outcomeAt: valid ? new Date().toISOString() : null } : item
    );
    store.profiles[key] = updated;
    persistSet(STORAGE_HISTORY_V2, JSON.stringify(store));
    return updated;
  }

  function loadProfileChatHistory() {
    const store = safeReadJson(STORAGE_CHAT_V1, null);
    if (!store || typeof store !== 'object' || !store.profiles) return [];
    const arr = store.profiles[getActiveProfileKey()];
    return Array.isArray(arr) ? arr : [];
  }

  function saveProfileChatHistory(messages) {
    const store = safeReadJson(STORAGE_CHAT_V1, null) || { version: 1, profiles: {} };
    if (!store.profiles || typeof store.profiles !== 'object') store.profiles = {};
    const clean = (Array.isArray(messages) ? messages : [])
      .slice(-20)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'nesc',
        text: String(m.text || '').slice(0, 1200)
      }));
    store.profiles[getActiveProfileKey()] = clean;
    persistSet(STORAGE_CHAT_V1, JSON.stringify(store));
    return clean;
  }

  function clearProfileChatHistory() {
    return saveProfileChatHistory([]);
  }

  function loadActiveCaseForProfile() {
    const store = safeReadJson(STORAGE_ACTIVE_CASE_V2, null);
    if (!store || typeof store !== 'object' || !store.profiles) return null;
    const c = store.profiles[getActiveProfileKey()];
    return c && typeof c === 'object' && c.text ? c : null;
  }

  function saveActiveCaseForProfile(caseObj) {
    const store = safeReadJson(STORAGE_ACTIVE_CASE_V2, null) || { version: 2, profiles: {} };
    if (!store.profiles || typeof store.profiles !== 'object') store.profiles = {};
    const key = getActiveProfileKey();
    if (!caseObj || !caseObj.text) {
      delete store.profiles[key];
    } else {
      store.profiles[key] = caseObj;
    }
    persistSet(STORAGE_ACTIVE_CASE_V2, JSON.stringify(store));
  }

  function clearActiveCaseForProfile() {
    saveActiveCaseForProfile(null);
  }

  function getHistoryAccuracyStats() {
    const list = loadLocalHistory();
    let hit = 0;
    let partial = 0;
    let miss = 0;
    list.forEach((it) => {
      if (it.outcome === 'hit') hit++;
      else if (it.outcome === 'partial') partial++;
      else if (it.outcome === 'miss') miss++;
    });
    const rated = hit + partial + miss;
    const score = rated > 0 ? Math.round(((hit + partial * 0.5) / rated) * 100) : null;
    return { total: list.length, rated, hit, partial, miss, score };
  }

  /* ==========================================================================
     BACKUP COMPLETO .JSON (CHIAVE AI ESCLUSA PER SICUREZZA!)
     ========================================================================== */
  function recordBackupTimestamp() {
    const iso = new Date().toISOString();
    persistSet(STORAGE_LAST_BACKUP, iso);
    return iso;
  }

  function getLastBackupInfo() {
    try {
      const raw = localStorage.getItem(STORAGE_LAST_BACKUP);
      if (!raw) return { iso: null, daysAgo: null, isStale: true, label: 'Mai esportato un backup' };
      const dt = new Date(raw);
      if (Number.isNaN(dt.getTime())) return { iso: null, daysAgo: null, isStale: true, label: 'Mai esportato un backup' };
      const daysAgo = Math.floor((Date.now() - dt.getTime()) / 86400000);
      const isStale = daysAgo >= 7;
      const dateStr = dt.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const label = daysAgo === 0 ? `Ultimo backup: oggi (${dateStr})` : `Ultimo backup: ${daysAgo} giorni fa (${dateStr})`;
      return { iso: raw, daysAgo, isStale, label };
    } catch (_) {
      return { iso: null, daysAgo: null, isStale: true, label: 'Salvataggio locale attivo' };
    }
  }

  function exportFullBackupJson() {
    // Esclude tassativamente apiKey / impostazioni AI private!
    return JSON.stringify(
      {
        app: 'NESC',
        version: 79,
        exportedAt: new Date().toISOString(),
        includesAiKey: false,
        profile: loadActiveProfileData(),
        savedProfiles: loadSavedProfiles(),
        workspace: loadLocalWorkspaceState(),
        historyV2: loadHistoryStoreV2(),
        chatV1: safeReadJson(STORAGE_CHAT_V1, null),
        activeCaseV2: safeReadJson(STORAGE_ACTIVE_CASE_V2, null),
        advisors: safeReadJson(STORAGE_PANEL_KEY, null),
        theme: localStorage.getItem(STORAGE_THEME_KEY) || 'dark',
        morningReminder: safeReadJson(STORAGE_MORNING_REMINDER, null),
        memoryV2: safeReadJson('nesc_user_memory_v2', null),
        keyDatesV1: safeReadJson('nesc_key_dates_v1', null),
        piano72V1: safeReadJson('nesc_piano72_v1', null),
        appPrefs: safeReadJson('nesc_app_prefs_v1', null),
        pitaLogs: safeReadJson('nesc_pita_logs_v1', null)
      },
      null,
      2
    );
  }

  function getCapacitorPlugins() {
    return (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins) || {};
  }

  function isNativeCapacitor() {
    try {
      return Boolean(typeof window !== 'undefined' && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
    } catch (_) {
      return false;
    }
  }

  async function saveBackupToDevice() {
    const json = exportFullBackupJson();
    const now = new Date();
    const dateTag = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const fileName = `nesc-backup-${dateTag}.json`;
    const plugins = getCapacitorPlugins();
    const Filesystem = plugins.Filesystem || null;

    if (isNativeCapacitor() && Filesystem && typeof Filesystem.writeFile === 'function') {
      // 1. Tentativo diretto nella cartella Download di Android
      try {
        await Filesystem.writeFile({
          path: `Download/${fileName}`,
          data: json,
          directory: 'EXTERNAL_STORAGE',
          encoding: 'utf8',
          recursive: true
        });
        recordBackupTimestamp();
        return { method: 'android_download', fileName, location: `Download/${fileName}` };
      } catch (_) {
        // Android 11+ Scoped Storage: fallback su Documenti/NESC
      }

      // 2. Fallback garantito su Documenti/NESC (accessibile dal File Manager Android)
      try {
        await Filesystem.writeFile({
          path: `NESC/${fileName}`,
          data: json,
          directory: 'DOCUMENTS',
          encoding: 'utf8',
          recursive: true
        });
        recordBackupTimestamp();
        return { method: 'android_documents', fileName, location: `Documenti/NESC/${fileName}` };
      } catch (_) {
        // 3. Fallback ultimo: foglio di condivisione nativo Android con il file reale
        return shareOrDownloadBackupFile();
      }
    }

    // Web / Desktop browser
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    recordBackupTimestamp();
    return { method: 'web_download', fileName, location: fileName };
  }

  async function shareOrDownloadBackupFile() {
    const json = exportFullBackupJson();
    const now = new Date();
    const dateTag = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const fileName = `nesc-backup-${dateTag}.json`;
    const plugins = getCapacitorPlugins();
    const Filesystem = plugins.Filesystem || null;
    const Share = plugins.Share || null;

    // 1. Native Android Share con file reale scritto in Cache
    if (isNativeCapacitor() && Filesystem && Share && typeof Filesystem.writeFile === 'function' && typeof Share.share === 'function') {
      try {
        await Filesystem.writeFile({
          path: fileName,
          data: json,
          directory: 'CACHE',
          encoding: 'utf8'
        });
        const uriRes = await Filesystem.getUri({
          path: fileName,
          directory: 'CACHE'
        });
        const fileUri = uriRes?.uri;
        if (fileUri) {
          await Share.share({
            title: 'Backup completo NESC',
            text: 'File di backup NESC (profili, letture e impostazioni; chiave AI esclusa).',
            url: fileUri,
            dialogTitle: 'Salva in Download o condividi backup NESC'
          });
          recordBackupTimestamp();
          return { method: 'native_share', fileName, location: fileName };
        }
      } catch (err) {
        if (err && /cancel/i.test(String(err.message || err))) {
          return { method: 'cancelled', fileName };
        }
      }
    }

    // 2. Web Share API (se supportata)
    try {
      if (typeof navigator !== 'undefined' && navigator.share && typeof File === 'function') {
        const file = new File([json], fileName, { type: 'application/json' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'Backup completo NESC',
            text: 'File di backup NESC (profili, letture e impostazioni; chiave AI esclusa).',
            files: [file]
          });
          recordBackupTimestamp();
          return { method: 'web_share', fileName, location: fileName };
        }
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return { method: 'cancelled', fileName };
    }

    // 3. Fallback su salvataggio diretto
    return saveBackupToDevice();
  }

  function importFullBackupJson(rawJson) {
    const data = JSON.parse(rawJson);
    if (!data || (typeof data !== 'object')) {
      throw new Error('Contenuto JSON non valido.');
    }
    if (data.profile && data.profile.fullName && data.profile.birthDateStr) {
      saveActiveProfileData(data.profile);
    }
    if (Array.isArray(data.savedProfiles)) {
      persistSet(STORAGE_SAVED_PROFILES, JSON.stringify(data.savedProfiles));
    }
    if (data.workspace && typeof data.workspace === 'object') {
      persistSet(STORAGE_WORKSPACE_STATE, JSON.stringify(data.workspace));
    }
    if (data.historyV2 && typeof data.historyV2 === 'object' && data.historyV2.version === 2) {
      persistSet(STORAGE_HISTORY_V2, JSON.stringify(data.historyV2));
    } else if (Array.isArray(data.history)) {
      const store = loadHistoryStoreV2();
      store.profiles[getActiveProfileKey()] = data.history.slice(0, 50);
      persistSet(STORAGE_HISTORY_V2, JSON.stringify(store));
    }
    if (data.chatV1 && typeof data.chatV1 === 'object' && data.chatV1.profiles) {
      persistSet(STORAGE_CHAT_V1, JSON.stringify(data.chatV1));
    }
    if (data.activeCaseV2 && typeof data.activeCaseV2 === 'object' && data.activeCaseV2.profiles) {
      persistSet(STORAGE_ACTIVE_CASE_V2, JSON.stringify(data.activeCaseV2));
    }
    if (Array.isArray(data.advisors) && data.advisors.length > 0) {
      persistSet(STORAGE_PANEL_KEY, JSON.stringify(data.advisors));
    }
    if (typeof data.theme === 'string' && /^(dark|light|(?:pixel|cyber|light|psy|oled)-[a-z]+)$/.test(data.theme)) {
      persistSet(STORAGE_THEME_KEY, data.theme);
    }
    if (data.morningReminder && typeof data.morningReminder === 'object') {
      persistSet(STORAGE_MORNING_REMINDER, JSON.stringify(data.morningReminder));
    }
    if (data.memoryV2 && typeof data.memoryV2 === 'object' && data.memoryV2.version === 2) {
      persistSet('nesc_user_memory_v2', JSON.stringify(data.memoryV2));
    }
    if (data.keyDatesV1 && typeof data.keyDatesV1 === 'object' && data.keyDatesV1.profiles) {
      persistSet('nesc_key_dates_v1', JSON.stringify(data.keyDatesV1));
    }
    if (data.piano72V1 && typeof data.piano72V1 === 'object' && data.piano72V1.profiles) {
      persistSet('nesc_piano72_v1', JSON.stringify(data.piano72V1));
    }
    if (data.appPrefs && typeof data.appPrefs === 'object') {
      persistSet('nesc_app_prefs_v1', JSON.stringify(data.appPrefs));
    }
    if (Array.isArray(data.pitaLogs)) {
      persistSet('nesc_pita_logs_v1', JSON.stringify(data.pitaLogs));
    }
    // Non importa/tocca mai la chiave AI: resta esclusivamente scelta dell'utente
    return data;
  }

  global.NescAuthSync = {
    isLocalFileProtocol: () => typeof location !== 'undefined' && location.protocol === 'file:',
    isCapacitorOrWebView,
    persistSet,
    persistRemove,
    hydrateFromNativePreferences,
    loadActiveProfileData,
    saveActiveProfileData,
    clearActiveProfileData,
    loadSavedProfiles,
    upsertSavedProfile,
    deleteSavedProfile,
    loadLocalWorkspaceState,
    saveWorkspaceState,
    resetAllModulesData,
    getActiveProfileKey,
    loadLocalHistory,
    addHistoryEntry,
    deleteHistoryEntry,
    clearAllHistory,
    updateHistoryOutcome,
    getHistoryAccuracyStats,
    loadProfileChatHistory,
    saveProfileChatHistory,
    clearProfileChatHistory,
    loadActiveCaseForProfile,
    saveActiveCaseForProfile,
    clearActiveCaseForProfile,
    recordBackupTimestamp,
    getLastBackupInfo,
    exportFullBackupJson,
    saveBackupToDevice,
    shareOrDownloadBackupFile,
    importFullBackupJson
  };
})(typeof window !== 'undefined' ? window : globalThis);
