import os
from typing import Iterable, List, Tuple


class VectorStore:
    def __init__(self):
        self.backend = os.getenv("VECTOR_BACKEND", "pgvector")

    def upsert(self, items: Iterable[Tuple[str, list[float], dict]]):
        ...

    def query(self, embedding: list[float], top_k: int = 5) -> List[dict]:
        ...

