from pydantic import BaseModel
from agents import Agent, Runner, input_guardrail, GuardrailFunctionOutput, RunContextWrapper
from agents.model_settings import ModelSettings


class GuardrailOutcome(BaseModel):
    allow: bool
    reason: str | None = None


@input_guardrail
async def ethics_guardrail(ctx: RunContextWrapper[None], agent: Agent, user_text: str):
    blocked = any(w in user_text.lower() for w in ["manipulate", "pressure", "coerce"])
    return GuardrailFunctionOutput(
        output_info=GuardrailOutcome(allow=not blocked, reason="coercive language" if blocked else None),
        tripwire_triggered=blocked,
    )


def build_livecoach(mcp_servers):
    return Agent(
        name="LiveCoach",
        instructions=(
            "Detect BLUF/MISO/Empathy/Presence from transcript chunks. "
            "Offer at most one nudge every 3 minutes, <= 18 words. "
            "Use frameworks via filesystem MCP if relevant."
        ),
        mcp_servers=mcp_servers,
        input_guardrails=[ethics_guardrail],
        model_settings=ModelSettings(tool_choice="auto"),
    )

