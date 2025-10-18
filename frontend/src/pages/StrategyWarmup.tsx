import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Chip } from "@/components/ui/chip";
import { Timer } from "@/components/Timer";
import { SessionLayout } from "@/layouts/SessionLayout";
import { useSessionStore } from "@/store/sessionStore";
import { Lightbulb, ArrowRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const RISK_CHIPS = [
  { id: "timeline-pushback", label: "Timeline pushback", example: "Team morale drops if we miss Q2" },
  { id: "scope-creep", label: "Scope creep", example: "Feature bloat derails core objectives" },
  { id: "budget-cap", label: "Budget cap", example: "Overspend affects other initiatives" },
];

const ASK_CHIPS = [
  { id: "confirm-deprioritization", label: "Confirm deprioritization", example: "Move Feature X to Q3" },
  { id: "adjust-timeline", label: "Adjust timeline", example: "Extend deadline by 2 weeks" },
  { id: "add-resourcing", label: "Add resourcing", example: "Allocate 1 FTE to unblock" },
];

export default function StrategyWarmup() {
  const navigate = useNavigate();
  const sessionStore = useSessionStore();
  const [warmupData, setWarmupData] = useState({
    objective: sessionStore.warmup.objective,
    risk: sessionStore.warmup.risk,
    ask: sessionStore.warmup.ask,
  });
  const [selectedRisk, setSelectedRisk] = useState<string>("");
  const [selectedAsk, setSelectedAsk] = useState<string>("");
  const [showTalkTrack, setShowTalkTrack] = useState(false);
  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);

  // Load selected themes from session store
  useEffect(() => {
    if (sessionStore.selectedThemes.length > 0) {
      setSelectedThemes(sessionStore.selectedThemes);
      
      // Load theme data from localStorage and prefill warmup
      const savedThemes = localStorage.getItem("strategy-coach-themes");
      if (savedThemes) {
        try {
          const themes = JSON.parse(savedThemes);
          const selectedThemeData = themes.filter((t: any) => 
            sessionStore.selectedThemes.includes(t.id)
          );
          
          // Prefill with theme insights if available
          if (selectedThemeData.length > 0 && selectedThemeData[0].sourceInsight) {
            const insight = selectedThemeData[0].sourceInsight;
            if (!warmupData.objective && insight.title) {
              setWarmupData(prev => ({ ...prev, objective: insight.title }));
            }
          }
        } catch (error) {
          console.error("Failed to load themes:", error);
        }
      }
    }
  }, [sessionStore.selectedThemes]);

  // Auto-save to store
  useEffect(() => {
    sessionStore.setWarmup(warmupData);
    
    // Generate and save BLUF preview
    const bluf = generateBLUF();
    if (bluf) {
      sessionStore.setBlufPreview(bluf);
    }
  }, [warmupData]);

  const handleRiskSelect = (riskId: string) => {
    setSelectedRisk(riskId);
    const risk = RISK_CHIPS.find(r => r.id === riskId);
    if (risk) {
      setWarmupData({ ...warmupData, risk: risk.example });
    }
  };

  const handleAskSelect = (askId: string) => {
    setSelectedAsk(askId);
    const ask = ASK_CHIPS.find(a => a.id === askId);
    if (ask) {
      setWarmupData({ ...warmupData, ask: ask.example });
    }
  };

  const handleContinue = () => {
    navigate("/live");
  };

  const handleSkip = () => {
    navigate("/live");
  };

  const handleGenerateTalkTrack = () => {
    setShowTalkTrack(true);
  };

  const generateBLUF = () => {
    if (!warmupData.objective || !warmupData.ask) return "";
    
    const objective = warmupData.objective.toLowerCase();
    const ask = warmupData.ask;
    
    return `BLUF: ${ask}. This achieves ${objective} while protecting our timeline.`;
  };

  const blufPreview = generateBLUF();

  return (
    <SessionLayout showCoachPanel>
      <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1">Warm-up</h1>
          <p className="mt-2 text-body text-muted-foreground">
            Define your objective, risk, and ask. We'll generate a BLUF opener.
          </p>
        </div>
        <Timer duration={60} label="Warm-up time" />
      </div>

      <div className="grid gap-6">
        {/* Field 1: Objective */}
        <Card className="shadow-soft-xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-h3">1. What's your objective?</CardTitle>
            <CardDescription className="text-body">
              Example: "Get approval to move Feature X to Q3"
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="Enter your objective..."
              value={warmupData.objective}
              onChange={(e) => setWarmupData({ ...warmupData, objective: e.target.value })}
              className="h-12 text-body"
            />
          </CardContent>
        </Card>

        {/* Field 2: Risk */}
        <Card className="shadow-soft-xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-h3">2. What's one risk?</CardTitle>
            <CardDescription className="text-body">
              Pick a chip or write your own
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {RISK_CHIPS.map((risk) => (
                <Chip
                  key={risk.id}
                  variant={selectedRisk === risk.id ? "solid-warning" : "outline-warning"}
                  size="md"
                  className="cursor-pointer"
                  onClick={() => handleRiskSelect(risk.id)}
                >
                  {risk.label}
                </Chip>
              ))}
            </div>
            <Textarea
              placeholder="Or describe your own risk..."
              value={warmupData.risk}
              onChange={(e) => {
                setWarmupData({ ...warmupData, risk: e.target.value });
                setSelectedRisk("");
              }}
              rows={2}
              className="resize-none text-body"
            />
          </CardContent>
        </Card>

        {/* Field 3: Specific Ask */}
        <Card className="shadow-soft-xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-h3">3. What's your specific ask?</CardTitle>
            <CardDescription className="text-body">
              Pick a chip or write your own
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {ASK_CHIPS.map((ask) => (
                <Chip
                  key={ask.id}
                  variant={selectedAsk === ask.id ? "solid-direct" : "outline-direct"}
                  size="md"
                  className="cursor-pointer"
                  onClick={() => handleAskSelect(ask.id)}
                >
                  {ask.label}
                </Chip>
              ))}
            </div>
            <Textarea
              placeholder="Or write your specific ask..."
              value={warmupData.ask}
              onChange={(e) => {
                setWarmupData({ ...warmupData, ask: e.target.value });
                setSelectedAsk("");
              }}
              rows={2}
              className="resize-none text-body"
            />
          </CardContent>
        </Card>

        {/* BLUF Preview */}
        {blufPreview && (
          <Card className="border-primary/50 bg-primary/5 shadow-soft-xl">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-h3">
                <Lightbulb className="h-5 w-5 text-primary" />
                BLUF Preview
              </CardTitle>
              <CardDescription className="text-body">
                Your strong opener sentence
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-primary/20 bg-card p-4">
                <p className="text-body-lg font-medium text-foreground">
                  "{blufPreview}"
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Talk Track (if generated) */}
        {showTalkTrack && warmupData.objective && warmupData.risk && warmupData.ask && (
          <Card className="border-success/50 bg-success/5 shadow-soft-xl">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-h3">
                <Sparkles className="h-5 w-5 text-success" />
                Generated Talk Track
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-xs font-semibold text-muted-foreground">Opening:</Label>
                <p className="mt-1 text-body text-foreground">
                  {blufPreview} I want to discuss our approach to ensure we deliver quality without compromising the team.
                </p>
              </div>
              <div>
                <Label className="text-xs font-semibold text-muted-foreground">Context:</Label>
                <p className="mt-1 text-body text-foreground">
                  The risk we're managing is: {warmupData.risk}
                </p>
              </div>
              <div>
                <Label className="text-xs font-semibold text-muted-foreground">Closing:</Label>
                <p className="mt-1 text-body text-foreground">
                  I'd appreciate your thoughts on this approach. Does this work for you?
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={handleSkip}
          className="text-sm text-muted-foreground hover:text-foreground underline-offset-4 hover:underline transition-colors"
          data-testid="warmup-skip-button"
        >
          Skip to Live
        </button>
        <div className="flex gap-3">
          <Button
            variant="outline"
            size="lg"
            onClick={handleGenerateTalkTrack}
            className="gap-2"
          >
            <Sparkles className="h-4 w-4" />
            Generate Talk Track
          </Button>
          <Button
            size="lg"
            onClick={handleContinue}
            className="gap-2"
            data-testid="warmup-continue-button"
          >
            Start Live <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
    </SessionLayout>
  );
}
