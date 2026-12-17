# Changelog

All notable changes to this project are documented here.

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
versioning per [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- MIT license; third-party license notices (`THIRD_PARTY_LICENSES.md`).
- App icon (SVG) applied to favicon, sidebar, and docs.
- Author branding (Marco Andreacchio / marcoand75) across README, package.json.
- Repo norms: `.gitattributes`, `.editorconfig`.
- Models directory configurable via `MODELS_DIR`; `list_models` scans flat + nested GGUF.

### Fixed
- i18n: added missing wizard/studio keys; language toggle now calls `i18n.changeLanguage`.
- Setup: reliable llama-server extraction via Python `zipfile`; pinned nightly build.

## [0.1.0-alpha] - 2026-12-17

### Added
- Local-first 3D generation using Dust models via llama.cpp.
- VRAM-aware sequential pipeline (eco / balanced / sweetspot).
- Parametric generation with smart sliders; auto-repair loop.
- Multi-format export (GLB, OBJ, STL).
- Bilingual UI (English/Italian), onboarding wizard with hardware detection.
- 3D viewer (React Three Fiber), code panel, project library, help/diagnostics.
- Desktop packaging (pywebview) and Windows/Linux/macOS launchers.

### Technical
- Backend: FastAPI + WebSocket (Python 3.10+).
- Frontend: React 19 + Vite + TypeScript + Tailwind CSS.
- 3D: Three.js + React Three Fiber.
- LLM: Dust models (2B/4B/9B) via llama.cpp; Sand3D in isolated venv.

[Unreleased]: https://github.com/marcoand75/sandforge-studio/compare/v0.1.0-alpha...HEAD
[0.1.0-alpha]: https://github.com/marcoand75/sandforge-studio/releases/tag/v0.1.0-alpha