# Checklist Pubblicazione Google Play Store — NESC Protocollo Karmico

## 1. Compilazione `.aab` firmato (Play Store)
Nel repository GitHub (`Settings -> Secrets and variables -> Actions`) verifica che siano presenti i 4 secret della firma release:
- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Quando fai push su `main`, il workflow `.github/workflows/build-apk.yml` imposta `compileSdkVersion = 35` / `targetSdkVersion = 35` e genera automaticamente:
- `NESC-Protocollo-Karmico.apk`
- `NESC-Protocollo-Karmico-PlayStore.aab`

## 2. Scheda Play Console (Testi pronti)
- **Titolo app**: `NESC — Protocollo Karmico`
- **Descrizione breve (max 80 car.)**: `Numerologia pitagorica, Tarocchi RWS, Vera Sibilla e analisi tattica offline.`
- **Categoria**: `Stile di vita` (o `Intrattenimento`)
- **Prezzo**: App a pagamento (nessun acquisto in-app richiesto se venduta direttamente al download)
- **URL Privacy Policy**: pubblica `www/privacy.html` (es. `https://137mhz.github.io/nesc-protocol/privacy.html`)

## 3. Sicurezza dei Dati (Data Safety)
- **Raccolta dati**: Solo analisi anonima aggregata delle schermate (GA4 Measurement Protocol, nessun nome/data/testo personale inviato).
- **Dati archiviati sul dispositivo**: Profili, dossier, preferenze, posizione GPS opzionale (calcolata solo in locale per *Mappa Stellare*, mai inviata a server) e chiavi AI restano sul dispositivo.
- **Crittografia in transito**: Sì (HTTPS per eventuali chiamate AI BYOK / aggiornamento dizionario / GA4).

## 4. Asset grafici richiesti da Play Console
- **Icona app**: `512 × 512 px` (`www/icons/icon-512.png`)
- **Immagine in primo piano (Feature Graphic)**: `1024 × 500 px`
- **Screenshot**: da 4 a 8 screenshot da smartphone (`9:16`) presi dalle sezioni principali (`Identità`, `Tempo`, `Lame - Croce Celtica`, `Vera Sibilla`, `Tavolo Tattico`, `Impostazioni`).
