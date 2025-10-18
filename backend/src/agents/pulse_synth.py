from typing import List, Dict
from src.synthesis.cards import generate


def nightly(utterances: List[str]) -> Dict:
    return generate(utterances)

