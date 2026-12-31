"""Run from backend after building both repos and installing AI dependencies."""
import json
import os
import secrets
import subprocess
import sys
import time
from pathlib import Path
from urllib.request import urlopen
from contextlib import ExitStack

root = Path(__file__).resolve().parents[2]
web = root.parent / "frontend"


def wait_for(url):
    for _ in range(60):
        try:
            with urlopen(url, timeout=5) as response:
                return response.read()
        except OSError:
            time.sleep(1)
    raise RuntimeError(url)


def stop(proc):
    if proc.poll() is None:
        proc.terminate()
        proc.wait(timeout=10)


with ExitStack() as stack:
    def start(cwd, args, **env):
        proc = subprocess.Popen(args, cwd=cwd, env={**os.environ, **env})
        stack.callback(stop, proc)
        return proc

    ai = start(root / "ai-service", [sys.executable, "-m", "uvicorn", "app.main:app", "--port", "18000"])
    assert json.loads(wait_for("http://127.0.0.1:18000/health")) == {"status": "ok"}
    api = start(root, ["node", "dist/main.js"], PORT="13000", AI_URL="http://127.0.0.1:18000",
                JWT_SECRET=secrets.token_hex(32), APP_ORIGIN="http://127.0.0.1:15173", NODE_ENV="test")
    wait_for("http://127.0.0.1:13000/api/health")
    ui = start(web, ["node", "node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1",
                     "--port", "15173", "--strictPort"], API_TARGET="http://127.0.0.1:13000")
    base = "http://127.0.0.1:15173"
    assert b"DocMind" in wait_for(base)
    assert all(proc.poll() is None for proc in (ai, api, ui))
    assert json.loads(wait_for(base + "/api/health")) == {"api": "ok", "ai": "ok"}
    assert b"Swagger UI" in wait_for(base + "/api/docs/")
    stop(ai)
    assert json.loads(wait_for(base + "/api/health")) == {"api": "ok", "ai": "unavailable"}
    print("PASS: web, API, Swagger, AI and degraded mode")
