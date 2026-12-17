from fastapi import APIRouter
from pathlib import Path

router = APIRouter()

@router.post("/export/{project_id}")
async def export_project(project_id: str, format: str = "glb"):
    """Export project in different formats."""
    # Placeholder: would call Sand3D with --format
    return {"status": "exported", "format": format}