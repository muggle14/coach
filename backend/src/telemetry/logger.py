from __future__ import annotations
import datetime as _dt
from typing import Dict, List
from src.memory.jsonl_store import append as _append


def _iso_now() -> str:
    return _dt.datetime.now(tz=_dt.timezone.utc).isoformat()


def _path(session_id: str) -> str:
    return f"data/sessions/{session_id}.jsonl"


def utterance_event(
    session_id: str,
    utterance_id: str,
    speaker: str,
    text: str,
    tags: List[str],
    scores: Dict[str, float],
) -> None:
    evt = {
        "t": _iso_now(),
        "session_id": session_id,
        "utterance_id": utterance_id,
        "speaker": speaker,
        "text": text,
        "tags": tags,
        "scores": scores,
    }
    _append(_path(session_id), evt)


def nudge_decision(
    session_id: str,
    utterance_id: str,
    nudge_type: str,
    text: str,
    shown: bool,
    accepted: bool,
    latency_ms: int,
    reason: str,
    focus: List[str],
) -> None:
    evt = {
        "t": _iso_now(),
        "session_id": session_id,
        "utterance_id": utterance_id,
        "nudge": {"type": nudge_type, "text": text, "shown": shown, "accepted": accepted},
        "latency_ms": latency_ms,
        "reason": reason,
        "focus": focus,
    }
    _append(_path(session_id), evt)


def ethics_event(session_id: str, violations: List[str], action: str = "block_nudge") -> None:
    evt = {
        "t": _iso_now(),
        "session_id": session_id,
        "violation": violations,
        "action": action,
    }
    _append(_path(session_id), evt)

