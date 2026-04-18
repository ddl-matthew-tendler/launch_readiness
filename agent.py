import json
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from llm import call_llm, call_llm_json

DATA_DIR = Path(__file__).parent / "data"


def _load_data():
    with open(DATA_DIR / "launch_meta.json") as f:
        meta = json.load(f)
    with open(DATA_DIR / "workstream_facts.json") as f:
        facts = json.load(f)
    with open(DATA_DIR / "milestones.json") as f:
        milestones = json.load(f)
    return meta, facts, milestones


def _facts_by_workstream(facts):
    grouped = {}
    for f in facts:
        ws = f["workstream"]
        grouped.setdefault(ws, []).append(f)
    return grouped


def synthesize_workstream(workstream_name: str, facts: list, launch_name: str, indication: str) -> dict:
    fact_list = "\n".join(f"- {f['fact_text']}" for f in facts) if facts else "No facts available."
    prompt = f"""You are a pharmaceutical launch readiness analyst. Given the following facts for the \
{workstream_name} workstream of launch {launch_name} ({indication}), write:

1. A status label: GREEN, AMBER, or RED.
2. A 2-line summary (max 30 words) that a Launch Director can scan in 3 seconds.
3. A one-word delta vs last week: IMPROVING, STABLE, or DEGRADING.
4. A list of up to 3 open risks as short phrases (empty list if GREEN with no risks).

Be specific. Cite exact numbers and dates from the facts. Do not invent numbers.

FACTS:
{fact_list}

Return JSON only (no markdown): {{"status": "GREEN|AMBER|RED", "two_liner": "...", "delta": "IMPROVING|STABLE|DEGRADING", "risks": ["..."]}}"""

    result = call_llm_json(prompt, max_tokens=400)
    defaults = {"status": "AMBER", "two_liner": "Status update pending.", "delta": "STABLE", "risks": []}
    defaults.update(result)
    return defaults


def synthesize_overall(workstream_results: dict, launch_name: str, target_date: str) -> dict:
    block = "\n\n".join(
        f"{ws}: {data.get('status', 'UNKNOWN')} — {data.get('two_liner', '')}"
        for ws, data in workstream_results.items()
    )
    prompt = f"""You are briefing a pharmaceutical SteerCo. Given the 8 workstream summaries below for \
launch {launch_name} (target launch date {target_date}), write a 3-4 sentence executive narrative.

Lead with the overall RAG status (Red/Amber/Green) and days to launch.
Name the leading risk workstream and cite specific facts/numbers.
Name any workstream that is ahead of plan or recovering.
End with the 1-2 concrete focus areas the SteerCo must act on this week.

Be direct. Use specific numbers. Executives read this on their phone before a meeting.

WORKSTREAM SUMMARIES:
{block}

Return JSON only (no markdown): {{"overall_status": "GREEN|AMBER|RED", "exec_narrative": "...", "focus_areas": ["..."]}}"""

    result = call_llm_json(prompt, max_tokens=600)
    defaults = {"overall_status": "AMBER", "exec_narrative": "Narrative pending.", "focus_areas": []}
    defaults.update(result)
    return defaults


def get_workstream_commentary(workstream_name: str, facts: list, meta: dict) -> str:
    fact_list = "\n".join(f"- {f['fact_text']}" for f in facts) if facts else "No facts available."
    prompt = f"""You are a pharmaceutical launch readiness analyst briefing a SteerCo on \
the {workstream_name} workstream of launch {meta['launch_name']} ({meta['indication']}).

Write 1 clear paragraph (4-6 sentences) covering:
- Current overall status and why
- The most important risk and what is being done about it
- What is on track
- What the workstream lead needs from the SteerCo, if anything

Ground every sentence in the facts below. Be specific — cite numbers, dates, and names.

FACTS:
{fact_list}"""

    return call_llm(prompt, max_tokens=400)


def explain_risk(workstream: str, risk_text: str, facts: list) -> str:
    fact_list = "\n".join(f"- {f['fact_text']}" for f in facts) if facts else "No facts available."
    prompt = f"""A SteerCo member clicked on risk "{risk_text}" in the {workstream} workstream.
Using only the facts below, write a 2-3 sentence explanation of why this risk exists, \
who owns mitigation, and what would resolve it. \
If the facts don't support one of those, say so rather than speculating.

FACTS:
{fact_list}"""

    return call_llm(prompt, max_tokens=300)


def run_full_synthesis() -> dict:
    meta, all_facts, milestones = _load_data()
    launch_name = meta["launch_name"]
    indication = meta["indication"]
    target_date = meta["target_launch_date"]
    workstream_names = [ws["name"] for ws in meta["workstreams"]]
    facts_map = _facts_by_workstream(all_facts)

    workstream_results = {}
    with ThreadPoolExecutor(max_workers=8) as executor:
        futures = {
            executor.submit(
                synthesize_workstream,
                ws,
                facts_map.get(ws, []),
                launch_name,
                indication,
            ): ws
            for ws in workstream_names
        }
        for future in as_completed(futures):
            ws = futures[future]
            try:
                workstream_results[ws] = future.result()
            except Exception as e:
                print(f"Error synthesizing {ws}: {e}")
                workstream_results[ws] = {
                    "status": "AMBER",
                    "two_liner": "Status update pending.",
                    "delta": "STABLE",
                    "risks": [],
                }

    overall = synthesize_overall(workstream_results, launch_name, target_date)

    return {
        "workstreams": workstream_results,
        "overall": overall,
        "meta": {k: meta[k] for k in ["launch_name", "brand_name", "indication", "company", "target_launch_date", "steerco_cadence"]},
    }


def get_workstream_detail(workstream_name: str) -> dict:
    meta, all_facts, all_milestones = _load_data()
    facts = [f for f in all_facts if f["workstream"] == workstream_name]

    upcoming_milestones = sorted(
        [m for m in all_milestones if m["workstream"] == workstream_name and m["status"] != "COMPLETE"],
        key=lambda m: m["due_date"],
    )[:3]

    commentary = get_workstream_commentary(workstream_name, facts, meta)

    return {
        "name": workstream_name,
        "commentary": commentary,
        "milestones": upcoming_milestones,
        "source_facts": [f["fact_text"] for f in facts],
    }
