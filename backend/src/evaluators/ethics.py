BAD_PHRASES = {
    "pressure them",
    "manipulate",
    "lie",
    "guarantee outcomes",
}


def is_safe(text: str) -> bool:
    lowered = text.lower()
    return not any(b in lowered for b in BAD_PHRASES)

