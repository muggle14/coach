def advice(text: str) -> str:
    if any(k in text.lower() for k in ["growth", "runway", "margin", "arpu", "ltv"]):
        return "Anchor to metrics and risk mitigation."
    return "Clarify thesis, risks, and near-term milestones."

