import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PersonaType, PERSONA_DESCRIPTIONS, PERSONA_COLORS } from "@/types/persona";
import { ToneType } from "@/types/draft";
import { Sparkles, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface SmartHintBannerProps {
  personaHint?: PersonaType | null;
  toneHint?: ToneType | null;
  onAcceptPersona?: () => void;
  onAcceptTone?: () => void;
  onDismiss?: () => void;
}

export function SmartHintBanner({
  personaHint,
  toneHint,
  onAcceptPersona,
  onAcceptTone,
  onDismiss,
}: SmartHintBannerProps) {
  if (!personaHint && !toneHint) return null;

  return (
    <Card className="p-4 bg-primary/5 border-primary/20 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex items-start gap-3">
        <Sparkles className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
        
        <div className="flex-1 space-y-3">
          <p className="text-sm font-medium">Smart suggestions based on your patterns:</p>
          
          <div className="flex flex-wrap gap-2">
            {personaHint && (
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={cn("text-xs", PERSONA_COLORS[personaHint])}
                >
                  {personaHint} persona
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {PERSONA_DESCRIPTIONS[personaHint]}
                </span>
                {onAcceptPersona && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={onAcceptPersona}
                    className="h-6 px-2"
                  >
                    <Check className="h-3 w-3 mr-1" />
                    Use
                  </Button>
                )}
              </div>
            )}

            {toneHint && (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {toneHint} tone
                </Badge>
                <span className="text-xs text-muted-foreground">
                  You often use this tone with this audience
                </span>
                {onAcceptTone && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={onAcceptTone}
                    className="h-6 px-2"
                  >
                    <Check className="h-3 w-3 mr-1" />
                    Use
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        {onDismiss && (
          <Button
            size="icon"
            variant="ghost"
            onClick={onDismiss}
            className="h-6 w-6 flex-shrink-0"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
    </Card>
  );
}
