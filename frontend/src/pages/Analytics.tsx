import { useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAnalytics } from "@/hooks/useAnalytics";
import { BarChart, TrendingUp, TrendingDown, Minus, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const Analytics = () => {
  const { metrics, isLoading, fetchMetrics } = useAnalytics();

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  if (isLoading || !metrics) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <BarChart className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold">Analytics</h1>
          </div>
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">Loading metrics...</p>
          </Card>
        </div>
      </div>
    );
  }

  const getTrendIcon = (trend: "up" | "down" | "stable") => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-primary" />;
      case "down":
        return <TrendingDown className="h-4 w-4 text-destructive" />;
      default:
        return <Minus className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <BarChart className="h-8 w-8 text-primary" />
          <h1 className="text-4xl font-bold">Analytics</h1>
        </div>

        {/* Narrative Headline */}
        <Card className="p-6 bg-primary/5 border-primary/20">
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-lg font-medium">{metrics.narrative}</p>
          </div>
        </Card>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Sessions</p>
              <p className="text-3xl font-bold">{metrics.kpi.sessionsCount}</p>
            </div>
          </Card>
          <Card className="p-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Avg Clarity</p>
              <p className="text-3xl font-bold">{metrics.kpi.avgClarityScore}/5</p>
            </div>
          </Card>
          <Card className="p-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Avg Empathy</p>
              <p className="text-3xl font-bold">{metrics.kpi.avgEmpathyScore}/5</p>
            </div>
          </Card>
          <Card className="p-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Avg Influence</p>
              <p className="text-3xl font-bold">{metrics.kpi.avgInfluenceScore}/5</p>
            </div>
          </Card>
        </div>

        {/* Progress by Week */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Boundary Success by Week</h2>
          <div className="space-y-3">
            {metrics.workedByWeek.map((week, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{week.week}</span>
                  <span className="text-muted-foreground">{week.boundarySuccess}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${week.boundarySuccess}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Theme Detections */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Themes This Month</h2>
          <div className="space-y-3">
            {metrics.detections.map((detection, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-medium">{detection.theme}</span>
                  {getTrendIcon(detection.trend)}
                </div>
                <Badge variant="secondary">{detection.count} sessions</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Session Stages Completion */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Session Completion</h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{metrics.stages.warmup}</p>
              <p className="text-sm text-muted-foreground">Warm-ups</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{metrics.stages.live}</p>
              <p className="text-sm text-muted-foreground">Live Sessions</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{metrics.stages.debrief}</p>
              <p className="text-sm text-muted-foreground">Debriefs</p>
            </div>
          </div>
        </Card>

        {/* Drills Completed */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Practice Drills</h2>
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground">Total drills completed this month</p>
            <Badge variant="default" className="text-lg px-4 py-1">
              {metrics.kpi.totalDrillsCompleted}
            </Badge>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
