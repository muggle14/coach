export type PolicyLevel = "clear" | "review" | "fix";

export interface PolicyIssue {
  id: string;
  label: string;
  suggestion?: string;
  severity: "low" | "medium" | "high";
}

export interface PolicyResult {
  level: PolicyLevel;
  issues: PolicyIssue[];
}

export const POLICY_LEVEL_CONFIG = {
  clear: {
    label: "Clear",
    color: "bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/20",
    icon: "✓",
  },
  review: {
    label: "Review",
    color: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
    icon: "⚠",
  },
  fix: {
    label: "Needs Fix",
    color: "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20",
    icon: "✕",
  },
};

// Client-side lint checking (stub implementation)
export const lintText = (text: string): PolicyResult => {
  const issues: PolicyIssue[] = [];
  const lowerText = text.toLowerCase();

  // Check for accusatory language
  if (lowerText.includes("you never") || lowerText.includes("you always")) {
    issues.push({
      id: "accusatory-language",
      label: "Avoid accusatory language",
      suggestion: 'Replace "you never/always" with "I\'ve noticed" or "it seems"',
      severity: "high",
    });
  }

  // Check for passive voice (simplified)
  if (lowerText.includes("was done") || lowerText.includes("has been")) {
    issues.push({
      id: "passive-voice",
      label: "Consider active voice",
      suggestion: "Rephrase using active voice for clarity",
      severity: "low",
    });
  }

  // Check for person-first language
  if (lowerText.match(/\b(disabled|handicapped) (person|people)\b/)) {
    issues.push({
      id: "person-first",
      label: "Use people-first phrasing",
      suggestion: 'Say "person with a disability" instead of "disabled person"',
      severity: "medium",
    });
  }

  // Check for gendered language
  if (lowerText.match(/\b(he|she|his|her)\b/) && !lowerText.includes("they")) {
    issues.push({
      id: "gendered-language",
      label: "Consider gender-neutral language",
      suggestion: 'Use "they/their" when gender is unknown',
      severity: "low",
    });
  }

  // Check for absolute statements
  if (lowerText.includes("impossible") || lowerText.includes("can't be done")) {
    issues.push({
      id: "absolute-statements",
      label: "Soften absolute statements",
      suggestion: 'Use "challenging" or "difficult" instead of "impossible"',
      severity: "medium",
    });
  }

  // Determine overall level
  let level: PolicyLevel = "clear";
  if (issues.length > 0) {
    const hasHighSeverity = issues.some((i) => i.severity === "high");
    const hasMediumSeverity = issues.some((i) => i.severity === "medium");
    
    if (hasHighSeverity) {
      level = "fix";
    } else if (hasMediumSeverity || issues.length >= 2) {
      level = "review";
    } else {
      level = "review";
    }
  }

  return { level, issues };
};

// Apply a fix for a specific issue (stub implementation)
export const applyFix = (text: string, issueId: string): string => {
  let fixedText = text;

  switch (issueId) {
    case "accusatory-language":
      fixedText = fixedText
        .replace(/you never/gi, "I've noticed")
        .replace(/you always/gi, "it seems that");
      break;

    case "person-first":
      fixedText = fixedText
        .replace(/disabled (person|people)/gi, "$1 with a disability")
        .replace(/handicapped (person|people)/gi, "$1 with a disability");
      break;

    case "absolute-statements":
      fixedText = fixedText
        .replace(/impossible/gi, "very challenging")
        .replace(/can't be done/gi, "would be difficult");
      break;

    case "passive-voice":
      // This is complex, so we'll just add a note
      // In a real implementation, this would use NLP
      break;

    case "gendered-language":
      // This requires context, so we'll suggest but not auto-fix
      break;
  }

  return fixedText;
};
