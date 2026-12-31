"""Headless end-to-end generation test: Dust LLM -> Sand3D -> GLB.

Exercises the real sequential pipeline without the FastAPI layer:
  1. start llama-server with a Dust GGUF (text-only, no mmproj)
  2. generate Sand3D Python code from a prompt
  3. shut down llama-server (frees VRAM before Sand3D)
  4. execute the code in the isolated sand3d venv -> GLB
  5. verify the GLB exists

Usage:
  python scripts/test_generation.py --model 2b --prompt "..."
"""
import argparse
import os
import re
import subprocess
import sys
import time
from pathlib import Path

import httpx

ROOT = Path(__file__).resolve().parent.parent
MODELS = Path(os.environ.get("MODELS_DIR", str(ROOT / "models")))
LLAMA_BIN = ROOT / "runtime" / "llama-server" / "llama-server.exe"
SAND3D_PY = ROOT / "runtime" / "sand3d-venv" / "Scripts" / "python.exe"
PORT = 8089


def find_model(tag: str) -> Path:
    hits = sorted(MODELS.glob(f"dust-research-v1-{tag}*.gguf"))
    if not hits:
        raise SystemExit(f"no model matching dust-research-v1-{tag}*.gguf in {MODELS}")
    return hits[0]


def extract_code(text: str) -> str:
    m = re.search(r"```(?:python)?\s*\n(.*?)```", text, re.S)
    return (m.group(1) if m else text).strip()


def ensure_export(code: str, out_name: str) -> str:
    """Append an export call if the generated code doesn't already export."""
    if "export" in code:
        return code
    names = re.findall(r"^([A-Za-z_]\w*)\s*=", code, re.M)
    var = names[-1] if names else "cube"
    alias = "s3d" if re.search(r"as\s+s3d", code) else ("sd" if re.search(r"as\s+sd", code) else "sand3d")
    return code + f"\n\n{alias}.export({var}, {out_name!r})\n"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default="2b", help="model tag: 2b / 4b / 9b")
    ap.add_argument("--prompt", default="Create a cube 1x1x1 and export it to model.glb")
    ap.add_argument("--out", default="runtime/test_gen")
    args = ap.parse_args()

    model = find_model(args.model)
    out = ROOT / args.out
    out.mkdir(parents=True, exist_ok=True)
    print(f"[model]   {model.name}")

    # 1. start llama-server (text-only: no mmproj -> VRAM saver)
    proc = subprocess.Popen(
        [str(LLAMA_BIN), "-m", str(model), "--port", str(PORT), "--host", "127.0.0.1",
         "-ngl", "99", "--jinja", "-c", "4096", "--parallel", "1"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    for i in range(90):
        try:
            if httpx.get(f"http://127.0.0.1:{PORT}/health", timeout=2).status_code == 200:
                print(f"[llama]   ready in {i}s")
                break
        except Exception:
            pass
        time.sleep(1)
    else:
        proc.kill()
        raise SystemExit("llama-server not ready within 90s")

    # 2. generate Sand3D code
    r = httpx.post(
        f"http://127.0.0.1:{PORT}/v1/chat/completions",
        json={"messages": [{"role": "user", "content": args.prompt + " Output only Sand3D Python code."}],
              "max_tokens": 1024, "temperature": 0.2},
        timeout=180,
    )
    content = r.json()["choices"][0]["message"]["content"]
    print("[llama]   output:\n" + content.strip()[:1500])

    # 3. shut down llama-server (free VRAM before Sand3D)
    proc.terminate()
    proc.wait(timeout=15)
    print("[llama]   shut down, VRAM freed")

    # 4. execute in isolated sand3d venv
    code = ensure_export(extract_code(content), "model.glb")
    code_file = out / "gen.py"
    code_file.write_text(code)
    res = subprocess.run([str(SAND3D_PY), str(code_file)], capture_output=True,
                         text=True, timeout=120, cwd=str(out))
    glb = out / "model.glb"

    # 5. verify
    if res.returncode == 0 and glb.exists():
        print(f"[sand3d]  OK -> {glb} ({glb.stat().st_size} bytes)")
        sys.exit(0)
    print(f"[sand3d]  FAILED rc={res.returncode}")
    print((res.stderr or res.stdout)[-1500:])
    sys.exit(1)


if __name__ == "__main__":
    main()