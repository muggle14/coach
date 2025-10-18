import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface PauseRingProps {
  isVisible: boolean;
  onComplete?: () => void;
  duration?: number; // in seconds (2-3s)
  className?: string;
}

export function PauseRing({ 
  isVisible, 
  onComplete, 
  duration = 2.5,
  className 
}: PauseRingProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isVisible) {
      setProgress(0);
      return;
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          onComplete?.();
          return 100;
        }
        return prev + (100 / (duration * 10));
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isVisible, duration, onComplete]);

  if (!isVisible) return null;

  const circumference = 2 * Math.PI * 32;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className={cn("fixed inset-0 z-50 flex items-center justify-center", className)}>
      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" />
      <Card className="relative z-10 border-warning/50 bg-warning/5 shadow-soft-xl">
        <CardContent className="flex items-center gap-4 p-6">
          <div className="relative h-16 w-16">
            <svg className="h-16 w-16 -rotate-90 transform">
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="3"
                fill="none"
                className="text-border"
              />
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="3"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="text-warning transition-all duration-100"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xl">⏸️</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-body font-semibold text-foreground">Pause</span>
            <span className="text-xs text-muted-foreground">→ BLUF</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
