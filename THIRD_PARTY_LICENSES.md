# Third-Party Licenses & Notices

SandForge Studio bundles and depends on the following third-party components.
Each retains its own license; SandForge Studio's own code is MIT (see `LICENSE`).

## Runtime & Engine

| Component | License | Source |
|---|---|---|
| llama.cpp (llama-server) | MIT | https://github.com/ggerganov/llama.cpp |
| Dust models (GGUF weights) | See upstream repo | https://huggingface.co/mradermacher / prithivMLmods |
| Sand3D (image→3D) | See upstream | https://sand3d.org |

## Backend (Python)

| Component | License |
|---|---|
| FastAPI | MIT |
| uvicorn | BSD-3-Clause |
| pydantic / pydantic-settings | MIT |
| huggingface_hub | Apache-2.0 |
| Pillow | MIT-CMU |

## Frontend (TypeScript)

| Component | License |
|---|---|
| React / React DOM | MIT |
| Three.js | MIT |
| @react-three/fiber, @react-three/drei | MIT |
| Zustand | MIT |
| i18next / react-i18next | MIT |
| Tailwind CSS | MIT |
| lucide-react | ISC |
| Vite / Vitest | MIT |

## Notes

- Model weights are NOT redistributed with this repository; users download them
  from the upstream HuggingFace repositories under the respective model licenses.
- llama.cpp is downloaded at setup time from the official GitHub releases (MIT).
- Sand3D is installed into a separate venv at setup time; check its upstream terms.