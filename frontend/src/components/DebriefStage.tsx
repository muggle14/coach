import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, TrendingUp, BookOpen, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface DebriefStageProps {
  transcript?: string;
}

export function DebriefStage({ transcript }: DebriefStageProps) {
  const navigate = useNavigate();

  // Mock summary data (would come from /api/session/finish)
  const summary = {
    worked: [
      "Clear articulation of priorities and trade-offs",
      "Acknowledged their concerns before presenting ask",
      "Used data to support timeline adjustment request",
    ],
    opportunities: [
      "Could have opened with the business impact first",
      "Transition to the ask felt abrupt - consider a softer lead-in",
      "Missed chance to reinforce their earlier concern about bandwidth",
    ],
    skillDeltas: {
      "Boundary-setting": "+12%",
      "Manager communication": "+8%",
      "Empathy framing": "+5%",
    },
    personaMatch: "Your phrasing aligned well with your 'Diplomatic Advocate' persona (89% match).",
  };

  const handleSaveToWinbook = () => {
    console.log("Saving to Winbook:", { summary, transcript });
    navigate("/winbook");
  };

  const handleCreateArtifact = () => {
    console.log("Creating artifact:", { summary, transcript });
    // Would trigger artifact creation
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h2 className="text-xl font-semibold mb-1">Debrief (90 sec)</h2>
        <p className="text-sm text-muted-foreground">
          Quick reflection on what worked and what's next
        </p>
      </div>

      {/* What Worked */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle2 className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">What Worked</h3>
        </div>
        <ul className="space-y-2">
          {summary.worked.map((item, index) => (
            <li key={index} className="flex items-start gap-2 text-sm">
              <span className="text-primary mt-1">✓</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* Opportunities */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">Opportunities</h3>
        </div>
        <ul className="space-y-2">
          {summary.opportunities.map((item, index) => (
            <li key={index} className="flex items-start gap-2 text-sm">
              <span className="text-muted-foreground mt-1">→</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* Skill Deltas */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Skill Deltas</h3>
        <div className="space-y-3">
          {Object.entries(summary.skillDeltas).map(([skill, delta]) => (
            <div key={skill} className="flex items-center justify-between">
              <span className="text-sm">{skill}</span>
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                {delta}
              </Badge>
            </div>
          ))}
        </div>
      </Card>

      {/* Persona Match */}
      <Card className="p-6 bg-muted/50">
        <p className="text-sm">
          <span className="font-medium">Persona match: </span>
          {summary.personaMatch}
        </p>
      </Card>

      {/* Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Button
          onClick={handleSaveToWinbook}
          variant="default"
          size="lg"
          className="w-full"
        >
          <BookOpen className="h-4 w-4 mr-2" />
          Save to Winbook
        </Button>
        <Button
          onClick={handleCreateArtifact}
          variant="outline"
          size="lg"
          className="w-full"
        >
          <FileText className="h-4 w-4 mr-2" />
          Create Artifact
        </Button>
      </div>
    </div>
  );
}
