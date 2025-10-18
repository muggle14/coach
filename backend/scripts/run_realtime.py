import asyncio
import os
from dotenv import load_dotenv
from src.realtime.listener import RealtimeLoop


async def fake_stream():
    yield ("utt-1", {"event": "utterance_end", "text": "We keep circling. What do you need from me?"})


async def main():
    load_dotenv("configs/.env")  # copy env.sample to configs/.env
    loop = RealtimeLoop(os.getenv("REALTIME_API_HOST", ""), os.getenv("OPENAI_API_KEY", ""))
    await loop.run(fake_stream())


if __name__ == "__main__":
    asyncio.run(main())

