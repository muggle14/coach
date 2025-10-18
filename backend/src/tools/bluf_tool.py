from src.evaluators import rubrics


def score(text: str) -> float:
    return rubrics.bluf(text)

