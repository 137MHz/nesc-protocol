# N.E.S.C. // Registro Pitagorico, Croce Celtica & Oracolo (WebApp + APK)

WebApp cyber-esoterica e pacchetto Capacitor Android Offline con:
1. **🪪 Registro Numerico Pitagorico** (calcolo deterministico con regola *zero aritmetica esposta* e debiti karmici spiegati in riga).
2. **🃏 Tarocchi — Croce Celtica a 10 Carte (RWS)** (muro tagliafuoco biografico, carte dritte e rovesciate in polarità d'ombra, estrazione automatica o selezione manuale dal mazzo fisico).
3. **🔮 L'Oracolo (Incrocio Lettura × Numeri)** (riceve con 1 click il risultato della Croce Celtica — o qualsiasi lettura incollata — e lo incrocia sul calendario pitagorico dell'utente).
4. **🔐 Account Google & Auto-Save Continuo**: salvataggio istantaneo sul dispositivo a ogni modifica + sincronizzazione cloud tramite **Google Firebase (Auth + Firestore)** + Archivio Dossier delle letture.

## Come attivare il Login con Google per tutti gli utenti (Gratis con Firebase)

1. Vai su `https://console.firebase.google.com` e crea un progetto gratuito.
2. Nel menu **Authentication → Sign-in method**, abilita **Google**.
3. Nel menu **Firestore Database**, clicca **Crea database** (in modalità produzione o test, con regola `allow read, write: if request.auth != null && request.auth.uid == userId;` sulla collection `nesc_users/{userId}`).
4. Vai nelle **Impostazioni progetto → Aggiungi app Web (`</>`)**, copia i valori di `firebaseConfig` e incollali dentro `www/firebase-config.js` (oppure direttamente dal menu **Account & Salvataggio** in alto nell'app).

## Generazione APK Android
Segui i passaggi in `GUIDA_APK.md` (automatico tramite GitHub Actions in `.github/workflows/build-apk.yml` oppure in locale con `build-apk-local.ps1`).
