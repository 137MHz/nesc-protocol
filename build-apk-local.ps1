# Script di compilazione locale dell'APK Android con Capacitor su Windows
# Richiede: Node.js LTS, JDK 17 e Android Studio (Android SDK) installati sul PC.

$ErrorActionPreference = "Stop"

Write-Host "=== N.E.S.C. // COMPILAZIONE APK CAPACITOR OFFLINE ===" -ForegroundColor Yellow

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "[ERRORE] Node.js (npm) non trovato sul PC. Installa Node.js LTS da https://nodejs.org oppure usa il metodo Cloud automatico su GitHub Actions spiegato in GUIDA_APK.md." -ForegroundColor Red
    exit 1
}

Write-Host "1. Installazione pacchetti Capacitor..." -ForegroundColor Cyan
npm install

if (-not (Test-Path ".\android")) {
    Write-Host "2. Creazione piattaforma nativa Android..." -ForegroundColor Cyan
    npx cap add android
}

Write-Host "3. Sincronizzazione file offline www/ dentro Android..." -ForegroundColor Cyan
npx cap sync android

Write-Host "4. Compilazione file APK..." -ForegroundColor Cyan
Push-Location ".\android"
.\gradlew.bat assembleDebug
Pop-Location

$apkSource = ".\android\app\build\outputs\apk\debug\app-debug.apk"
$apkDest = ".\NESC-Protocollo-Karmico.apk"

if (Test-Path $apkSource) {
    Copy-Item $apkSource $apkDest -Force
    Write-Host "`n[OK] APK generato con successo: $apkDest" -ForegroundColor Green
} else {
    Write-Host "`nProgetto Android pronto! Apri Android Studio con: npx cap open android -> Build -> Build APK(s)" -ForegroundColor Yellow
}
