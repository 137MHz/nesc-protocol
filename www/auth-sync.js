/* ==========================================================================
   N.E.S.C. // ACCOUNT GOOGLE (FIREBASE AUTH + FIRESTORE) & AUTO-SAVE STATO
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_FIREBASE_CFG = 'nesc_firebase_config_v1';
  const STORAGE_WORKSPACE_STATE = 'nesc_workspace_state_v2';
  const STORAGE_HISTORY_LIST = 'nesc_readings_history_v1';
  const STORAGE_SAVED_PROFILES = 'nesc_saved_profiles_v1';

  let fbApp = null;
  let fbAuth = null;
  let fbDb = null;
  let fbModules = null;
  let currentUser = null;
  let onAuthChangeCallback = null;
  let onCloudStateLoadedCallback = null;
  let syncTimer = null;

  function getEffectiveFirebaseConfig() {
    const def = global.NESC_DEFAULT_FIREBASE_CONFIG || {};
    if (def.apiKey && def.projectId) return def;

    try {
      const saved = localStorage.getItem(STORAGE_FIREBASE_CFG);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.apiKey && parsed.projectId) return parsed;
      }
    } catch (_) {}
    return null;
  }

  function parseFirebaseConfigInput(rawInput) {
    const text = (rawInput || '').trim();
    if (!text) throw new Error('Incolla la configurazione JSON o l’oggetto firebaseConfig.');

    // Supporta sia JSON puro sia il copia-incolla diretto dello snippet JS di Firebase Console!
    try {
      return JSON.parse(text);
    } catch (_) {
      const extract = (key) => {
        const rx = new RegExp(`${key}\\s*:\\s*["']([^"']+)["']`);
        const m = rx.exec(text);
        return m ? m[1].trim() : '';
      };
      const cfg = {
        apiKey: extract('apiKey'),
        authDomain: extract('authDomain'),
        projectId: extract('projectId'),
        storageBucket: extract('storageBucket'),
        messagingSenderId: extract('messagingSenderId'),
        appId: extract('appId')
      };
      if (!cfg.apiKey || !cfg.projectId) {
        throw new Error('Impossibile leggere apiKey e projectId. Incolla il blocco firebaseConfig copiato da Firebase Console.');
      }
      return cfg;
    }
  }

  function saveCustomFirebaseConfig(rawInput) {
    const cfg = parseFirebaseConfigInput(rawInput);
    localStorage.setItem(STORAGE_FIREBASE_CFG, JSON.stringify(cfg));
    return cfg;
  }

  function clearCustomFirebaseConfig() {
    localStorage.removeItem(STORAGE_FIREBASE_CFG);
  }

  async function loadFirebaseSdk() {
    if (fbModules) return fbModules;
    const base = 'https://www.gstatic.com/firebasejs/10.14.1';
    const [appMod, authMod, fsMod] = await Promise.all([
      import(`${base}/firebase-app.js`),
      import(`${base}/firebase-auth.js`),
      import(`${base}/firebase-firestore.js`)
    ]);
    fbModules = { ...appMod, ...authMod, ...fsMod };
    return fbModules;
  }

  async function initFirebaseIfConfigured() {
    const cfg = getEffectiveFirebaseConfig();
    if (!cfg) return { configured: false, user: null };

    try {
      const sdk = await loadFirebaseSdk();
      if (!fbApp) {
        const existing = sdk.getApps();
        fbApp = existing.length ? existing[0] : sdk.initializeApp(cfg);
        fbAuth = sdk.getAuth(fbApp);
        fbDb = sdk.getFirestore(fbApp);

        // Gestisce eventuale rientro da signInWithRedirect su mobile
        sdk.getRedirectResult(fbAuth).catch(() => {});

        sdk.onAuthStateChanged(fbAuth, async (user) => {
          currentUser = user || null;
          if (onAuthChangeCallback) onAuthChangeCallback(currentUser);
          if (currentUser) {
            await pullStateFromCloud();
          }
        });
      }
      return { configured: true, user: currentUser };
    } catch (err) {
      console.warn('Firebase init warning:', err);
      return { configured: false, error: err.message };
    }
  }

  async function signInWithGoogle() {
    if (typeof location !== 'undefined' && location.protocol === 'file:') {
      throw new Error('LOCAL_FILE_PROTOCOL');
    }
    const cfg = getEffectiveFirebaseConfig();
    if (!cfg) {
      throw new Error('NEEDS_FIREBASE_CONFIG');
    }
    await initFirebaseIfConfigured();
    const sdk = await loadFirebaseSdk();
    const provider = new sdk.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      const result = await sdk.signInWithPopup(fbAuth, provider);
      return result.user;
    } catch (err) {
      if (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment') {
        await sdk.signInWithRedirect(fbAuth, provider);
        return null;
      }
      throw err;
    }
  }

  async function signOutGoogle() {
    if (!fbAuth || !fbModules) return;
    await fbModules.signOut(fbAuth);
    currentUser = null;
    if (onAuthChangeCallback) onAuthChangeCallback(null);
  }

  /* ==========================================================================
     SALVATAGGIO LOCALE CONTINUO + SINCRONIZZAZIONE CLOUD FIRESTORE
     ========================================================================== */
  function loadLocalWorkspaceState() {
    try {
      const raw = localStorage.getItem(STORAGE_WORKSPACE_STATE);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function loadLocalHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY_LIST);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveWorkspaceState(statePatch) {
    const prev = loadLocalWorkspaceState() || {};
    const next = {
      ...prev,
      ...statePatch,
      updatedAt: Date.now()
    };
    try {
      localStorage.setItem(STORAGE_WORKSPACE_STATE, JSON.stringify(next));
    } catch (_) {}

    scheduleCloudPush();
    return next;
  }

  function addHistoryEntry(entry) {
    const list = loadLocalHistory();
    const item = {
      id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      ...entry
    };
    const updated = [item, ...list].slice(0, 40); // Conserva le ultime 40 letture
    try {
      localStorage.setItem(STORAGE_HISTORY_LIST, JSON.stringify(updated));
    } catch (_) {}

    scheduleCloudPush();
    return updated;
  }

  function deleteHistoryEntry(id) {
    const updated = loadLocalHistory().filter((x) => x.id !== id);
    try {
      localStorage.setItem(STORAGE_HISTORY_LIST, JSON.stringify(updated));
    } catch (_) {}
    scheduleCloudPush();
    return updated;
  }

  function scheduleCloudPush() {
    if (!currentUser || !fbDb || !fbModules) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      pushStateToCloud().catch((e) => console.warn('Cloud sync push warning:', e));
    }, 900);
  }

  async function pushStateToCloud() {
    if (!currentUser || !fbDb || !fbModules) return false;
    const workspace = loadLocalWorkspaceState() || {};
    const history = loadLocalHistory();
    const profileRaw = localStorage.getItem('nesc_active_profile_v1');
    const profile = profileRaw ? JSON.parse(profileRaw) : null;

    const userRef = fbModules.doc(fbDb, 'nesc_users', currentUser.uid);
    await fbModules.setDoc(
      userRef,
      {
        uid: currentUser.uid,
        email: currentUser.email || '',
        displayName: currentUser.displayName || '',
        profile,
        workspace,
        history,
        syncedAt: Date.now()
      },
      { merge: true }
    );
    return true;
  }

  async function pullStateFromCloud() {
    if (!currentUser || !fbDb || !fbModules) return null;
    try {
      const userRef = fbModules.doc(fbDb, 'nesc_users', currentUser.uid);
      const snap = await fbModules.getDoc(userRef);
      if (!snap.exists()) {
        // Primo accesso su questo account Google: carica nel cloud i dati locali attuali!
        await pushStateToCloud();
        return null;
      }

      const data = snap.data();
      const localWs = loadLocalWorkspaceState();
      const cloudTime = data.workspace?.updatedAt || data.syncedAt || 0;
      const localTime = localWs?.updatedAt || 0;

      // Ripristina dal cloud se il cloud ha un profilo e noi siamo vuoti o il cloud è più recente
      const hasLocalProfile = Boolean(localStorage.getItem('nesc_active_profile_v1'));
      if (data.profile && (!hasLocalProfile || cloudTime >= localTime)) {
        localStorage.setItem('nesc_active_profile_v1', JSON.stringify(data.profile));
      }
      if (data.workspace && (!localWs || cloudTime >= localTime)) {
        localStorage.setItem(STORAGE_WORKSPACE_STATE, JSON.stringify(data.workspace));
      }
      if (Array.isArray(data.history) && data.history.length > 0) {
        const localHist = loadLocalHistory();
        const mergedMap = new Map();
        [...data.history, ...localHist].forEach((item) => {
          if (item && item.id) mergedMap.set(item.id, item);
        });
        const merged = Array.from(mergedMap.values())
          .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
          .slice(0, 40);
        localStorage.setItem(STORAGE_HISTORY_LIST, JSON.stringify(merged));
      }

      if (onCloudStateLoadedCallback) {
        onCloudStateLoadedCallback(data);
      }
      return data;
    } catch (err) {
      console.warn('Cloud pull warning:', err);
      return null;
    }
  }

  function loadSavedProfiles() {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_PROFILES);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function upsertSavedProfile(profData) {
    if (!profData || !profData.fullName || !profData.birthDateStr) return [];
    const list = loadSavedProfiles();
    const id = `${profData.fullName.trim().toLowerCase()}_${profData.birthDateStr}`;
    const entry = {
      id,
      fullName: profData.fullName.trim(),
      birthDateStr: profData.birthDateStr,
      callName: (profData.callName || profData.fullName.trim().split(/\s+/)[0]).trim(),
      updatedAt: Date.now()
    };
    const filtered = list.filter((p) => p.id !== id);
    const updated = [entry, ...filtered].slice(0, 20);
    try {
      localStorage.setItem(STORAGE_SAVED_PROFILES, JSON.stringify(updated));
    } catch (_) {}
    scheduleCloudPush();
    return updated;
  }

  function deleteSavedProfile(id) {
    const updated = loadSavedProfiles().filter((p) => p.id !== id);
    try {
      localStorage.setItem(STORAGE_SAVED_PROFILES, JSON.stringify(updated));
    } catch (_) {}
    scheduleCloudPush();
    return updated;
  }

  function exportFullBackupJson() {
    return JSON.stringify(
      {
        version: 3,
        exportedAt: new Date().toISOString(),
        profile: JSON.parse(localStorage.getItem('nesc_active_profile_v1') || 'null'),
        savedProfiles: loadSavedProfiles(),
        workspace: loadLocalWorkspaceState(),
        history: loadLocalHistory()
      },
      null,
      2
    );
  }

  function importFullBackupJson(rawJson) {
    const data = JSON.parse(rawJson);
    if (data.profile) {
      localStorage.setItem('nesc_active_profile_v1', JSON.stringify(data.profile));
      upsertSavedProfile(data.profile);
    }
    if (Array.isArray(data.savedProfiles)) {
      localStorage.setItem(STORAGE_SAVED_PROFILES, JSON.stringify(data.savedProfiles));
    }
    if (data.workspace) {
      localStorage.setItem(STORAGE_WORKSPACE_STATE, JSON.stringify(data.workspace));
    }
    if (Array.isArray(data.history)) {
      localStorage.setItem(STORAGE_HISTORY_LIST, JSON.stringify(data.history));
    }
    scheduleCloudPush();
    return data;
  }

  global.NescAuthSync = {
    isConfigured: () => Boolean(getEffectiveFirebaseConfig()),
    isLocalFileProtocol: () => typeof location !== 'undefined' && location.protocol === 'file:',
    getCurrentUser: () => currentUser,
    onAuthChange: (cb) => { onAuthChangeCallback = cb; },
    onCloudStateLoaded: (cb) => { onCloudStateLoadedCallback = cb; },
    initFirebaseIfConfigured,
    saveCustomFirebaseConfig,
    clearCustomFirebaseConfig,
    signInWithGoogle,
    signOutGoogle,
    loadSavedProfiles,
    upsertSavedProfile,
    deleteSavedProfile,
    loadLocalWorkspaceState,
    saveWorkspaceState,
    loadLocalHistory,
    addHistoryEntry,
    deleteHistoryEntry,
    pushStateToCloud,
    pullStateFromCloud,
    exportFullBackupJson,
    importFullBackupJson
  };
})(typeof window !== 'undefined' ? window : globalThis);
