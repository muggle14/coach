from typing import Any
from src.memory import user_memory


def read(user_id: str, root: str) -> Any:
    return user_memory.load(user_id, root)

