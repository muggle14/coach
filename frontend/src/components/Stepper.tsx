import { Check, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { sessionState } from "@/lib/sessionState";
import { useToast } from "@/hooks/use-toast";

interface Step {
  id: number;
  label: string;
  path: string;
  completed?: boolean;
  notCompleted?: boolean;
}

interface StepperProps {
  currentStep: number;
  steps: Step[];
}

export function Stepper({ currentStep, steps }: StepperProps) {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleStepClick = (step: Step) => {
    // Allow navigation to any step
    sessionState.updateStep(step.id);
    navigate(step.path);
  };

  const progress = sessionState.getProgress();

  return (
    <div className="border-b border-border bg-card shadow-sm" data-testid="session-stepper">
      {/* Progress Bar */}
      <div className="h-1 w-full bg-border">
        <div
          className="h-full bg-primary transition-all duration-500"
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          data-testid="stepper-progress-bar"
        />
      </div>

      {/* Steps */}
      <nav aria-label="Progress" className="mx-auto max-w-7xl px-6 py-4">
        <ol className="flex items-center justify-center space-x-8">
          {steps.map((step, index) => {
            const isComplete = currentStep > step.id;
            const isCurrent = currentStep === step.id;
            const isUpcoming = currentStep < step.id;
            const isClickable = true; // All steps are now clickable

            return (
              <li key={step.id} className="flex items-center">
                <button
                  onClick={() => handleStepClick(step)}
                  className="flex items-center space-x-3 cursor-pointer hover:opacity-80 active:scale-95 transition-all"
                  aria-label={`${step.label} ${isCurrent ? "(current step)" : isComplete ? "(completed)" : ""}`}
                  data-testid={`stepper-step-${step.id}`}
                >
                  {/* Step indicator */}
                  <div
                    className={cn(
                      "relative flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300",
                      isComplete && "border-success bg-success text-white shadow-lg shadow-success/20",
                      isCurrent && "border-primary bg-primary/10 text-primary ring-4 ring-primary/20",
                      isUpcoming && "border-border bg-background text-muted-foreground"
                    )}
                    aria-current={isCurrent ? "step" : undefined}
                  >
                    {isComplete ? (
                      <Check className="h-5 w-5 animate-in zoom-in-50" />
                    ) : (
                      <span className="text-sm font-semibold">{step.id + 1}</span>
                    )}
                  </div>

                  {/* Step label */}
                  <div className="flex flex-col items-start">
                    <span
                      className={cn(
                        "text-sm font-medium transition-colors",
                        (isComplete || isCurrent) && "text-foreground",
                        isUpcoming && "text-muted-foreground"
                      )}
                    >
                      {step.label}
                    </span>
                    {isComplete && !step.notCompleted && (
                      <span className="text-xs text-success">Completed</span>
                    )}
                    {step.notCompleted && (
                      <span className="text-xs text-warning">Not Completed</span>
                    )}
                    {isCurrent && (
                      <span className="text-xs text-primary">In Progress</span>
                    )}
                  </div>
                </button>

                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      "ml-8 h-0.5 w-16 transition-all duration-500",
                      isComplete ? "bg-success" : "bg-border"
                    )}
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
