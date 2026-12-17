# Architecture

SandForge Studio is a local-first pipeline: text/image → Dust LLM (llama.cpp) → parametric
spec → Sand3D → mesh → viewer/export.

## Layers

```
Frontend (React 19 + Vite + Tailwind)
  └─ Zustand store · i18n (EN/IT) · R3F viewer · Monaco-ish code panel
        │  REST + WebSocket
Backend (FastAPI)
  ├─ api/            endpoints: health, hardware, models, generate, projects
  ├─ core/
  │   ├─ hardware.py     GPU/VRAM profiling → profile (eco/balanced/sweetspot)
  │   ├─ model_manager.py download + list GGUF (flat or nested)
  │   ├─ llama_runner.py  llama-server lifecycle + completion
  │   ├─ sand3d_exec.py   Sand3D venv execution (isolated)
  │   ├─ param_parser.py  parse LLM output → parametric spec
  │   └─ pipeline.py      orchestrator + auto-repair loop
  └─ config.py        paths (models_dir, runtime_dir, projects_dir)
```

## Data flow

1. `hardware.py` profiles the GPU and selects a model profile.
2. `model_manager.py` ensures the GGUF is present under `models_dir`.
3. `llama_runner.py` starts `llama-server` and asks the Dust model for a parametric spec.
4. `param_parser.py` normalizes the spec into typed parameters.
5. `sand3d_exec.py` runs Sand3D to produce the mesh; `pipeline.py` retries on failure.
6. Frontend renders the mesh (R3F) and exposes export + parametric sliders.

## State

Frontend state lives in a Zustand store (`appStore`): language, wizard completion, hardware
profile, active model, current project. i18n is hot-switched via `i18n.changeLanguage`.