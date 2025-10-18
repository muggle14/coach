import { useState, useCallback, useRef } from "react";
import { Nudge, RationaleCard } from "@/types/nudges";

const RATE_LIMIT_MS = 3 * 60 * 1000; // 3 minutes

export const useNudges = () => {
  const [nudges, setNudges] = useState<Nudge[]>([]);
  const [rationaleCards, setRationaleCards] = useState<RationaleCard[]>([]);
  const lastNudgeTimeRef = useRef<number>(0);

  const canShowNudge = useCallback(() => {
    const now = Date.now();
    const timeSinceLastNudge = now - lastNudgeTimeRef.current;
    return timeSinceLastNudge >= RATE_LIMIT_MS;
  }, []);

  const getTimeUntilNextNudge = useCallback(() => {
    const now = Date.now();
    const timeSinceLastNudge = now - lastNudgeTimeRef.current;
    const timeRemaining = RATE_LIMIT_MS - timeSinceLastNudge;
    return Math.max(0, timeRemaining);
  }, []);

  const addNudge = useCallback((nudge: Nudge) => {
    if (!canShowNudge()) {
      console.log("Rate limit: skipping nudge");
      return false;
    }

    setNudges((prev) => [...prev, nudge]);
    lastNudgeTimeRef.current = Date.now();
    return true;
  }, [canShowNudge]);

  const removeNudge = useCallback((id: string) => {
    setNudges((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearNudges = useCallback(() => {
    setNudges([]);
  }, []);

  const addRationaleCard = useCallback((card: RationaleCard) => {
    setRationaleCards((prev) => [...prev, card]);
  }, []);

  const clearRationaleCards = useCallback(() => {
    setRationaleCards([]);
  }, []);

  // Mock function to simulate receiving nudges from API
  const simulateNudge = useCallback(() => {
    const mockNudges: Nudge[] = [
      {
        id: `nudge-${Date.now()}`,
        lens: "Manager",
        rationale: "Because it frames priorities clearly",
        fullRationale: "This phrasing helps your manager understand the tradeoffs and makes it easier for them to make an informed decision about priorities.",
        suggestedText: "I want to make sure I can give this the attention it deserves. Right now I'm focused on Project A and Project B. Would it make sense to discuss priorities?",
        timestamp: Date.now(),
      },
      {
        id: `nudge-${Date.now()}-2`,
        lens: "Empathy",
        rationale: "Because it acknowledges their request first",
        fullRationale: "Starting with appreciation shows you value their trust in you, even as you set boundaries. This builds goodwill and makes the boundary-setting feel collaborative rather than defensive.",
        suggestedText: "I appreciate you thinking of me for this. Let me look at my current commitments and get back to you by end of day with a realistic timeline.",
        timestamp: Date.now(),
      },
    ];

    return mockNudges;
  }, []);

  return {
    nudges,
    rationaleCards,
    addNudge,
    removeNudge,
    clearNudges,
    addRationaleCard,
    clearRationaleCards,
    canShowNudge,
    getTimeUntilNextNudge,
    simulateNudge,
  };
};
