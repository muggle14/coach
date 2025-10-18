# Repository Guidelines

## Project Structure & Module Organization
- Source in `src/`: `agents/`, `realtime/`, `evaluators/`, `synthesis/`, `memory/`, `tools/`, `librarian/`, `infra/`, `ui/`.
- Tests in `tests/`. Specs in `specs/main.md`. Configs in `configs/`. Data stubs in `data/`.
- Framework YAMLs in `frameworks/`. MCP servers in `mcp/servers/` (`fs_server.py`, `web_server.py`). Policies/evals in `agentkit/`.

## Setup, Build, and Run (Local)
- Create env: `python -m venv .venv && source .venv/bin/activate`.
- Install: `pip install fastapi uvicorn httpx beautifulsoup4 python-dotenv pytest black ruff` (plus your Agents SDK, if separate).
- Env: copy `configs/env.sample` to `.env.local`; set `FS_TOKEN, WEB_TOKEN, FS_ROOT, ALLOW, MCP_FS_URL, MCP_WEB_URL` (add `QDRANT_MCP_TOKEN/QDRANT_*` if needed).
- Start MCP servers:
  - `uvicorn mcp.servers.fs_server:app --host 127.0.0.1 --port 8711`
  - `uvicorn mcp.servers.web_server:app --host 127.0.0.1 --port 8712`
- Optional HTTPS: `ngrok http 8711` and `ngrok http 8712`; point `MCP_FS_URL/MCP_WEB_URL` to ngrok URLs.
- Verify: `pytest -q` and `python -m src.run_step3` (if present).

## Coding Style & Naming Conventions
- Python, PEP 8, 4‑space indent, type hints for public APIs. Keep functions deterministic; no network in tests.
- Naming: files/modules `snake_case.py`; classes `PascalCase`; functions/vars `snake_case`.
- Tools: `black .` and `ruff check .` before PRs.

## Testing Guidelines
- Framework: `pytest`. Name tests `tests/test_*.py`. Prefer small, deterministic unit tests.
- Maintain or improve coverage; keep acceptance shapes (e.g., nightly card keys) intact.

## Commit & Pull Request Guidelines
- Commits: Conventional style (`feat:`, `fix:`, `docs:`, `test:`). Small, focused diffs.
- PRs: description, linked issue, `pytest -q` output, and spec updates to `specs/main.md` for behavior changes.

## Agent‑Specific Notes
- Realtime policy enforces ≤18 words and ≥3‑minute spacing with an ethics gate (`src/realtime/policy.py`).
- Nightly cards include `{wins, misses, drills, framework_of_day}` (`src/synthesis/cards.py`, tests cover shape).
- Env reference: `configs/env.sample` includes `FS_TOKEN, WEB_TOKEN, QDRANT_MCP_TOKEN, MCP_FS_URL, MCP_WEB_URL, FS_ROOT, ALLOW`.

