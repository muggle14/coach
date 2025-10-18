export type AudienceType = "Boss" | "Peer" | "Report" | "Exec" | "Vendor";

export const transformForAudience = (text: string, audience: AudienceType): string => {
  // In production, this would call POST /api/rewrite { text, audience }
  // For now, providing client-side transformations
  
  const transformations: Record<AudienceType, string> = {
    Boss: text.replace(/I think/g, "Based on my analysis")
           .replace(/maybe/g, "we should consider")
           .replace(/just wanted to/g, "I wanted to"),
    Peer: text.replace(/I need/g, "Could we")
           .replace(/you should/g, "would you be open to")
           .replace(/this is/g, "I'm thinking this is"),
    Report: text.replace(/can you/g, "I'd like you to")
           .replace(/could you/g, "please")
           .replace(/maybe/g, "I recommend"),
    Exec: text.split(". ").slice(0, 2).join(". ") + ". " + 
          (text.includes("?") ? "[Key ask included above]" : "Request: [Specify decision needed]"),
    Vendor: text.replace(/need/g, "require")
           .replace(/asap/gi, "by [specific date]")
           .replace(/thanks/gi, "Thank you for your partnership"),
  };

  return transformations[audience] || text;
};

export const shortenText = (text: string, targetWords: number = 120): string => {
  // In production: POST /api/rewrite { text, shortenTo: 120 }
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  
  let result = "";
  let wordCount = 0;
  
  for (const sentence of sentences) {
    const words = sentence.trim().split(/\s+/);
    if (wordCount + words.length <= targetWords) {
      result += sentence;
      wordCount += words.length;
    } else {
      break;
    }
  }
  
  // Ensure the ask is preserved if it exists
  const hasQuestion = text.includes("?");
  if (hasQuestion && !result.includes("?")) {
    const lastQuestion = text.split("?")[0] + "?";
    result += " " + lastQuestion.split(". ").pop();
  }
  
  return result.trim() || text.substring(0, 500) + "...";
};

export const makeSofter = (text: string): string => {
  // In production: POST /api/rewrite { text, soften: true }
  return text
    .replace(/\bI need\b/g, "I'd appreciate if we could")
    .replace(/\bYou need to\b/g, "Could you")
    .replace(/\bYou should\b/g, "I'd suggest")
    .replace(/\bThis is wrong\b/gi, "I have some concerns about this")
    .replace(/\bNo,/g, "I understand, and")
    .replace(/\bBut\b/g, "And")
    .replace(/\bMust\b/g, "Would really help if")
    .replace(/\bCan't\b/g, "Unable to at this time")
    .replace(/\!(?!\?)/g, ".")  // Replace ! with . except for !?
    .replace(/^([A-Z])/gm, (match) => match.toLowerCase())  // Lowercase sentence starts
    .replace(/^(.)/gm, (match) => match.toUpperCase());  // Capitalize first letter
};
