import os
import socket
import subprocess
import sys
import time
from pathlib import Path


def pick_port(preferred: int, tries: int = 20) -> int:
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


def wait_http(url: str, timeout: float) -> bool:
    import httpx
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            if httpx.get(url, timeout=1).status_code < 500:
                return True
        except Exception:
            pass
        time.sleep(0.5)
    return False


def main():
    root = Path(__file__).resolve().parents[2]
    api_port = pick_port(8000)
    web_port = pick_port(5173)

    backend = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", str(api_port)],
        cwd=str(root / "backend"),
    )
    if not wait_http(f"http://127.0.0.1:{api_port}/api/health", 30):
        print("backend failed to start")
        backend.terminate()
        sys.exit(1)

    env = {**os.environ, "SF_API_PORT": str(api_port)}
    frontend = subprocess.Popen(
        ["npm", "run", "dev", "--", "--port", str(web_port), "--strictPort"],
        cwd=str(root / "apps" / "web"),
        shell=True,
        env=env,
    )
    if not wait_http(f"http://127.0.0.1:{web_port}", 60):
        print("frontend failed to start")
        frontend.terminate()
        backend.terminate()
        sys.exit(1)

    url = f"http://127.0.0.1:{web_port}"
    try:
        import webview
    except ImportError:
        webview = None
    if webview:
        webview.create_window("SandForge Studio", url, width=1400, height=900)
        webview.start()
    else:
        import webbrowser
        webbrowser.open(url)
        print("pywebview not installed: opened in default browser. Ctrl+C to stop.")
        try:
            backend.wait()
        except KeyboardInterrupt:
            pass

    backend.terminate()
    frontend.terminate()


if __name__ == "__main__":
    main()