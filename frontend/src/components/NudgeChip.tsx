import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, X } from "lucide-react";
import { Nudge, LENS_COLORS } from "@/types/nudges";
import { cn } from "@/lib/utils";

interface NudgeChipProps {
  nudge: Nudge;
  onApply: (text: string) => void;
  onDismiss: (id: string) => void;
  onShowDetails: () => void;
}

export function NudgeChip({ nudge, onApply, onDismiss, onShowDetails }: NudgeChipProps) {
  return (
    <Card className="p-4 bg-card border animate-in slide-in-from-bottom-4 fade-in duration-300">
      <div className="flex items-start gap-3">
        <Sparkles className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
        
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant="outline"
              className={cn("text-xs", LENS_COLORS[nudge.lens])}
            >
              {nudge.lens}
            </Badge>
            <span className="text-sm text-muted-foreground">{nudge.rationale}</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              size="sm"
              onClick={() => onApply(nudge.suggestedText)}
              className="h-8"
            >
              Apply phrasing
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onShowDetails}
              className="h-8"
            >
              Show details
            </Button>
          </div>
        </div>

        <Button
          size="icon"
          variant="ghost"
          onClick={() => onDismiss(nudge.id)}
          className="h-6 w-6 flex-shrink-0"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
