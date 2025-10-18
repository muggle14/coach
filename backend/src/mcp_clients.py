import os
from contextlib import asynccontextmanager
from agents.mcp import MCPServerStreamableHttp


def _headers(env_token: str):
    return {"Authorization": f"Bearer {os.environ[env_token]}"}


@asynccontextmanager
async def fs_server():
    server = MCPServerStreamableHttp(
        name="frameworks-fs",
        params={
            "url": os.environ["MCP_FS_URL"],
            "headers": _headers("FS_TOKEN"),
            "timeout": 10,
        },
        cache_tools_list=True,
        max_retry_attempts=3,
    )
    async with server as s:
        yield s


@asynccontextmanager
async def web_server():
    server = MCPServerStreamableHttp(
        name="web_curator",
        params={
            "url": os.environ["MCP_WEB_URL"],
            "headers": _headers("WEB_TOKEN"),
            "timeout": 10,
        },
        cache_tools_list=True,
        max_retry_attempts=3,
    )
    async with server as s:
        yield s

