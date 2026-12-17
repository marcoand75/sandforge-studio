@echo off
REM SandForge Studio launcher.
REM Prefers the project venv; falls back to system python, then the py launcher.
cd /d "%~dp0"
set "PY=backend\.venv\Scripts\python.exe"
if not exist "%PY%" (
    where python >nul 2>nul
    if errorlevel 1 (set "PY=py") else (set "PY=python")
)
echo Starting SandForge Studio with %PY%...
"%PY%" backend\scripts\start_studio.py