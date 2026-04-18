"""
Nightly refresh job — runs at 4 AM via Domino Scheduled Jobs.
Synthesizes all 8 workstreams in parallel, writes cached_narrative.json.
The app reads this file on page load so no LLM call happens at exec click-time.
"""
import json
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

import agent

OUTPUT_FILE = Path(__file__).parent.parent / "cached_narrative.json"


def main():
    print(f"[{datetime.now().isoformat()}] Starting nightly synthesis for NVX-201 launch board...")
    t0 = time.time()

    result = agent.run_full_synthesis()
    result["generated_at"] = datetime.now(timezone.utc).isoformat()

    with open(OUTPUT_FILE, "w") as f:
        json.dump(result, f, indent=2)

    elapsed = time.time() - t0
    overall_status = result.get("overall", {}).get("overall_status", "UNKNOWN")
    print(f"[{datetime.now().isoformat()}] Done in {elapsed:.1f}s — overall status: {overall_status}")
    print(f"Cached narrative written to: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
