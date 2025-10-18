from typing import Optional


class Policy:
    """Nudge policy enforcing word limit, rate limit, and ethics gate."""

    def __init__(self, max_words: int = 18, min_interval_seconds: int = 180):
        self.max_words = max_words
        self.min_interval_seconds = min_interval_seconds
        self._last_ts: Optional[int] = None

    @staticmethod
    def is_ethically_safe(text: str) -> bool:
        bad = [
            "pressure them",
            "manipulate",
            "lie",
            "guarantee outcomes",
        ]
        lowered = text.lower()
        return not any(bad_phrase in lowered for bad_phrase in bad)

    def within_rate_limit(self, ts: int) -> bool:
        if self._last_ts is None:
            return True
        return (ts - self._last_ts) >= self.min_interval_seconds

    def can_nudge(self, ts: int, text: str) -> bool:
        if len(text.split()) > self.max_words:
            return False
        if not self.within_rate_limit(ts):
            return False
        if not self.is_ethically_safe(text):
            return False
        return True

    def record_nudge(self, ts: int) -> None:
        self._last_ts = ts


class NudgePolicy:
    """Compatibility layer matching scaffold signature while preserving Policy behavior."""

    def __init__(self, min_gap_sec: int = 180, max_words: int = 18):
        self._impl = Policy(max_words=max_words, min_interval_seconds=min_gap_sec)

    def allow(self, now: float, candidate_text: str) -> bool:
        ok = self._impl.can_nudge(int(now), candidate_text)
        if ok:
            self._impl.record_nudge(int(now))
        return ok
