import hashlib
import json
from pathlib import Path
from typing import Callable, Optional
from urllib.parse import urlparse

try:
    from huggingface_hub import hf_hub_download, list_repo_files
except ImportError:
    hf_hub_download = None
    list_repo_files = None


class ModelManager:
    def __init__(self, models_dir: str = "models"):
        self.models_dir = Path(models_dir)
        self.models_dir.mkdir(parents=True, exist_ok=True)
        self.manifest_path = self.models_dir / "manifest.json"
    
    def download_model(self, model_id: str, quant: str, progress_callback: Optional[Callable] = None) -> str:
        """Download model from HuggingFace with progress callback."""
        if not hf_hub_download:
            raise RuntimeError("huggingface_hub not installed")
        
        # Determine filename based on quant
        filename = f"{model_id.split('/')[-1]}-{quant}.gguf"
        
        # Download
        local_path = hf_hub_download(
            repo_id=model_id,
            filename=filename,
            local_dir=self.models_dir / model_id,
            local_dir_use_symlinks=False
        )
        
        # Update manifest
        self._update_manifest(model_id, quant, local_path)
        
        return local_path
    
    def download_mmproj(self, model_id: str, quant: str) -> str:
        """Download mmproj file for vision support."""
        if not hf_hub_download:
            raise RuntimeError("huggingface_hub not installed")
        
        filename = f"mmproj-{quant}.gguf"
        
        local_path = hf_hub_download(
            repo_id=model_id,
            filename=filename,
            local_dir=self.models_dir / model_id,
            local_dir_use_symlinks=False
        )
        
        return local_path
    
    def list_models(self) -> list[dict]:
        """List downloaded models."""
        models = []
        for model_dir in self.models_dir.iterdir():
            if model_dir.is_dir() and not model_dir.name.startswith('.'):
                for gguf_file in model_dir.glob("*.gguf"):
                    models.append({
                        "id": model_dir.name,
                        "path": str(gguf_file),
                        "size_mb": gguf_file.stat().st_size / (1024 * 1024)
                    })
        return models
    
    def delete_model(self, model_id: str, quant: str):
        """Delete a downloaded model."""
        model_dir = self.models_dir / model_id
        if model_dir.exists():
            import shutil
            shutil.rmtree(model_dir)
    
    def _update_manifest(self, model_id: str, quant: str, path: str):
        """Update manifest with model info."""
        manifest = {}
        if self.manifest_path.exists():
            with open(self.manifest_path) as f:
                manifest = json.load(f)
        
        key = f"{model_id}:{quant}"
        manifest[key] = {
            "path": path,
            "size": Path(path).stat().st_size
        }
        
        with open(self.manifest_path, 'w') as f:
            json.dump(manifest, f, indent=2)