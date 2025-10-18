export type ToneType = "Direct" | "Diplomatic" | "Data-led";

export interface DraftVariant {
  tone: ToneType;
  text: string;
}

export interface Draft {
  primary: DraftVariant;
  variants: DraftVariant[];
}

export const TONE_DESCRIPTIONS: Record<ToneType, string> = {
  Direct: "Clear and to the point",
  Diplomatic: "Tactful and considerate",
  "Data-led": "Evidence-based and analytical",
};

export const TONE_COLORS: Record<ToneType, string> = {
  Direct: "bg-blue-500 hover:bg-blue-600",
  Diplomatic: "bg-purple-500 hover:bg-purple-600",
  "Data-led": "bg-green-500 hover:bg-green-600",
};
