from typing import Optional
from app.core.llama_runner import LlamaRunner
from app.core.sand3d_exec import Sand3DExecutor, ExecutionResult


class AutoRepair:
    def __init__(self, max_retries: int = 2):
        self.max_retries = max_retries
        self.llama_runner = LlamaRunner()
        self.sand3d_executor = Sand3DExecutor()
    
    def attempt_repair(self, code: str, error: str) -> Optional[str]:
        """Attempt to repair Sand3D code based on error."""
        for attempt in range(self.max_retries):
            # Placeholder: would call LLM with error + code
            # For now, return None (no repair)
            pass
        return None
    
    def execute_with_repair(self, code: str) -> ExecutionResult:
        """Execute code with auto-repair on failure."""
        result = self.sand3d_executor.execute(code)
        
        if not result.success:
            repaired_code = self.attempt_repair(code, result.stderr)
            if repaired_code:
                return self.sand3d_executor.execute(repaired_code)
        
        return result