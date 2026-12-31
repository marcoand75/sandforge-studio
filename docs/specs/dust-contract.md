# Dust Research v1 Contract Specification

Reference summary of the input/output contract implemented in SandForge Studio for `dust-research-v1` (`2B`, `4B`, `9B`).

## 1. Chat Prompt Structure

- **System message**: `You are a Sandflow 3D model.`
- **User message**: JSON header line followed by prompt text (and optional multimodal image parts).

```json
{"task":"generate","lang":"sand3d","version":"1.x.x","form":"flat","joints":false}
```

Optional header fields:
- `bbox`: `{"min":[x,y,z],"max":[x,y,z]}`
- `largest_dimension`: number (mm)

## 2. Vision Preprocessing (`image_utils.py` & `Dropzone.tsx`)

1. Convert input image to `RGBA` and composite onto solid white (`#FFFFFF`) RGB background.
2. Round width and height to multiples of `32` (minimum `32`).
3. If `width * height > 512 * 512`, downscale proportionally so total area is `<= 262,144 px` using `LANCZOS` resampling.
4. Accept up to **4** reference images per generation.

## 3. Recommended Inference Settings

| Parameter | Recommended Value | Rationale |
|---|---|---|
| `temperature` | `0.0` (greedy) | Maximizes valid Python/Sand3D syntax |
| `max_tokens` | `15000` | Prevents mid-script truncation on complex models |
| `context_size` | `16384` | Fits prompt + vision tokens + long scripts |
| `top_p` | `1.0` | Official default |
| `repeat_penalty` | `1.05` | Gentle loop guard without distorting code tokens |
| `finish_reason` | Check `"length"` | Surface truncation immediately instead of compiling partial code |

## 4. Sand3D Safety Post-Processing

- **AST export injection** (`_ensure_export`): Never alters indented lines inside `def` blocks; injects `__model = <entry>()` + `s3d.export(__model, 'model.glb')` for `parts` mode.
- **AST copy injection** (`_fix_boolean_consumption`): Wraps 2nd+ positional `Name` arguments to `cut/blend/dent/join` and aliased `at/transform` assignments (`y = s3d.transform(x, ...)` where `y != x`).
