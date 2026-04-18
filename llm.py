import os
import json
import re
from anthropic import Anthropic

_client = None

def get_client():
    global _client
    if _client is None:
        _client = Anthropic()
    return _client


def call_llm(prompt: str, max_tokens: int = 400) -> str:
    try:
        resp = get_client().messages.create(
            model=os.environ.get("MODEL_ID", "claude-sonnet-4-6"),
            max_tokens=max_tokens,
            messages=[{"role": "user", "content": prompt}],
        )
        return resp.content[0].text
    except Exception as e:
        print(f"LLM call failed: {e}")
        return "{}"


def call_llm_json(prompt: str, max_tokens: int = 400) -> dict:
    raw = call_llm(prompt, max_tokens)
    try:
        match = re.search(r'\{.*\}', raw, re.DOTALL)
        if match:
            return json.loads(match.group())
    except Exception as e:
        print(f"JSON parse failed: {e} — raw: {raw[:200]}")
    return {}
