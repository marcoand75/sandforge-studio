# SandForge Studio — User Guide

## 1. Startup & Setup

Launch **SandForge Studio** via `start_studio.bat` (Windows) or `start_studio.sh` (Linux/macOS).
On boot, the app checks `/api/hardware` and `/api/models`:
- If the backend is reachable and at least one Dust GGUF model is found, it opens **Studio** directly.
- Otherwise, it launches the **Setup Wizard** to verify GPU/VRAM and explain where to place your models.

## 2. Models & `MODELS_DIR`

Place Dust GGUF weights (and matching `mmproj` projectors for image-to-3D) inside `models/` or set `MODELS_DIR` in a local `.env` file:

```env
MODELS_DIR=/path/to/your/dust-models
```

Recommended models:
- **2B** — fast, simple primitives (text-to-3D)
- **4B** — balanced quality/speed, CAD & assemblies (text + image)
- **9B** — highest fidelity for complex organic/mechanical geometry (text + image)

## 3. Generating a 3D Model

1. Write a prompt (or click an example chip: **Mug**, **Spur gear**, **Desk lamp**).
2. Optionally drop up to **4 reference images**. They are automatically flattened on a white background, rounded to multiples of 32, and resized to fit within `512 × 512` area.
3. Choose a model (`4B` or `9B` recommended for images) and click **Generate** (or press `Ctrl+Enter`).
4. Watch live stages (`preflight` → `generate` → `execute_sand3d` → `params` → `save_project`) right on the 3D viewport.

## 4. Settings & Presets

Open **Settings** to pick a preset:
- **Official (Dust)**: `T=0.0`, `max_tokens=15000`, `ctx=16384`, `flat` — recommended default.
- **Precise CAD**: `T=0.0`, `seed=42`, `flat` — reproducible output.
- **Modular Parts**: `T=0.1`, `max_tokens=15000`, `parts`, `joints=true`.
- **Creative**: `T=0.5`, `max_tokens=12000`, `flat`.

## 5. 3D Viewer, Library & Diagnostics

- **Viewer toolbar**: Turntable rotation, sharp edges overlay, floor grid, camera reset, and **GLB download**.
- **Code panel**: Copy or download the generated Sand3D Python script (`.py`).
- **Library**: Search, open, download GLB, or delete any saved generation.
- **Help & Diagnostics**: Live status for GPU/VRAM, `MODELS_DIR`, `llama-server`, and `sand3d-venv`, plus author links and credits.
