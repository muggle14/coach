import asyncio


async def dev_mock_stream():
    for i in range(3):
        yield (f"utt-{i}", {"event": "utterance_end", "text": f"Mock utterance {i}"})
        await asyncio.sleep(0.1)


if __name__ == "__main__":
    async def main():
        async for item in dev_mock_stream():
            print(item)

    asyncio.run(main())

