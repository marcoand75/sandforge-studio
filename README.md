# SandForge Studio

Local-first 3D generation app using Dust models (2B/4B/9B) via llama.cpp and Sand3D. Generate parametric 3D models from text and reference images with zero cloud dependencies.

## Features

- **Local-first**: No cloud APIs, runs entirely on your machine
- **VRAM-aware**: Sequential pipeline unloads LLM before Sand3D execution (8GB VRAM sweet spot)
- **Parametric generation**: Smart sliders for live 3D model adjustments
- **Auto-repair**: Automatic code correction on Sand3D execution errors
- **Multi-format export**: GLB, OBJ, STL, USD, URDF
- **Full i18n**: English and Italian support

## Requirements

- Python 3.11+
- Node.js 18+
- 8GB VRAM recommended (4GB minimum for 2B models)
- Windows/Linux/macOS

## Quick Start

### 1. Setup

```bash
# Clone repository
git clone https://github.com/yourusername/sandforge-studio.git
cd sandforge-studio

# Run setup script
./scripts/setup_dev.sh
```

### 2. Start Studio

```bash
./scripts/start_studio.sh
```

This launches:
- Backend API server (FastAPI)
- Frontend dev server (Vite)
- Desktop wrapper (pywebview)

### 3. Generate Models

1. Complete onboarding wizard (hardware detection, model download)
2. Enter prompt: "a parametric hexagonal bolt M10 x 50mm"
3. Click Generate
4. View 3D model, adjust parameters with sliders
5. Export in your preferred format

## Development

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd apps/web
npm install
npm run dev
```

### Testing

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd apps/web
npm run test
```

## Architecture

- **Backend**: FastAPI + WebSocket (Python)
- **Frontend**: React + Vite + TypeScript + Tailwind CSS
- **3D Rendering**: Three.js + React Three Fiber
- **LLM**: Dust models via llama.cpp
- **3D Generation**: Sand3D in isolated venv

## Documentation

- [Architecture Overview](docs/architecture.md)
- [API Reference](docs/api.md)
- [Model Guide](docs/models.md)

## License

Apache-2.0 - see LICENSE file

## Acknowledgments

- Dust models: [Dust Research](https://dust-research.com)
- Sand3D: [Sand3D](https://sand3d.org)
- llama.cpp: [ggerganov/llama.cpp](https://github.com/ggerganov/llama.cpp)