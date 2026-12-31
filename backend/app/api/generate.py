import re
import threading
import uuid
from dataclasses import asdict
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel

from app.core.config import settings, PROFILE_TAGS
from app.core.hardware import detect_hardware
from app.core.pipeline import (
    DEFAULT_CONTEXT_SIZE,
    DEFAULT_N_GPU_LAYERS,
    JOBS,
    GenerationJob,
    Pipeline,
    find_mmproj,
)

router = APIRouter()
_pipeline = Pipeline()


def recommended_tag() -> str:
    try:
        return PROFILE_TAGS.get(detect_hardware().name, "4b")
    except Exception:
        return "4b"


class GenerateRequest(BaseModel):
    prompt: str
    model: Optional[str] = None  # tag like "2b"; default = first available
    images: Optional[list[str]] = None  # data URLs, up to 4 (Dust vision input)
    # LLM sampling
    temperature: Optional[float] = None
    max_tokens: Optional[int] = None
    top_p: Optional[float] = None
    top_k: Optional[int] = None
    repeat_penalty: Optional[float] = None
    seed: Optional[int] = None
    # Dust contract
    form: Optional[str] = None  # "flat" | "parts"
    joints: Optional[bool] = None
    bbox: Optional[dict] = None  # {"min":[x,y,z],"max":[x,y,z]}
    largest_dimension: Optional[float] = None
    # Model runtime
    n_gpu_layers: Optional[int] = None
    context_size: Optional[int] = None
    use_mmproj: Optional[bool] = None


class ModelLoadRequest(BaseModel):
    model: Optional[str] = None
    use_mmproj: Optional[bool] = None
    n_gpu_layers: Optional[int] = None
    context_size: Optional[int] = None


def list_dust_models() -> list:
    models_dir = Path(settings.models_dir)
    rec = recommended_tag()
    out = []
    for f in sorted(models_dir.glob("dust-research-v1-*.gguf")):
        if "mmproj" in f.name.lower():
            continue  # vision projector, not a language model
        m = re.match(r"dust-research-v1-(\d+b)", f.name, re.I)
        tag = m.group(1).lower() if m else f.stem
        out.append({
            "tag": tag,
            "name": f.name,
            "size_mb": round(f.stat().st_size / 1048576, 1),
            "recommended": tag == rec,
            "has_mmproj": find_mmproj(tag) is not None,
        })
    return out


@router.post("/generate")
def generate(req: GenerateRequest):
    prompt = req.prompt.strip()
    if not prompt and not req.images:
        raise HTTPException(422, "prompt or at least one image is required")
    if any(j.status in ("queued", "running") for j in JOBS.values()):
        raise HTTPException(409, "a generation is already running")
    models = list_dust_models()
    if not models:
        raise HTTPException(409, "no Dust models found; download one first")
    tag = req.model if req.model and any(m["tag"] == req.model for m in models) else models[0]["tag"]
    images = req.images or []
    if images:
        if len(images) > 4:
            raise HTTPException(422, "at most 4 reference images")
        for u in images:
            if not u.startswith("data:image/"):
                raise HTTPException(422, "images must be data: URLs")
        if find_mmproj(tag) is None:
            raise HTTPException(409, f"no vision projector (mmproj) for '{tag}' in {settings.models_dir}")
    elif req.use_mmproj is True and find_mmproj(tag) is None:
        raise HTTPException(409, f"no vision projector (mmproj) for '{tag}' in {settings.models_dir}")
    job = GenerationJob(
        id=uuid.uuid4().hex[:12],
        prompt=prompt,
        model_tag=tag,
        images=images,
        # LLM sampling
        temperature=req.temperature,
        max_tokens=req.max_tokens,
        top_p=req.top_p,
        top_k=req.top_k,
        repeat_penalty=req.repeat_penalty,
        seed=req.seed,
        # Dust contract
        form=req.form,
        joints=req.joints,
        bbox=req.bbox,
        largest_dimension=req.largest_dimension,
        # Model runtime
        n_gpu_layers=req.n_gpu_layers,
        context_size=req.context_size,
        use_mmproj=req.use_mmproj,
    )
    JOBS[job.id] = job
    threading.Thread(target=_pipeline.run, args=(job,), daemon=True).start()
    return {"job_id": job.id}


@router.get("/jobs/{job_id}")
def get_job(job_id: str):
    job = JOBS.get(job_id)
    if job is None:
        raise HTTPException(404, "unknown job")
    data = asdict(job)
    data.pop("images", None)  # keep polls small: base64 blobs stay server-side
    return data


@router.get("/models")
def get_models():
    return list_dust_models()


@router.get("/model/status")
def model_status():
    """Current model loading status."""
    runner = _pipeline.runner
    return {
        "loaded": runner.running,
        "model_tag": getattr(runner, "_current_model_tag", None) if runner.running else None,
        "has_mmproj": getattr(runner, "_has_mmproj", False) if runner.running else False,
        "context_size": getattr(runner, "_context_size", None) if runner.running else None,
        "n_gpu_layers": getattr(runner, "_n_gpu_layers", None) if runner.running else None,
        "port": runner.port if runner.running else None,
    }


@router.post("/model/load")
def model_load(req: ModelLoadRequest):
    """Preload a model into VRAM (start llama-server without generating)."""
    models = list_dust_models()
    if not models:
        raise HTTPException(409, "no Dust models found")
    tag = req.model if req.model and any(m["tag"] == req.model for m in models) else models[0]["tag"]

    runner = _pipeline.runner
    mmproj = find_mmproj(tag)
    if req.use_mmproj is False:
        want_mmproj = False
    else:
        want_mmproj = mmproj is not None
        if req.use_mmproj is True and not want_mmproj:
            raise HTTPException(409, f"no vision projector (mmproj) for '{tag}' in {settings.models_dir}")

    target_ctx = req.context_size if req.context_size is not None else DEFAULT_CONTEXT_SIZE
    target_ngl = req.n_gpu_layers if req.n_gpu_layers is not None else DEFAULT_N_GPU_LAYERS

    if (
        runner.running
        and getattr(runner, "_current_model_tag", None) == tag
        and getattr(runner, "_has_mmproj", False) == want_mmproj
        and getattr(runner, "_context_size", None) == target_ctx
        and getattr(runner, "_n_gpu_layers", None) == target_ngl
    ):
        return {
            "status": "already_loaded",
            "model_tag": tag,
            "has_mmproj": want_mmproj,
            "context_size": target_ctx,
            "n_gpu_layers": target_ngl,
        }

    if runner.running:
        runner.shutdown()

    base_args = _pipeline._llama_start_args(GenerationJob(
        id="", prompt="", model_tag=tag,
        n_gpu_layers=target_ngl,
        context_size=target_ctx,
    ))
    if want_mmproj and mmproj is not None:
        base_args.extend(["--mmproj", str(mmproj)])

    runner.start_with_args(base_args)
    runner._current_model_tag = tag
    runner._has_mmproj = want_mmproj
    runner._context_size = target_ctx
    runner._n_gpu_layers = target_ngl
    return {
        "status": "loaded",
        "model_tag": tag,
        "has_mmproj": want_mmproj,
        "context_size": target_ctx,
        "n_gpu_layers": target_ngl,
    }


@router.post("/model/unload")
def model_unload():
    """Unload model from VRAM (shutdown llama-server)."""
    runner = _pipeline.runner
    if not runner.running:
        return {"status": "already_unloaded"}
    runner.shutdown()
    return {"status": "unloaded"}


_FILES = {
    "gen.py": "text/x-python",
    "model.glb": "model/gltf-binary",
    "meta.json": "application/json",
}


@router.get("/projects/{project_id}/files/{filename}")
def project_file(project_id: str, filename: str):
    if filename not in _FILES:
        raise HTTPException(400, "unsupported file")
    root = Path(settings.projects_dir).resolve()
    proj_dir = (root / project_id).resolve()
    if proj_dir.parent != root or not project_id or "/" in project_id or "\\" in project_id:
        raise HTTPException(400, "invalid project id")
    path = proj_dir / filename
    if not path.is_file():
        raise HTTPException(404, "file not found")
    return FileResponse(path, media_type=_FILES[filename])