import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, AlertCircle, HelpCircle } from "lucide-react";

interface WarmupStageProps {
  onComplete?: () => void;
}

interface Objection {
  id: string;
  label: string;
  rebuttal: string;
}

export function WarmupStage({ onComplete }: WarmupStageProps) {
  const [objective, setObjective] = useState("");
  const [risk, setRisk] = useState("");
  const [ask, setAsk] = useState("");
  const [showTalkTrack, setShowTalkTrack] = useState(false);

  // Mock objections (could come from /api/objections)
  const objections: Objection[] = [
    {
      id: "timing",
      label: "Timeline concerns",
      rebuttal: "I understand timing is tight. Let's break this into phases so we can deliver value incrementally.",
    },
    {
      id: "resources",
      label: "Resource constraints",
      rebuttal: "Good point. I've mapped out the resource needs and have some options for how we could redistribute work.",
    },
    {
      id: "priority",
      label: "Competing priorities",
      rebuttal: "I hear you. Let's align on which outcomes matter most this quarter so we can sequence appropriately.",
    },
  ];

  const talkTrack = `Opening: "${objective || '[Your objective]'}"

Key point: Address the risk around ${risk || '[your identified risk]'}

Transition to ask: "${ask || '[Your specific ask]'}"

Close: Confirm next steps and timeline.`;

  const handleGenerate = () => {
    if (objective && risk && ask) {
      setShowTalkTrack(true);
    }
  };

  const handleInsertRebuttal = (rebuttal: string) => {
    console.log("Insert rebuttal:", rebuttal);
    // This would insert into the transcript or prepare for the session
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <Card className="p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-1">Warm-up (60 sec)</h2>
            <p className="text-sm text-muted-foreground">
              Set your intention for this session
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="objective" className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-primary" />
                What's your objective?
              </Label>
              <Input
                id="objective"
                placeholder="e.g., Get approval for Q2 roadmap shift"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="risk" className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-destructive" />
                What's one risk?
              </Label>
              <Input
                id="risk"
                placeholder="e.g., They may push back on timeline"
                value={risk}
                onChange={(e) => setRisk(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ask" className="flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-primary" />
                What's one specific ask?
              </Label>
              <Input
                id="ask"
                placeholder="e.g., Confirm we can deprioritize Feature X"
                value={ask}
                onChange={(e) => setAsk(e.target.value)}
              />
            </div>

            <Button 
              onClick={handleGenerate}
              disabled={!objective || !risk || !ask}
              className="w-full"
            >
              Generate Talk Track
            </Button>
          </div>
        </div>
      </Card>

      {showTalkTrack && (
        <>
          <Card className="p-6 bg-muted/50">
            <h3 className="text-sm font-semibold mb-3">Your Talk Track</h3>
            <pre className="text-sm whitespace-pre-wrap font-sans text-foreground">
              {talkTrack}
            </pre>
          </Card>

          <Card className="p-6">
            <h3 className="text-sm font-semibold mb-3">Likely Objections</h3>
            <p className="text-xs text-muted-foreground mb-4">
              Tap to insert a prepared rebuttal
            </p>
            <div className="space-y-3">
              {objections.map((objection) => (
                <div
                  key={objection.id}
                  className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <Badge variant="outline" className="mb-2">
                      {objection.label}
                    </Badge>
                    <p className="text-sm">{objection.rebuttal}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleInsertRebuttal(objection.rebuttal)}
                  >
                    Insert
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          {onComplete && (
            <Button onClick={onComplete} className="w-full" size="lg">
              Start Session
            </Button>
          )}
        </>
      )}
    </div>
  );
}
