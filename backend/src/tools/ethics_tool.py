from src.evaluators import ethics


def is_safe(text: str) -> bool:
    return ethics.is_safe(text)

