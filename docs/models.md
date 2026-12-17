# Models

SandForge Studio uses **Dust** GGUF weights (text→parametric spec) and **Sand3D** for
image/mesh generation. Weights are not redistributed; download from upstream.

## Recommended quants

| Profile | Model | Quant | ~Size | Use |
|---|---|---|---|---|
| eco | dust-research-v1-2b | Q4_K_M | ~1.5 GB | low VRAM / CPU |
| balanced | dust-research-v1-4b | Q4_K_M | ~2.5 GB | 6–8 GB VRAM |
| sweetspot | dust-research-v1-9b | Q4_K_M | ~5.7 GB | 8+ GB VRAM |

## Placement

Set `MODELS_DIR` (default `models/`) and place GGUF files there, flat or nested
(`<id>/<quant>.gguf`). `list_models` scans both layouts. On this machine the directory is
`M:\ComfyUI_windows_portable\ComfyUI\models\unet`.

## Upstream sources

- 2B: `mradermacher/dust-research-v1-2b-GGUF`
- 4B: `prithivMLmods/dust-research-v1-4b-GGUF`
- 9B: `mradermacher/dust-research-v1-9b-GGUF`

Model weights carry their own licenses; see `THIRD_PARTY_LICENSES.md`.