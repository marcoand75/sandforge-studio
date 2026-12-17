from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    host: str = "127.0.0.1"
    port: int = 8000
    # Default model location on this machine; override via MODELS_DIR env.
    models_dir: str = r"M:\ComfyUI_windows_portable\ComfyUI\models\unet"
    runtime_dir: str = "runtime"
    projects_dir: str = "projects"
    llama_port: int = 8089

settings = Settings()