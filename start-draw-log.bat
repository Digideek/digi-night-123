@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS installer from https://nodejs.org and run this again.
  pause
  exit /b 1
)
rem Dec 5: the game with a live readout of how each slime is drawn (for slimes blinking out). Film it while one blinks.
node host-game.js --page drawlog
pause
