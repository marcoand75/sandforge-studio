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


def wait_ready(urls: list, timeout: float) -> bool:
    """Poll several URLs until one answers <500 (vite may bind IPv6 or IPv4)."""
    import httpx
    deadline = time.time() + timeout
    while time.time() < deadline:
        for url in urls:
            try:
                if httpx.get(url, timeout=1).status_code < 500:
                    return True
            except Exception:
                pass
        time.sleep(0.5)
    return False


def open_native_window(api_port: int, app_url: str, ready_urls: list) -> None:
    """Splash-first native window: appears instantly, then loads the app when ready.

    storage_path persists localStorage (wizard/language) across launches;
    background_color avoids a white flash."""
    import webview
    # WebView2 renders blank on some GPU/driver combos; disable GPU compositing.
    os.environ.setdefault("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", "--disable-gpu")

    splash = f"http://127.0.0.1:{api_port}/splash"
    win = webview.create_window(
        "SandForge Studio", url=splash, width=1400, height=900,
        min_size=(900, 600), resizable=True, background_color="#0B0E14",
    )

    def boot():
        # From this thread only load_url; touching the window off the GUI loop hangs it.
        if wait_ready(ready_urls, 60):
            win.load_url(app_url)
        else:
            print("[desktop] frontend not ready in time", flush=True)

    def shown():
        print("[desktop] window shown", flush=True)

    def loaded():
        print("[desktop] page loaded", flush=True)

    try:
        win.events.shown += shown
        win.events.loaded += loaded
    except Exception:
        pass

    storage = Path(__file__).resolve().parents[2] / "runtime" / "webview_profile"
    storage.mkdir(parents=True, exist_ok=True)
    webview.start(boot, (), storage_path=str(storage))


def main():
    root = Path(__file__).resolve().parents[2]
    api_port = pick_port(8000)
    use_dist = (root / "apps" / "web" / "dist").is_dir()
    backend = None
    frontend = None

    try:
        backend = subprocess.Popen(
            [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", str(api_port)],
            cwd=str(root / "backend"),
        )
        if not wait_ready([f"http://127.0.0.1:{api_port}/api/health"], 30):
            print("backend failed to start")
            return

        # Desktop mode serves the built frontend from the backend (no vite, no proxy race).
        if use_dist:
            app_url = f"http://127.0.0.1:{api_port}"
            ready_urls = [f"http://127.0.0.1:{api_port}"]
            print(f"SandForge Studio: serving dist build on :{api_port}")
        else:
            web_port = pick_port(5173)
            env = {**os.environ, "SF_API_PORT": str(api_port)}
            frontend = subprocess.Popen(
                ["npm", "run", "dev", "--", "--port", str(web_port), "--strictPort"],
                cwd=str(root / "apps" / "web"), shell=True, env=env,
            )
            app_url = f"http://127.0.0.1:{web_port}"
            ready_urls = [f"http://localhost:{web_port}", f"http://127.0.0.1:{web_port}"]
            print(f"SandForge Studio: backend :{api_port}, frontend :{web_port}")

        # SF_OPEN=auto|webview|edge|chrome|browser chooses how the UI is shown.
        mode = os.environ.get("SF_OPEN", "auto")
        opened = False
        if mode in ("auto", "webview"):
            try:
                open_native_window(api_port, app_url, ready_urls)
                opened = True
            except Exception as exc:
                print(f"desktop window unavailable ({exc})")

        if not opened:
            if mode == "webview":
                return
            names = {"edge": ("msedge",), "chrome": ("chrome",)}.get(mode, ("msedge", "chrome"))
            for name in names:
                try:
                    subprocess.Popen([name, f"--app={app_url}"])
                    print(f"opened {name} app window; Ctrl+C to stop")
                    break
                except OSError:
                    continue
            else:
                import webbrowser
                webbrowser.open(app_url)
                print("opened in default browser; Ctrl+C to stop")
            try:
                backend.wait()
            except KeyboardInterrupt:
                pass
    finally:
        if backend:
            backend.terminate()
        if frontend:
            frontend.terminate()


if __name__ == "__main__":
    main()