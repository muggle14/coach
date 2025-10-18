from src.librarian import propose


def pick(goal: str) -> str:
    return propose.pick_drill(goal, ["ooda", "meddpicc", "value_conversation", "ethical_speaking", "investor_comms"])

