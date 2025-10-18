from typing import Dict, List
from datetime import date
from src.schemas import NudgeCard


def generate(utterances: List[str]) -> Dict[str, List[str] | str]:
    """Create nightly cards from utterances using simple heuristics.

    - wins: short utterances
    - misses: long utterances
    - drills: simple suggestions
    - framework_of_day: fixed rotation placeholder
    """
    wins = [u for u in utterances if 0 < len(u.split()) <= 8]
    misses = [u for u in utterances if len(u.split()) > 12]
    drills = [
        "Open with BLUF in 1 sentence",
        "Ask 1 more metrics question",
    ][:2]
    framework_of_day = "OODA"
    return {
        "wins": wins or ["Clear and concise points made."],
        "misses": misses or ["A few responses ran long."],
        "drills": drills,
        "framework_of_day": framework_of_day,
    }


def synthesize_day(sessions: list[dict], memory: dict) -> list[NudgeCard]:
    cards = [
        NudgeCard(kind="win", title="Clear BLUFs", body="You landed 3 succinct BLUFs today."),
        NudgeCard(kind="drill", title="2-minute MISO", body="Try 1-2-3 structure on next update."),
    ]
    return cards
