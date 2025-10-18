from typing import Any, Dict
from src.memory import user_memory


def write(user_id: str, root: str, data: Dict[str, Any]) -> None:
    user_memory.save(user_id, root, data)

