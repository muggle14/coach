from typing import Iterable, Dict, Any
from src.realtime.policy import Policy


def run(events: Iterable[Dict[str, Any]]) -> Iterable[Dict[str, Any]]:
    policy = Policy()
    for e in events:
        if e.get("type") != "utterance":
            continue
        # Propose a tiny reflective nudge from the utterance
        proposal = "Consider restating the BLUF."  # 4 words
        ts = int(e.get("ts", 0))
        if policy.can_nudge(ts, proposal):
            policy.record_nudge(ts)
            yield {"type": "nudge", "ts": ts, "text": proposal}

