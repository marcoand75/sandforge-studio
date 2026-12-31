from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# Repo root: .../sandforge-studio (parents[3] of backend/app/core/config.py)
ROOT = Path(__file__).resolve().parents[3]


# Profile to model tag mapping
PROFILE_TAGS = {
    "eco": "2b",
    "balanced": "4b",
    "sweetspot": "9b",
    "quality": "9b",
    "studio": "9b",
}


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    host: str = "127.0.0.1"
    port: int = 8000
    # Override via MODELS_DIR env var or local .env file.
    models_dir: str = str(ROOT / "models")
    runtime_dir: str = str(ROOT / "runtime")
    projects_dir: str = str(ROOT / "projects")
    llama_port: int = 8089


settings = Settings()
