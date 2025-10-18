from agents import Agent


def build_evaluator():
    return Agent(
        name="Evaluator",
        instructions=(
            "Given a transcript, score BLUF clarity, MISO structure, presence and empathy 0..5. "
            "Return JSON: {bluf:.., miso:.., presence:.., empathy:.., notes:[]}"
        ),
    )

