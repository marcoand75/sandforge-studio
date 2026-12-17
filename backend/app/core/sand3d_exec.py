import subprocess
import time
import venv
from dataclasses import dataclass
from pathlib import Path
from typing import Optional


@dataclass
class ExecutionResult:
    success: bool
    glb_path: Optional[str]
    stderr: str
    duration_ms: int


class Sand3DExecutor:
    """Runs generated Sand3D code in the isolated sand3d venv."""

    def __init__(self, runtime_dir: str = "runtime"):
        self.runtime_dir = Path(runtime_dir)
        self.venv_path = self.runtime_dir / "sand3d-venv"

    def _python(self) -> Path:
        win = self.venv_path / "Scripts" / "python.exe"
        return win if win.exists() else self.venv_path / "bin" / "python"

    def ensure_venv(self):
        """Create the isolated venv and install sand3d on first run."""
        if self._python().exists():
            return
        venv.create(self.venv_path, with_pip=True)
        pip = self.venv_path / "Scripts" / "pip.exe"
        if not pip.exists():
            pip = self.venv_path / "bin" / "pip"
        subprocess.run([str(pip), "install", "sand3d[all]"], check=True)

    def execute(self, code: str, workdir: Path, expected_glb: Optional[Path] = None, timeout: int = 120) -> ExecutionResult:
        """Execute code in the venv; success requires exit 0 and the GLB on disk."""
        self.ensure_venv()
        workdir.mkdir(parents=True, exist_ok=True)
        code_file = workdir / "gen.py"
        code_file.write_text(code, encoding="utf-8")

        start = time.time()
        try:
            res = subprocess.run(
                [str(self._python()), str(code_file)],
                capture_output=True, text=True, timeout=timeout, cwd=str(workdir),
            )
        except subprocess.TimeoutExpired:
            return ExecutionResult(False, None, f"Sand3D timed out after {timeout}s", timeout * 1000)

        duration = int((time.time() - start) * 1000)
        glb_ok = expected_glb is None or expected_glb.exists()
        if res.returncode == 0 and glb_ok:
            return ExecutionResult(True, str(expected_glb) if expected_glb else None, res.stderr, duration)

        err = res.stderr or res.stdout
        if res.returncode == 0 and not glb_ok:
            err = "Sand3D ran but produced no GLB output"
        return ExecutionResult(False, None, err[-2000:], duration)