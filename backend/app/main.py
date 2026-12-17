from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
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