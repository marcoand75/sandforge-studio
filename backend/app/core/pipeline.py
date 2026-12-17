from dataclasses import dataclass
from typing import Optional
from app.core.hardware import detect_hardware
from app.core.llama_runner import LlamaRunner
from app.core.sand3d_exec import Sand3DExecutor
from app.core.param_parser import extract_params


@dataclass
class PipelineStage:
    name: str
    status: str
    progress: float


class Pipeline:
    def __init__(self):
        self.stages: list[PipelineStage] = []
        self.llama_runner = LlamaRunner()
        self.sand3d_executor = Sand3DExecutor()
    
    def run(self, prompt: str, images: Optional[list] = None):
        """Run sequential pipeline: preflight -> generate -> shutdown -> execute."""
        self.stages = []
        
        # Stage 1: Preflight
        self._add_stage("preflight", "running", 0.0)
        profile = detect_hardware()
        self._update_stage("preflight", "complete", 1.0)
        
        # Stage 2: Generate code
        self._add_stage("generate", "running", 0.0)
        # Placeholder: would call llama_runner.generate_completion
        code = "# Generated Sand3D code placeholder"
        self._update_stage("generate", "complete", 1.0)
        
        # Stage 3: Shutdown llama (critical: free VRAM)
        self._add_stage("shutdown_llama", "running", 0.0)
        self.llama_runner.shutdown()
        self._update_stage("shutdown_llama", "complete", 1.0)
        
        # Stage 4: Execute Sand3D
        self._add_stage("execute_sand3d", "running", 0.0)
        result = self.sand3d_executor.execute(code)
        self._update_stage("execute_sand3d", "complete" if result.success else "failed", 1.0)
        
        # Stage 5: Extract params
        self._add_stage("extract_params", "running", 0.0)
        params = extract_params(code)
        self._update_stage("extract_params", "complete", 1.0)
    
    def _add_stage(self, name: str, status: str, progress: float):
        self.stages.append(PipelineStage(name, status, progress))
    
    def _update_stage(self, name: str, status: str, progress: float):
        for stage in self.stages:
            if stage.name == name:
                stage.status = status
                stage.progress = progress
                break