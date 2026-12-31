import platform
import sys
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, Response

from app.api import generate, hardware, projects
from app.core.config import ROOT, PROFILE_TAGS, settings
from app.core.hardware import detect_hardware

VERSION_FILE = ROOT / "VERSION"
APP_VERSION = VERSION_FILE.read_text(encoding="utf-8").strip() if VERSION_FILE.is_file() else "0.2.0"

app = FastAPI(title="SandForge Studio API", version=APP_VERSION)

app.include_router(hardware.router, prefix="/api")
app.include_router(generate.router, prefix="/api")
app.include_router(projects.router, prefix="/api")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health():
    return {"status": "ok", "version": APP_VERSION}


@app.get("/api/version")
async def version():
    return {"version": APP_VERSION, "name": "SandForge Studio"}


@app.get("/api/diagnostics")
async def diagnostics():
    hw = detect_hardware()
    runtime = Path(settings.runtime_dir)
    llama_bin = runtime / "llama-server" / "llama-server.exe"
    if not llama_bin.exists():
        llama_bin = runtime / "llama-server" / "llama-server"
    sand3d_py = runtime / "sand3d-venv" / "Scripts" / "python.exe"
    if not sand3d_py.exists():
        sand3d_py = runtime / "sand3d-venv" / "bin" / "python"
    models = generate.list_dust_models()
    projects_dir = Path(settings.projects_dir)
    project_count = 0
    if projects_dir.is_dir():
        project_count = sum(1 for d in projects_dir.iterdir() if d.is_dir() and (d / "meta.json").is_file())

    return {
        "version": APP_VERSION,
        "python": sys.version.split()[0],
        "platform": platform.platform(),
        "gpu_name": hw.gpu_name,
        "vram_gb": round(hw.vram_total_gb, 1),
        "vram_free_gb": round(hw.vram_free_gb, 1),
        "system_ram_gb": round(hw.system_ram_gb, 1),
        "disk_free_gb": round(hw.disk_free_gb, 1),
        "profile": hw.name,
        "recommended_model": PROFILE_TAGS.get(hw.name, "4b"),
        "models_dir": str(settings.models_dir),
        "models_count": len(models),
        "mmproj_count": sum(1 for m in models if m.get("has_mmproj")),
        "llama_server_ready": llama_bin.is_file(),
        "sand3d_venv_ready": sand3d_py.is_file(),
        "projects_count": project_count,
        "model_loaded": generate._pipeline.runner.running,
    }


SPLASH_HTML = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>SandForge Studio</title>
<style>
html,body{margin:0;height:100%;background:#0B0E14;color:#E2E8F0;display:flex;
align-items:center;justify-content:center;font-family:system-ui,sans-serif}
.box{text-align:center}
.logo{width:72px;height:72px;margin:0 auto 16px}
.t{font-size:20px;font-weight:700}
.s{margin-top:8px;color:#94A3B8;font-size:14px}
</style></head>
<body><div class="box">
<svg class="logo" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0B0E14"/>
<polygon points="32,10 52,21 32,32 12,21" fill="#F59E0B"/>
<polygon points="12,21 32,32 32,54 12,43" fill="#1E293B"/>
<polygon points="32,32 52,21 52,43 32,54" fill="#22D3EE" opacity="0.85"/></svg>
<div class="t">SandForge Studio</div><div class="s">Starting&hellip;</div>
</div></body></html>"""


@app.get("/splash", response_class=HTMLResponse)
async def splash():
    return SPLASH_HTML


WEB_ROOT = Path(__file__).resolve().parents[2] / "apps" / "web"


@app.get("/favicon.ico", include_in_schema=False)
async def favicon():
    icon_path = WEB_ROOT / "public" / "icon.svg"
    if not icon_path.is_file():
        return Response(status_code=204)
    return Response(content=icon_path.read_bytes(), media_type="image/svg+xml")


# Desktop mode serves the built frontend from the backend: one process, one HTTP origin.
# Mount last so API and splash routes keep priority.
if (WEB_ROOT / "dist").is_dir():
    from fastapi.staticfiles import StaticFiles

    app.mount("/", StaticFiles(directory=str(WEB_ROOT / "dist"), html=True), name="web")
