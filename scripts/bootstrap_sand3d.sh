#!/usr/bin/env bash
# Bootstrap isolated sand3d venv (Linux/macOS)
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VENV="$ROOT/runtime/sand3d-venv"
[ -d "$VENV" ] || python3 -m venv "$VENV"
source "$VENV/bin/activate"
pip install --upgrade pip
pip install "sand3d[all]"
echo "sand3d venv ready in $VENV"