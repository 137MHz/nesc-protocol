@echo off
title NESC Protocol - Browser Preview
cd /d "%~dp0"
where python >nul 2>&1
if %errorlevel%==0 (
  echo Avvio server locale su http://localhost:8090 ...
  start "" "http://localhost:8090"
  python -m http.server 8090 -d www
) else (
  echo Apertura diretta di www\index.html nel browser...
  start "" "%~dp0www\index.html"
)
