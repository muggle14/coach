import asyncio
import os
from dotenv import load_dotenv
from src.realtime.listener import RealtimeLoop
from scripts.fixture_stream import fixture_both_cases


async def main():
    load_dotenv("configs/.env")
    loop = RealtimeLoop(
        os.getenv("REALTIME_API_HOST", ""),
        os.getenv("OPENAI_API_KEY", ""),
        session_id="fixture",
        focus=["BLUF", "MISO"],
        min_gap_sec=1,
    )
    await loop.run(fixture_both_cases())


if __name__ == "__main__":
    asyncio.run(main())

