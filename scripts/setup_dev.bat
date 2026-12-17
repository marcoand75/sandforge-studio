@echo off
setlocal enabledelayedexpansion
REM SandForge Studio - Windows dev setup
REM Creates Python venv, installs deps, downloads runtime, bootstraps sand3d venv

cd /d "%~dp0.."
set ROOT=%CD%

echo [1/5] Creating Python venv...
python -m venv "%ROOT%\backend\.venv"
call "%ROOT%\backend\.venv\Scripts\activate.bat"

echo [2/5] Installing backend dependencies...
pip install --upgrade pip
pip install -r "%ROOT%\backend\requirements.txt"
pip install pyinstaller

echo [3/5] Installing frontend dependencies...
pushd "%ROOT%\apps\web"
call npm install
popd

echo [4/5] Downloading llama-server runtime...
call "%ROOT%\scripts\download_runtime.bat"

echo [5/5] Bootstrapping sand3d venv...
call "%ROOT%\scripts\bootstrap_sand3d.bat"

echo.
echo Setup complete. Run: start_studio.bat
endlocal