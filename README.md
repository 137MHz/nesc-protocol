# N.E.S.C. // Protocollo Karmico, Tarocchi & Oracolo (v78)

WebApp Cyberpunk Material Design 3 e pacchetto **Capacitor Android Offline** strutturati su **5 Pilastri Operativi**:

1. **Identità (`Registro & Telemetria`)**: mappa pitagorica di nascita (4 Pilastri, Debiti Karmici `13/4`, `14/5`, `16/7`, `19/1`, Matrice `1–9`, Cicli/Picchi/Sfide, Mappa `0–100 anni`) + **6 Grafici SVG animati** integrati.
2. **Tempo (`Finestre & Energia`)**: quadranti giornalieri + stesa balistica 1–3 carte RWS (con comando `🌙 Rituale`), *Finestra Tattica*, *Anno Personale*, *Numeri Karmici & 3 Lame* e *Triage Energetico* (`100% / 60% / 20%`).
3. **Lame (`78 Arcani RWS`)**: *Croce Celtica a 10 Carte* (con muro tagliafuoco biografico), *Albero Della Vita* (10 Sephiroth e bilancio dei 3 Pilastri), *Elementi & Semi* e galleria interattiva completa delle 78 carte con navigazione *Precedente / Successiva* e swipe.
4. **Tavolo Tattico**:
   - **Protocollo 3 Livelli**: esegue con 1 tocco in cascata *Taglio 3 Lame → Filtro Oracolo 14 giorni → Voto del Consiglio*.
   - **Oracolo**: previsione automatica di oggi + incrocio calendario su qualsiasi lettura.
   - **Prospettive (Consiglio degli Esperti)**: 5 consiglieri personalizzabili con voto obbligatorio.
   - **Sala Guerra & Triage**: *Dominio & Negoziazione*, *Specchio Messaggi*, *Radiografia Onirica* e *Discesa ai 7 Portali*.
   - **Dossier & Chat**: archivio letture e linea diretta con Nesc.
5. **Sistema (`Temi Pixel, Chiavi AI & Backup`)**:
   - **10 Pacchetti Tema Android Pixel** (inclusi Bianco Puro e AMOLED Pitch Black).
   - **Motore Offline + Nesc AI (BYOK)**: funziona 100% offline senza chiave; collegando una chiave API (Google Gemini `gemini-3.1-flash-lite`, ChatGPT, Claude, Groq o OpenRouter) passa interamente alla generazione AI con la stessa grafica pulita.
   - **Backup `.json` & Voce TTS (`🔊 Ascolta`)**: salvataggio locale nativo Android e backup completo (chiave AI sempre esclusa per sicurezza).

## Gestione e Chiusura dei Casi

- **Apertura automatica:** ogni lettura generata si aggancia nella barra alta `📌 CASO SUL TAVOLO` per essere passata con un tocco all'**Oracolo**, a **Prospettive** o copiata in **📋 XML**.
- **Chiusura rapida:** premi **✕ Chiudi** sulla barra alta per liberare il tavolo senza cancellare i dati, oppure vai in **Tavolo → Dossier & Chat** per chiudere definitivamente il caso registrando l'esito reale (`✓ Centrato`, `~ Parziale`, `✕ Mancato`) o eliminandolo (`✕`).

## Generazione APK Android

Segui le istruzioni in `GUIDA_APK.md` (compilazione automatica gratuita su GitHub Actions tramite `.github/workflows/build-apk.yml` oppure locale con `build-apk-local.ps1`).
