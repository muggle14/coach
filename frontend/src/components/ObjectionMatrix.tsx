import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Objection, ObjectionRebuttal, COMMON_OBJECTIONS } from "@/types/objections";
import { LENS_COLORS } from "@/types/nudges";
import { TONE_DESCRIPTIONS } from "@/types/draft";
import { Shield, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface ObjectionMatrixProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsertRebuttal?: (text: string) => void;
}

export function ObjectionMatrix({ open, onOpenChange, onInsertRebuttal }: ObjectionMatrixProps) {
  const [selectedObjection, setSelectedObjection] = useState<Objection | null>(null);
  const { toast } = useToast();

  const handleCopyRebuttal = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "Rebuttal copied successfully",
    });
  };

  const handleInsert = (text: string) => {
    if (onInsertRebuttal) {
      onInsertRebuttal(text);
      toast({
        title: "Inserted",
        description: "Rebuttal inserted into transcript",
      });
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-xl">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Objection Matrix
          </SheetTitle>
          <SheetDescription>
            Quick rebuttals for common objections
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-120px)] mt-6">
          <div className="space-y-6 pr-4">
            {/* Objection Grid */}
            {!selectedObjection && (
              <div>
                <h3 className="text-sm font-semibold mb-3">Common Objections</h3>
                <div className="grid grid-cols-2 gap-2">
                  {COMMON_OBJECTIONS.map((objection) => (
                    <Button
                      key={objection.id}
                      variant="outline"
                      className="h-auto py-3 justify-start text-left"
                      onClick={() => setSelectedObjection(objection)}
                    >
                      {objection.label}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Selected Objection Rebuttals */}
            {selectedObjection && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedObjection(null)}
                  >
                    ← Back
                  </Button>
                  <h3 className="text-sm font-semibold">"{selectedObjection.label}"</h3>
                </div>

                <div className="space-y-3">
                  {selectedObjection.rebuttals.map((rebuttal, idx) => (
                    <Card key={idx} className="p-4 space-y-3">
                      {/* Tone & Lens Badges */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="default">{rebuttal.tone}</Badge>
                        <Badge
                          variant="outline"
                          className={cn("text-xs", LENS_COLORS[rebuttal.lens])}
                        >
                          {rebuttal.lens}
                        </Badge>
                      </div>

                      {/* Rebuttal Text */}
                      <p className="text-sm">{rebuttal.text}</p>

                      {/* Rationale */}
                      <div className="bg-muted/50 rounded p-2">
                        <p className="text-xs text-muted-foreground">
                          <span className="font-semibold">Why this works:</span>{" "}
                          {rebuttal.rationale}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        {onInsertRebuttal && (
                          <Button
                            size="sm"
                            onClick={() => handleInsert(rebuttal.text)}
                          >
                            Insert
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCopyRebuttal(rebuttal.text)}
                        >
                          <Copy className="h-3 w-3 mr-1" />
                          Copy
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
