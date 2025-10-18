import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { NudgeBudgetRing } from "@/components/NudgeBudgetRing";
import { VUMeter } from "@/components/VUMeter";
import { PauseCoach } from "@/components/PauseCoach";
import { SessionLayout } from "@/layouts/SessionLayout";
import { useSessionStore } from "@/store/sessionStore";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { Mic, MicOff, Copy, CornerDownLeft, Undo2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// Highlight keywords in transcript
const HIGHLIGHT_PATTERNS = {
  bluf: { regex: /\b(BLUF|bottom line up front):/gi, color: "bg-tone-direct/20 border-tone-direct" },
  boundary: { regex: /\b(boundary|not negotiable|must have|non-negotiable)\b/gi, color: "bg-warning/20 border-warning" },
  tradeOff: { regex: /\b(trade-off|trade off|prioritize|defer|instead)\b/gi, color: "bg-tone-data-led/20 border-tone-data-led" },
  empathy: { regex: /\b(I understand|appreciate|recognize|acknowledge)\b/gi, color: "bg-tone-diplomatic/20 border-tone-diplomatic" },
  data: { regex: /\b(based on|data shows|metrics|analytics|numbers)\b/gi, color: "bg-success/20 border-success" },
};

export default function StrategyLive() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const sessionStore = useSessionStore();
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState(sessionStore.live.transcript);
  const [showPauseCoach, setShowPauseCoach] = useState(false);
  const [highlightedSuggestion, setHighlightedSuggestion] = useState<string>("");
  const [liveRegionMessage, setLiveRegionMessage] = useState<string>("");
  const transcriptRef = useRef<HTMLDivElement>(null);

  const nudgesUsed = sessionStore.live.nudgeBudget;

  // Auto-scroll transcript
  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [transcript]);

  // Highlight keywords in transcript
  const highlightTranscript = (text: string): React.ReactNode[] => {
    if (!text) return [];

    const segments: { text: string; highlight?: string }[] = [{ text }];

    // Apply all highlight patterns
    Object.entries(HIGHLIGHT_PATTERNS).forEach(([key, { regex, color }]) => {
      const newSegments: typeof segments = [];
      
      segments.forEach((segment) => {
        if (segment.highlight) {
          newSegments.push(segment);
          return;
        }

        const parts = segment.text.split(regex);
        const matches = segment.text.match(regex) || [];
        
        parts.forEach((part, i) => {
          if (part) newSegments.push({ text: part });
          if (matches[i]) {
            newSegments.push({ text: matches[i], highlight: color });
          }
        });
      });

      segments.length = 0;
      segments.push(...newSegments);
    });

    return segments.map((segment, i) => 
      segment.highlight ? (
        <span key={i} className={cn("rounded border px-1 py-0.5", segment.highlight)}>
          {segment.text}
        </span>
      ) : (
        <span key={i}>{segment.text}</span>
      )
    );
  };

  const handleInsert = () => {
    if (nudgesUsed <= 0) {
      const message = "Nudge budget exhausted. You've used all your coaching nudges.";
      setLiveRegionMessage(message);
      toast({
        title: "Nudge budget exhausted",
        description: "You've used all your coaching nudges",
        variant: "destructive",
      });
      return;
    }

    if (!highlightedSuggestion) {
      const message = "No suggestion selected. Use the Coach Panel to select a suggestion.";
      setLiveRegionMessage(message);
      toast({
        title: "No suggestion selected",
        description: "Use the Coach Panel to select a suggestion",
        variant: "destructive",
      });
      return;
    }

    const newText = transcript + "\n\n" + highlightedSuggestion;
    setTranscript(newText);
    sessionStore.setLive({ transcript: newText });
    sessionStore.appendDraft(highlightedSuggestion);
    sessionStore.decrementNudges();
    setHighlightedSuggestion("");
    
    const message = "Suggestion added to transcript. Nudge budget decreased.";
    setLiveRegionMessage(message);
    toast({
      title: "Inserted",
      description: "Suggestion added to transcript",
    });
  };

  const handleMicToggle = () => {
    const newState = !isRecording;
    setIsRecording(newState);
    
    if (newState) {
      // Simulate streaming transcript (in production, connect to voice API)
      const mockTranscript = "This is a simulated live transcript. In production, this would be real-time voice-to-text.";
      setTranscript(transcript + "\n\n[Recording started]\n" + mockTranscript);
      setLiveRegionMessage("Recording started. Speak now.");
    } else {
      setLiveRegionMessage("Recording stopped. Processing speech.");
    }
    
    toast({
      title: isRecording ? "Recording stopped" : "Recording started",
      description: isRecording ? "Processing speech..." : "Speak now",
    });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(transcript);
    toast({ title: "Copied", description: "Transcript copied to clipboard" });
  };

  const handleUndo = () => {
    const lines = transcript.split("\n");
    if (lines.length > 1) {
      lines.pop();
      setTranscript(lines.join("\n"));
      setLiveRegionMessage("Last change reverted.");
      toast({ title: "Undone", description: "Last change reverted" });
    }
  };

  const handlePauseCoach = () => {
    setShowPauseCoach(true);
    setLiveRegionMessage("Pause coach activated for 3 seconds.");
  };


  const handleEndSession = () => {
    sessionStore.setLive({ transcript });
    navigate("/debrief");
  };

  useKeyboardShortcuts({
    onInsert: handleInsert,
    onMic: handleMicToggle,
    onUndo: handleUndo,
    onPause: handlePauseCoach,
    onRecommendation1: () => (window as any).__selectRecommendation?.(0),
    onRecommendation2: () => (window as any).__selectRecommendation?.(1),
    onRecommendation3: () => (window as any).__selectRecommendation?.(2),
    onRecommendation4: () => (window as any).__selectRecommendation?.(3),
    onRecommendation5: () => (window as any).__selectRecommendation?.(4),
  });

  return (
    <SessionLayout showCoachPanel>
      {/* ARIA live region for screen readers */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {liveRegionMessage}
      </div>
      
      <PauseCoach
        isVisible={showPauseCoach}
        onComplete={() => setShowPauseCoach(false)}
        duration={3}
      />

      <div className="flex h-full flex-col space-y-4">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-h1">Live</h1>
              <p className="mt-1 text-body text-muted-foreground">
                Real-time conversation practice
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowPauseCoach(true)}
              className="h-12 w-12 rounded-full border-2 border-primary/30"
              aria-label="Pause Coach"
            >
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            </Button>
          </div>
          <NudgeBudgetRing used={6 - nudgesUsed} total={6} />
        </div>

        {/* Live Transcript Panel */}
        <Card className="flex-1 overflow-hidden shadow-soft-xl">
          <CardContent className="flex h-full flex-col p-0">
            {/* Transcript Header */}
            <div className="border-b border-border px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Live Transcript</span>
                {isRecording && (
                  <span className="flex items-center gap-2 text-xs text-success">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-success" />
                    Recording
                  </span>
                )}
              </div>
            </div>

            {/* Transcript Content (Read-only with highlights) */}
            <div 
              ref={transcriptRef}
              className="flex-1 overflow-y-auto p-4 font-mono text-body leading-relaxed"
              aria-live="polite"
              aria-atomic="false"
              data-testid="live-transcript"
              aria-readonly="true"
            >
              {transcript ? (
                <div className="whitespace-pre-wrap" data-testid="transcript-content">
                  {highlightTranscript(transcript)}
                </div>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  <p className="text-center">
                    Press the microphone button to start recording
                    <br />
                    <span className="text-xs">Your live conversation will appear here with highlights</span>
                  </p>
                </div>
              )}
            </div>

            {/* Word Count */}
            <div className="border-t border-border px-4 py-2 text-right">
              <span className="text-xs text-muted-foreground">
                {transcript.split(/\s+/).filter(Boolean).length} words
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Sticky Bottom Bar */}
        <div className="sticky bottom-0 rounded-lg border border-border bg-card p-4 shadow-soft-xl">
          <div className="flex items-center justify-between gap-4">
            {/* Left Actions */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleInsert}
                disabled={nudgesUsed <= 0}
                className="gap-2"
              >
                <CornerDownLeft className="h-4 w-4" />
                Insert <kbd className="ml-1 rounded bg-muted px-1.5 py-0.5 text-xs">I</kbd>
              </Button>
              <Button variant="outline" size="sm" onClick={handleCopy} className="gap-2">
                <Copy className="h-4 w-4" />
                Copy
              </Button>
              <Button variant="outline" size="sm" onClick={handleUndo} className="gap-2">
                <Undo2 className="h-4 w-4" />
                Undo
              </Button>
            </div>

            {/* Center Mic */}
            <div className="flex flex-col items-center gap-2">
              <Button
                variant={isRecording ? "destructive" : "default"}
                size="lg"
                onClick={handleMicToggle}
                className={cn(
                  "h-16 w-16 rounded-full shadow-lg",
                  isRecording && "animate-pulse"
                )}
                aria-label={isRecording ? "Stop recording" : "Start recording"}
              >
                {isRecording ? (
                  <MicOff className="h-6 w-6" />
                ) : (
                  <Mic className="h-6 w-6" />
                )}
              </Button>
              {isRecording && <VUMeter isActive={isRecording} />}
              <kbd className="rounded bg-muted px-2 py-1 text-xs">M</kbd>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              <Button size="lg" onClick={handleEndSession} variant="outline">
                End Session
              </Button>
            </div>
          </div>
        </div>
      </div>
    </SessionLayout>
  );
}
