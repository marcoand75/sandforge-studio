from pathlib import Path

from pydantic_settings import BaseSettings

# Repo root: .../sandforge-studio (parents[3] of backend/app/core/config.py)
ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    host: str = "127.0.0.1"
    port: int = 8000
    # Model weights location on this machine; override via MODELS_DIR env.
    models_dir: str = r"M:\ComfyUI_windows_portable\ComfyUI\models\unet"
    runtime_dir: str = str(ROOT / "runtime")
    projects_dir: str = str(ROOT / "projects")
    llama_port: int = 8089


settings = Settings()