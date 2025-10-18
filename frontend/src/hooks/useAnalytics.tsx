import { useState, useCallback } from "react";
import { AnalyticsMetrics } from "@/types/analytics";

export const useAnalytics = () => {
  const [metrics, setMetrics] = useState<AnalyticsMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchMetrics = useCallback(async (from?: string, to?: string) => {
    setIsLoading(true);
    
    // Mock data (would come from GET /api/metrics?from&to)
    const mockMetrics: AnalyticsMetrics = {
      kpi: {
        sessionsCount: 24,
        avgClarityScore: 3.8,
        avgEmpathyScore: 4.2,
        avgInfluenceScore: 3.5,
        totalDrillsCompleted: 12,
      },
      workedByWeek: [
        { week: "Week 1", boundarySuccess: 65, empathyScore: 3.8, influenceScore: 3.2 },
        { week: "Week 2", boundarySuccess: 72, empathyScore: 4.0, influenceScore: 3.4 },
        { week: "Week 3", boundarySuccess: 78, empathyScore: 4.1, influenceScore: 3.6 },
        { week: "Week 4", boundarySuccess: 85, empathyScore: 4.3, influenceScore: 3.8 },
      ],
      detections: [
        { theme: "Boundary-setting", count: 18, trend: "up" },
        { theme: "Manager Sync", count: 12, trend: "stable" },
        { theme: "Delegation", count: 8, trend: "down" },
        { theme: "Conflict", count: 5, trend: "stable" },
      ],
      stages: {
        warmup: 24,
        live: 24,
        debrief: 18,
      },
      narrative: "This month you won with scope boundaries; next up: ask for explicit tradeoffs.",
    };

    // Generate client-side narrative if not provided
    if (!mockMetrics.narrative) {
      const topTheme = mockMetrics.detections[0]?.theme || "communication";
      const avgScore = (
        mockMetrics.kpi.avgClarityScore +
        mockMetrics.kpi.avgEmpathyScore +
        mockMetrics.kpi.avgInfluenceScore
      ) / 3;
      
      mockMetrics.narrative = `This month you focused on ${topTheme.toLowerCase()} (${mockMetrics.detections[0]?.count} sessions). Your average score improved to ${avgScore.toFixed(1)}/5. Keep practicing diplomatic framing.`;
    }

    setTimeout(() => {
      setMetrics(mockMetrics);
      setIsLoading(false);
    }, 500);
  }, []);

  return {
    metrics,
    isLoading,
    fetchMetrics,
  };
};
