import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Timer } from "@/components/Timer";
import { SessionLayout } from "@/layouts/SessionLayout";
import { useSessionStore } from "@/store/sessionStore";
import { useToast } from "@/hooks/use-toast";
import { ThemeModal } from "@/components/ThemeModal";
import type { Theme } from "@/pages/Themes";
import { CheckCircle2, Target, Zap, FileText, BookOpen, Plus } from "lucide-react";

export default function StrategyDebrief() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const sessionStore = useSessionStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [selectedItemForTheme, setSelectedItemForTheme] = useState<string>("");

  const wins = [
    "Strong BLUF opening - clear ask upfront",
    "Good use of specific examples and data",
    "Maintained professional tone throughout",
  ];

  const opportunities = [
    "Consider acknowledging constraints earlier",
    "Could strengthen data points with metrics",
    "Practice smoother transitions between points",
  ];

  const practiceNext = [
    { 
      label: "Diplomatic Communication Drill", 
      tone: "diplomatic",
      duration: "3 min"
    },
    { 
      label: "Data-Driven Arguments Drill", 
      tone: "data-led",
      duration: "5 min"
    },
  ];

  const skillDeltas = [
    { skill: "Boundary-setting", delta: 12, current: 82, color: "bg-tone-direct" },
    { skill: "Manager communication", delta: 8, current: 75, color: "bg-tone-diplomatic" },
    { skill: "Empathy", delta: 5, current: 68, color: "bg-success" },
  ];

  const handlePromoteToTheme = (item: string) => {
    setSelectedItemForTheme(item);
    setShowThemeModal(true);
  };

  const handleThemeSave = (name: string, tags: string[], sourceInsight?: { title: string; description: string }) => {
    const newTheme: Theme = {
      id: `theme-${Date.now()}`,
      name,
      tags,
      lastUpdated: new Date().toISOString(),
      sourceInsight,
    };
    
    const themes = JSON.parse(localStorage.getItem("themes") || "[]");
    themes.push(newTheme);
    localStorage.setItem("themes", JSON.stringify(themes));
    
    setShowThemeModal(false);
    toast({
      title: "Theme created",
      description: `"${name}" saved to your themes`,
    });
  };

  const handleCreateArtifact = async () => {
    setIsGenerating(true);
    
    // Simulate artifact generation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const warmup = sessionStore.warmup;
    const artifact = `
Subject: Follow-up: ${warmup.objective || "Discussion"}

Hi team,

BLUF: Thank you for the productive discussion. Here's what we agreed on and next steps.

Key Points:
• ${wins[0]}
• ${wins[1]}

Next Steps:
• ${opportunities[0]}
• ${opportunities[1]}

Looking forward to our continued progress.

Best regards
    `.trim();

    navigator.clipboard.writeText(artifact);
    
    setIsGenerating(false);
    toast({ 
      title: "Artifact created", 
      description: "Follow-up email copied to clipboard",
      duration: 5000,
    });
  };

  const handleSaveToWinbook = () => {
    sessionStore.setDebrief({
      wins,
      opps: opportunities,
      practice: practiceNext.map(p => p.label),
      deltas: skillDeltas.reduce((acc, s) => ({ ...acc, [s.skill]: s.delta }), {}),
      personaMatch: 89,
    });
    
    toast({ 
      title: "Saved to Winbook", 
      description: "Session added to your wins collection",
    });
  };

  return (
    <SessionLayout>
      <ThemeModal
        isOpen={showThemeModal}
        onClose={() => setShowThemeModal(false)}
        onSave={(name, tags, source, notes, sourceInsight) => handleThemeSave(name, tags, sourceInsight)}
        source="Session Debrief"
        sourceInsight={{
          title: "Session Debrief Item",
          description: selectedItemForTheme,
        }}
      />
      
      <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1">Session Debrief</h1>
          <p className="mt-1 text-body text-muted-foreground">
            Review what worked and what to improve.
          </p>
        </div>
        <Timer duration={90} label="Review time" />
      </div>

      {/* Skill Deltas Mini */}
      <Card className="border-primary/30 bg-primary/5 shadow-soft-xl">
        <CardContent className="py-4">
          <div className="flex items-center justify-between gap-8">
            {skillDeltas.map((skill) => (
              <div key={skill.skill} className="flex flex-1 flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">{skill.skill}</span>
                  <span className="font-bold text-success">+{skill.delta}%</span>
                </div>
                <div className="h-2 rounded-full bg-border">
                  <div
                    className={`h-2 rounded-full ${skill.color} transition-all duration-500`}
                    style={{ width: `${skill.current}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Three Main Cards */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Wins */}
        <Card className="shadow-soft-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-h3">
              <CheckCircle2 className="h-5 w-5 text-success" />
              Wins
            </CardTitle>
            <CardDescription className="text-body">
              What you did well
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {wins.map((win, index) => (
                <li key={index} className="group flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success/20 text-xs text-success">
                    ✓
                  </span>
                  <span className="flex-1 text-body text-foreground">{win}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 px-2 opacity-0 transition-opacity group-hover:opacity-100"
                    onClick={() => handlePromoteToTheme(win)}
                  >
                    <Plus className="h-3 w-3" />
                    <span className="text-xs">Theme</span>
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Opportunities */}
        <Card className="shadow-soft-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-h3">
              <Target className="h-5 w-5 text-warning" />
              Opportunities
            </CardTitle>
            <CardDescription className="text-body">
              Areas to develop
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {opportunities.map((opportunity, index) => (
                <li key={index} className="group flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-warning/20 text-xs text-warning">
                    →
                  </span>
                  <span className="flex-1 text-body text-foreground">{opportunity}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 px-2 opacity-0 transition-opacity group-hover:opacity-100"
                    onClick={() => handlePromoteToTheme(opportunity)}
                  >
                    <Plus className="h-3 w-3" />
                    <span className="text-xs">Theme</span>
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Practice Next */}
        <Card className="shadow-soft-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-h3">
              <Zap className="h-5 w-5 text-primary" />
              Practice Next
            </CardTitle>
            <CardDescription className="text-body">
              Recommended micro-drills
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {practiceNext.map((item, index) => (
              <button
                key={index}
                className="w-full rounded-lg border border-border bg-background p-3 text-left transition-all hover:border-primary hover:shadow-md"
                onClick={() => toast({ 
                  title: "Drill started", 
                  description: `Starting ${item.label}` 
                })}
              >
                <div className="flex items-center justify-between">
                  <span className="text-body font-medium text-foreground">
                    {item.label}
                  </span>
                  <Badge
                    variant="outline"
                    className={
                      item.tone === "diplomatic"
                        ? "border-tone-diplomatic text-tone-diplomatic"
                        : "border-tone-data-led text-tone-data-led"
                    }
                  >
                    {item.duration}
                  </Badge>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <Button
          size="lg"
          className="gap-2"
          onClick={handleCreateArtifact}
          disabled={isGenerating}
        >
          <FileText className="h-4 w-4" />
          {isGenerating ? "Generating..." : "Create Artifact"}
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="gap-2"
          onClick={handleSaveToWinbook}
        >
          <BookOpen className="h-4 w-4" />
          Save to Winbook
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={() => {
            sessionStore.reset();
            navigate("/");
          }}
        >
          New Session
        </Button>
      </div>
    </div>
    </SessionLayout>
  );
}
