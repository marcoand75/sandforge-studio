import subprocess
import time
import venv
from dataclasses import dataclass
from pathlib import Path
from typing import Optional

try:
    import psutil
except ImportError:
    psutil = None


@dataclass
class ExecutionResult:
    success: bool
    glb_path: Optional[str]
    preview_path: Optional[str]
    stderr: str
    duration_ms: int


class Sand3DExecutor:
    def __init__(self, runtime_dir: str = "runtime"):
        self.runtime_dir = Path(runtime_dir)
        self.venv_path = self.runtime_dir / "sand3d-venv"
    
    def ensure_venv(self):
        """Create isolated venv for Sand3D if not exists."""
        if not self.venv_path.exists():
            venv.create(self.venv_path, with_pip=True)
            pip_path = self.venv_path / "Scripts" / "pip.exe" if self.venv_path.joinpath("Scripts").exists() else self.venv_path / "bin" / "pip"
            subprocess.run([str(pip_path), "install", "sand3d[all]"], check=True)
    
    def execute(self, code: str, timeout: int = 120) -> ExecutionResult:
        """Execute Sand3D code in isolated venv."""
        self.ensure_venv()
        
        # Write code to temp file
        code_file = self.runtime_dir / "temp_code.py"
        code_file.write_text(code)
        
        # Execute in venv
        python_path = self.venv_path / "Scripts" / "python.exe" if self.venv_path.joinpath("Scripts").exists() else self.venv_path / "bin" / "python"
        
        start = time.time()
        try:
            result = subprocess.run(
                [str(python_path), str(code_file)],
                capture_output=True,
                text=True,
                timeout=timeout,
                cwd=str(self.runtime_dir)
            )
            
            duration_ms = int((time.time() - start) * 1000)
            
            if result.returncode == 0:
                # Parse output for GLB path
                glb_path = self._find_glb_output()
                return ExecutionResult(
                    success=True,
                    glb_path=str(glb_path) if glb_path else None,
                    preview_path=None,
                    stderr=result.stderr,
                    duration_ms=duration_ms
                )
            else:
                return ExecutionResult(
                    success=False,
                    glb_path=None,
                    preview_path=None,
                    stderr=result.stderr,
                    duration_ms=duration_ms
                )
        except subprocess.TimeoutExpired:
            return ExecutionResult(
                success=False,
                glb_path=None,
                preview_path=None,
                stderr=f"Execution timed out after {timeout}s",
                duration_ms=timeout * 1000
            )
    
    def _find_glb_output(self) -> Optional[Path]:
        """Find generated GLB file."""
        for glb in self.runtime_dir.glob("*.glb"):
            return glb
        return None