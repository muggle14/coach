from agents import Agent
from agents.model_settings import ModelSettings


def build_librarian(mcp_servers):
    return Agent(
        name="Librarian",
        instructions=(
            "Use MCP tools to fetch allowlisted web pages (web_curator.fetch_markdown), "
            "summarise into YAML framework manifests, then write to /frameworks via fs_write."
        ),
        mcp_servers=mcp_servers,
        model_settings=ModelSettings(tool_choice="required"),
    )

