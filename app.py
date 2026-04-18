import json
import time
import os
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

import agent

app = FastAPI(title="LaunchReadinessBoard")

BASE_DIR = Path(__file__).parent
CACHE_FILE = BASE_DIR / "cached_narrative.json"
STATIC_DIR = BASE_DIR / "static"

CACHE_TTL = 3600  # 1 hour
_memory_cache: dict = {}


def _load_cache() -> dict | None:
    if "data" in _memory_cache:
        if time.time() - _memory_cache.get("ts", 0) < CACHE_TTL:
            return _memory_cache["data"]
    if CACHE_FILE.exists():
        try:
            with open(CACHE_FILE) as f:
                data = json.load(f)
            _memory_cache["data"] = data
            _memory_cache["ts"] = time.time()
            return data
        except Exception as e:
            print(f"Cache load error: {e}")
    return None


def _save_cache(data: dict):
    _memory_cache["data"] = data
    _memory_cache["ts"] = time.time()
    try:
        with open(CACHE_FILE, "w") as f:
            json.dump(data, f, indent=2)
    except Exception as e:
        print(f"Cache save error: {e}")


def _clear_memory_cache():
    _memory_cache.clear()


@app.get("/api/dashboard")
def get_dashboard():
    cached = _load_cache()
    if cached:
        cached["from_cache"] = True
        return cached

    try:
        result = agent.run_full_synthesis()
        result["from_cache"] = False
        _save_cache(result)
        return result
    except Exception as e:
        print(f"Synthesis error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/dashboard/refresh")
def refresh_dashboard():
    _clear_memory_cache()
    try:
        result = agent.run_full_synthesis()
        result["from_cache"] = False
        _save_cache(result)
        return result
    except Exception as e:
        print(f"Refresh error: {e}")
        cached = _load_cache()
        if cached:
            cached["from_cache"] = True
            cached["refresh_error"] = str(e)
            return cached
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/workstream/{name}/detail")
def get_workstream_detail(name: str):
    try:
        return agent.get_workstream_detail(name)
    except Exception as e:
        print(f"Detail error for {name}: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/workstream/{name}/risk")
def explain_risk(name: str, risk: str):
    try:
        import json as _json
        with open(BASE_DIR / "data" / "workstream_facts.json") as f:
            all_facts = _json.load(f)
        facts = [f for f in all_facts if f["workstream"] == name]
        explanation = agent.explain_risk(name, risk, facts)
        return {"explanation": explanation}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


app.mount("/", StaticFiles(directory=str(STATIC_DIR), html=True), name="static")
