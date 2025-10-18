from src.synthesis.cards import synthesize_day

print([c.model_dump() for c in synthesize_day([], {})])

