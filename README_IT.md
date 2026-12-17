# SandForge Studio

App di generazione 3D local-first che utilizza modelli Dust (2B/4B/9B) tramite llama.cpp e Sand3D. Genera modelli 3D parametrici da testo e immagini di riferimento senza dipendenze cloud.

## Caratteristiche

- **Local-first**: Nessuna API cloud, funziona interamente sulla tua macchina
- **VRAM-aware**: Pipeline sequenziale scarica LLM prima dell'esecuzione Sand3D (punto di forza 8GB VRAM)
- **Generazione parametrica**: Slider intelligenti per aggiustamenti 3D dal vivo
- **Auto-repair**: Correzione automatica del codice su errori di esecuzione Sand3D
- **Export multi-formato**: GLB, OBJ, STL, USD, URDF
- **i18n completa**: Supporto inglese e italiano

## Requisiti

- Python 3.11+
- Node.js 18+
- 8GB VRAM consigliati (4GB minimo per modelli 2B)
- Windows/Linux/macOS

## Avvio Rapido

### 1. Setup

```bash
# Clona il repository
git clone https://github.com/yourusername/sandforge-studio.git
cd sandforge-studio

# Esegui lo script di setup
./scripts/setup_dev.sh
```

### 2. Avvia Studio

```bash
./scripts/start_studio.sh
```

Questo avvia:
- Server API backend (FastAPI)
- Server dev frontend (Vite)
- Wrapper desktop (pywebview)

### 3. Genera Modelli

1. Completa il wizard di onboarding (rilevamento hardware, download modelli)
2. Inserisci prompt: "un bullone esagonale parametrico M10 x 50mm"
3. Clicca Genera
4. Visualizza il modello 3D, regola i parametri con gli slider
5. Esporta nel formato preferito

## Sviluppo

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

### Test

```bash
# Test backend
cd backend
pytest

# Test frontend
cd apps/web
npm run test
```

## Architettura

- **Backend**: FastAPI + WebSocket (Python)
- **Frontend**: React + Vite + TypeScript + Tailwind CSS
- **Rendering 3D**: Three.js + React Three Fiber
- **LLM**: Modelli Dust tramite llama.cpp
- **Generazione 3D**: Sand3D in venv isolato

## Documentazione

- [Panoramica Architettura](docs/architecture.md)
- [Riferimento API](docs/api.md)
- [Guida Modelli](docs/models.md)

## Licenza

Apache-2.0 - vedi file LICENSE

## Ringraziamenti

- Modelli Dust: [Dust Research](https://dust-research.com)
- Sand3D: [Sand3D](https://sand3d.org)
- llama.cpp: [ggerganov/llama.cpp](https://github.com/ggerganov/llama.cpp)