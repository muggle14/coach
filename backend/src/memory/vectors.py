from typing import List, Tuple


class NoOpVectorIndex:
    def __init__(self) -> None:
        self._items: List[Tuple[str, List[float]]] = []

    def upsert(self, key: str, vector: List[float]) -> None:
        self._items = [i for i in self._items if i[0] != key]
        self._items.append((key, vector))

    def query(self, vector: List[float], top_k: int = 5) -> List[Tuple[str, float]]:
        return [(k, 0.0) for k, _ in self._items][:top_k]

