import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { AlertTriangle, Wind, Mail, ChevronDown, ChevronUp } from "lucide-react";
import { BLUF, CalmCue } from "@/utils/crisisHelpers";
import { cn } from "@/lib/utils";

interface CrisisRailProps {
  bluf: BLUF;
  calmCue: CalmCue;
  onGenerateEscalationEmail: () => void;
}

export function CrisisRail({ bluf, calmCue, onGenerateEscalationEmail }: CrisisRailProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="space-y-4">
      <Card className="border-destructive/50 bg-destructive/5">
        <CollapsibleTrigger className="w-full p-4 hover:bg-destructive/10 transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <h3 className="font-semibold text-left">Crisis Rail</h3>
              <Badge variant="destructive" className="text-xs">
                High Stakes
              </Badge>
            </div>
            {isOpen ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="p-4 pt-0 space-y-4">
            {/* BLUF Card */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-1 w-1 rounded-full bg-destructive" />
                <h4 className="text-sm font-semibold">BLUF (Bottom Line Up Front)</h4>
              </div>

              <Card className="p-3 bg-background">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1">
                      BOTTOM LINE
                    </p>
                    <p className="text-sm font-medium">{bluf.bottomLine}</p>
                  </div>

                  <Separator />

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1">RISKS</p>
                    <ul className="space-y-1">
                      {bluf.risks.map((risk, idx) => (
                        <li key={idx} className="text-sm flex items-start gap-2">
                          <span className="text-destructive mt-1">•</span>
                          <span>{risk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Separator />

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1">THE ASK</p>
                    <p className="text-sm">{bluf.ask}</p>
                  </div>

                  <Separator />

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1">
                      FALLBACK PATH
                    </p>
                    <p className="text-sm text-muted-foreground">{bluf.fallbackPath}</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Calm Card */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Wind className="h-4 w-4 text-primary" />
                <h4 className="text-sm font-semibold">Take a Breath</h4>
              </div>

              <Card className="p-3 bg-primary/5 border-primary/20">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Wind className="h-4 w-4 text-primary" />
                    </div>
                    <p className="text-sm font-medium">{calmCue.breathInstruction}</p>
                  </div>
                  <div className="pl-10">
                    <p className="text-xs text-muted-foreground italic">
                      "{calmCue.reframeLine}"
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Escalation Email Button */}
            <Button
              onClick={onGenerateEscalationEmail}
              variant="outline"
              className="w-full"
              size="sm"
            >
              <Mail className="h-4 w-4 mr-2" />
              Generate Escalation Email
            </Button>
          </div>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
