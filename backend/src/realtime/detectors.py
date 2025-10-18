from typing import Dict, List
from src.schemas import DetectorOutput, Tag


def bluf_score(text: str) -> float:
    """Deterministic heuristic: shorter sentences -> higher BLUF score."""
    length = max(1, len(text.split()))
    return max(0.0, min(1.0, 12 / length))


def miso_score(text: str) -> float:
    """Heuristic: presence of metrics/impact keywords increases score."""
    keywords = ["result", "impact", "metric", "outcome", "roi", "goal"]
    hits = sum(1 for k in keywords if k in text.lower())
    return max(0.0, min(1.0, 0.2 * hits))


def presence_empathy(text: str) -> Dict[str, float]:
    """Very simple presence/empathy signals by keywords."""
    presence = 1.0 if any(k in text.lower() for k in ["i hear", "i see", "makes sense"]) else 0.0
    empathy = 1.0 if any(k in text.lower() for k in ["sorry", "appreciate", "understand"]) else 0.0
    return {"presence": presence, "empathy": empathy}


def classify(text: str, utterance_id: str) -> DetectorOutput:
    """Heuristic stub; Codex will convert to model call per specs."""
    tags: List[Tag] = []  # type: ignore[assignment]
    if "bottom line" in text.lower() or len(text.split()) > 25:
        tags.append("BLUF")  # type: ignore[arg-type]
    if any(w in text.lower() for w in ["first", "second", "third"]):
        tags.append("MISO")  # type: ignore[arg-type]
    if not tags:
        tags.append("Presence")  # type: ignore[arg-type]
    return DetectorOutput(utterance_id=utterance_id, tags=tags, score=0.6)


def bluf_marker_present(text: str) -> bool:
    markers = ["bottom line", "bluf", "in short", "tl;dr", "tldr"]
    t = text.lower()
    return any(m in t for m in markers)


def miso_parse(text: str) -> Dict[str, object]:
    t = text.lower()
    present = {
        "M": any(w in t for w in ["metric", "measure", "problem", "pain", "motivation"]),
        "I": any(w in t for w in ["impact", "improvement", "increase", "decrease"]),
        "S": any(w in t for w in ["step", "plan", "sequence", "first", "second", "third"]),
        "O": any(w in t for w in ["outcome", "result", "target", "goal"]),
    }
    order_ok = True  # heuristic: assume ok in stub
    score = sum(1 for v in present.values() if v) / 4.0
    return {"present": present, "order_ok": order_ok, "score": score}
