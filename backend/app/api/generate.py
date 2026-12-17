import re
import threading
import uuid
from dataclasses import asdict
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel

from app.core.config import settings
from app.core.pipeline import JOBS, GenerationJob, Pipeline

router = APIRouter()
_pipeline = Pipeline()


class GenerateRequest(BaseModel):
    prompt: str
    model: Optional[str] = None  # tag like "2b"; default = first available


def list_dust_models() -> list:
    models_dir = Path(settings.models_dir)
    out = []
    for f in sorted(models_dir.glob("dust-research-v1-*.gguf")):
        m = re.match(r"dust-research-v1-(\d+b)", f.name, re.I)
        out.append({
            "tag": m.group(1).lower() if m else f.stem,
            "name": f.name,
            "size_mb": round(f.stat().st_size / 1048576, 1),
        })
    return out


@router.post("/generate")
def generate(req: GenerateRequest):
    prompt = req.prompt.strip()
    if not prompt:
        raise HTTPException(422, "prompt is required")
    if any(j.status in ("queued", "running") for j in JOBS.values()):
        raise HTTPException(409, "a generation is already running")
    models = list_dust_models()
    if not models:
        raise HTTPException(409, "no Dust models found; download one first")
    tag = req.model if req.model and any(m["tag"] == req.model for m in models) else models[0]["tag"]
    job = GenerationJob(id=uuid.uuid4().hex[:12], prompt=prompt, model_tag=tag)
    JOBS[job.id] = job
    threading.Thread(target=_pipeline.run, args=(job,), daemon=True).start()
    return {"job_id": job.id}


@router.get("/jobs/{job_id}")
def get_job(job_id: str):
    job = JOBS.get(job_id)
    if job is None:
        raise HTTPException(404, "unknown job")
    return asdict(job)


@router.get("/models")
def get_models():
    return list_dust_models()


_FILES = {
    "gen.py": "text/x-python",
    "model.glb": "model/gltf-binary",
    "meta.json": "application/json",
}


@router.get("/projects/{project_id}/files/{filename}")
def project_file(project_id: str, filename: str):
    if filename not in _FILES:
        raise HTTPException(400, "unsupported file")
    path = Path(settings.projects_dir) / project_id / filename
    if not path.is_file():
        raise HTTPException(404, "file not found")
    return FileResponse(path, media_type=_FILES[filename])