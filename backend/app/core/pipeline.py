import ast
import json
import re
import time
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Optional

from app.core.config import settings
from app.core.hardware import detect_hardware
from app.core.image_utils import normalize_image_data_url
from app.core.llama_runner import LlamaRunner
from app.core.sand3d_exec import Sand3DExecutor
from app.core.param_parser import extract_params


SYSTEM_PROMPT = (
    "You are a Sand3D code generator. Respond with ONLY valid Python code. "
    "CRITICAL RULES - VIOLATION = FAILURE:\n"
    "1. FIRST LINE MUST BE: import sand3d as s3d\n"
    "2. Define top-level dimension variables (numbers, color tuples, booleans)\n"
    "3. Every s3d call that returns an object MUST be assigned to a variable\n"
    "4. Boolean ops (cut/blend/dent/join) CONSUME inputs and return NEW object — ASSIGN IT\n"
    "   WRONG: s3d.join(a, b)\n"
    "   RIGHT: result = s3d.join(a, s3d.copy(b))\n"
    "5. CONSTRUCTORS (box, cylinder, cone, sphere, extrude, loft, revolve, spline, at, transform, fillet, chamfer, material, wire) take NUMBERS ONLY — NEVER use s3d.copy() on their arguments\n"
    "   WRONG: s3d.box(\"cube\", s3d.copy(W), s3d.copy(D), s3d.copy(H))\n"
    "   RIGHT: s3d.box(\"cube\", W, D, H)\n"
    "6. LAST LINE MUST BE: s3d.export(<result_variable>, 'model.glb')\n"
    "7. Example:\n"
    "import sand3d as s3d\n"
    "W = 20; D = 20; H = 20\n"
    "body = s3d.box(\"body\", W, D, H)\n"
    "leg = s3d.cylinder(\"leg\", 5, H)\n"
    "result = s3d.join(body, s3d.copy(leg))\n"
    "s3d.export(result, \"model.glb\")\n"
    "No explanations, no markdown fences, no extra text. Pure Python only."
)
REPAIR_PROMPT = (
    "Fix this Sand3D Python code so it runs without errors. Respond with ONLY "
    "the corrected Python code.\n\nCurrent code:\n{code}\n\nError:\n{error}"
)

# Official Dust input contract (model card): fixed system message, then a JSON
# header; images ride as multimodal parts, text replaces the image lines.
DUST_SYSTEM = "You are a Sandflow 3D model."
DUST_HEADER = json.dumps(
    {"task": "generate", "lang": "sand3d", "version": "1.x.x", "form": "flat", "joints": False},
    separators=(",", ":"),
)
# 4B ignores the header form for photos; reinforce in natural language.
FLAT_HINT = (
    "Form: flat — one program of top-level variables and s3d calls, ending with "
    "s3d.export(model, 'model.glb'); no function definitions."
)


def find_mmproj(tag: str) -> Optional[Path]:
    """Vision projector GGUF for a Dust tag, when present in the models dir."""
    hits = sorted(Path(settings.models_dir).glob(f"*{tag}*mmproj*.gguf"))
    if not hits:
        hits = sorted(Path(settings.models_dir).glob("*mmproj*.gguf"))
    return hits[0] if hits else None


@dataclass
class PipelineStage:
    name: str
    status: str  # running | complete | failed
    progress: float = 0.0


DEFAULT_CONTEXT_SIZE = 16384
DEFAULT_N_GPU_LAYERS = 99
DEFAULT_MAX_TOKENS = 15000
DEFAULT_TEMPERATURE = 0.0
DEFAULT_TOP_P = 1.0
DEFAULT_TOP_K = 40
DEFAULT_REPEAT_PENALTY = 1.05


@dataclass
class GenerationJob:
    id: str
    prompt: str
    model_tag: str
    images: list = field(default_factory=list)
    status: str = "queued"  # queued | running | complete | failed
    stages: list = field(default_factory=list)
    code: Optional[str] = None
    params: list = field(default_factory=list)
    glb_url: Optional[str] = None
    error: Optional[str] = None
    truncated: bool = False
    # LLM sampling
    temperature: Optional[float] = None
    max_tokens: Optional[int] = None
    top_p: Optional[float] = None
    top_k: Optional[int] = None
    repeat_penalty: Optional[float] = None
    seed: Optional[int] = None
    # Dust contract
    form: Optional[str] = None
    joints: Optional[bool] = None
    bbox: Optional[dict] = None
    largest_dimension: Optional[float] = None
    # Model runtime
    n_gpu_layers: Optional[int] = None
    context_size: Optional[int] = None
    use_mmproj: Optional[bool] = None


JOBS: dict = {}


def _extract_code(text: str) -> str:
    m = re.search(r"```(?:python)?\s*\n(.*?)```", text, re.S)
    return (m.group(1) if m else text).strip()


def _fix_boolean_consumption(code: str) -> str:
    """Fix Sand3D boolean consumption safely: wrap 2nd+ direct variable args of boolean ops.

    Constructors take numbers/objects and must NOT have s3d.copy() around numeric literals or variables.
    """
    code = re.sub(r's3d\.copy\(\s*(\d+(?:\.\d+)?)\s*\)', r'\1', code)

    constructor_ops = [
        'box', 'cylinder', 'cone', 'sphere', 'extrude', 'loft', 'revolve',
        'spline', 'at', 'transform', 'fillet', 'chamfer', 'material', 'wire',
    ]
    for op in constructor_ops:
        while True:
            new_code = re.sub(
                rf'(s3d\.{op}\s*\([^)]*)s3d\.copy\(\s*([A-Za-z_]\w*)\s*\)',
                r'\1\2',
                code,
            )
            if new_code == code:
                break
            code = new_code

    bool_ops = ('cut', 'blend', 'dent', 'join')

    class _Sand3DFixRewriter(ast.NodeTransformer):
        def _wrap_copy(self, alias: str, node: ast.expr) -> ast.Call:
            return ast.Call(
                func=ast.Attribute(
                    value=ast.Name(id=alias, ctx=ast.Load()),
                    attr='copy',
                    ctx=ast.Load(),
                ),
                args=[node],
                keywords=[],
            )

        def visit_Assign(self, node: ast.Assign):
            self.generic_visit(node)
            # Fix: twin = s3d.transform(panel, ...) / twin = s3d.at(panel, ...)
            # In Sand3D, at() and transform() mutate in-place and return the SAME pointer.
            # When assigned to a different variable name, wrap the 1st Name arg in s3d.copy()
            # so subsequent s3d.group(..., panel, twin) doesn't fail with "passed 2 times".
            if (
                len(node.targets) == 1
                and isinstance(node.targets[0], ast.Name)
                and isinstance(node.value, ast.Call)
                and isinstance(node.value.func, ast.Attribute)
                and node.value.func.attr in ('transform', 'at')
                and isinstance(node.value.func.value, ast.Name)
                and node.value.func.value.id in ('s3d', 'sd', 'sand3d')
                and len(node.value.args) >= 1
                and isinstance(node.value.args[0], ast.Name)
                and node.value.args[0].id != node.targets[0].id
                and not any(kw.arg == 'on' for kw in node.value.keywords)
            ):
                node.value.args[0] = self._wrap_copy(node.value.func.value.id, node.value.args[0])
            return node

        def visit_Call(self, node: ast.Call):
            self.generic_visit(node)
            if (
                isinstance(node.func, ast.Attribute)
                and node.func.attr in bool_ops
                and isinstance(node.func.value, ast.Name)
                and node.func.value.id in ('s3d', 'sd', 'sand3d')
                and len(node.args) >= 2
            ):
                new_args = [node.args[0]]
                for arg in node.args[1:]:
                    if isinstance(arg, ast.Name):
                        new_args.append(self._wrap_copy(node.func.value.id, arg))
                    else:
                        new_args.append(arg)
                node.args = new_args
            return node

    try:
        tree = ast.parse(code)
    except SyntaxError:
        return code

    # Only rewrite via AST when a boolean call has a bare Name tool arg
    # OR an aliased transform/at call mutates another variable in-place
    changed = False
    for node in ast.walk(tree):
        if (
            isinstance(node, ast.Call)
            and isinstance(node.func, ast.Attribute)
            and node.func.attr in bool_ops
            and isinstance(node.func.value, ast.Name)
            and node.func.value.id in ('s3d', 'sd', 'sand3d')
            and any(isinstance(a, ast.Name) for a in node.args[1:])
        ):
            changed = True
            break
        if (
            isinstance(node, ast.Assign)
            and len(node.targets) == 1
            and isinstance(node.targets[0], ast.Name)
            and isinstance(node.value, ast.Call)
            and isinstance(node.value.func, ast.Attribute)
            and node.value.func.attr in ('transform', 'at')
            and isinstance(node.value.func.value, ast.Name)
            and node.value.func.value.id in ('s3d', 'sd', 'sand3d')
            and len(node.value.args) >= 1
            and isinstance(node.value.args[0], ast.Name)
            and node.value.args[0].id != node.targets[0].id
            and not any(kw.arg == 'on' for kw in node.value.keywords)
        ):
            changed = True
            break

    if not changed:
        return code

    new_tree = _Sand3DFixRewriter().visit(tree)
    ast.fix_missing_locations(new_tree)
    return ast.unparse(new_tree)


def _detect_s3d_alias(code: str) -> str:
    if re.search(r"\bas\s+s3d\b", code):
        return "s3d"
    if re.search(r"\bas\s+sd\b", code):
        return "sd"
    return "sand3d"


def _ensure_export(code: str) -> str:
    """Guarantee top-level s3d.export(..., 'model.glb') without ever corrupting indented code."""
    code = _fix_boolean_consumption(code)
    alias = _detect_s3d_alias(code)

    try:
        tree = ast.parse(code)
    except SyntaxError:
        # Leave unparseable code intact so the real SyntaxError surfaces cleanly
        return code

    # If code already calls .export(...), leave it alone
    for node in ast.walk(tree):
        if (
            isinstance(node, ast.Call)
            and isinstance(node.func, ast.Attribute)
            and node.func.attr == "export"
        ):
            return code

    bool_ops = {"cut", "blend", "dent", "join"}
    assembly_ops = {"assembly", "union", "group"}
    s3d_ops = {
        "box", "cylinder", "cone", "sphere", "extrude", "loft", "revolve",
        "spline", "at", "transform", "fillet", "chamfer", "material", "wire",
        "assembly", "union", "group", "cut", "blend", "dent", "join",
    }

    last_bool_result: Optional[str] = None
    last_assembly_result: Optional[str] = None
    last_simple_assign: Optional[str] = None
    last_top_s3d_expr: Optional[ast.Expr] = None
    top_defs: list[ast.FunctionDef] = []

    # STRICTLY inspect top-level statements ONLY (never lines inside def functions!)
    for stmt in tree.body:
        if isinstance(stmt, ast.FunctionDef):
            top_defs.append(stmt)
        elif isinstance(stmt, ast.Assign) and len(stmt.targets) == 1 and isinstance(stmt.targets[0], ast.Name):
            var = stmt.targets[0].id
            val = stmt.value
            if isinstance(val, ast.Call) and isinstance(val.func, ast.Attribute):
                op = val.func.attr
                if op in bool_ops:
                    last_bool_result = var
                elif op in assembly_ops:
                    last_assembly_result = var
                elif op != "grid":
                    last_simple_assign = var
            else:
                # Ignore simple numeric/string/list config constants unless nothing else exists
                if isinstance(val, ast.Call):
                    last_simple_assign = var
        elif isinstance(stmt, ast.Expr) and isinstance(stmt.value, ast.Call):
            call = stmt.value
            if isinstance(call.func, ast.Attribute) and call.func.attr in s3d_ops:
                last_top_s3d_expr = stmt

    export_var = last_bool_result or last_assembly_result or last_simple_assign
    if export_var:
        return code + f"\n\n{alias}.export({export_var}, 'model.glb')\n"

    # Dust "parts" form: call the entry-point top-level function (first callable 0-arg def)
    if top_defs:
        for fn in top_defs:
            num_required = len(fn.args.args) - len(fn.args.defaults)
            if num_required <= 0:
                return code + f"\n\n__model = {fn.name}()\n{alias}.export(__model, 'model.glb')\n"
        return code

    # Standalone top-level s3d.* expression (flat form without assignment)
    if last_top_s3d_expr is not None:
        lines = code.split("\n")
        start_idx = last_top_s3d_expr.lineno - 1
        end_idx = (last_top_s3d_expr.end_lineno or last_top_s3d_expr.lineno) - 1
        lines[start_idx] = f"__model = {lines[start_idx]}"
        # Ensure we didn't touch anything indented
        if end_idx >= start_idx:
            return "\n".join(lines) + f"\n\n{alias}.export(__model, 'model.glb')\n"

    return code + f"\n\n{alias}.export(model, 'model.glb')\n"


class Pipeline:
    def __init__(self):
        self.runner = LlamaRunner(runtime_dir=settings.runtime_dir, port=settings.llama_port)
        self.executor = Sand3DExecutor(runtime_dir=settings.runtime_dir)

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

        # Normalize reference images to official Dust vision spec (white bg, mult of 32, <= 512^2)
        if job.images:
            normalized = []
            for img_url in job.images:
                norm_url, _, _ = normalize_image_data_url(img_url)
                normalized.append(norm_url)
            job.images = normalized

        # Determine if mmproj is needed for this specific job
        mmproj = find_mmproj(job.model_tag)
        need_mmproj = bool(job.images) or (job.use_mmproj is True)
        if need_mmproj and mmproj is None:
            raise FileNotFoundError(f"no mmproj for '{job.model_tag}' in {settings.models_dir}")

        target_ctx = job.context_size if job.context_size is not None else DEFAULT_CONTEXT_SIZE
        target_ngl = job.n_gpu_layers if job.n_gpu_layers is not None else DEFAULT_N_GPU_LAYERS

        runner = self.runner
        need_reload = (
            not runner.running
            or getattr(runner, "_current_model_tag", None) != job.model_tag
            or getattr(runner, "_has_mmproj", False) != need_mmproj
            or getattr(runner, "_context_size", None) != target_ctx
            or getattr(runner, "_n_gpu_layers", None) != target_ngl
        )

        if need_reload:
            if runner.running:
                self.runner.shutdown()

            base_args = self._llama_start_args(job)
            if need_mmproj and mmproj is not None:
                base_args.extend(["--mmproj", str(mmproj)])

            self.runner.start_with_args(base_args)
            self.runner._has_mmproj = need_mmproj
            self.runner._current_model_tag = job.model_tag
            self.runner._context_size = target_ctx
            self.runner._n_gpu_layers = target_ngl

        self._done(job, "preflight")

    def _resolve_model(self, tag: str) -> Path:
        hits = sorted(
            p for p in Path(settings.models_dir).glob(f"dust-research-v1-{tag}*.gguf")
            if "mmproj" not in p.name.lower()  # projectors are never the main model
        )
        if not hits:
            raise FileNotFoundError(f"no Dust model '{tag}' in {settings.models_dir}")
        return hits[0]

    def _llama_start_args(self, job: GenerationJob) -> list:
        """Build llama-server CLI args from job parameters."""
        model = self._resolve_model(job.model_tag)
        n_gpu_layers = job.n_gpu_layers if job.n_gpu_layers is not None else DEFAULT_N_GPU_LAYERS
        context_size = job.context_size if job.context_size is not None else DEFAULT_CONTEXT_SIZE
        return [
            str(self.runner.binary_path),
            "-m", str(model),
            "--port", str(self.runner.port),
            "--host", "127.0.0.1",
            "--jinja",
            "--parallel", "1",
            "-ngl", str(n_gpu_layers),
            "-c", str(context_size),
        ]

    def _generate_code(self, job: GenerationJob, temperature: Optional[float] = None, max_tokens: Optional[int] = None, error_hint: Optional[str] = None) -> tuple[str, Optional[str]]:
        """One Dust completion under the official contract (images ride as parts)."""
        temp = temperature if temperature is not None else (job.temperature if job.temperature is not None else DEFAULT_TEMPERATURE)
        max_tok = max_tokens if max_tokens is not None else (job.max_tokens if job.max_tokens is not None else DEFAULT_MAX_TOKENS)
        form = job.form if job.form in ("flat", "parts") else "flat"

        header_dict = {
            "task": "generate",
            "lang": "sand3d",
            "version": "1.x.x",
            "form": form,
            "joints": job.joints if job.joints is not None else False,
        }
        if job.bbox:
            header_dict["bbox"] = job.bbox
        if job.largest_dimension:
            header_dict["largest_dimension"] = job.largest_dimension
        header = json.dumps(header_dict, separators=(",", ":"))

        top_p = job.top_p if job.top_p is not None else DEFAULT_TOP_P
        top_k = job.top_k if job.top_k is not None else DEFAULT_TOP_K
        repeat_penalty = job.repeat_penalty if job.repeat_penalty is not None else DEFAULT_REPEAT_PENALTY
        seed = job.seed if job.seed is not None else -1

        parts = [header]
        if job.prompt.strip():
            parts.append(job.prompt.strip())
        if form == "flat":
            parts.append(FLAT_HINT)
        if error_hint:
            parts.append(f"PREVIOUS ERROR (fix this):\n{error_hint[-1500:]}")

        raw, finish_reason = self.runner.complete_with_meta(
            system=DUST_SYSTEM,
            user="\n\n".join(parts),
            images=job.images,
            max_tokens=max_tok,
            temperature=temp,
            top_p=top_p,
            top_k=top_k,
            repeat_penalty=repeat_penalty,
            seed=seed,
        )
        return _extract_code(raw), finish_reason

    def _generate(self, job: GenerationJob):
        self._stage(job, "generate")
        code, finish_reason = self._generate_code(job)
        job.code = code
        job.truncated = finish_reason == "length"
        if job.truncated:
            max_tok = job.max_tokens if job.max_tokens is not None else DEFAULT_MAX_TOKENS
            raise RuntimeError(
                f"Output truncated at max_tokens ({max_tok}). Increase Max Tokens (recommended: 15000) and Context Size (16384), then retry."
            )
        self._done(job, "generate")

    def _execute(self, job: GenerationJob):
        self._stage(job, "execute_sand3d")
        project = Path(settings.projects_dir) / job.id
        project.mkdir(parents=True, exist_ok=True)
        (project / "gen.py").write_text(job.code or "", encoding="utf-8")

        code = _ensure_export(job.code or "")
        result = self.executor.execute(code, project, expected_glb=project / "model.glb")
        # Dust emits EOS on out-of-distribution "fix this code" prompts; repair is an
        # in-distribution resample of the same contract at higher temperature + error hint.
        attempts = 0
        while not result.success and attempts < 2:
            attempts += 1
            self._stage(job, f"repair_{attempts}")
            retry_job = GenerationJob(
                id=job.id, prompt=job.prompt, model_tag=job.model_tag,
                images=job.images, form="flat", joints=False,
                bbox=job.bbox, largest_dimension=job.largest_dimension,
                temperature=0.3 + 0.2 * attempts,
                max_tokens=job.max_tokens if job.max_tokens is not None else DEFAULT_MAX_TOKENS,
                top_p=job.top_p, top_k=job.top_k,
                repeat_penalty=job.repeat_penalty, seed=job.seed,
                n_gpu_layers=job.n_gpu_layers, context_size=job.context_size,
                use_mmproj=job.use_mmproj,
            )
            mmproj = find_mmproj(job.model_tag) if (job.images or job.use_mmproj) else None
            base_args = self._llama_start_args(retry_job)
            if mmproj is not None:
                base_args.extend(["--mmproj", str(mmproj)])
            self.runner.start_with_args(base_args)
            self.runner._has_mmproj = mmproj is not None
            self.runner._current_model_tag = job.model_tag
            self.runner._context_size = retry_job.context_size if retry_job.context_size is not None else DEFAULT_CONTEXT_SIZE
            self.runner._n_gpu_layers = retry_job.n_gpu_layers if retry_job.n_gpu_layers is not None else DEFAULT_N_GPU_LAYERS

            raw_code, finish_reason = self._generate_code(retry_job, error_hint=result.stderr)
            self.runner.shutdown()
            if finish_reason == "length":
                job.code = raw_code
                job.truncated = True
                raise RuntimeError(
                    f"Repair output truncated at max_tokens ({retry_job.max_tokens}). Increase Max Tokens (recommended: 15000) and Context Size (16384)."
                )
            code = _ensure_export(raw_code)
            (project / "gen.py").write_text(code, encoding="utf-8")
            result = self.executor.execute(code, project, expected_glb=project / "model.glb")
            if result.success:
                self._done(job, f"repair_{attempts}")

        if not result.success:
            raise RuntimeError(result.stderr[-1500:] or "Sand3D execution failed")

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