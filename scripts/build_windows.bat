@echo off
REM Build SandForge Studio Windows executable (PyInstaller + bundled frontend)
setlocal
cd /d "%~dp0.."

echo [1/3] Building frontend...
pushd apps\web
call npm run build
popd

echo [2/3] Packaging backend with PyInstaller...
call backend\.venv\Scripts\activate.bat
pyinstaller --onefile --name sandforge-studio ^
  --add-data "apps/web/dist;web_dist" ^
  --collect-all fastapi --collect-all uvicorn ^
  backend/scripts/start_studio.py
popd

echo [3/3] Done. Executable in dist\sandforge-studio.exe
endlocal