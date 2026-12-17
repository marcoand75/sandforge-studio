#!/usr/bin/env bash
# Download llama-server runtime binary (Linux/macOS)
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RUNTIME="$ROOT/runtime/llama-server"
mkdir -p "$RUNTIME"
TAG=b6280
OS=$(uname -s | tr '[:upper:]' '[:lower:]')
ARCH=$(uname -m)
case "$OS-$ARCH" in
  linux-x86_64) URL="https://github.com/ggml-org/llama.cpp/releases/download/$TAG/llama-$TAG-bin-ubuntu-x64.tar.gz" ;;
  darwin-arm64) URL="https://github.com/ggml-org/llama.cpp/releases/download/$TAG/llama-$TAG-bin-macos-arm64.tar.gz" ;;
  *) URL="https://github.com/ggml-org/llama.cpp/releases/download/$TAG/llama-$TAG-bin-ubuntu-x64.tar.gz" ;;
esac
echo "Downloading llama-server from $URL..."
curl -L "$URL" -o "$RUNTIME/llama.tar.gz"
tar -xzf "$RUNTIME/llama.tar.gz" -C "$RUNTIME"
rm "$RUNTIME/llama.tar.gz"
echo "llama-server ready in $RUNTIME"