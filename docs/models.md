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

## Image input (vision)

Dust is image-text-to-text: up to 4 reference images (one photo, turntable
views, a reference sheet, or four mesh views) or text alone. Image input needs
the matching **mmproj** vision projector next to the GGUF in `MODELS_DIR`:

| Model | mmproj file | Repo |
|---|---|---|
| 2b | `dust-research-v1-2b.mmproj-Q8_0.gguf` | `mradermacher/dust-research-v1-2b-GGUF` |
| 4b | `dust-research-v1-4b.mmproj-q8_0.gguf` | `prithivMLmods/dust-research-v1-4b-GGUF` |
| 9b | `dust-research-v1-9b.mmproj-Q8_0.gguf` | `mradermacher/dust-research-v1-9b-GGUF` |

The app starts llama-server with `--mmproj` only when images are attached (VRAM
saver) and sends them as OpenAI multimodal parts. Image generation follows the
official Dust contract: fixed system message plus a JSON header
(`task/lang/version/form/joints`, `form:"flat"`), then the images and optional
text. The frontend pre-flattens uploads on white, ≤512² with sides in multiples
of 32, per the model card.