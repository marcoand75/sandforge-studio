# SandForge Studio — Roadmap & Plan

## Completed (`v0.2.0`)
- [x] Official Dust Research v1 defaults (`temperature=0.0`, `max_tokens=15000`, `context_size=16384`)
- [x] Truncation detection via `finish_reason == "length"`
- [x] Backend & frontend Dust image preprocessing (white background, multiples of 32, area ≤ 512²)
- [x] AST-based `_ensure_export()` and `_fix_boolean_consumption()` (including aliased `at()`/`transform()` copy fix)
- [x] Live startup readiness check (auto-skip Wizard when backend + models are ready)
- [x] Preset-driven simplified Settings (`Official`, `Precise CAD`, `Modular Parts`, `Creative`) + quick pills
- [x] Enhanced 3D Viewer toolbar (turntable, sharp edges, grid floor, reset camera, download GLB, ErrorBoundary, live spinner)
- [x] Full Project Library browser (search, open in viewer, download GLB, delete)
- [x] Help & Diagnostics view with live system checks, author credits, licenses, and links
- [x] Bilingual IT/EN UI with clean deduplicated dictionaries
- [x] GitHub Pages static site (`web/`) aligned to `SITE_STANDARD.md` v2.1
- [x] Portable Windows package script + GitHub Actions CI/Pages/Release workflows

## Planned (`v0.3.0+`)
- [ ] Real interactive parametric sliders driving live Sand3D re-compilation
- [ ] Multi-format export (`OBJ`, `STL`) via `bpy` in `sand3d-venv`
- [ ] Iterative conversational code refinement (`/api/chat/refine`)
- [ ] In-app HuggingFace model downloader with progress streaming
- [ ] Automated Playwright UI screenshots for docs & GitHub Pages
