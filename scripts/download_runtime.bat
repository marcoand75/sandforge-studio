@echo off
REM Download llama-server runtime binary for Windows
setlocal
cd /d "%~dp0.."
set RUNTIME=runtime\llama-server
if not exist "%RUNTIME%" mkdir "%RUNTIME%"

REM llama.cpp nightly build (pin a known-good build)
set TAG=b13418
set URL=https://github.com/ggml-org/llama.cpp/releases/download/%TAG%/llama-b%TAG%-bin-win-cuda-12.4-x64.zip

echo Downloading llama-server from %URL%...
curl -sL -o "%RUNTIME%\llama.zip" "%URL%"
python -c "import zipfile; zipfile.ZipFile(r'%RUNTIME%\llama.zip').extractall(r'%RUNTIME%')"
del "%RUNTIME%\llama.zip"
echo llama-server ready in %RUNTIME%
endlocal