@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS installer from https://nodejs.org and run this again.
  pause
  exit /b 1
)
rem Dec 5: opens the slime drawing check (big slimes blinking out). Screenshot the page and send it over.
node host-game.js --page check=nimbor
pause
