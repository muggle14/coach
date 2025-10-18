import { useState, useCallback } from "react";
import { Drill, DrillMessage, DrillScore } from "@/types/drills";
import { useToast } from "@/hooks/use-toast";

export const useDrills = () => {
  const [drills, setDrills] = useState<Drill[]>([]);
  const [currentDrill, setCurrentDrill] = useState<Drill | null>(null);
  const [messages, setMessages] = useState<DrillMessage[]>([]);
  const [userReplyCount, setUserReplyCount] = useState(0);
  const [score, setScore] = useState<DrillScore | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Fetch available drills (mock data for now, could come from /api/drills)
  const fetchDrills = useCallback(async () => {
    // Mock drill data
    const mockDrills: Drill[] = [
      {
        id: "drill-1",
        title: "Pushing back on urgent requests",
        theme: "Boundary-setting",
        difficulty: "beginner",
        scenario: "Your manager just messaged: 'Can you take on Project X? It's urgent and the client is waiting. I know you're busy but you're the best person for this.'",
      },
      {
        id: "drill-2",
        title: "Clarifying priorities in 1:1",
        theme: "Manager Sync",
        difficulty: "intermediate",
        scenario: "In your 1:1, your manager mentions three different initiatives they want you to lead. You're already at capacity.",
      },
      {
        id: "drill-3",
        title: "Delegating to a resistant team member",
        theme: "Delegation",
        difficulty: "advanced",
        scenario: "You need to delegate a task to a team member who previously pushed back saying 'That's not really my role.'",
      },
      {
        id: "drill-4",
        title: "Addressing missed deadline feedback",
        theme: "Conflict",
        difficulty: "intermediate",
        scenario: "A colleague publicly called out a missed deadline in a team meeting, but the delay was caused by their late input.",
      },
      {
        id: "drill-5",
        title: "Pitching a process change",
        theme: "Influence",
        difficulty: "advanced",
        scenario: "You want to propose a new workflow that will save time but requires buy-in from multiple stakeholders who are resistant to change.",
      },
    ];
    setDrills(mockDrills);
  }, []);

  const startDrill = useCallback((drill: Drill) => {
    setCurrentDrill(drill);
    setMessages([
      {
        role: "scenario",
        content: drill.scenario,
        timestamp: Date.now(),
      },
    ]);
    setUserReplyCount(0);
    setScore(null);
  }, []);

  const submitReply = useCallback(async (reply: string) => {
    if (!currentDrill) return;

    const userMessage: DrillMessage = {
      role: "user",
      content: reply,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setUserReplyCount((prev) => prev + 1);

    // If this is the first reply, get AI counter
    if (userReplyCount === 0) {
      setIsLoading(true);
      try {
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/drill-counter`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            },
            body: JSON.stringify({
              scenario: currentDrill.scenario,
              userReply: reply,
            }),
          }
        );

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Drill counter error:", response.status, errorText);
          throw new Error("Failed to get AI response");
        }

        const data = await response.json();
        const counterMessage: DrillMessage = {
          role: "counter",
          content: data.counter,
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, counterMessage]);
      } catch (error) {
        console.error("Error getting counter:", error);
        toast({
          title: "Error",
          description: "Failed to get AI response. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    }
    // If this is the second reply, get the score
    else if (userReplyCount === 1) {
      setIsLoading(true);
      try {
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/drill-score`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            },
            body: JSON.stringify({
              scenario: currentDrill.scenario,
              messages: [...messages, userMessage],
            }),
          }
        );

        if (!response.ok) {
          throw new Error("Failed to get score");
        }

        const data = await response.json();
        setScore(data.score);
      } catch (error) {
        console.error("Error getting score:", error);
        toast({
          title: "Error",
          description: "Failed to score drill. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    }
  }, [currentDrill, userReplyCount, messages, toast]);

  const closeDrill = useCallback(() => {
    setCurrentDrill(null);
    setMessages([]);
    setUserReplyCount(0);
    setScore(null);
  }, []);

  return {
    drills,
    currentDrill,
    messages,
    userReplyCount,
    score,
    isLoading,
    fetchDrills,
    startDrill,
    submitReply,
    closeDrill,
  };
};
