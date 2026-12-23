# Come generare il file `.apk` di NESC v75 (Capacitor Offline)

Il progetto è già configurato per **Capacitor Android Offline**: tutti i file della WebApp sono incapsulati nella cartella `www/` e funzionano sul telefono **anche senza connessione internet (modalità aereo)**.

---

## Strada A — Zero installazioni sul PC (Compilazione automatica su GitHub)

Nel repository è incluso il workflow `.github/workflows/build-apk.yml` che compila l'APK Android in cloud con Capacitor e Android SDK:

1. Crea un repository su **GitHub** (anche **Privato**).
2. Carica nel repository tutti i file della cartella `nesc-protocol` (inclusa la cartella `.github`).
3. Apri la scheda **Actions** del repository: partirà in automatico **"Build Android APK (Capacitor Offline)"** (circa 2–3 minuti).
4. A fine build, scorri sotto **Artifacts** e scarica **`NESC-Protocollo-Karmico-APK`** con dentro **`NESC-Protocollo-Karmico.apk`** pronto da installare su Android.

---

## Strada B — Compilazione locale su Windows

1. Installa **Node.js LTS** (`https://nodejs.org`) e **Android Studio** (`https://developer.android.com/studio`, aprendolo una volta per scaricare Android SDK).
2. Apri PowerShell dentro la cartella `nesc-protocol` ed esegui:
   ```powershell
   .\build-apk-local.ps1
   ```
3. Troverai **`NESC-Protocollo-Karmico.apk`** nella cartella principale del progetto.

---

## Pubblicazione su Google Play Console (`.aab` firmato)

Quando imposti i 4 GitHub Secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`), la pipeline GitHub Actions genera automaticamente anche il file **`NESC-Protocollo-Karmico-PlayStore.aab`** (con `versionCode 75` / `versionName 1.75.0`), pronto da caricare direttamente nei test interni / chiusi / produzione su Google Play Console.
