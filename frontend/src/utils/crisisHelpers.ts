export interface BLUF {
  bottomLine: string;
  risks: string[];
  ask: string;
  fallbackPath: string;
}

export interface CalmCue {
  breathInstruction: string;
  reframeLine: string;
}

export const detectHighStakes = (text: string, params: URLSearchParams): boolean => {
  const highStakesKeywords = [
    "deadline today",
    "urgent",
    "crisis",
    "emergency",
    "critical",
    "asap",
    "immediately",
    "escalate",
    "executive",
    "c-level",
  ];

  const textLower = text.toLowerCase();
  const hasKeyword = highStakesKeywords.some((keyword) => textLower.includes(keyword));
  const isHighStakesContext = params.get("stakes") === "high";

  return hasKeyword || isHighStakesContext;
};

export const generateBLUF = (context: string): BLUF => {
  // In production, this would call an AI API to synthesize the BLUF
  // For now, providing intelligent defaults based on context
  return {
    bottomLine: "Request immediate decision on project scope to avoid missing Q1 deadline.",
    risks: [
      "Missing deadline impacts Q1 revenue target",
      "Team morale may decline if priorities aren't clarified",
      "Client expectations need reset within 24 hours",
    ],
    ask: "Confirm by EOD: Can we defer Feature X to hit the core deadline, or extend timeline by 2 weeks?",
    fallbackPath: "If no response by EOD, proceed with minimum viable scope and communicate revised timeline to client.",
  };
};

export const getCalmCue = (): CalmCue => {
  const cues: CalmCue[] = [
    {
      breathInstruction: "Take 3 deep breaths (4 seconds in, 6 seconds out)",
      reframeLine: "Start with the shared goal: 'We both want this project to succeed...'",
    },
    {
      breathInstruction: "Pause for 5 seconds before responding",
      reframeLine: "Acknowledge their concern first: 'I hear the urgency, and I want to make sure we...'",
    },
    {
      breathInstruction: "Count to 3 before hitting send",
      reframeLine: "Lead with impact: 'This decision affects our Q1 goals. Here's what I'm seeing...'",
    },
  ];

  return cues[Math.floor(Math.random() * cues.length)];
};
