import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { RationaleCard, LENS_COLORS, Nudge } from "@/types/nudges";
import { cn } from "@/lib/utils";

interface NudgePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentNudges: Nudge[];
  rationaleCards: RationaleCard[];
  onApply: (text: string) => void;
}

export function NudgePanel({ 
  open, 
  onOpenChange, 
  currentNudges,
  rationaleCards,
  onApply 
}: NudgePanelProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Communication Insights</SheetTitle>
          <SheetDescription>
            Detailed rationale and suggestions for this session
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-120px)] mt-6">
          <div className="space-y-6 pr-4">
            {/* Current Nudges */}
            {currentNudges.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Active Nudges</h3>
                {currentNudges.map((nudge) => (
                  <Card key={nudge.id} className="overflow-hidden">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <Badge
                          variant="outline"
                          className={cn("text-xs", LENS_COLORS[nudge.lens])}
                        >
                          {nudge.lens}
                        </Badge>
                      </div>
                      <CardTitle className="text-base mt-2">
                        {nudge.rationale}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground">
                        {nudge.fullRationale}
                      </p>
                      
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-sm italic">{nudge.suggestedText}</p>
                      </div>

                      <Button
                        size="sm"
                        onClick={() => {
                          onApply(nudge.suggestedText);
                          onOpenChange(false);
                        }}
                        className="w-full"
                      >
                        Apply this phrasing
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {currentNudges.length > 0 && rationaleCards.length > 0 && (
              <Separator />
            )}

            {/* Rationale Cards */}
            {rationaleCards.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Session Insights</h3>
                {rationaleCards.map((card) => (
                  <Card key={card.id}>
                    <CardHeader>
                      <Badge
                        variant="outline"
                        className={cn("w-fit text-xs", LENS_COLORS[card.lens])}
                      >
                        {card.lens}
                      </Badge>
                      <CardTitle className="text-base mt-2">{card.title}</CardTitle>
                      <CardDescription>{card.rationale}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {card.examples.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm font-medium">Examples:</p>
                          {card.examples.map((example, idx) => (
                            <div key={idx} className="p-2 bg-muted rounded text-sm">
                              {example}
                            </div>
                          ))}
                        </div>
                      )}

                      {card.impact && (
                        <div className="p-3 bg-primary/5 rounded-lg border border-primary/10">
                          <p className="text-sm">
                            <span className="font-medium">Impact:</span> {card.impact}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {currentNudges.length === 0 && rationaleCards.length === 0 && (
              <div className="text-center py-12">
                <p className="text-sm text-muted-foreground">
                  No insights available yet. Start speaking to receive real-time nudges.
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
