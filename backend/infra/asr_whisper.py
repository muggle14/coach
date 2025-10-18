from typing import Iterable, Literal

ASRProvider = Literal["openai", "local"]


class ASR:
    def __init__(self, provider: ASRProvider = "local", model: str = "small"):
        self.provider = provider
        self.model = model
        # TODO: init faster-whisper model or OpenAI Audio client

    def transcribe_stream(self, audio_chunks: Iterable[bytes]) -> Iterable[str]:
        """Yield partial transcripts for realtime loop."""
        if False:  # placeholder to keep as generator form
            yield ""
        return

