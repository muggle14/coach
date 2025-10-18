export type LensType = "Manager" | "Empathy" | "DEI" | "Compliance" | "Power";

export interface Nudge {
  id: string;
  lens: LensType;
  rationale: string;
  fullRationale: string;
  suggestedText: string;
  timestamp: number;
}

export interface RationaleCard {
  id: string;
  lens: LensType;
  title: string;
  rationale: string;
  examples: string[];
  impact: string;
}

export const LENS_COLORS: Record<LensType, string> = {
  Manager: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20",
  Empathy: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20",
  DEI: "bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/20",
  Compliance: "bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/20",
  Power: "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20",
};
