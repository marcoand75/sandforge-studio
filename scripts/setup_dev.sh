#!/usr/bin/env bash
# SandForge Studio - dev setup (Linux/macOS)
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "[1/5] Creating Python venv..."
python3 -m venv backend/.venv
source backend/.venv/bin/activate

echo "[2/5] Installing backend dependencies..."
pip install --upgrade pip
pip install -r backend/requirements.txt
pip install pyinstaller

echo "[3/5] Installing frontend dependencies..."
(cd apps/web && npm install)

echo "[4/5] Downloading llama-server runtime..."
bash scripts/download_runtime.sh

echo "[5/5] Bootstrapping sand3d venv..."
bash scripts/bootstrap_sand3d.sh

echo "Setup complete. Run: ./start_studio.sh"