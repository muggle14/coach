export type PersonaType = "Mentor" | "Peer" | "Tough" | "Playful";
export type ArtifactType = "Email" | "Message" | "Document" | "Presentation";

export interface SessionDefaults {
  audience?: string;
  artifact?: ArtifactType;
  tone?: string;
  personaHint?: PersonaType;
}

export interface PreferenceHistory {
  audience: string;
  tone: string;
  count: number;
  lastUsed: string;
}

export const PERSONA_DESCRIPTIONS: Record<PersonaType, string> = {
  Mentor: "Teaching and guiding, patient and supportive",
  Peer: "Collaborative and equal, building together",
  Tough: "Direct and decisive, cutting through ambiguity",
  Playful: "Light and creative, making it enjoyable",
};

export const PERSONA_COLORS: Record<PersonaType, string> = {
  Mentor: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20",
  Peer: "bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/20",
  Tough: "bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/20",
  Playful: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20",
};

export const detectPersona = (theme?: string, recentChoices?: PersonaType[]): PersonaType => {
  // If user has recent choices, prefer their most common one
  if (recentChoices && recentChoices.length > 0) {
    const counts = recentChoices.reduce((acc, p) => {
      acc[p] = (acc[p] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const mostCommon = Object.entries(counts).sort(([, a], [, b]) => b - a)[0][0] as PersonaType;
    return mostCommon;
  }

  // Otherwise, detect based on theme
  const themePersonaMap: Record<string, PersonaType> = {
    feedback: "Mentor",
    influence: "Peer",
    conflict: "Tough",
    delegation: "Mentor",
    boundary: "Tough",
    collaboration: "Peer",
    celebration: "Playful",
  };

  if (theme && themePersonaMap[theme.toLowerCase()]) {
    return themePersonaMap[theme.toLowerCase()];
  }

  return "Peer"; // Default fallback
};

export const getArtifactForAudience = (audience: string): ArtifactType => {
  const audienceArtifactMap: Record<string, ArtifactType> = {
    boss: "Email",
    manager: "Email",
    exec: "Document",
    executive: "Document",
    peer: "Message",
    colleague: "Message",
    report: "Message",
    team: "Message",
    vendor: "Email",
    client: "Email",
  };

  return audienceArtifactMap[audience.toLowerCase()] || "Email";
};
