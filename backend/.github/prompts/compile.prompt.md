# Compile Prompt: Generate/Modify Code + Tests

You are a codegen agent for **coach-agentkit**. Follow **specs/main.md** literally.
 Read `specs/main.md` and generate or modify code and tests accordingly.

Goals
- Keep the repo structure intact.
- Implement only what the spec requires; avoid scope creep.
- Update or create tests under `tests/` to reflect acceptance criteria.

Process
1) Generate production-quality modules under `/src` matching the spec:
   - realtime/{listener,policy,detectors,ethics}.py
   - synthesis/cards.py, librarian/propose.py
   - evaluators/rubrics.py, bandits.py
   - storage/vector.py (pgvector + qdrant adapters), memory/store.py
   - schemas.py
2) Implement provider switch in `infra/asr_whisper.py` (local faster-whisper + OpenAI Audio).
3) Implement scripts: `scripts/run_realtime.py`, `scripts/nightly_synth.py`.
4) Emit tests in `/tests` that cover the **Acceptance tests** from the spec, with fixtures.
5) Keep event names/schemas EXACTLY as declared in specs. Serialize NudgeCard as JSON.
6) Respect `.env` vars from `configs/env.sample`. Default VECTOR_BACKEND=pgvector. Mark TODOs in code comments sparingly 

Constraints:
- Keep functions small, typed, documented.
- No dead code. Add TODOs only as `# QUESTION:` where the spec is ambiguous.
- Prefer cost-first settings (pgvector, local Redis, Whisper small).
- Do not change the spec text.

Constraints
- Keep changes small and focused.
- Follow existing style and naming.
- Do not add dependencies unless explicitly required by the spec.

Outputs
- Updated source files under `src/`.
- Updated tests under `tests/`.
- No extraneous files or licenses.

Deliverables:
- All code + tests updated.
- A short `README.md` quickstart section (run docker, set env, run scripts).