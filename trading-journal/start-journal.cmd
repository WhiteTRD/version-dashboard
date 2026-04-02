@echo off
setlocal

cd /d "%~dp0"

where pnpm >nul 2>nul
if errorlevel 1 (
  echo pnpm is not installed or not available in PATH.
  exit /b 1
)

echo Starting Trading Journal dev server...
echo Open http://localhost:3000/journal after the server is ready.

call pnpm dev
