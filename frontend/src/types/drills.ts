export type DrillTheme = "Boundary-setting" | "Manager Sync" | "Delegation" | "Conflict" | "Influence";
export type DrillDifficulty = "beginner" | "intermediate" | "advanced";

export interface Drill {
  id: string;
  title: string;
  theme: DrillTheme;
  difficulty: DrillDifficulty;
  scenario: string;
  lastSeenAt?: string;
}

export interface DrillScore {
  clarity: number;
  empathy: number;
  influence: number;
  clarityEvidence: string;
  empathyEvidence: string;
  influenceEvidence: string;
}

export interface DrillMessage {
  role: "scenario" | "user" | "counter";
  content: string;
  timestamp: number;
}

export const THEME_COLORS: Record<DrillTheme, string> = {
  "Boundary-setting": "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20",
  "Manager Sync": "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20",
  "Delegation": "bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/20",
  "Conflict": "bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/20",
  "Influence": "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20",
};
