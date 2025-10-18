from pydantic import BaseModel
from typing import Literal, List, Optional, Dict

Tag = Literal["BLUF", "MISO", "Presence", "Empathy"]


class Utterance(BaseModel):
    utterance_id: str
    text: str
    started_at: float
    ended_at: float
    speaker: Literal["user", "other"]


class DetectorOutput(BaseModel):
    utterance_id: str
    tags: List[Tag]
    score: float


class NudgeCard(BaseModel):
    kind: Literal["win", "miss", "drill", "framework", "next"]
    title: str
    body: str
    links: List[Dict[str, str]] = []


class Event(BaseModel):
    type: Literal["utterance_end", "silence", "nudge", "card_published"]
    data: Dict

