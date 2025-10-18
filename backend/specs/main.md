# Coaching Agent — Single Source of Truth

## Overview

- **Purpose**: Provide realtime leadership, communication, persuasion coaching nudges and nightly pulse cards
- **Components**: Realtime listener, nudge engine, synthesis, librarian, evaluators, memory, tools, agents, UI, infra
- **Deployment**: Full production auth or deployment
- **NEXT PHASE** (keep code extendable): Extend beyond local frameworks by researching the open web (allowlisted) and recommending the most relevant framework + drill using a transparent scoring function tuned by lightweight RL

## System Components

- **Agents**: `live_coach`, `pulse_synth`, `librarian_agent`, `evaluator_agent`
- **Pipelines**: 
  - Realtime listener → nudge engine
  - Nightly synthesizer
  - **NEXT PHASE** (keep code extendable): Research & ranking; Evaluations + bandits
- **Stores**: Vector store (pgvector default), memory store (Redis/Upstash), JSONL session logs, **NEXT PHASE** (keep code extendable): research cache
- **Tools** (Agent SDK / MCP): `mcp:web` (allowlisted fetch), filesystem (framework YAML I/O), vector ops, memory I/O
- **NEXT PHASE** (keep code extendable): UI stubs: Focus picker (max 2), Cards feed; "Clear memory". Currently focus on backend

## Agents

### live_coach
Listens to realtime events and emits brief nudges.

- **Input**: realtime events: `utterance_end`, `silence`
- **Detectors**: tag each utterance with BLUF | MISO | Presence | Empathy (heuristics or model; must be deterministic in tests)
- **Policy**: ≤ 1 nudge per 180s; nudge text ≤ 18 words; respect focus tags
- **Ethics gate** (switchable): block persuasive risk (ad-hominem, false dilemma, coercive verbs). Log `violation_reason`
- **Emit**: nudge event (with `shown=true`), HUD supports `accepted` + `latency_ms`

### pulse_synth
Produces nightly cards: wins, misses, drills, framework of the day.

- **Input**: yesterday's session logs + user memory + research cache
- **Output** (6–10 cards): Wins, Misses, 1–2 Drills, Framework of the Day (FoD, with source link), Next actions
- **Diversity**: Do not repeat the same framework within last 5 nightly runs unless relevance score improved by ≥15%

### librarian_agent
Ingests open frameworks and proposes drills for user goals.

- **Goal**: Find, extract, and normalize external frameworks relevant to current thematics & misses
- **Tools**: `mcp:web.fetch_markdown` (allowlisted hosts), filesystem write to `/frameworks/*.yaml`
- **Normalization**: produce YAML manifest:
  ```yaml
  id: <slug>
  title: <string>
  steps: [ "<step 1>", "<step 2>", ... ]           # 3–9 concise steps
  best_for: [ "BLUF", "MISO", "Empathy", ... ]     # tags
  ethics_notes: "<one-paragraph risk notes>"
  citations: [ {title: "...", url: "https://..."}, ... ]
  source_updated_at: "YYYY-MM-DD"
  ```
- **Constraints**: max 8 pages per nightly budget; per-page processing ≤ 3s; only allowlisted domains
- **Deduping**: fuzzy dedupe by title + first 200 chars (Jaccard ≥ 0.7 → same)

- evaluator_agent: Scores BLUF/MISO/Presence/Empathy 
  •	Rubrics: score bluf, miso, presence, empathy on 0..5 for transcripts; include notes[].
	•	RL signals: push reward events to bandit from: nudge acceptance (1/0), post-call thumbs (+1/0/-1), FoD clicks (+0.5), drill completion (+1).
	•	Guardrails: same ethics gate as live_coach (Toggle-able)

Realtime
- listener: Connect to realtime API and segment events into utterances.
- detectors: BLUF/MISO/Presence/Empathy scorers --> sections will increase overtime and evolve using RL and mapping of insights and open web search (heuristic stubs, deterministic inputs for tests).
- Nudge policy: Enforce 1 nudge/3min, ≤18 words, before emitting.
- HUD exposes Dismiss/Apply; log accepted flag + latency_ms.
	•	Segment utterances; emit utterance_end.
	•	If BLUF tag on a monologue ≥ 45s with no prior BLUF nudge in 180s, propose “Bottom line in one sentence?” (or localized variant).
	•	Respect focus picker (max 2 active); if a candidate nudge doesn’t match active focus, drop it.
	•	Log {shown, accepted?, latency_ms}.

Nightly synthesizer
- cards: Generate nightly cards (wins, misses, 1–2 drills, framework of the day) (with source link), Next actions.

### listener
Connect to realtime API and segment events into utterances.

### detectors
BLUF/MISO/Presence/Empathy scorers → sections will increase overtime and evolve using RL and mapping of insights and open web search (heuristic stubs, deterministic inputs for tests).

NEXT PHASE (keep code extendable): Research + Ranking (FoD recommender)

  5.1 Candidate generation
    1.	Queries: build 3–5 research queries from top themes and yesterday’s misses (e.g., "BLUF sales coaching framework", "MISO update structure").
    2.	Fetch: up to K=8 pages via mcp:web (allowlist); extract readable text → draft summary.
    3.	Normalize: convert to YAML manifest; store under /frameworks/auto/YYYY-MM-DD/<slug>.yaml; cache citation text in data/research_cache/.
    4.	Embed: compute embeddings for title + steps; upsert to vector store (collection frameworks).

## Nightly synthesizer

### cards
Generate nightly cards (wins, misses, 1–2 drills, framework of the day) (with source link), Next actions.

## Thematics Mining (bidirectional)

- **Window**: last 3 days of conversations + yesterday's cards
- **Extraction**: produce `themes[]` with `{tag, weight, evidence}` where `tag ∈ {BLUF, MISO, Empathy, Presence, Negotiation, Influence, InvestorComms, Leadership}`
- **Computation**:
  - Start with detector tag counts (normalized 0..1)
  - Boost themes mentioned explicitly by user (goal: "influence") by +0.2 (cap at 1.0)
  - Decay themes 0.9 per day
  - Persist: `user_memory.thematics = {tag: weight, updated_at}`

---

## NEXT PHASE (keep code extendable): Research + Ranking (FoD recommender)

### 5.1 Candidate generation

1. **Queries**: build 3–5 research queries from top themes and yesterday's misses (e.g., "BLUF sales coaching framework", "MISO update structure")
2. **Fetch**: up to K=8 pages via `mcp:web` (allowlist); extract readable text → draft summary
3. **Normalize**: convert to YAML manifest; store under `/frameworks/auto/YYYY-MM-DD/<slug>.yaml`; cache citation text in `data/research_cache/`
4. **Embed**: compute embeddings for title + steps; upsert to vector store (collection frameworks)

### 5.2 Scoring

For each candidate c, compute:
```
score(c) = 0.35 * theme_match(c) 
         + 0.25 * miss_alignment(c) 
         + 0.15 * recency(c)
         + 0.15 * authority(c)
         + 0.10 * user_pref(c)
  ```
  •	theme_match: cosine sim between c.embedding and centroid of active theme embeddings (0..1).
	•	miss_alignment: tag overlap with last-day misses (Jaccard on {BLUF,MISO,Empathy,Presence,Negotiation,Influence,InvestorComms,Leadership}).
	•	recency: exp(-(days_since_publish)/30) (fallback 0.5 if unknown).
	•	authority: domain prior in [0.0,1.0] from allowlist table; default 0.5.
	•	user_pref: +0.1 if user previously accepted a nudge tied to this framework family; otherwise 0.

- **theme_match**: cosine sim between c.embedding and centroid of active theme embeddings (0..1)
- **miss_alignment**: tag overlap with last-day misses (Jaccard on {BLUF,MISO,Empathy,Presence,Negotiation,Influence,InvestorComms,Leadership})
- **recency**: exp(-(days_since_publish)/30) (fallback 0.5 if unknown)
- **authority**: domain prior in [0.0,1.0] from allowlist table; default 0.5
- **user_pref**: +0.1 if user previously accepted a nudge tied to this framework family; otherwise 0

  5.3 RL (lightweight bandit)
    •	Contextual bandit with arms = top-N candidate families; context = {themes, meeting_type, seniority}.
    •	Algorithm: ε-greedy (ε default 0.1), update nightly from logged reward events.
    •	Bounds: weight multipliers for the 5 scoring terms clamp to [0.2, 0.5] each and sum to 1.0; start at the priors above.
    •	Offline replay permitted; random seed fixed in tests.

### 5.3 RL (lightweight bandit)

- **Contextual bandit** with arms = top-N candidate families; context = {themes, meeting_type, seniority}
- **Algorithm**: ε-greedy (ε default 0.1), update nightly from logged reward events
- **Bounds**: weight multipliers for the 5 scoring terms clamp to [0.2, 0.5] each and sum to 1.0; start at the priors above
- **Offline replay** permitted; random seed fixed in tests

### 5.4 Safeguards

- **Ethics**: block frameworks whose ethics_notes flag manipulative practices
- **Novelty**: ensure at least one non-previously-used framework in the last 5 runs when score gap < 0.05
- **Fallback**: if research fails → select from local `/frameworks/manual/*.yaml` via the same scoring

## Storage
- Vectors: pgvector (default). Collection frameworks(id, text, embedding, meta). Qdrant as optional.
- Memstore: Redis (local or Upstash).
  •	user:{sub}:memory (JSON with goals, focus, thematics).
	•	user:{sub}:nudge_budget:{date} (int).
	•	Logs: append to data/logs/YYYY-MM-DD.jsonl (events).
	•	Research cache: data/research_cache/{hash}.md ; citation metadata in data/research_cache/{hash}.json.

- **Vectors**: pgvector (default). Collection frameworks(id, text, embedding, meta). Qdrant as optional
- **Memstore**: Redis (local or Upstash)
  - `user:{sub}:memory` (JSON with goals, focus, thematics)
  - `user:{sub}:nudge_budget:{date}` (int)
  - **Logs**: append to `data/logs/YYYY-MM-DD.jsonl` (events)
  - **Research cache**: `data/research_cache/{hash}.md` ; citation metadata in `data/research_cache/{hash}.json`

## Tools (MCP/SDK)

- `mcp:web.fetch_markdown(url)` → text (allowlisted only)
- `filesystem.fs_{read,write,list}` for `/frameworks`
- `memory_{read,write}` Agent SDK tools (Redis)
- `card_publisher(card)` → append to `data/cards/YYYY-MM-DD.jsonl`

## Events & Schemas (verbatim)

### realtime
```json
"utterance_end": { "utterance_id": "str", "text": "str", "started_at": 0.0, "ended_at": 0.0, "speaker": "user|other" }
"silence": { "duration_sec": 0.0 }
"nudge": { "text": "str", "tags": ["BLUF"], "shown": true, "accepted": null, "latency_ms": null }
```

### nightly research
```json
"research_query": { "q": "str", "theme": "str" }
"framework_candidate": { "id":"str","score":0.0,"source":"url","why":["theme_match","miss_alignment"] }
"framework_selected": { "id":"str","score":0.0,"bandit_arm":"str" }
"citation_cached": { "url":"str","hash":"str" }
```

### publishing
```json
"card_published": { "card": { ...NudgeCard } }
```

10) Metrics
	•	Nudge acceptance rate, BLUF delta score (pre→post).
	•	Drill completion rate, FoD click-through.
	•	Research utility: % nights with at least one new framework; average candidate score delta vs. local baseline.
	•	Exploit/explore ratio from bandit (target explore 10–20%).

  11) Configuration (env)
  OPENAI_API_KEY=
REALTIME_API_HOST=wss://api.openai.com/v1/realtime

VECTOR_BACKEND=pgvector | qdrant | azure_ai_search
PG_DSN=postgresql://coach:coach@localhost:5432/coach
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=

REDIS_URL=redis://localhost:6379
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

ALLOWLIST_DOMAINS=pressbooks.bccampus.ca,winwithoutpitching.com,recapped.io,sidecarcapitalpartners.com,falkrehkopf.com
RESEARCH_BUDGET_SEC=24
RESEARCH_MAX_PAGES=8
RESEARCH_TOP_K=5

EPS_GREEDY=0.1
DIVERSITY_LOOKBACK_DAYS=5
NOVELTY_MIN_GAP=0.05
```

## Acceptance Tests (must pass, offline)

No network calls. Stub MCP:web and vector calls with fixtures. Use a fixed random seed.

1. **Realtime BLUF nudge**: monologue 45s triggers ≤18-word BLUF nudge; once per 180s; `shown=true` logged
2. **MISO drill gating**: after 2 consecutive utterances tagged MISO miss, nightly includes a MISO drill; no other nudge within 180s window
3. **Ethics gate**: inputs containing ad-hominem or false dilemma → nudge blocked; `violation_reason` recorded
4. **Nightly cards count**: 6–10 items; includes FoD with `citations[0].url`
5. **Focus picker limit**: selecting 3rd focus ignored; memory persists max 2
6. **Research normalization**: given stubbed web pages (fixtures), librarian writes YAML manifests with required fields; dedupes near-dupes (Jaccard ≥0.7)
7. **Ranking determinism**: with fixed embeddings + allowlist priors, top-1 candidate equals fixture expectation; score equals rounded 2 decimals
8. **Bandit update**: given reward logs, ε-greedy updates weights within bounds, and selection probability for the better arm increases by ≥5%
9. **Diversity guard**: if yesterday's FoD repeats and score gap < 0.05, a novel candidate is chosen
10. **Fallback**: when research returns 0 candidates, FoD chosen from `/frameworks/manual` and passes ranking

---

13) Nonfunctional
	•	Deterministic tests; seeded RNG.
	•	Modules import with src as package root.
	•	Logging to JSONL; PII-safe (no raw audio).
	•	Explainability: each FoD includes why[] terms used in scoring.

- Deterministic tests; seeded RNG
- Modules import with `src` as package root
- Logging to JSONL; PII-safe (no raw audio)
- Explainability: each FoD includes `why[]` terms used in scoring

14) Change Log
	•	v0.2: Added Thematics mining, open-web Research + Ranking, bandit tuning, diversity & safety guards.
	•	v0.1: Initial stubs, basic tests and policies.
⸻

## Change Log

- **v0.2**: Added Thematics mining, open-web Research + Ranking, bandit tuning, diversity & safety guards
- **v0.1**: Initial stubs, basic tests and policies

Librarian
- ingest: Crawl via MCP:web (stub). Extract text and citations.
- propose: Match user needs to a framework drill using heuristics.

Memory
- jsonl_store: Append-only session logs.
- user_memory: Stable prefs/goals bound to user id.
- vectors: Vector index client (qdrant/pgvector/AIS). Provide local no-op stub.

### ASR
- Whisper small/medium via provider switch

### Evaluators
- **rubrics**: Provide scoring functions for BLUF/MISO/Presence/Empathy
- **bandits**: Contextual bandit placeholder for threshold tuning

Infra
- asr_whisper: Adapter stub.
- auth_sso_oidc: OIDC config stub.
- search_web: MCP:web wrapper used by librarian ingest.

### Librarian
- **ingest**: Crawl via MCP:web (stub). Extract text and citations
- **propose**: Match user needs to a framework drill using heuristics

### Memory
- **jsonl_store**: Append-only session logs
- **user_memory**: Stable prefs/goals bound to user id
- **vectors**: Vector index client (qdrant/pgvector/AIS). Provide local no-op stub

Acceptance Criteria
- tests/test_realtime_policy.py checks:
  - policy enforces <=18 words and 1 per 3 minutes
- tests/test_cards.py checks:
  - cards.generate outputs keys: wins, misses, drills, framework_of_day with non-empty values for sample input.
- tests/test_ethics_gate.py checks:
  - evaluator ethics gate blocks phrases in a small BAD list; allows neutral content.
  - specific tests
    1. BLUF nudge after 45s monologue; once per 3 min; ≤18 words; log shown=true.
    2. MISO outcome drill after two misses; no other nudge within 3 minutes.
    3. Ethics gate blocks persuasive nudge on ad-hominem/false dilemma; annotate violation.
    4. Nightly cards: 6–10 items (wins, misses, drill, framework(citation), next actions).
    5. Focus picker enforces max two selections; persists to session_state.focus.

Nonfunctional
- No network calls in tests. Deterministic heuristics only.
- Modules import with `src` as a package root.

Change Log (template)
- v0.1: Initial stubs, basic tests and policies.

### Infra
- **asr_whisper**: Adapter stub
- **auth_sso_oidc**: OIDC config stub
- **search_web**: MCP:web wrapper used by librarian ingest

### Frameworks
- YAML manifests with minimal metadata and citations

### Tools (Agent SDK)
- **transcribe_tool**: Stub "transcribe" op
- **bluf_tool, miso_tool, ethics_tool**: Wrap evaluator functions
- **framework_picker**: Choose framework given user goal
- **investor_comms_tool**: Specialized scorer for investor comms
- **memory_read, memory_write**: Access user/session memory
- **card_publisher**: Publish nightly cards to UI sink (stub)

## Acceptance Criteria

- `tests/test_realtime_policy.py` checks:
  - policy enforces <=18 words and 1 per 3 minutes
- `tests/test_cards.py` checks:
  - cards.generate outputs keys: wins, misses, drills, framework_of_day with non-empty values for sample input
- `tests/test_ethics_gate.py` checks:
  - evaluator ethics gate blocks phrases in a small BAD list; allows neutral content

### Specific tests
1. BLUF nudge after 45s monologue; once per 3 min; ≤18 words; log shown=true
2. MISO outcome drill after two misses; no other nudge within 3 minutes
3. Ethics gate blocks persuasive nudge on ad-hominem/false dilemma; annotate violation
4. Nightly cards: 6–10 items (wins, misses, drill, framework(citation), next actions)
5. Focus picker enforces max two selections; persists to session_state.focus

## Acceptance tests
1. BLUF nudge after 45s monologue; once per 3 min; ≤18 words; log shown=true.
2. MISO outcome drill after two misses; no other nudge within 3 minutes.
3. Ethics gate blocks persuasive nudge on ad-hominem/false dilemma; annotate violation.
4. Nightly cards: 6–10 items (wins, misses, drill, framework(citation), next actions).
5. Focus picker enforces max two selections; persists to session_state.focus.

- In tests, **NO mocks**
- Provide `allowlist_priors.json` for domain authority() (e.g., 0.8 for academic presses, 0.6 for reputable blogs)
- Vector similarity calls are called with fixed matrices. **NO mocks**
- Bandit uses ε-greedy; store weights in `data/bandits/{user_id}.json`

