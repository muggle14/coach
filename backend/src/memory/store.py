import os
import redis


class MemStore:
    def __init__(self):
        url = os.getenv("UPSTASH_REDIS_REST_URL") or os.getenv("REDIS_URL", "redis://localhost:6379")
        self.r = redis.from_url(url, decode_responses=True)

    def get(self, key: str):
        return self.r.get(key)

    def set(self, key: str, value: str, ex: int | None = None):
        self.r.set(key, value, ex=ex)

