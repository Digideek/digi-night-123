@echo off
rem Digi Night: builds the Windows app (Digi-Night-Setup.exe). Needs Node.js (https://nodejs.org) and the internet.
rem The first time it asks for your game's web address (your Railway address) and remembers it.
title Digi Night - build the Windows app
cd /d "%~dp0desktop-app"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is needed to build the app. Get the LTS version from https://nodejs.org , install it, then run this again.
  pause
  exit /b 1
)
findstr /c:"\"url\": \"\"" config.json >nul 2>nul
if not errorlevel 1 (
  echo.
  echo The app opens your online game. Paste its web address, for example https://digi-night.up.railway.app
  set /p GAMEURL=Game address: 
  powershell -NoProfile -Command "$u = $env:GAMEURL.Trim(); Set-Content -Encoding UTF8 -Path config.json -Value ('{ \"url\": \"' + $u + '\" }')"
)
echo.
echo Installing the build tools (the first time takes a few minutes)...
call npm install
if errorlevel 1 ( echo npm install failed. & pause & exit /b 1 )
echo.
echo Building Digi-Night-Setup.exe...
call npx electron-builder --win nsis --x64
if errorlevel 1 ( echo The build failed. & pause & exit /b 1 )
if not exist "..\downloads" mkdir "..\downloads"
copy /y "dist\Digi-Night-Setup.exe" "..\downloads\Digi-Night-Setup.exe" >nul
echo.
echo Done: desktop-app\dist\Digi-Night-Setup.exe  (a copy is in downloads\ for start-online.bat to serve)
echo To offer it on your Railway site, see desktop-app\README.md
explorer dist
pause
