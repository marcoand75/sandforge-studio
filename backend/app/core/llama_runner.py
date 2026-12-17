import subprocess
import time
from pathlib import Path
from typing import AsyncIterator, Optional

try:
    import httpx
except ImportError:
    httpx = None


class LlamaRunner:
    def __init__(self, runtime_dir: str = "runtime", port: int = 8089):
        self.runtime_dir = Path(runtime_dir)
        self.port = port
        self.process: Optional[subprocess.Popen] = None
        self.binary_path = self.runtime_dir / "llama-server" / "llama-server.exe"
    
    def start(self, model_path: str, with_mmproj: bool = False, mmproj_path: Optional[str] = None):
        """Start llama-server subprocess."""
        args = [
            str(self.binary_path),
            "-m", model_path,
            "--port", str(self.port),
            "--host", "127.0.0.1",
            "-ngl", "99",
            "--jinja",
            "-c", "4096",
            "--parallel", "1"
        ]
        
        if with_mmproj and mmproj_path:
            args.extend(["--mmproj", mmproj_path])
        
        self.process = subprocess.Popen(
            args,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        
        # Wait for server to be ready
        self._wait_for_ready()
    
    def _wait_for_ready(self, timeout: int = 30):
        """Wait for llama-server to be ready."""
        start = time.time()
        while time.time() - start < timeout:
            try:
                if httpx:
                    with httpx.Client() as client:
                        resp = client.get(f"http://127.0.0.1:{self.port}/health", timeout=1.0)
                        if resp.status_code == 200:
                            return
            except Exception:
                pass
            time.sleep(0.5)
        
        raise TimeoutError("llama-server failed to start within timeout")
    
    def shutdown(self):
        """Gracefully shutdown llama-server."""
        if self.process:
            self.process.terminate()
            try:
                self.process.wait(timeout=10)
            except subprocess.TimeoutExpired:
                self.process.kill()
            self.process = None
    
    async def generate_completion(self, prompt: str, images: Optional[list] = None) -> AsyncIterator[str]:
        """Generate completion from llama-server."""
        if not httpx:
            raise RuntimeError("httpx not installed")
        
        messages = [{"role": "user", "content": prompt}]
        
        async with httpx.AsyncClient() as client:
            async with client.stream(
                "POST",
                f"http://127.0.0.1:{self.port}/v1/completions",
                json={
                    "prompt": prompt,
                    "stream": True,
                    "max_tokens": 2048
                },
                timeout=120.0
            ) as response:
                async for line in response.aiter_lines():
                    if line.startswith("data: "):
                        data = line[6:]
                        if data == "[DONE]":
                            break
                        try:
                            import json
                            chunk = json.loads(data)
                            token = chunk["choices"][0]["text"]
                            yield token
                        except Exception:
                            pass