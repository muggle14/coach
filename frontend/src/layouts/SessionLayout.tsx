import { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Stepper } from "@/components/Stepper";
import { CoachPanel } from "@/components/reusable/CoachPanel";
import { useSessionStore } from "@/store/sessionStore";
import { cn } from "@/lib/utils";

interface SessionLayoutProps {
  children: ReactNode;
  showCoachPanel?: boolean;
}

const STEP_ROUTES = [
  { path: "/onboarding", label: "Onboarding", step: 0 },
  { path: "/warmup", label: "Warm-up", step: 1 },
  { path: "/live", label: "Live", step: 2 },
  { path: "/debrief", label: "Debrief", step: 3 },
];

export function SessionLayout({ children, showCoachPanel = false }: SessionLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const sessionStore = useSessionStore();

  const currentStepIndex = STEP_ROUTES.findIndex(
    (route) => location.pathname === route.path
  );

  const handleStepClick = (stepIndex: number) => {
    // Allow navigation to any step (no blocking)
    navigate(STEP_ROUTES[stepIndex].path);
  };

  const isStepCompleted = (stepIndex: number): boolean => {
    // Check if step is completed based on session store
    // For now, just check if we've moved past the step
    if (stepIndex === 0) return !!sessionStore.goals && sessionStore.goals.length > 0;
    if (stepIndex === 1) return !!sessionStore.warmup.objective;
    if (stepIndex === 2) return sessionStore.live.transcript.length > 0;
    if (stepIndex === 3) return sessionStore.debrief.wins.length > 0;
    return false;
  };

  const steps = STEP_ROUTES.map((route, index) => ({
    id: index,
    label: route.label,
    path: route.path,
    completed: isStepCompleted(index),
    notCompleted: index < currentStepIndex && !isStepCompleted(index),
  }));

  return (
    <div className="flex h-screen flex-col">
      {/* Stepper */}
      <div className="border-b border-border bg-card">
        <Stepper 
          steps={steps}
          currentStep={currentStepIndex}
        />
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Content Area */}
        <main className="flex-1 overflow-y-auto px-6 py-6">
          {children}
        </main>

        {/* Coach Panel (conditionally rendered) */}
        {showCoachPanel && (
          <CoachPanel
            rewriteLength={60}
            persona={sessionStore.persona}
            nudgeBudget={sessionStore.live.nudgeBudget}
            onInsert={(text) => {
              if (text) {
                sessionStore.appendDraft(text);
              }
              sessionStore.decrementNudges();
            }}
            onRewrite={() => {
              sessionStore.decrementNudges();
            }}
            onRecommendationSelect={(index) => {
              // Triggered when user selects via keyboard
              console.log(`Recommendation ${index + 1} selected`);
            }}
          />
        )}
      </div>
    </div>
  );
}
