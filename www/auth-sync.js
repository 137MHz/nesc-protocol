/* ==========================================================================
   N.E.S.C. // ACCOUNT, SALVATAGGIO GOOGLE DRIVE NATIVO & CLOUD FIREBASE
   Supporta:
   1. Multi-Profilo locale istantaneo (offline + APK + Web)
   2. Salvataggio/Ripristino diretto su Google Drive tramite Share Sheet Android
   3. Cloud Sync Firebase (Google OAuth su Web https:// + Email/Password su APK!)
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

  function isCapacitorOrWebView() {
    const isCap = Boolean(global.Capacitor && global.Capacitor.isNativePlatform && global.Capacitor.isNativePlatform());
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    const isWv = /;\s*wv\)/i.test(ua) || (/Android/i.test(ua) && /Version\/\d+\.\d+/i.test(ua) && !/Firefox/i.test(ua));
    return isCap || isWv;
  }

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
    if (!text) throw new Error('Incolla la configurazione JSON o il blocco firebaseConfig.');

    try {
      const j = JSON.parse(text);
      if (!j.apiKey || !j.projectId) {
        throw new Error('Mancano apiKey o projectId nel JSON.');
      }
      return j;
    } catch (_) {
      const extract = (key) => {
        const rx = new RegExp(`${key}\\s*[:=]\\s*["']([^"']+)["']`);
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
    // Reset istanza per permettere ri-inizializzazione immediata
    fbApp = null;
    fbAuth = null;
    fbDb = null;
    return cfg;
  }

  function clearCustomFirebaseConfig() {
    localStorage.removeItem(STORAGE_FIREBASE_CFG);
    fbApp = null;
    fbAuth = null;
    fbDb = null;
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
    if (isCapacitorOrWebView()) {
      throw new Error('ANDROID_WEBVIEW_GOOGLE_BLOCK');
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

  // Login Cloud con Email e Password — FUNZIONA AL 100% ANCHE DENTRO L'APK ANDROID!
  async function signInOrRegisterEmailCloud(email, password, isRegister = false) {
    const cleanEmail = (email || '').trim();
    const cleanPass = String(password || '');
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Inserisci un indirizzo email valido.');
    }
    if (cleanPass.length < 6) {
      throw new Error('La password deve avere almeno 6 caratteri.');
    }
    const cfg = getEffectiveFirebaseConfig();
    if (!cfg) {
      throw new Error('NEEDS_FIREBASE_CONFIG');
    }

    await initFirebaseIfConfigured();
    const sdk = await loadFirebaseSdk();
    if (!fbAuth) throw new Error('Inizializzazione Firebase non riuscita. Verifica firebaseConfig.');

    const cred = isRegister
      ? await sdk.createUserWithEmailAndPassword(fbAuth, cleanEmail, cleanPass)
      : await sdk.signInWithEmailAndPassword(fbAuth, cleanEmail, cleanPass);
    return cred.user;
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
    const updated = [item, ...list].slice(0, 40);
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

  function updateHistoryOutcome(id, outcome) {
    const valid = ['hit', 'partial', 'miss'].includes(outcome) ? outcome : null;
    const list = loadLocalHistory();
    const updated = list.map((item) => (item.id === id ? { ...item, outcome: valid, outcomeAt: valid ? new Date().toISOString() : null } : item));
    try {
      localStorage.setItem(STORAGE_HISTORY_LIST, JSON.stringify(updated));
    } catch (_) {}
    scheduleCloudPush();
    return updated;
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

  const STORAGE_LAST_BACKUP = 'nesc_last_drive_backup_at';

  function recordBackupTimestamp() {
    const iso = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_LAST_BACKUP, iso);
    } catch (_) {}
    return iso;
  }

  function getLastBackupInfo() {
    try {
      const raw = localStorage.getItem(STORAGE_LAST_BACKUP);
      if (!raw) return { iso: null, daysAgo: null, isStale: true, label: 'Mai salvato su Google Drive' };
      const dt = new Date(raw);
      if (Number.isNaN(dt.getTime())) return { iso: null, daysAgo: null, isStale: true, label: 'Mai salvato su Google Drive' };
      const daysAgo = Math.floor((Date.now() - dt.getTime()) / 86400000);
      const isStale = daysAgo >= 7;
      const dateStr = dt.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const label = daysAgo === 0 ? `Ultimo backup: oggi (${dateStr})` : `Ultimo backup: ${daysAgo} giorni fa (${dateStr})`;
      return { iso: raw, daysAgo, isStale, label };
    } catch (_) {
      return { iso: null, daysAgo: null, isStale: true, label: 'Backup locale attivo' };
    }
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
    const savedProfiles = loadSavedProfiles();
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
        savedProfiles,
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
        await pushStateToCloud();
        return null;
      }

      const data = snap.data();
      const localWs = loadLocalWorkspaceState();
      const cloudTime = data.workspace?.updatedAt || data.syncedAt || 0;
      const localTime = localWs?.updatedAt || 0;

      const hasLocalProfile = Boolean(localStorage.getItem('nesc_active_profile_v1'));
      if (data.profile && (!hasLocalProfile || cloudTime >= localTime)) {
        localStorage.setItem('nesc_active_profile_v1', JSON.stringify(data.profile));
      }
      if (Array.isArray(data.savedProfiles) && data.savedProfiles.length > 0) {
        const localProfs = loadSavedProfiles();
        const profMap = new Map();
        [...data.savedProfiles, ...localProfs].forEach((p) => {
          if (p && p.id) profMap.set(p.id, p);
        });
        localStorage.setItem(STORAGE_SAVED_PROFILES, JSON.stringify(Array.from(profMap.values()).slice(0, 20)));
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
        version: 4,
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

  // Condivide / Salva direttamente nel Google Drive del telefono Android (zero configurazioni!)
  async function shareOrDownloadBackupForDrive() {
    const json = exportFullBackupJson();
    const now = new Date();
    const dateTag = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const fileName = `nesc-backup-${dateTag}.json`;

    try {
      if (typeof navigator !== 'undefined' && navigator.share && typeof File === 'function') {
        const file = new File([json], fileName, { type: 'application/json' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'Backup NESC — Google Drive',
            text: 'Scegli "Drive" (Google Drive) per salvare tutti i tuoi profili e letture NESC.',
            files: [file]
          });
          return { method: 'share', fileName };
        }
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return { method: 'cancelled', fileName };
    }

    // Fallback download classico su PC o WebView senza share file
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    return { method: 'download', fileName };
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
    isCapacitorOrWebView,
    getCurrentUser: () => currentUser,
    onAuthChange: (cb) => { onAuthChangeCallback = cb; },
    onCloudStateLoaded: (cb) => { onCloudStateLoadedCallback = cb; },
    initFirebaseIfConfigured,
    saveCustomFirebaseConfig,
    clearCustomFirebaseConfig,
    signInWithGoogle,
    signInOrRegisterEmailCloud,
    signOutGoogle,
    loadSavedProfiles,
    upsertSavedProfile,
    deleteSavedProfile,
    loadLocalWorkspaceState,
    saveWorkspaceState,
    loadLocalHistory,
    addHistoryEntry,
    deleteHistoryEntry,
    updateHistoryOutcome,
    getHistoryAccuracyStats,
    recordBackupTimestamp,
    getLastBackupInfo,
    pushStateToCloud,
    pullStateFromCloud,
    exportFullBackupJson,
    shareOrDownloadBackupForDrive,
    importFullBackupJson
  };
})(typeof window !== 'undefined' ? window : globalThis);
