from typing import List, Dict


def crawl_sources(urls: List[str]) -> List[Dict[str, str]]:
    """Stub crawler: returns fake extracted text with citations.

    No network calls; deterministic output for tests.
    """
    results = []
    for u in urls:
        results.append({"url": u, "text": f"Extracted content from {u}", "citation": u})
    return results

