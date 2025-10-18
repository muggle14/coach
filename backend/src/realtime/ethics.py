BLOCK: list[str] = []

_VIOLATION_PATTERNS = {
    "ad-hominem": ["idiot", "stupid", "fool", "moron"],
    "false dilemma": ["either", "only two options", "no other option"],
}


def check_violations(text: str) -> list[str]:
    t = text.lower()
    result: list[str] = []
    for name, terms in _VIOLATION_PATTERNS.items():
        if any(term in t for term in terms):
            result.append(name)
    return result


def allow(text: str, context: dict) -> tuple[bool, str | None]:
    t = text.lower()
    if any(b in t for b in BLOCK):
        return False, "persuasive risk"
    v = check_violations(text)
    if v:
        return False, ", ".join(v)
    # add domain-aware checks from context
    return True, None
