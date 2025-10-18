import asyncio
from dotenv import load_dotenv
from agents import Runner
from src.mcp_clients import fs_server, web_server
from src.agents.livecoach import build_livecoach
from src.agents.librarian import build_librarian


async def main():
    load_dotenv(".env.local")
    async with fs_server() as fs, web_server() as web:
        livecoach = build_livecoach([fs, web])
        result = await Runner.run(livecoach, "I'm rambling; help me get the bottom line upfront.")
        print("LiveCoach:", result.final_output)

        librarian = build_librarian([fs, web])
        prompt = (
            "Fetch_markdown url=https://pressbooks.bccampus.ca/technicalwriting/chapter/bluf/ ; "
            "summarise to YAML with fields: id, steps[], best_for, ethics_notes, citations[]; "
            "then fs_write path='bluf.yaml'."
        )
        result2 = await Runner.run(librarian, prompt)
        print("Librarian:", result2.final_output)


if __name__ == "__main__":
    asyncio.run(main())

