# Troubleshooting

## Output stops mid-script (truncated code)
- Switch to the **Official (Dust)** preset in **Settings** (`max_tokens=15000`, `context_size=16384`, `temperature=0.0`).
- Verify your VRAM supports `16384` context; if you hit OOM, lower `context_size` to `8192` or switch from `9B` to `4B`.

## Image input disabled / "no mmproj" warning
- Ensure a matching `*mmproj*.gguf` file exists in `MODELS_DIR` alongside the Dust model weights.
- Click **Refresh** in **Help & Diagnostics** to verify `mmproj_count > 0`.

## Sand3D compilation fails with `passed 2 times`
- Sand3D mutates objects in-place on `at()` / `transform()`. SandForge Studio automatically wraps aliased transforms with `s3d.copy()` via AST post-processing.
- Restart the backend after updating so the latest `pipeline.py` is loaded.

## Blank 3D viewer after generation
- Check the **Library** tab to confirm `model.glb` was saved.
- On WebView2 desktop mode, `start_studio.py` disables GPU compositing (`--disable-gpu`) to avoid blank canvas issues on some drivers. Try opening `http://127.0.0.1:8000` in Chrome/Edge if needed.

## Backend cannot find models
- Check `MODELS_DIR` in your `.env` file or environment variables.
- Models must match `dust-research-v1-*.gguf` (excluding `*mmproj*`).
