from src.evaluators import rubrics


def score(text: str) -> float:
    return rubrics.miso(text)

