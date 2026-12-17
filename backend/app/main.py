from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, Response
from app.api import hardware, generate, projects

app = FastAPI(title="SandForge Studio API", version="0.1.0")

app.include_router(hardware.router, prefix="/api")
app.include_router(generate.router, prefix="/api")
app.include_router(projects.router, prefix="/api")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
async def health():
    return {"status": "ok"}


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
    return Response(content=(WEB_ROOT / "public" / "icon.svg").read_bytes(), media_type="image/svg+xml")


# Desktop mode serves the built frontend from the backend: one process, one HTTP origin.
# Mount last so API and splash routes keep priority.
if (WEB_ROOT / "dist").is_dir():
    from fastapi.staticfiles import StaticFiles

    app.mount("/", StaticFiles(directory=str(WEB_ROOT / "dist"), html=True), name="web")