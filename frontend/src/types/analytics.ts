export interface AnalyticsMetrics {
  kpi: {
    sessionsCount: number;
    avgClarityScore: number;
    avgEmpathyScore: number;
    avgInfluenceScore: number;
    totalDrillsCompleted: number;
  };
  workedByWeek: {
    week: string;
    boundarySuccess: number;
    empathyScore: number;
    influenceScore: number;
  }[];
  detections: {
    theme: string;
    count: number;
    trend: "up" | "down" | "stable";
  }[];
  stages: {
    warmup: number;
    live: number;
    debrief: number;
  };
  narrative: string;
}
