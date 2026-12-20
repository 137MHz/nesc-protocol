# Come generare il file `.apk` (Capacitor Offline)

Il progetto è già strutturato per **Capacitor Android Offline**: tutti i file della WebApp sono incapsulati nella cartella `www/` e funzionano sul telefono **anche senza internet (in modalità aereo)**.

Sul tuo PC Windows al momento non risultano installati Node.js e Android SDK, quindi ti ho preparato **due strade già pronte** (una che non richiede di installare nulla sul tuo PC e una per compilare in locale).

---

## Strada A — Zero installazioni sul tuo PC (Compilazione automatica su GitHub)

Nel progetto è già presente il file `.github/workflows/build-apk.yml` che usa i server gratuiti di GitHub per compilare l'APK con Capacitor e Android SDK al posto tuo:

1. Crea un repository su **GitHub** (può essere anche **Privato**).
2. Carica dentro il repository tutti i file di questa cartella `nesc-protocol` (inclusa la cartella `.github`).
3. Vai nella scheda **Actions** del tuo repository GitHub: vedrai partire in automatico **"Build Android APK (Capacitor Offline)"** (dura circa 2–3 minuti).
4. A fine esecuzione, scorri in basso sotto **Artifacts** e clicca su **`NESC-Protocollo-Karmico-APK`**: scaricherai lo zip con dentro **`NESC-Protocollo-Karmico.apk`**, pronto da passare sul telefono Android e installare.

---

## Strada B — Compilazione locale sul tuo PC Windows

Se preferisci compilare l'APK direttamente sul tuo computer:

1. Installa **Node.js LTS** (da `https://nodejs.org`).
2. Installa **Android Studio** (da `https://developer.android.com/studio`), aprilo una volta per scaricare l'Android SDK standard (include già Java JDK 17/21).
3. Apri PowerShell dentro la cartella `nesc-protocol` ed esegui lo script automatico che ti ho preparato:
   ```powershell
   .\build-apk-local.ps1
   ```
   *(Oppure esegui `npm install`, `npx cap add android`, `npx cap sync android` e `npx cap open android` per cliccare **Build → Build Bundle(s) / APK(s) → Build APK(s)** direttamente dentro Android Studio).*
4. Troverai il file pronto **`NESC-Protocollo-Karmico.apk`** nella cartella principale del progetto.
