import socket
import subprocess
import time
from pathlib import Path
from typing import Optional

import httpx


def free_port(preferred: int, tries: int = 20) -> int:
    """First bindable port: preferred, then +1..+tries, then OS-ephemeral."""
    for offset in range(tries):
        candidate = preferred + offset
        with socket.socket() as s:
            try:
                s.bind(("127.0.0.1", candidate))
                return candidate
            except OSError:
                continue
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class LlamaRunner:
    """Manages the llama-server subprocess and chat completions."""

    def __init__(self, runtime_dir: str = "runtime", port: int = 8089):
        self.runtime_dir = Path(runtime_dir)
        self.port = free_port(port)
        self.process: Optional[subprocess.Popen] = None
        self.binary_path = self.runtime_dir / "llama-server" / "llama-server.exe"
        self._current_model_tag: Optional[str] = None
        self._has_mmproj: bool = False
        self._context_size: Optional[int] = None
        self._n_gpu_layers: Optional[int] = None

    @property
    def running(self) -> bool:
        return self.process is not None and self.process.poll() is None

    def start(
        self,
        model_path: str,
        with_mmproj: bool = False,
        mmproj_path: Optional[str] = None,
        context_size: int = 16384,
        n_gpu_layers: int = 99,
        timeout: int = 90,
    ):
        """Start llama-server. mmproj only when images are provided (VRAM saver)."""
        args = [
            str(self.binary_path),
            "-m", model_path,
            "--port", str(self.port),
            "--host", "127.0.0.1",
            "-ngl", str(n_gpu_layers),
            "--jinja",
            "-c", str(context_size),
            "--parallel", "1",
        ]
        if with_mmproj and mmproj_path:
            args.extend(["--mmproj", mmproj_path])
        self._has_mmproj = bool(with_mmproj and mmproj_path)
        self._context_size = context_size
        self._n_gpu_layers = n_gpu_layers
        # Keep server stderr for diagnostics (OOM, bind errors); trimmed by size in practice.
        self._log = open(self.runtime_dir / "llama-server.log", "ab")
        self.process = subprocess.Popen(args, stdout=subprocess.DEVNULL, stderr=self._log)
        self._wait_for_ready(timeout)

    def start_with_args(self, args: list, timeout: int = 90):
        """Start llama-server with fully custom arguments."""
        # Keep server stderr for diagnostics
        self._log = open(self.runtime_dir / "llama-server.log", "ab")
        self.process = subprocess.Popen(args, stdout=subprocess.DEVNULL, stderr=self._log)
        self._wait_for_ready(timeout)

    def _wait_for_ready(self, timeout: int):
        start = time.time()
        while time.time() - start < timeout:
            if self.process is not None and self.process.poll() is not None:
                raise RuntimeError("llama-server exited during startup")
            try:
                if httpx.get(f"http://127.0.0.1:{self.port}/health", timeout=1.0).status_code == 200:
                    return
            except Exception:
                pass
            time.sleep(0.5)
        self.shutdown()
        raise TimeoutError(f"llama-server not ready within {timeout}s")

    def complete_with_meta(
        self,
        system: str,
        user: str,
        max_tokens: int = 15000,
        temperature: float = 0.0,
        timeout: float = 600,
        images: Optional[list[str]] = None,
        top_p: float = 1.0,
        top_k: int = 40,
        repeat_penalty: float = 1.05,
        seed: int = -1,
    ) -> tuple[str, Optional[str]]:
        """Blocking chat completion returning (content, finish_reason)."""
        content: object = user
        if images:
            content = [{"type": "text", "text": user}] + [
                {"type": "image_url", "image_url": {"url": u}} for u in images
            ]
        payload: dict = {
            "messages": [{"role": "system", "content": system}, {"role": "user", "content": content}],
            "max_tokens": max_tokens,
            "temperature": temperature,
            "top_p": top_p,
            "top_k": top_k,
            "repeat_penalty": repeat_penalty,
        }
        if seed != -1:
            payload["seed"] = seed
        with httpx.Client(timeout=timeout) as client:
            r = client.post(
                f"http://127.0.0.1:{self.port}/v1/chat/completions",
                json=payload,
            )
            r.raise_for_status()
            choice = r.json()["choices"][0]
            return choice["message"]["content"] or "", choice.get("finish_reason")

    def complete(self, system: str, user: str, max_tokens: int = 15000, temperature: float = 0.0, timeout: float = 600, images: Optional[list[str]] = None, top_p: float = 1.0, top_k: int = 40, repeat_penalty: float = 1.05, seed: int = -1) -> str:
        """Blocking chat completion; the server must be running.

        images: data URLs, sent as multimodal parts; requires --mmproj at start.
        """
        text, _ = self.complete_with_meta(
            system=system,
            user=user,
            max_tokens=max_tokens,
            temperature=temperature,
            timeout=timeout,
            images=images,
            top_p=top_p,
            top_k=top_k,
            repeat_penalty=repeat_penalty,
            seed=seed,
        )
        return text

    def shutdown(self):
        """Graceful shutdown; frees VRAM. Safe to call when not running."""
        if self.process:
            self.process.terminate()
            try:
                self.process.wait(timeout=10)
            except subprocess.TimeoutExpired:
                self.process.kill()
            self.process = None
        if getattr(self, "_log", None):
            self._log.close()
            self._log = None
        self._current_model_tag = None
        self._has_mmproj = False
        self._context_size = None
        self._n_gpu_layers = None