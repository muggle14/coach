# Coach AgentKit

Starter scaffold for a realtime coaching agent with MCP connectors, evaluators, synthesis, and librarian tooling.

Quick start
- `python3 -m venv .venv && source .venv/bin/activate`
- `pip install -r requirements.txt`
- `cp configs/env.sample configs/.env` and fill values
- `docker compose up -d` (Postgres/Qdrant/Redis)
- `python scripts/nightly_synth.py` and `python scripts/run_realtime.py`

