import json
import re
import time
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Optional

from app.core.config import settings
from app.core.hardware import detect_hardware
from app.core.llama_runner import LlamaRunner
from app.core.sand3d_exec import Sand3DExecutor
from app.core.param_parser import extract_params
from app.core.auto_repair import AutoRepair


SYSTEM_PROMPT = (
    "You are a Sand3D code generator. Respond with ONLY valid Python code "
    "using the sand3d library (import sand3d as s3d). Define top-level "
    "dimension variables, build the model, then export it. Always start with "
    "'import sand3d as s3d'.\n"
    "Boolean ops (cut/blend/dent) CONSUME their inputs and return a new "
    "object: export that result, never an input. Example:\n"
    "body = s3d.box(\"body\", W, D, H)\n"
    "tool = s3d.cylinder(\"tool\", dia, H * 3)\n"
    "result = s3d.cut(body, tool)\n"
    "s3d.export(result, \"model.glb\")\n"
    "No explanations, no markdown fences."
)
REPAIR_PROMPT = (
    "Fix this Sand3D Python code so it runs without errors. Respond with ONLY "
    "the corrected Python code.\n\nCurrent code:\n{code}\n\nError:\n{error}"
)


@dataclass
class PipelineStage:
    name: str
    status: str  # running | complete | failed
    progress: float = 0.0


@dataclass
class GenerationJob:
    id: str
    prompt: str
    model_tag: str
    status: str = "queued"  # queued | running | complete | failed
    stages: list = field(default_factory=list)
    code: Optional[str] = None
    params: list = field(default_factory=list)
    glb_url: Optional[str] = None
    error: Optional[str] = None


JOBS: dict = {}


def _extract_code(text: str) -> str:
    m = re.search(r"```(?:python)?\s*\n(.*?)```", text, re.S)
    return (m.group(1) if m else text).strip()


def _ensure_export(code: str) -> str:
    if "export" in code:
        return code
    names = re.findall(r"^([A-Za-z_]\w*)\s*=", code, re.M)
    var = names[-1] if names else "model"
    alias = "s3d" if re.search(r"as\s+s3d", code) else ("sd" if re.search(r"as\s+sd", code) else "sand3d")
    return code + f"\n\n{alias}.export({var}, 'model.glb')\n"


class Pipeline:
    def __init__(self):
        self.runner = LlamaRunner(runtime_dir=settings.runtime_dir, port=settings.llama_port)
        self.executor = Sand3DExecutor(runtime_dir=settings.runtime_dir)
        self.repair = AutoRepair(self.runner)

    def _stage(self, job: GenerationJob, name: str):
        job.stages.append(PipelineStage(name, "running"))

    def _done(self, job: GenerationJob, name: str):
        for s in job.stages:
            if s.name == name:
                s.status = "complete"
                s.progress = 1.0

    def run(self, job: GenerationJob):
        job.status = "running"
        try:
            self._preflight(job)
            self._generate(job)
            self.runner.shutdown()          # CRITICAL: free VRAM before Sand3D
            self._execute(job)
            self._params(job)
            self._save_project(job)
            job.status = "complete"
        except Exception as exc:  # surface to UI via job.error
            job.status = "failed"
            job.error = str(exc)
            for s in job.stages:
                if s.status == "running":
                    s.status = "failed"
        finally:
            self.runner.shutdown()

    def _preflight(self, job: GenerationJob):
        self._stage(job, "preflight")
        detect_hardware()
        model = self._resolve_model(job.model_tag)
        self.runner.start(str(model))  # text-only: no mmproj (VRAM saver)
        self._done(job, "preflight")

    def _resolve_model(self, tag: str) -> Path:
        hits = sorted(Path(settings.models_dir).glob(f"dust-research-v1-{tag}*.gguf"))
        if not hits:
            raise FileNotFoundError(f"no Dust model '{tag}' in {settings.models_dir}")
        return hits[0]

    def _generate(self, job: GenerationJob):
        self._stage(job, "generate")
        raw = self.runner.complete(system=SYSTEM_PROMPT, user=job.prompt)
        code = _extract_code(raw)
        job.code = code
        self._done(job, "generate")

    def _execute(self, job: GenerationJob):
        self._stage(job, "execute_sand3d")
        project = Path(settings.projects_dir) / job.id
        project.mkdir(parents=True, exist_ok=True)
        (project / "gen.py").write_text(job.code or "", encoding="utf-8")

        code = _ensure_export(job.code or "")
        result = self.executor.execute(code, project, expected_glb=project / "model.glb")
        attempts = 0
        while not result.success and attempts < self.repair.max_retries:
            attempts += 1
            self._stage(job, f"repair_{attempts}")
            self.runner.start(str(self._resolve_model(job.model_tag)))
            fixed = self.repair.attempt(code, result.stderr)
            self.runner.shutdown()
            if not fixed:
                continue
            code = _ensure_export(_extract_code(fixed))
            (project / "gen.py").write_text(code, encoding="utf-8")
            result = self.executor.execute(code, project, expected_glb=project / "model.glb")

        if not result.success:
            detail = result.stderr[-1500:] or "Sand3D execution failed"
            if self.repair.last_error:
                detail += f"\nrepair error: {self.repair.last_error}"
            raise RuntimeError(detail)

        job.code = code
        job.glb_url = f"/api/projects/{job.id}/files/model.glb"
        self._done(job, "execute_sand3d")

    def _params(self, job: GenerationJob):
        self._stage(job, "params")
        job.params = [asdict(p) for p in extract_params(job.code or "")]
        self._done(job, "params")

    def _save_project(self, job: GenerationJob):
        self._stage(job, "save_project")
        project = Path(settings.projects_dir) / job.id
        meta = {
            "prompt": job.prompt,
            "model": job.model_tag,
            "created": time.strftime("%Y-%m-%dT%H:%M:%S"),
            "params": job.params,
        }
        (project / "meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
        self._done(job, "save_project")