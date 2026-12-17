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


def open_native_window(api_port: int, web_port: int) -> None:
    """Splash-first native window: appears instantly, then loads the app when ready.

    storage_path persists localStorage (wizard/language) across launches, like the
    reference desktop app; background_color avoids a white flash."""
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
        if wait_http(f"http://127.0.0.1:{web_port}", 60):
            win.load_url(f"http://127.0.0.1:{web_port}")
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


def open_browser(url: str) -> None:
    for name in ("msedge", "chrome"):
        try:
            subprocess.Popen([name, f"--app={url}"])
            print(f"opened {name} app window; Ctrl+C to stop")
            return
        except OSError:
            continue
    import webbrowser
    webbrowser.open(url)
    print("opened in default browser; Ctrl+C to stop")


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
        cwd=str(root / "apps" / "web"), shell=True, env=env,
    )

    url = f"http://127.0.0.1:{web_port}"
    print(f"SandForge Studio: backend :{api_port}, frontend :{web_port}")

    # SF_OPEN=auto|webview|edge|chrome|browser chooses how the UI is shown.
    mode = os.environ.get("SF_OPEN", "auto")
    opened = False
    if mode in ("auto", "webview"):
        try:
            open_native_window(api_port, web_port)
            opened = True
        except Exception as exc:
            print(f"desktop window unavailable ({exc})")

    if not opened:
        if mode == "webview":
            backend.terminate()
            frontend.terminate()
            sys.exit(1)
        if mode != "browser":
            names = {"edge": ("msedge",), "chrome": ("chrome",)}.get(mode, ("msedge", "chrome"))
            for name in names:
                try:
                    subprocess.Popen([name, f"--app={url}"])
                    print(f"opened {name} app window; Ctrl+C to stop")
                    break
                except OSError:
                    continue
            else:
                import webbrowser
                webbrowser.open(url)
                print("opened in default browser; Ctrl+C to stop")
        else:
            import webbrowser
            webbrowser.open(url)
            print("opened in default browser; Ctrl+C to stop")
        try:
            backend.wait()
        except KeyboardInterrupt:
            pass

    backend.terminate()
    frontend.terminate()


if __name__ == "__main__":
    main()