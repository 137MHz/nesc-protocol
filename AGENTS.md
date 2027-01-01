# NESC — Regole di Architettura e Sviluppo per l'Agente

Questo progetto è una WebApp / PWA + Android Capacitor (`www/`). Per evitare regressioni e mantenere l'app stabile ad ogni modifica, segui **sempre** queste regole:

## 1. Modularità e congelamento di `www/app.js`
- **Non aggiungere nuove funzionalità dentro `www/app.js`** (file monolitico legacy >12k righe).
- Ogni nuova funzione o modulo autonomo va creato in un file dedicato dentro `www/modules/` (es. `www/modules/<nome-modulo>.js`), collegato tramite `window.NescBridge`, e registrato in `www/index.html` e `www/sw.js`.
- Quando modifichi pesantemente una vecchia sezione dentro `www/app.js`, estraila **una alla volta** in un modulo dedicato invece di fare refactor massivi tutti insieme.

## 2. Reset schede e navigazione centralizzati
- Non duplicare logica di reset domande/tavoli dentro `switchMainMenu`, `switchSubTab` o listener sparsi.
- Ogni nuova scheda con stato/carte deve registrare una sola volta la propria funzione di pulizia tramite `window.NescBoardRegistry.register('<subTabId>', resetFn, { respectAutoResetPref: true })` (definito in `www/core/router-reset.js`).

## 3. Allineamento versione e cache Service Worker
- Prima di consegnare modifiche a JS/CSS in `www/`, aggiorna sempre versione e build in modo coerente eseguendo:
  ```powershell
  powershell -ExecutionPolicy Bypass -File "scripts\bump-version.ps1" -Build <NUMERO> -DisplayVersion "<VERSIONE>"
  ```
- Questo mantiene allineati `www/app.js` (`APP_DISPLAY_VERSION`, `CACHE_VERSION`), `www/sw.js` (`CACHE_NAME` e `ASSETS`), `www/index.html` (`?v=`) e `www/views/impostazioni.js`.
- Aggiungi la voce corrispondente in cima a `NESC_OTA_CHANGELOG` in `www/app.js`.

## 4. Pulizia della cartella `www/`
- **Non inserire mai file binari `.apk` dentro `www/`** (Capacitor copia l'intera `www/` dentro l'APK Android, gonfiando il pacchetto con file obsoleti).

## 5. Verifica obbligatoria prima di chiudere una modifica
- Dopo ogni modifica funzionale o grafica, verifica l'app nel browser su server locale controllando:
  1. **0 errori** in console e nessun errore non gestito;
  2. funzionamento del flusso modificato + menu, sottomenu e collegamenti incrociati (es. `Passa all'Oracolo`, `Prospettive`, reset domande al cambio scheda).
