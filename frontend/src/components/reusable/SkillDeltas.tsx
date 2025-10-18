import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface SkillDelta {
  skill: string;
  delta: number; // positive or negative
  current: number; // percentage
  color?: string; // Tailwind color class
}

interface SkillDeltasProps {
  deltas: SkillDelta[];
  className?: string;
}

export function SkillDeltas({ deltas, className }: SkillDeltasProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {deltas.map((skill) => (
        <div key={skill.skill} className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-body font-medium text-foreground">
              {skill.skill}
            </span>
            <div className="flex items-center gap-2">
              <div className={cn(
                "flex items-center gap-1 text-body-lg font-bold",
                skill.delta > 0 ? "text-success" : skill.delta < 0 ? "text-destructive" : "text-muted-foreground"
              )}>
                {skill.delta > 0 ? (
                  <TrendingUp className="h-4 w-4" />
                ) : skill.delta < 0 ? (
                  <TrendingDown className="h-4 w-4" />
                ) : null}
                {skill.delta > 0 ? "+" : ""}{skill.delta}%
              </div>
              <span className="text-body text-muted-foreground">
                ({skill.current}%)
              </span>
            </div>
          </div>
          <div className="h-2 w-full rounded-full bg-border">
            <div
              className={cn(
                "h-2 rounded-full transition-all duration-500",
                skill.color || "bg-primary"
              )}
              style={{ width: `${skill.current}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
