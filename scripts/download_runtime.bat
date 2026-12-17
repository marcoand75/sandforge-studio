@echo off
REM Download llama-server runtime binary for Windows
setlocal
cd /d "%~dp0.."
set RUNTIME=runtime\llama-server
if not exist "%RUNTIME%" mkdir "%RUNTIME%"

REM llama.cpp release tag (pin a known-good build)
set TAG=b6280
set URL=https://github.com/ggml-org/llama.cpp/releases/download/%TAG%/llama-b%TAG%-bin-win-cuda-12.4-x64.zip

echo Downloading llama-server from %URL%...
powershell -Command "Invoke-WebRequest -Uri '%URL%' -OutFile '%RUNTIME%\llama.zip'"
powershell -Command "Expand-Archive -Path '%RUNTIME%\llama.zip' -DestinationPath '%RUNTIME%' -Force"
del "%RUNTIME%\llama.zip"
echo llama-server ready in %RUNTIME%
endlocal