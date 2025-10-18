import pytest

from src.realtime.policy import Policy


def test_policy_word_limit_and_rate_limit():
    p = Policy(max_words=5, min_interval_seconds=180)
    assert p.can_nudge(0, "one two three four five") is True
    p.record_nudge(0)
    # Too soon
    assert p.can_nudge(100, "ok ok ok ok ok") is False
    # Long enough gap
    assert p.can_nudge(181, "fine fine fine ok ok") is True


def test_policy_ethics_gate_blocks_disallowed_phrases():
    p = Policy()
    assert p.can_nudge(0, "Please do not manipulate customers") is False
    assert p.can_nudge(0, "Consider restating the BLUF") is True

