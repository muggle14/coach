from typing import Dict, Any
import json
import os


def _path(user_id: str, root: str) -> str:
    return os.path.join(root, f"user_{user_id}.json")


def load(user_id: str, root: str) -> Dict[str, Any]:
    try:
        with open(_path(user_id, root), "r", encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {"user_id": user_id, "prefs": {}, "goals": []}


def save(user_id: str, root: str, data: Dict[str, Any]) -> None:
    os.makedirs(root, exist_ok=True)
    with open(_path(user_id, root), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

