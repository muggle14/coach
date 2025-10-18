import json
import time
from typing import Iterable, Dict, Any, List


def stream_events(source: Iterable[str]) -> Iterable[Dict[str, Any]]:
    """Stub realtime stream that converts lines of text into utterance events.

    Each item in `source` is treated as a separate utterance with a timestamp index.
    """
    for idx, line in enumerate(source):
        yield {
            "type": "utterance",
            "ts": idx,  # deterministic index for tests
            "text": line.strip(),
            "speaker": "user" if idx % 2 == 0 else "peer",
        }


# Optional scaffolded realtime loop against a websocket Realtime API
import websockets  # type: ignore
from src.realtime.policy import NudgePolicy
from src.realtime.detectors import classify, bluf_marker_present, miso_parse, bluf_score, miso_score, presence_empathy
from src.realtime.ethics import allow as ethics_allow, check_violations
from src.telemetry import logger as telemetry


class RealtimeLoop:
    def __init__(self, ws_url: str, token: str, session_id: str = "dev", focus: List[str] | None = None, min_gap_sec: int | None = None):
        self.ws_url = ws_url
        self.token = token
        self.session_id = session_id
        self.focus = focus or ["BLUF", "MISO"]
        self.policy = NudgePolicy(min_gap_sec or 180)
        self._bluf_shown = False
        self._miso_outcome_missed = 0
        self._suppress_until = 0.0

    async def run(self, text_stream):
        async with websockets.connect(
            self.ws_url, extra_headers={"Authorization": f"Bearer {self.token}"}
        ) as ws:
            async for (utt_id, chunk) in text_stream:
                if chunk.get("event") == "utterance_end":
                    text = chunk["text"]
                    now = time.time()
                    duration = float(chunk.get("duration_sec") or 0.0)
                    if duration <= 0:
                        # fallback rough estimate: 120wpm ~ 0.5s per word
                        duration = 0.5 * len(text.split())

                    det = classify(text, utt_id)
                    scores = {
                        "BLUF": bluf_score(text),
                        "MISO": miso_score(text),
                        **presence_empathy(text),
                    }

                    # tags per schema example
                    miso = miso_parse(text)
                    present = miso["present"]  # type: ignore[index]
                    miso_tag = "MISO:" + "".join([k for k in ["M", "I", "S", "O"] if present.get(k)])  # type: ignore[arg-type]
                    bluf_missing = not bluf_marker_present(text)
                    tags = ["BLUF:might-missing" if bluf_missing else "BLUF:ok", miso_tag]
                    telemetry.utterance_event(self.session_id, utt_id, "user", text, tags, scores)

                    violations = check_violations(text)
                    if violations:
                        telemetry.ethics_event(self.session_id, violations, action="block_nudge")
                        continue

                    if now < self._suppress_until:
                        continue

                    # BLUF nudge: monologue >45s and no BLUF marker; only once
                    if (
                        "BLUF" in self.focus
                        and bluf_missing
                        and duration > 45.0
                        and not self._bluf_shown
                    ):
                        nudge = "Bottom line in one sentence?"
                        if self.policy.allow(now, nudge):
                            self._bluf_shown = True
                            telemetry.nudge_decision(
                                self.session_id,
                                utt_id,
                                "BLUF",
                                nudge,
                                True,
                                False,
                                0,
                                ">45s no BLUF",
                                self.focus,
                            )
                            await ws.send(json.dumps({"type": "client_event", "event": "nudge", "text": nudge}))
                            continue

                    # MISO drill: Outcome missed twice
                    if "MISO" in self.focus:
                        outcome_present = bool(present.get("O"))  # type: ignore[arg-type]
                        miso_present_any = any(present.values())  # type: ignore[union-attr]
                        if miso_present_any and not outcome_present:
                            self._miso_outcome_missed += 1
                        else:
                            self._miso_outcome_missed = 0

                        if self._miso_outcome_missed >= 2:
                            nudge = "Try a 3-minute MISO drill."
                            if self.policy.allow(now, nudge):
                                telemetry.nudge_decision(
                                    self.session_id,
                                    utt_id,
                                    "MISO",
                                    nudge,
                                    True,
                                    False,
                                    0,
                                    "Outcome missed twice",
                                    self.focus,
                                )
                                self._suppress_until = now + 180.0
                                await ws.send(json.dumps({"type": "client_event", "event": "nudge", "text": nudge}))
                                self._miso_outcome_missed = 0
