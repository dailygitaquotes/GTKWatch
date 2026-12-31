@echo off
title GTK Watch - iPhone test
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS version from https://nodejs.org
  echo Then open this file again.
  pause
  exit /b 1
)

if not exist "node_modules\expo\package.json" (
  echo Installing the app parts. This happens only the first time...
  call npm install
  if errorlevel 1 (
    echo.
    echo The install did not finish. Check your internet, then open this file again.
    pause
    exit /b 1
  )
)

call npx expo whoami >nul 2>nul
if errorlevel 1 (
  echo.
  echo Log in with your Expo account. Use the same account in Expo Go on your iPhone.
  call npx expo login
)

echo.
echo Scan the QR code below with your iPhone camera.
echo Keep the iPhone and this PC on the same Wi-Fi, and keep this window open.
echo.
call npx expo start
pause
