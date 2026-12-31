from fastapi import APIRouter
from app.core.config import PROFILE_TAGS
from app.core.hardware import detect_hardware

router = APIRouter()

@router.get("/hardware")
async def get_hardware():
    profile = detect_hardware()
    return {
        "gpu_name": profile.gpu_name,
        "vram_gb": round(profile.vram_total_gb, 1),
        "vram_free_gb": round(profile.vram_free_gb, 1),
        "vram_estimate_gb": profile.vram_estimate_gb,
        "profile": profile.name,
        "recommended_model": PROFILE_TAGS.get(profile.name, "4b"),
        "recommended_model_repo": profile.recommended_model,
    }