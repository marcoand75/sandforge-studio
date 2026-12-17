import webview
import subprocess
import time
import sys
from pathlib import Path

def main():
    # Start backend
    backend_path = Path(__file__).parent.parent / "backend"
    backend_proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", "8000"],
        cwd=str(backend_path)
    )
    
    # Wait for backend
    time.sleep(3)
    
    # Start frontend dev server
    frontend_path = Path(__file__).parent.parent / "apps" / "web"
    frontend_proc = subprocess.Popen(
        ["npm", "run", "dev"],
        cwd=str(frontend_path),
        shell=True
    )
    
    # Wait for frontend
    time.sleep(5)
    
    # Create webview window
    webview.create_window(
        "SandForge Studio",
        "http://127.0.0.1:5173",
        width=1400,
        height=900
    )
    webview.start()
    
    # Cleanup
    backend_proc.terminate()
    frontend_proc.terminate()

if __name__ == "__main__":
    main()