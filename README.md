# N.E.S.C. // Protocollo Karmico, Tarocchi, Vera Sibilla & Oracolo (`V 1.137.15F` • Build `245`)

WebApp **UI v2** (GitHub Pages / PWA installabile) e pacchetto **Capacitor Android Offline** (APK & Play Store AAB) strutturati su **5 Pilastri Operativi** con tile telemetriche SVG animate:

1. **Identità (`Registro & Oracolo`)**:
   - Mappa pitagorica di nascita: 4 Pilastri, Debiti Karmici (`13/4`, `14/5`, `16/7`, `19/1`), Matrice `1–9`, Cicli/Picchi/Sfide, Mappa `0–100 anni`, *Incrocio a Due* (Sinastria) e *Mappa Pitagorica* interattiva.
   - **6 Grafici SVG animati** + **Tabella Telemetrica** a card con salto diretto ai grafici.
   - **Oracolo**: previsione sincronica giornaliera e incrocio temporale su qualsiasi lettura.
2. **Tempo (`Finestre, Quadrante & Energia`)**:
   - *Indice Operativo di Oggi*, *Quadrante 24h & Ore Planetarie*, *Onda & Finestra Tattica*, *Semaforo Mensile*, *Fasi Lunari*, *Radar 5 Assi & Svolte*, *Karmici & 3 Lame*, *Anno Personale*, *Curva Bioritmi*, *Panorama 12 Mesi*, *Linea Svolte & Picchi* e **Mappa Stellare Personale** (GPS, giroscopio *Punta il Cielo* e Costellazione dei 5 Pilastri).
3. **Lame (`78 Tarocchi RWS & 52 Vera Sibilla Italiana`)**:
   - **Tarocchi RWS (78)**: *Croce Celtica a 10 Carte*, *Albero della Vita* (10 Sephiroth), *Taglio Secco* (1–2 lame) e galleria completa delle 78 carte con filtri e navigazione.
   - **Vera Sibilla Italiana (52)**: *Piramide Rovesciata 10* (`4-3-2-1`), *Piramide Rovesciata 15* (`5-4-3-2-1`), *Quadrato 3×3* e galleria completa delle 52 lame.
   - Copia rapida (`📋 Copia`), sintesi vocale (`🔊 Ascolta`) e *Audio Overview* a 2 voci su ogni responso.
4. **Tavolo Tattico**:
   - **Protocollo 3 Livelli & Verdetto Lampo**: esegue in cascata *Taglio 3 Lame → Filtro Oracolo 14 giorni → Voto del Consiglio*, oppure scelta binaria rapida con timer da 10 minuti.
   - **Prospettive (Consiglio degli Esperti)**: 5 consiglieri personalizzabili con voto collegiale.
   - **Sala Guerra & Olistica**: *Dominio & Negoziazione*, *Il Ring* (simulatore scontro), *Specchio Messaggi & Bunker* (3 risposte tattiche), *Radiografia Onirica* e *Olistica & Frequenze* (`432 / 528 Hz` offline, respirazione 4-4-4-4, check-in somatico).
   - **Dossier, Schedario & Sfogo Vocale**: archivio letture con filtri, ricerca, esiti (`✓ Centrato`, `~ Parziale`, `✕ Mancato`), *Schedario Soggetti* (Red Flag), *Sfogo Vocale → Fatti* e chat live con Nesc.
   - **Sistema (`Preferenze, 35 Temi, AI, Memoria, Nerd & Backup`)**:
   - **35 Temi Grafici** (*Pixel*, *Cyberpunk*, *Temi Chiari*, *Psychedelic*), 20 effetti glitch e 10 icone launcher.
   - **Motore Offline + Nesc AI (BYOK)**: funziona 100% offline; collegando una chiave API personale (Google Gemini `gemini-3.1-flash-lite`, ChatGPT, Claude, Groq, OpenRouter o Server Cloud) attiva la generazione AI mantenendo la chiave solo sul dispositivo.
   - **Memoria Locale automatica**: apprende automaticamente obiettivi, vincoli e spunti dai dossier salvati e dalla chat.
   - **Backup `.json` completo & Voce TTS**: esportazione/ripristino completo (profili, dossier, memoria, preferenze, log, temi — chiave AI esclusa per sicurezza).
   - **Privacy Policy (GDPR / Google Play)**: consultabile direttamente in-app (*Sistema → Privacy Policy*) e su `www/privacy.html`.

## WebApp Online & PWA

Ad ogni push su `main`, `.github/workflows/deploy-pages.yml` pubblica automaticamente la WebApp su **GitHub Pages** (`https://137mhz.github.io/nesc-protocol/`), installabile anche come PWA offline su smartphone.

## Generazione APK Android & Play Store AAB

Segui le istruzioni in `GUIDA_APK.md` (compilazione automatica su GitHub Actions tramite `.github/workflows/build-apk.yml` oppure locale con `build-apk-local.ps1`).
