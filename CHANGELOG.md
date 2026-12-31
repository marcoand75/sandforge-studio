# Changelog

All notable changes to this project are documented here.

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
versioning per [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-12-31

### Added
- **Official Dust Research v1 defaults**: `temperature=0.0`, `max_tokens=15000`, `context_size=16384`, `repeat_penalty=1.05`.
- **Truncation detection**: `LlamaRunner.complete_with_meta()` inspects `finish_reason == "length"` and surfaces an actionable error instead of compiling partial scripts.
- **Backend image preprocessor** (`backend/app/core/image_utils.py`): enforces Dust vision specs (white background, multiples of 32, area ≤ 512² via Pillow LANCZOS).
- **Diagnostics & Version API**: `/api/version`, `/api/diagnostics`, plus full CRUD for `/api/projects/{id}` (`GET`, `DELETE`) with path-traversal protection.
- **Simplified Presets UI**: One-click preset buttons (`Official (Dust)`, `Precise CAD`, `Modular Parts`, `Creative`) and quick pills for Temperature, Max Tokens, Context Size, and Form.
- **3D Viewer Toolbar**: Turntable rotation, sharp edges overlay, floor grid, reset camera, direct GLB download, live stage spinner, and React ErrorBoundary.
- **Full Project Library**: Search, open in Studio/Viewer, download GLB, and delete saved projects.
- **Help & Diagnostics View**: Live system diagnostics, author profile, links, license, and third-party credits.
- **Code Panel actions**: Copy code button, download `.py`, line count badge.
- **GitHub Pages site (`web/`)**: Bilingual IT/EN static site conforming to `SITE_STANDARD.md` v2.1.
- **Repo standards & packaging**: `VERSION`, `AGENTS.md`, `PLAN.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `.github/ISSUE_TEMPLATE/`, `docs/USER_GUIDE.md`, `docs/TROUBLESHOOTING.md`, `docs/specs/dust-contract.md`, `docs/RELEASE_NOTES/0.2.0.md`, and `scripts/build_portable.ps1`.

### Fixed
- **AST-safe Sand3D post-processing**: Rewrote `_ensure_export()` and `_fix_boolean_consumption()` with Python `ast`, eliminating `IndentationError` in `parts` mode and auto-wrapping aliased `s3d.transform()` / `s3d.at()` calls with `s3d.copy()`.
- **Startup auto-skip Wizard**: `App.tsx` now checks live `/api/hardware` and `/api/models` endpoints on boot instead of stale `localStorage` flags.
- **Model Manager & API alignment**: Fixed duplicate `/api/hardware` route, `0.0` falsy temperature override, `has_mmproj` / `context_size` / `n_gpu_layers` reload tracking, and repair loop runtime arguments.
- **Design tokens**: Added missing `--bg` token and aligned CSS palette (`--obsidian`, `--accent`, `--cyan`, `--teal`).
- **i18n**: Removed duplicate keys in `en.json` and `it.json`, fixed `studio.model.modelManager.no` typo, and added all new keys.
- **Config hygiene**: Replaced hardcoded local path in `config.py` with `.env` support (gitignored).

## [0.1.0-alpha] - 2026-12-17

### Added
- Initial local-first 3D generation studio using Dust models via llama.cpp and Sand3D.
- React 19 + Vite + TypeScript + Tailwind CSS + React Three Fiber frontend.
- FastAPI backend, VRAM-aware pipeline, onboarding wizard, bilingual EN/IT UI, and desktop launcher.

[0.2.0]: https://github.com/marcoand75/sandforge-studio/releases/tag/v0.2.0
[0.1.0-alpha]: https://github.com/marcoand75/sandforge-studio/releases/tag/v0.1.0-alpha
