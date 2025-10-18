from typing import Dict, List


def publish(card: Dict[str, List[str] | str]) -> bool:
    """Stub publisher that returns True to indicate success."""
    required = {"wins", "misses", "drills", "framework_of_day"}
    return required.issubset(card.keys())

