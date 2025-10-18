from typing import List
import yaml
import pathlib
from src.schemas import NudgeCard


def pick_drill(goal: str, frameworks: List[str]) -> str:
    goal_l = goal.lower()
    if "investor" in goal_l:
        return "investor_comms"
    if "discovery" in goal_l or "qualify" in goal_l:
        return "meddpicc"
    if "focus" in goal_l or "iterate" in goal_l:
        return "ooda"
    return frameworks[0] if frameworks else "ooda"


FRAMEWORKS = pathlib.Path("frameworks")


def pick_framework(misses: list[str]) -> NudgeCard:
    # naive: pick the first YAML
    ymls = sorted(FRAMEWORKS.glob("*.y*ml"))
    if not ymls:
        return NudgeCard(kind="framework", title="BLUF", body="Say the takeaway first.")
    data = yaml.safe_load(ymls[0].read_text())
    return NudgeCard(
        kind="framework",
        title=data.get("id", "Framework"),
        body="\n".join(data.get("steps", [])),
        links=data.get("citations", []),
    )
