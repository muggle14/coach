import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, TrendingUp, Target, Award } from "lucide-react";

export default function CoachDebrief() {
  const navigate = useNavigate();

  const skills = [
    { name: "Clarity", score: 85, color: "bg-tone-direct" },
    { name: "Empathy", score: 72, color: "bg-tone-diplomatic" },
    { name: "Data-driven", score: 68, color: "bg-tone-data-led" },
  ];

  const highlights = [
    "Strong opening with clear ask",
    "Good use of specific examples",
    "Maintained professional tone throughout",
  ];

  const opportunities = [
    "Consider acknowledging constraints earlier",
    "Could strengthen data points with metrics",
    "Practice smoother transitions between points",
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-foreground">Session Debrief</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Here's how you did and what to focus on next time.
        </p>
      </div>

      {/* Summary Card */}
      <Card className="border-success/50 bg-success/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Award className="h-6 w-6 text-success" />
            Great Session!
          </CardTitle>
          <CardDescription className="text-base">
            You completed a full practice session. Keep building on this momentum.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Skills Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Skill Scores
          </CardTitle>
          <CardDescription>
            Based on your responses during the live session
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {skills.map((skill) => (
            <div key={skill.name} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">{skill.name}</span>
                <span className="text-sm font-bold text-foreground">{skill.score}%</span>
              </div>
              <Progress value={skill.score} className="h-2" />
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* What Worked */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-success" />
              What Worked
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {highlights.map((highlight, index) => (
                <li key={index} className="flex gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success/20 text-success">
                    ✓
                  </span>
                  <span className="text-sm text-foreground">{highlight}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Opportunities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-warning" />
              Growth Opportunities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {opportunities.map((opportunity, index) => (
                <li key={index} className="flex gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-warning/20 text-warning">
                    →
                  </span>
                  <span className="text-sm text-foreground">{opportunity}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Next Steps */}
      <Card>
        <CardHeader>
          <CardTitle>Recommended Next Session</CardTitle>
          <CardDescription>
            Based on your performance, we suggest practicing:
          </CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Badge className="bg-tone-diplomatic text-white">Diplomatic communication</Badge>
          <Badge className="bg-tone-data-led text-white">Data-driven arguments</Badge>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button size="lg" variant="outline" onClick={() => navigate("/onboarding")}>
          Start New Session
        </Button>
        <Button size="lg" onClick={() => navigate("/analytics")}>
          View Analytics
        </Button>
      </div>
    </div>
  );
}
