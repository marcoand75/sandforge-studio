from typing import Optional

from app.core.llama_runner import LlamaRunner

REPAIR_SYSTEM = (
    "The Sand3D Python code below failed to run.\n"
    "Error output:\n{error}\n\n"
    "Sand3D guard errors state the fix explicitly (e.g. 'pass s3d.copy(...) to "
    "cut instead'); apply it exactly. Reply with ONLY the corrected Python code."
)


class AutoRepair:
    """Asks the LLM to fix failing Sand3D code. The caller owns the llama
    lifecycle (start before, shutdown after) so VRAM is freed between steps."""

    def __init__(self, runner: LlamaRunner, max_retries: int = 2):
        self.runner = runner
        self.max_retries = max_retries
        self.last_error: Optional[str] = None

    def attempt(self, code: str, error: str) -> Optional[str]:
        """Return corrected code, or None when every repair attempt fails."""
        system = REPAIR_SYSTEM.format(error=error[-1500:])
        for temp in (0.2, 0.5):
            try:
                fixed = self.runner.complete(system=system, user=code, max_tokens=2048, temperature=temp)
            except Exception as exc:
                self.last_error = f"{type(exc).__name__}: {exc}"
                continue
            if fixed.strip():
                return fixed.strip()
        self.last_error = self.last_error or "empty completion"
        return None