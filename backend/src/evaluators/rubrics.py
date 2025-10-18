from typing import Dict


def bluf(text: str) -> float:
    words = max(1, len(text.split()))
    return max(0.0, min(1.0, 10 / words))


def miso(text: str) -> float:
    keywords = ["result", "impact", "metric", "outcome", "roi", "goal"]
    hits = sum(1 for k in keywords if k in text.lower())
    return max(0.0, min(1.0, 0.2 * hits))


def presence_empathy(text: str) -> Dict[str, float]:
    presence = 1.0 if any(k in text.lower() for k in ["i hear", "i see", "makes sense"]) else 0.0
    empathy = 1.0 if any(k in text.lower() for k in ["sorry", "appreciate", "understand"]) else 0.0
    return {"presence": presence, "empathy": empathy}


def score(transcript: str) -> dict:
    """Return 0..5 for each dimension; stub rubric."""
    return {"bluf": 3, "miso": 2, "presence": 3, "empathy": 3, "notes": ["stub rubric"]}
