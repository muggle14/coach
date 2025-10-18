import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Mic, MicOff, Pause, Square, AlertCircle } from "lucide-react";
import { useVoiceRecorder } from "@/hooks/useVoiceRecorder";
import { cleanTranscript } from "@/utils/transcriptCleaner";
import { useNudges } from "@/hooks/useNudges";
import { NudgeChip } from "@/components/NudgeChip";
import { NudgePanel } from "@/components/NudgePanel";

interface VoiceInterfaceProps {
  onTranscriptChange?: (transcript: string) => void;
}

export function VoiceInterface({ onTranscriptChange }: VoiceInterfaceProps) {
  const [autoClean, setAutoClean] = useState(true);
  const [editedTranscript, setEditedTranscript] = useState("");
  const [useTextMode, setUseTextMode] = useState(false);
  const [showPanel, setShowPanel] = useState(false);

  const {
    nudges,
    rationaleCards,
    addNudge,
    removeNudge,
    simulateNudge,
  } = useNudges();

  const {
    state,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    setTranscript,
  } = useVoiceRecorder();

  const displayTranscript = autoClean 
    ? cleanTranscript(state.transcript, true)
    : state.transcript;

  // Notify parent of transcript changes
  useEffect(() => {
    if (onTranscriptChange) {
      onTranscriptChange(displayTranscript);
    }
  }, [displayTranscript, onTranscriptChange]);

  // Simulate nudges when recording (for demo purposes)
  useEffect(() => {
    if (state.isRecording && !state.isPaused && state.transcript.length > 50) {
      const timer = setTimeout(() => {
        const mockNudges = simulateNudge();
        mockNudges.forEach((nudge) => {
          addNudge(nudge);
        });
      }, 5000); // Show nudge after 5 seconds of recording

      return () => clearTimeout(timer);
    }
  }, [state.isRecording, state.isPaused, state.transcript, addNudge, simulateNudge]);

  const handleApplyPhrasing = (text: string) => {
    setEditedTranscript((prev) => {
      const newText = prev ? `${prev}\n\n${text}` : text;
      setTranscript(newText);
      return newText;
    });
  };

  const handleStartStop = () => {
    if (!state.isRecording) {
      startRecording();
      setEditedTranscript("");
    } else {
      stopRecording();
      setEditedTranscript(displayTranscript);
    }
  };

  const handlePauseResume = () => {
    if (state.isPaused) {
      resumeRecording();
    } else {
      pauseRecording();
    }
  };

  return (
    <>
      <div className="space-y-6">
      {/* Permission Denied Warning */}
      {state.permissionDenied && !useTextMode && (
        <Alert className="bg-muted border-border">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Microphone access was denied. Switching to text mode.{" "}
            <Button
              variant="link"
              className="p-0 h-auto"
              onClick={() => setUseTextMode(true)}
            >
              Continue with text
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Voice Controls */}
      {!useTextMode && (
        <Card className="p-8">
          <div className="space-y-6">
            {/* Auto-clean Toggle */}
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-clean" className="text-base">
                Auto-clean transcript
              </Label>
              <Switch
                id="auto-clean"
                checked={autoClean}
                onCheckedChange={setAutoClean}
              />
            </div>

            {/* VU Meter */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Input Level</Label>
              <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-100 ease-out"
                  style={{
                    width: `${state.audioLevel * 100}%`,
                    opacity: state.isRecording && !state.isPaused ? 1 : 0.3,
                  }}
                />
              </div>
            </div>

            {/* Microphone Controls */}
            <div className="flex justify-center gap-4">
              {/* Main Record/Stop Button */}
              <Button
                size="lg"
                onClick={handleStartStop}
                className={`h-24 w-24 rounded-full transition-all ${
                  state.isRecording
                    ? "bg-destructive hover:bg-destructive/90"
                    : "bg-primary hover:bg-primary/90"
                }`}
              >
                {state.isRecording ? (
                  <Square className="h-10 w-10" />
                ) : (
                  <Mic className="h-10 w-10" />
                )}
              </Button>

              {/* Pause/Resume Button (only visible when recording) */}
              {state.isRecording && (
                <Button
                  size="lg"
                  variant="outline"
                  onClick={handlePauseResume}
                  className="h-24 w-24 rounded-full"
                >
                  {state.isPaused ? (
                    <Mic className="h-8 w-8" />
                  ) : (
                    <Pause className="h-8 w-8" />
                  )}
                </Button>
              )}
            </div>

            {/* Status */}
            <div className="text-center">
              <p className="text-sm font-medium">
                {!state.isRecording && "Press microphone to start"}
                {state.isRecording && !state.isPaused && (
                  <span className="flex items-center justify-center gap-2">
                    <span className="inline-block h-2 w-2 rounded-full bg-destructive animate-pulse" />
                    Recording...
                  </span>
                )}
                {state.isRecording && state.isPaused && "Paused"}
              </p>
            </div>
          </div>
        </Card>
      )}

        {/* Nudge Display */}
        {nudges.length > 0 && (
          <div className="space-y-3" role="region" aria-live="polite" aria-label="Real-time communication nudges">
            {nudges.map((nudge) => (
              <NudgeChip
                key={nudge.id}
                nudge={nudge}
                onApply={handleApplyPhrasing}
                onDismiss={removeNudge}
                onShowDetails={() => setShowPanel(true)}
              />
            ))}
          </div>
        )}

        {/* Transcript Display/Edit */}
      <Card className="p-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-base">Transcript</Label>
            {state.transcript && (
              <span className="text-sm text-muted-foreground">
                {autoClean ? "Auto-cleaned" : "Raw"}
              </span>
            )}
          </div>

          <Textarea
            value={
              state.isRecording
                ? displayTranscript
                : editedTranscript || displayTranscript
            }
            onChange={(e) => {
              if (!state.isRecording) {
                setEditedTranscript(e.target.value);
                setTranscript(e.target.value);
              }
            }}
            placeholder={
              useTextMode || state.permissionDenied
                ? "Type your message here..."
                : "Your transcript will appear here..."
            }
            className="min-h-[200px] resize-none"
            disabled={state.isRecording}
          />

          {!state.isRecording && state.transcript && (
            <p className="text-xs text-muted-foreground">
              Click to edit the transcript
            </p>
          )}
        </div>
      </Card>

      {/* Text Mode Fallback */}
      {(useTextMode || state.permissionDenied) && (
        <div className="text-center">
          <Button
            variant="outline"
            onClick={() => {
              setUseTextMode(false);
              startRecording();
            }}
          >
            <MicOff className="mr-2 h-4 w-4" />
            Try voice mode again
          </Button>
        </div>
      )}
      </div>

      {/* Nudge Panel */}
      <NudgePanel
        open={showPanel}
        onOpenChange={setShowPanel}
        currentNudges={nudges}
        rationaleCards={rationaleCards}
        onApply={handleApplyPhrasing}
      />
    </>
  );
}
