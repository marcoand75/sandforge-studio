<p align="center">
  <img src="apps/web/public/icon.svg" alt="SandForge Studio" width="72" height="72" />
</p>

<h1 align="center">SandForge Studio</h1>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
  <img alt="Local-first" src="https://img.shields.io/badge/local--first-offline-success.svg">
  <img alt="Python 3.10+" src="https://img.shields.io/badge/python-3.10%2B-yellow.svg">
  <img alt="React 19" src="https://img.shields.io/badge/react-19-61dafb.svg">
</p>

Local-first 3D generation studio. Turns text and reference images into parametric 3D meshes
using **Dust** models via **llama.cpp** and **Sand3D** — entirely on your own hardware, no cloud.

[Italiano](README_IT.md)

## Features

- **Local-first** — no cloud APIs; everything runs on your machine.
- **VRAM-aware** — auto-detects GPU and picks a model profile (eco / balanced / sweetspot).
- **Parametric output** — editable parameters and sliders drive the mesh, not just a static export.
- **Text + image** — prompt box and reference-image dropzone.
- **Live 3D viewer** — React Three Fiber preview with turntable.
- **Multi-format export** — GLB / OBJ / STL.
- **Bilingual UI** — English / Italian, hot-switchable.

## Quick start

```bash
# 1. Provision environment (Python venv, llama.cpp runtime, Sand3D venv, npm install)
scripts/setup_dev.bat        # Windows
scripts/setup_dev.sh         # Linux/macOS

# 2. Launch the app
scripts/start_studio.bat     # Windows
```

The backend serves the API on `:8000`; the frontend on `:5173`. Open `http://localhost:5173`.

## Models

Models are **not** redistributed. Download Dust GGUF weights from the upstream HuggingFace
repositories and place them in your models directory (default `models/`, configurable via
`MODELS_DIR`). Recommended quants: `2B Q4_K_M`, `4B Q4_K_M`, `9B Q4_K_M`.

See `THIRD_PARTY_LICENSES.md` for component licenses and model terms.

## Build

```bash
cd apps/web && npm run build     # frontend bundle
```

Desktop packaging (pywebview) is wired through `scripts/build_windows.bat`.

## Author

**Marco Andreacchio (marcoand75)** — developer and maker; MCP routers, local AI, crafted interfaces.

- GitHub: https://github.com/marcoand75
- Hub: https://marcoand75.github.io/
- Contact: marcoand75@gmail.com

## License

MIT — see `LICENSE`. Third-party components and model weights retain their own licenses
(see `THIRD_PARTY_LICENSES.md`).

## Acknowledgments

- Dust models — Dust Research
- Sand3D — sand3d.org
- llama.cpp — ggerganov/llama.cpp