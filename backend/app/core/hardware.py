import platform
import shutil
import subprocess
from dataclasses import dataclass
from typing import Literal

try:
    import GPUtil
except ImportError:
    GPUtil = None

try:
    import psutil
except ImportError:
    psutil = None


@dataclass
class HardwareProfile:
    name: Literal["eco", "balanced", "sweetspot", "quality", "studio"]
    recommended_model: str
    recommended_mmproj: str
    vram_estimate_gb: float
    quantization: str
    gpu_name: str
    vram_total_gb: float
    vram_free_gb: float
    system_ram_gb: float
    disk_free_gb: float


def detect_hardware() -> HardwareProfile:
    """Detect hardware and return recommended profile."""
    gpu_name = "Unknown"
    vram_total = 0.0
    vram_free = 0.0
    
    if GPUtil:
        try:
            gpus = GPUtil.getGPUs()
            if gpus:
                gpu = gpus[0]
                gpu_name = gpu.name
                vram_total = gpu.memoryTotal / 1024  # MB to GB
                vram_free = gpu.memoryFree / 1024
        except Exception:
            pass
    
    system_ram = 0.0
    if psutil:
        try:
            system_ram = psutil.virtual_memory().total / (1024**3)
        except Exception:
            pass
    
    disk_free = 0.0
    try:
        total, used, free = shutil.disk_usage("/")
        disk_free = free / (1024**3)
    except Exception:
        pass
    
    # Profile selection based on VRAM
    if vram_total >= 16:
        profile = HardwareProfile(
            name="studio",
            recommended_model="mradermacher/dust-research-v1-9b-GGUF",
            recommended_mmproj="mradermacher/dust-research-v1-9b-GGUF/mmproj-Q8_0",
            vram_estimate_gb=12.0,
            quantization="BF16",
            gpu_name=gpu_name,
            vram_total_gb=vram_total,
            vram_free_gb=vram_free,
            system_ram_gb=system_ram,
            disk_free_gb=disk_free
        )
    elif vram_total >= 12:
        profile = HardwareProfile(
            name="quality",
            recommended_model="mradermacher/dust-research-v1-9b-GGUF",
            recommended_mmproj="mradermacher/dust-research-v1-9b-GGUF/mmproj-Q8_0",
            vram_estimate_gb=8.0,
            quantization="Q8_0",
            gpu_name=gpu_name,
            vram_total_gb=vram_total,
            vram_free_gb=vram_free,
            system_ram_gb=system_ram,
            disk_free_gb=disk_free
        )
    elif vram_total >= 8:
        profile = HardwareProfile(
            name="sweetspot",
            recommended_model="mradermacher/dust-research-v1-9b-GGUF",
            recommended_mmproj="mradermacher/dust-research-v1-9b-GGUF/mmproj-Q8_0",
            vram_estimate_gb=5.5,
            quantization="Q4_K_M",
            gpu_name=gpu_name,
            vram_total_gb=vram_total,
            vram_free_gb=vram_free,
            system_ram_gb=system_ram,
            disk_free_gb=disk_free
        )
    elif vram_total >= 6:
        profile = HardwareProfile(
            name="balanced",
            recommended_model="prithivMLmods/dust-research-v1-4b-GGUF",
            recommended_mmproj="prithivMLmods/dust-research-v1-4b-GGUF/mmproj-Q8_0",
            vram_estimate_gb=3.5,
            quantization="Q4_K_M",
            gpu_name=gpu_name,
            vram_total_gb=vram_total,
            vram_free_gb=vram_free,
            system_ram_gb=system_ram,
            disk_free_gb=disk_free
        )
    else:
        profile = HardwareProfile(
            name="eco",
            recommended_model="mradermacher/dust-research-v1-2b-GGUF",
            recommended_mmproj="mradermacher/dust-research-v1-2b-GGUF/mmproj-Q8_0",
            vram_estimate_gb=2.0,
            quantization="Q4_K_M",
            gpu_name=gpu_name,
            vram_total_gb=vram_total,
            vram_free_gb=vram_free,
            system_ram_gb=system_ram,
            disk_free_gb=disk_free
        )
    
    return profile