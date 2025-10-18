import { cn } from "@/lib/utils";
import { Zap } from "lucide-react";

interface NudgeBudgetRingProps {
  used: number;
  total: number;
  className?: string;
}

export function NudgeBudgetRing({ used, total, className }: NudgeBudgetRingProps) {
  const percentage = (used / total) * 100;
  const circumference = 2 * Math.PI * 36;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getColorClass = () => {
    if (percentage >= 90) return "text-destructive";
    if (percentage >= 70) return "text-warning";
    return "text-success";
  };

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="relative h-20 w-20">
        <svg className="h-20 w-20 -rotate-90 transform">
          <circle
            cx="40"
            cy="40"
            r="36"
            stroke="currentColor"
            strokeWidth="6"
            fill="none"
            className="text-border"
          />
          <circle
            cx="40"
            cy="40"
            r="36"
            stroke="currentColor"
            strokeWidth="6"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={cn("transition-all duration-500", getColorClass())}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <Zap className={cn("h-5 w-5", getColorClass())} />
          <span className={cn("text-xs font-bold", getColorClass())}>
            {total - used}
          </span>
        </div>
      </div>
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground">Nudges left</span>
        <span className="text-sm font-medium text-foreground">
          {total - used} of {total}
        </span>
      </div>
    </div>
  );
}
