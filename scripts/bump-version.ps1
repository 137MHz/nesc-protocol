param(
  [Parameter(Mandatory = $true)][int]$Build,
  [Parameter(Mandatory = $true)][string]$DisplayVersion
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$appPath = Join-Path $root 'www\app.js'
$swPath = Join-Path $root 'www\sw.js'
$idxPath = Join-Path $root 'www\index.html'

# 1. Aggiorna app.js (APP_DISPLAY_VERSION e CACHE_VERSION)
$app = Get-Content $appPath -Raw -Encoding UTF8
$app = [regex]::Replace($app, "const APP_DISPLAY_VERSION = '[^']+';", "const APP_DISPLAY_VERSION = '$DisplayVersion';")
$app = [regex]::Replace($app, "const CACHE_VERSION = 'nesc-m3-v\d+';", "const CACHE_VERSION = 'nesc-m3-v$Build';")
[System.IO.File]::WriteAllText($appPath, $app, (New-Object System.Text.UTF8Encoding($false)))

# 2. Aggiorna sw.js (CACHE_NAME)
$sw = Get-Content $swPath -Raw -Encoding UTF8
$sw = [regex]::Replace($sw, "const CACHE_NAME = 'nesc-m3-v\d+';", "const CACHE_NAME = 'nesc-m3-v$Build';")
[System.IO.File]::WriteAllText($swPath, $sw, (New-Object System.Text.UTF8Encoding($false)))

# 3. Sincronizza tutti i ?v= dei file principali in index.html e sw.js
$idx = Get-Content $idxPath -Raw -Encoding UTF8
$idx = [regex]::Replace($idx, '((?:app|engine|auth-sync|nesc-memory|planetary-hours|semaforo-panel|radar5-panel|tempo-panels|key-dates|moon-panel|tavolo-pro|identita-pro|sistema-pro|lame-pro|ritual-pro|audio-overview|telemetry|ai-client|module-loader|star-map|sibilla-deck|arcana-pro|pitagorica-map|war-room|router-reset|tile-cache)\.js|(?:ui-v2|perf|oled-themes|ux-polish|glitch-fx)\.css)\?v=\d+', "`$1?v=$Build")
[System.IO.File]::WriteAllText($idxPath, $idx, (New-Object System.Text.UTF8Encoding($false)))

$sw2 = Get-Content $swPath -Raw -Encoding UTF8
$sw2 = [regex]::Replace($sw2, '((?:app|engine|auth-sync|nesc-memory|planetary-hours|semaforo-panel|radar5-panel|tempo-panels|key-dates|moon-panel|tavolo-pro|identita-pro|sistema-pro|lame-pro|ritual-pro|audio-overview|telemetry|ai-client|module-loader|star-map|sibilla-deck|arcana-pro|pitagorica-map|war-room|router-reset|tile-cache)\.js|(?:ui-v2|perf|oled-themes|ux-polish|glitch-fx)\.css)\?v=\d+', "`$1?v=$Build")
[System.IO.File]::WriteAllText($swPath, $sw2, (New-Object System.Text.UTF8Encoding($false)))

$mlPath = Join-Path $root 'www\core\module-loader.js'
if (Test-Path $mlPath) {
  $ml = Get-Content $mlPath -Raw -Encoding UTF8
  $ml = [regex]::Replace($ml, "const CACHE_VER = '\d+';", "const CACHE_VER = '$Build';")
  [System.IO.File]::WriteAllText($mlPath, $ml, (New-Object System.Text.UTF8Encoding($false)))
}

# 4. Aggiorna intestazione versione in views/impostazioni.js
$impPath = Join-Path $root 'www\views\impostazioni.js'
if (Test-Path $impPath) {
  $imp = Get-Content $impPath -Raw -Encoding UTF8
  $imp = [regex]::Replace($imp, 'PILASTRO 05 • IMPOSTAZIONI • V [0-9A-Za-z._-]+', "PILASTRO 05 • IMPOSTAZIONI • V $DisplayVersion")
  [System.IO.File]::WriteAllText($impPath, $imp, (New-Object System.Text.UTF8Encoding($false)))
}

Write-Host "Versione allineata: V $DisplayVersion (Build $Build)"
