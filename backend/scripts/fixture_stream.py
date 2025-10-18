import asyncio


async def fixture_both_cases():
    # 1) BLUF case: monologue >45s without BLUF marker
    text_bluf_missing = (
        "We have been discussing several points around the plan and next steps, "
        "but I want to make sure we consider the metrics, improvement areas, and timeline. "
        "There are a number of items to work through today and it may take a bit to cover."
    )
    yield ("utt-bluf-1", {"event": "utterance_end", "text": text_bluf_missing, "duration_sec": 50.0})

    # 2) MISO case: two utterances with M/I/S present but no Outcome (O)
    text_miso_miss_1 = (
        "First, we plan steps and sequence to increase metric coverage and improve our approach."
    )
    yield ("utt-miso-1", {"event": "utterance_end", "text": text_miso_miss_1, "duration_sec": 8.0})

    await asyncio.sleep(0.2)

    text_miso_miss_2 = (
        "Second, we will plan the next step and sequence to increase measure reliability and improvement."
    )
    yield ("utt-miso-2", {"event": "utterance_end", "text": text_miso_miss_2, "duration_sec": 9.0})


if __name__ == "__main__":
    async def main():
        async for item in fixture_both_cases():
            print(item)

    asyncio.run(main())

