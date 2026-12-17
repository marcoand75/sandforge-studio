import json
from pathlib import Path

from fastapi import APIRouter

from app.core.config import settings

router = APIRouter()


@router.get("/projects")
def list_projects():
    root = Path(settings.projects_dir)
    out = []
    if root.exists():
        for d in sorted(root.iterdir(), reverse=True):
            meta = d / "meta.json"
            if not d.is_dir() or not meta.exists():
                continue
            try:
                data = json.loads(meta.read_text(encoding="utf-8"))
            except json.JSONDecodeError:
                continue
            out.append({"id": d.name, **data})
    return out