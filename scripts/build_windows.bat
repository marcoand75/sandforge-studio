@echo off
REM Build SandForge Studio Windows executable (PyInstaller + bundled frontend)
setlocal
cd /d "%~dp0.."

echo [1/3] Building frontend...
pushd apps\web
call npm run build
if errorlevel 1 exit /b 1
popd

echo [2/3] Packaging with PyInstaller...
call backend\.venv\Scripts\activate.bat
if errorlevel 1 exit /b 1
pyinstaller --onefile --name sandforge-studio ^
  --add-data "apps/web/dist;apps/web/dist" ^
  --add-data "apps/web/public;apps/web/public" ^
  --add-data "VERSION;." ^
  --collect-all fastapi --collect-all uvicorn ^
  backend/scripts/start_studio.py
if errorlevel 1 exit /b 1

echo [3/3] Done. Executable in dist\sandforge-studio.exe
endlocal
