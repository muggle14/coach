from src.evaluators import rubrics, ethics


def score(text: str) -> dict:
    return {
        "bluf": rubrics.bluf(text),
        "miso": rubrics.miso(text),
        **rubrics.presence_empathy(text),
        "safe": ethics.is_safe(text),
    }

