import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { VoiceInterface } from "@/components/VoiceInterface";
import { MicroDrillModal } from "@/components/MicroDrillModal";
import { useNudges } from "@/hooks/useNudges";
import { useReduceMotion } from "@/hooks/useReduceMotion";
import { Bell, Target } from "lucide-react";
import { cn } from "@/lib/utils";

interface LiveStageProps {
  onTranscriptChange?: (transcript: string) => void;
}

const NUDGE_BUDGET = 5; // Total nudges allowed per session

export function LiveStage({ onTranscriptChange }: LiveStageProps) {
  const { nudges, getTimeUntilNextNudge } = useNudges();
  const [showNudgeBanner, setShowNudgeBanner] = useState(false);
  const [previousNudgeCount, setPreviousNudgeCount] = useState(0);
  const [showDrillModal, setShowDrillModal] = useState(false);
  const prefersReducedMotion = useReduceMotion();

  const nudgesUsed = nudges.length;
  const nudgesRemaining = Math.max(0, NUDGE_BUDGET - nudgesUsed);

  // Show banner and play chime when new nudge appears
  useEffect(() => {
    if (nudges.length > previousNudgeCount) {
      setShowNudgeBanner(true);
      
      // Play soft chime only if motion is not reduced
      if (!prefersReducedMotion) {
        try {
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          oscillator.frequency.value = 800;
          oscillator.type = 'sine';
          
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
          
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 0.5);
        } catch (e) {
          // Silently fail if audio context is not available
          console.log("Audio context not available");
        }
      }

      // Hide banner after 3 seconds
      setTimeout(() => setShowNudgeBanner(false), 3000);
    }
    setPreviousNudgeCount(nudges.length);
  }, [nudges.length, previousNudgeCount, prefersReducedMotion]);

  const timeUntilNext = getTimeUntilNextNudge();
  const minutesUntilNext = Math.ceil(timeUntilNext / 60000);

  return (
    <>
      <div className="space-y-4">
        {/* Nudge Budget Indicator + Drill Button */}
        <Card className="p-4 bg-muted/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Nudge Budget</span>
            </div>
            <div className="flex items-center gap-3">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowDrillModal(true)}
              >
                <Target className="h-4 w-4 mr-2" />
                Micro-Drills
              </Button>
              <Badge 
                variant={nudgesRemaining > 2 ? "secondary" : "destructive"}
                className="tabular-nums"
              >
                {nudgesRemaining} left
              </Badge>
              {timeUntilNext > 0 && (
                <span className="text-xs text-muted-foreground">
                  Next available in {minutesUntilNext}m
                </span>
              )}
            </div>
          </div>
        </Card>

        {/* New Nudge Banner */}
        {showNudgeBanner && (
          <Card 
            className={cn(
              "p-4 bg-primary/10 border-primary",
              !prefersReducedMotion && "animate-in slide-in-from-top-4 fade-in duration-300"
            )}
          >
            <div className="flex items-center gap-2">
              <Bell className={cn("h-4 w-4 text-primary", !prefersReducedMotion && "animate-pulse")} />
              <p className="text-sm font-medium">New suggestion available</p>
            </div>
          </Card>
        )}

        {/* Voice Interface */}
        <VoiceInterface onTranscriptChange={onTranscriptChange} />
      </div>

      <MicroDrillModal open={showDrillModal} onOpenChange={setShowDrillModal} />
    </>
  );
}
