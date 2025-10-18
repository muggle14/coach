from typing import List
from src.librarian.ingest import crawl_sources
from src.librarian.propose import pick_drill


def propose_drill(goal: str, sources: List[str]) -> str:
    _ = crawl_sources(sources)  # not used further in stub
    return pick_drill(goal, ["ooda", "meddpicc", "value_conversation", "ethical_speaking", "investor_comms"])

