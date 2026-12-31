<p align="center">
  <img src="apps/web/public/icon.svg" alt="SandForge Studio" width="76" height="76" />
</p>

<h1 align="center">SandForge Studio</h1>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
  <img alt="Version" src="https://img.shields.io/badge/version-0.2.0-orange.svg">
  <img alt="Local-first" src="https://img.shields.io/badge/local--first-100%25%20offline-success.svg">
  <img alt="Python 3.10+" src="https://img.shields.io/badge/python-3.10%2B-yellow.svg">
  <img alt="React 19" src="https://img.shields.io/badge/react-19-61dafb.svg">
</p>

<p align="center">
  <a href="https://marcoand75.github.io/sandforge-studio/">Project Site & Docs</a> ·
  <a href="https://github.com/marcoand75/sandforge-studio/releases">Releases</a> ·
  <a href="README_IT.md">Italiano</a> ·
  <a href="https://marcoand75.github.io/">marcoand75 Hub</a>
</p>

Local-first 3D generation studio turning text prompts and reference images into parametric 3D meshes using **Dust Research v1** (`2B` / `4B` / `9B`), **llama.cpp**, and **Sand3D** — entirely on your own GPU, with zero cloud dependency.

## Features

- **100% Local-first** — no cloud APIs; all inference and mesh compilation run locally.
- **Official Dust v1 pipeline** — `temperature=0.0`, `max_tokens=15000`, `context_size=16384`, and `finish_reason` truncation detection.
- **Image-to-3D ready** — up to 4 reference images auto-preprocessed to Dust specs (white background, multiples of 32, max area `512 × 512`) on both frontend and backend.
- **AST-safe Sand3D post-processing** — prevents indentation corruption in `parts` mode and auto-wraps aliased `at()`/`transform()` calls with `s3d.copy()`.
- **Auto-skip Setup Wizard** — detects GPU, VRAM, and installed models on startup and jumps straight to Studio when ready.
- **Preset-driven Settings** — one-click presets (`Official (Dust)`, `Precise CAD`, `Modular Parts`, `Creative`) plus quick selector pills.
- **Interactive 3D Viewer** — React Three Fiber canvas with turntable, sharp edges, grid floor, camera reset, GLB download, live stage spinner, and ErrorBoundary.
- **Project Library & Diagnostics** — search, open, download, and delete saved projects; inspect GPU, VRAM, `llama-server`, and `sand3d-venv`.
- **Bilingual UI (EN / IT)** — instant hot-switchable interface.

## Quick Start

```bash
# 1. Provision environment (Python venv, llama.cpp runtime, Sand3D venv, npm install)
scripts\setup_dev.bat        # Windows
scripts/setup_dev.sh         # Linux/macOS

# 2. Configure your models folder (optional; default is models/)
echo MODELS_DIR=C:\path\to\dust-models > .env

# 3. Launch the app
start_studio.bat             # Windows
./start_studio.sh            # Linux/macOS
```

## Documentation

- [Project Site & Bilingual Docs](https://marcoand75.github.io/sandforge-studio/)
- [User Guide](docs/USER_GUIDE.md)
- [Architecture](docs/architecture.md)
- [API Reference](docs/api.md)
- [Dust Contract Spec](docs/specs/dust-contract.md)
- [Troubleshooting](docs/TROUBLESHOOTING.md)
- [Changelog](CHANGELOG.md)

## Packaging

```powershell
# Portable Windows archive + SHA256 checksum
pwsh scripts/build_portable.ps1
```

## Models

Model weights are **not** redistributed. Download Dust GGUF weights (and matching `mmproj` projectors for image input) from HuggingFace and place them in `models/` (or set `MODELS_DIR` in `.env`).

See [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md) for component licenses and model terms.

## Author

**Marco Andreacchio (`marcoand75`)** — developer and maker; local AI, MCP routers, CAD & 3D tools.

- Hub: https://marcoand75.github.io/
- GitHub: https://github.com/marcoand75
- Contact: marcoand75@gmail.com

## License

MIT — see [`LICENSE`](LICENSE). Third-party components retain their own licenses ([`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md)).
