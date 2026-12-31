import json
import shutil
from pathlib import Path

from fastapi import APIRouter, HTTPException

from app.core.config import settings

router = APIRouter()


def _safe_project_dir(project_id: str) -> Path:
    root = Path(settings.projects_dir).resolve()
    target = (root / project_id).resolve()
    if target.parent != root or not project_id or "/" in project_id or "\\" in project_id:
        raise HTTPException(400, "invalid project id")
    return target


@router.get("/projects")
def list_projects():
    root = Path(settings.projects_dir)
    out = []
    if root.exists():
        for d in sorted(root.iterdir(), key=lambda p: p.stat().st_mtime, reverse=True):
            meta = d / "meta.json"
            if not d.is_dir() or not meta.exists():
                continue
            try:
                data = json.loads(meta.read_text(encoding="utf-8"))
            except json.JSONDecodeError:
                continue
            has_glb = (d / "model.glb").is_file()
            out.append({
                "id": d.name,
                **data,
                "has_glb": has_glb,
                "glb_url": f"/api/projects/{d.name}/files/model.glb" if has_glb else None,
            })
    return out


@router.get("/projects/{project_id}")
def get_project(project_id: str):
    d = _safe_project_dir(project_id)
    if not d.is_dir():
        raise HTTPException(404, "project not found")
    meta_path = d / "meta.json"
    meta = {}
    if meta_path.is_file():
        try:
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            meta = {}
    code = ""
    gen_py = d / "gen.py"
    if gen_py.is_file():
        code = gen_py.read_text(encoding="utf-8")
    has_glb = (d / "model.glb").is_file()
    return {
        "id": project_id,
        **meta,
        "code": code,
        "has_glb": has_glb,
        "glb_url": f"/api/projects/{project_id}/files/model.glb" if has_glb else None,
    }


@router.delete("/projects/{project_id}")
def delete_project(project_id: str):
    d = _safe_project_dir(project_id)
    if not d.is_dir():
        raise HTTPException(404, "project not found")
    shutil.rmtree(d)
    return {"status": "deleted", "id": project_id}
