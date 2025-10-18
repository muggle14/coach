class ThresholdBandit:
    """Placeholder contextual bandit for threshold tuning.

    No external dependencies; returns fixed thresholds for determinism.
    """

    def recommend(self) -> dict:
        return {"bluf_min": 0.5, "miso_min": 0.2}

