from fastapi import APIRouter
from app.core.hardware import detect_hardware

router = APIRouter()

@router.get("/hardware")
async def get_hardware():
    profile = detect_hardware()
    return {
        "profile": profile.name,
        "recommended_model": profile.recommended_model,
        "vram_estimate_gb": profile.vram_estimate_gb
    }