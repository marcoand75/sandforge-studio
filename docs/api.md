# API Reference

Base URL: `http://127.0.0.1:8000`. Interactive docs at `/docs` (Swagger UI).

## Health & Hardware

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | liveness + version |
| GET | `/api/hardware` | GPU/VRAM profile → recommended model profile |

## Models

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/models` | list downloaded GGUF (flat + nested) |
| POST | `/api/models/download` | download a GGUF by repo + quant |
| DELETE | `/api/models/{id}` | remove a model |

## Generation

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/generate` | text (+optional image) → parametric spec → mesh |
| WS | `/ws/generate` | streaming progress for a generation job |

## Projects

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/projects` | list saved projects |
| GET | `/api/projects/{id}` | load a project (spec + mesh path) |

## Export

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/export` | export current mesh to GLB/OBJ/STL |

All responses are JSON. Errors use `{ "detail": "..." }` with an appropriate HTTP status.