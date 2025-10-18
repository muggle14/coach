from src.synthesis.cards import generate


def test_cards_generate_minimum_structure():
    utterances = [
        "Quick win.",
        "This is a much longer utterance that may count as a miss due to verbosity.",
    ]
    card = generate(utterances)
    assert set(card.keys()) == {"wins", "misses", "drills", "framework_of_day"}
    assert len(card["wins"]) >= 1
    assert len(card["misses"]) >= 1
    assert len(card["drills"]) in (1, 2)
    assert isinstance(card["framework_of_day"], str) and card["framework_of_day"]

