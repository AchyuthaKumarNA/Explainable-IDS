import subprocess
import time
import socket
import shutil
import sys
import webbrowser
import urllib.request
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BACKEND = ROOT / "backend"
FRONTEND = ROOT / "frontend"

PYTHON = BACKEND / ".venv" / "Scripts" / "python.exe"

BACKEND_URL = "http://127.0.0.1:8000"
FRONTEND_URL = "http://localhost:5173"

processes = []


def port_in_use(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        return sock.connect_ex(("127.0.0.1", port)) == 0


def wait_until_ready(url, process, timeout=60, health=False):
    deadline = time.monotonic() + timeout

    while time.monotonic() < deadline:

        if process.poll() is not None:
            return False

        try:
            with urllib.request.urlopen(url, timeout=2) as response:
                if response.status == 200:
                    if not health:
                        return True

                    data = json.load(response)

                    if data.get("model_loaded") is True:
                        return True

        except (OSError, ValueError):
            pass

        time.sleep(1)

    return False


def stop_processes():
    print("\nStopping Explainable IDS...")

    for process in reversed(processes):

        if process.poll() is None:

            subprocess.run(
                [
                    "taskkill",
                    "/PID",
                    str(process.pid),
                    "/T",
                    "/F"
                ],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL
            )

            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                print(f"Unable to confirm shutdown: {process.pid}")

    print("Shutdown completed.")


def main():

    print("=" * 50)
    print("       EXPLAINABLE IDS - SYSTEM LAUNCHER")
    print("=" * 50)

    if not PYTHON.exists():
        print("ERROR: Backend virtual environment not found.")
        return 1

    if not (FRONTEND / "node_modules").exists():
        print("ERROR: Frontend dependencies not installed.")
        return 1

    npm = shutil.which("npm.cmd")

    if not npm:
        print("ERROR: npm is not installed.")
        return 1

    for port in (8000, 5173):

        if port_in_use(port):
            print(f"ERROR: Port {port} is already in use.")
            print("Stop the existing server and try again.")
            return 1

    try:

        print("\nStarting FastAPI backend...")

        backend = subprocess.Popen(
            [
                str(PYTHON),
                "-m",
                "uvicorn",
                "main:app",
                "--host",
                "127.0.0.1",
                "--port",
                "8000"
            ],
            cwd=BACKEND,
            creationflags=subprocess.CREATE_NEW_PROCESS_GROUP
        )

        processes.append(backend)

        if not wait_until_ready(
            BACKEND_URL + "/api/health",
            backend,
            health=True
        ):
            raise RuntimeError("Backend failed to start.")

        print("\nBackend is ready.")
        print("Starting React frontend...")

        frontend = subprocess.Popen(
            [
                "cmd.exe",
                "/c",
                npm,
                "run",
                "dev",
                "--",
                "--host",
                "127.0.0.1",
                "--port",
                "5173",
                "--strictPort"
            ],
            cwd=FRONTEND,
            creationflags=subprocess.CREATE_NEW_PROCESS_GROUP
        )

        processes.append(frontend)

        if not wait_until_ready(
            FRONTEND_URL,
            frontend
        ):
            raise RuntimeError("Frontend failed to start.")

        print("\n" + "=" * 50)
        print("SYSTEM RUNNING SUCCESSFULLY")
        print("=" * 50)
        print(f"Backend:  {BACKEND_URL}")
        print(f"Frontend: {FRONTEND_URL}")
        print(f"API Docs: {BACKEND_URL}/docs")
        print("\nPress Ctrl+C to stop both servers.")
        print("=" * 50 + "\n")

        webbrowser.open(FRONTEND_URL)

        while True:

            if backend.poll() is not None:
                raise RuntimeError("Backend has stopped.")

            if frontend.poll() is not None:
                raise RuntimeError("Frontend has stopped.")

            time.sleep(1)

    except KeyboardInterrupt:
        print("\nShutdown requested.")
        return 0

    except Exception as error:
        print(f"\nERROR: {error}")
        return 1

    finally:
        stop_processes()


if __name__ == "__main__":
    sys.exit(main())