@echo off
REM Bootstrap isolated sand3d venv
setlocal
cd /d "%~dp0.."
set VENV=runtime\sand3d-venv
if not exist "%VENV%" (
  python -m venv "%VENV%"
)
call "%VENV%\Scripts\activate.bat"
pip install --upgrade pip
pip install "sand3d[all]"
echo sand3d venv ready in %VENV%
endlocal