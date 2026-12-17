# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0-alpha] - 2024-01-XX

### Added
- Initial release of SandForge Studio
- Local-first 3D generation using Dust models via llama.cpp
- VRAM-aware sequential pipeline (8GB sweet spot)
- Parametric model generation with smart sliders
- Auto-repair loop for Sand3D execution errors
- Multi-format export (GLB, OBJ, STL, USD, URDF)
- Full i18n support (English/Italian)
- Onboarding wizard with hardware detection
- 3D viewer with React Three Fiber
- Code panel with syntax highlighting
- Project library management
- Help & diagnostics panel
- Desktop packaging with pywebview
- Windows/Linux/macOS launchers

### Technical
- Backend: FastAPI + WebSocket (Python 3.11+)
- Frontend: React + Vite + TypeScript + Tailwind CSS
- 3D Rendering: Three.js + React Three Fiber
- LLM: Dust models (2B/4B/9B) via llama.cpp
- 3D Generation: Sand3D in isolated venv

### Known Issues
- Model download requires manual HuggingFace setup
- llama-server binary needs manual placement in runtime/
- Sand3D venv creation requires network access

[0.1.0-alpha]: https://github.com/yourusername/sandforge-studio/releases/tag/v0.1.0-alpha