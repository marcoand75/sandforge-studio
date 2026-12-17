from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    host: str = "127.0.0.1"
    port: int = 8000
    models_dir: str = "models"
    runtime_dir: str = "runtime"
    projects_dir: str = "projects"
    llama_port: int = 8089

settings = Settings()