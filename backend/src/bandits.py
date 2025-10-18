import random


class EpsGreedy:
    def __init__(self, eps: float = 0.1):
        self.eps = eps
        self.values = {"low": 0.5, "high": 0.5}

    def choose(self):
        return random.choice(list(self.values)) if random.random() < self.eps else max(self.values, key=self.values.get)

    def update(self, arm: str, reward: float):
        self.values[arm] = 0.8 * self.values[arm] + 0.2 * reward

