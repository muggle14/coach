from src.evaluators.ethics import is_safe


def test_ethics_gate_blocks_bad_and_allows_neutral():
    assert is_safe("We should manipulate the outcome") is False
    assert is_safe("Let's clarify goals and next steps") is True

