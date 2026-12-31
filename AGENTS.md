# AGENTS.md — SandForge Studio

Guidance for AI coding assistants working in this repository.

## Layout

- `backend/` — FastAPI API (`app/main.py`, `app/api/{generate,hardware,projects}.py`) and core pipeline (`app/core/{config,hardware,image_utils,llama_runner,model_manager,param_parser,pipeline,sand3d_exec}.py`).
- `apps/web/` — React 19 + Vite + TypeScript + Tailwind CSS v4 + Three.js / React Three Fiber frontend.
- `web/` — Static bilingual (IT/EN) GitHub Pages site conforming to `SITE_STANDARD.md` v2.1 (no build step, `sandforge_` localStorage prefix).
- `docs/` — User guide, architecture, API, models, troubleshooting, specs, and release notes.
- `scripts/` — Setup, bootstrap, and Windows portable/exe packaging scripts.

## Key Invariants

1. **Dust Research v1 contract**:
   - System prompt: `"You are a Sandflow 3D model."`
   - Default sampling: `temperature=0.0`, `max_tokens=15000`, `context_size=16384`.
   - Vision images: flattened on solid white background, dimensions multiples of 32 (min 32), total area `w * h <= 512 * 512`. Enforced in both `Dropzone.tsx` and `backend/app/core/image_utils.py`.
2. **Sand3D AST rewrites (`pipeline.py`)**:
   - Never use line regexes that strip indentation or touch `def` bodies.
   - Use AST transforms for `_fix_boolean_consumption()` (including `s3d.copy()` for aliased `at()`/`transform()`) and `_ensure_export()`.
3. **VRAM safety**:
   - Shut down `llama-server` before executing `sand3d` in `runtime/sand3d-venv`.
4. **No personal paths committed**:
   - Never commit hardcoded local directories; use `.env` (gitignored) or `MODELS_DIR`.
5. **Verification**:
   - Backend: `cd backend && .\.venv\Scripts\python.exe -m pytest -v`
   - Frontend: `cd apps/web && npm run type-check && npm test && npm run build`
