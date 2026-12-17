from typing import Optional

from app.core.llama_runner import LlamaRunner

REPAIR_SYSTEM = (
    "The Sand3D Python code below failed to run.\n"
    "Error output:\n{error}\n\n"
    "Reply with ONLY the corrected Python code."
)


class AutoRepair:
    """Asks the LLM to fix failing Sand3D code. The caller owns the llama
    lifecycle (start before, shutdown after) so VRAM is freed between steps."""

    def __init__(self, runner: LlamaRunner, max_retries: int = 2):
        self.runner = runner
        self.max_retries = max_retries

    def attempt(self, code: str, error: str) -> Optional[str]:
        """Return corrected code, or None when the repair call fails."""
        try:
            fixed = self.runner.complete(
                system=REPAIR_SYSTEM.format(error=error[-1500:]),
                user=code,
                max_tokens=2048,
            )
            return fixed.strip() or None
        except Exception:
            return None