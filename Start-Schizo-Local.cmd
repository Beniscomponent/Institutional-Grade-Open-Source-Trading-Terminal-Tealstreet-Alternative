@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules\electron\dist\electron.exe" (
  call npm ci
  if errorlevel 1 exit /b 1
  call npm run setup
  if errorlevel 1 exit /b 1
)
start "Schizo Terminal Local" "node_modules\electron\dist\electron.exe" "electron\main.cjs"
