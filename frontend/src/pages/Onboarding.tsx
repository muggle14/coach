import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { CheckCircle2, ArrowRight, Sparkles } from "lucide-react";

const GOALS = ["Influence", "Negotiation", "Clarity", "Empathy", "Strategy"];
const SITUATIONS = ["Delegate", "Push back", "Escalate", "Say no", "Ask for tradeoff"];

const Onboarding = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [selectedSituations, setSelectedSituations] = useState<string[]>([]);
  const [showDemo, setShowDemo] = useState(false);

  const toggleGoal = (goal: string) => {
    setSelectedGoals(prev =>
      prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]
    );
  };

  const toggleSituation = (situation: string) => {
    if (selectedSituations.includes(situation)) {
      setSelectedSituations(prev => prev.filter(s => s !== situation));
    } else if (selectedSituations.length < 3) {
      setSelectedSituations(prev => [...prev, situation]);
    }
  };

  const handleSkip = () => {
    localStorage.setItem("onboarding_completed", "true");
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 12) {
      navigate("/pulse");
    } else {
      navigate("/session");
    }
  };

  const handleComplete = async () => {
    try {
      // Store preferences locally for now
      localStorage.setItem("user_goals", JSON.stringify(selectedGoals));
      localStorage.setItem("user_situations", JSON.stringify(selectedSituations));
      localStorage.setItem("onboarding_completed", "true");

      toast({
        title: "Welcome aboard!",
        description: "Your personalized playbook is ready.",
      });

      const hour = new Date().getHours();
      const topGoal = selectedGoals[0] || "Influence";
      
      if (hour >= 6 && hour < 12) {
        navigate("/pulse");
      } else {
        navigate(`/session?theme=${topGoal.toLowerCase()}`);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save preferences. Please try again.",
        variant: "destructive",
      });
    }
  };

  const showInstantWin = () => {
    setShowDemo(true);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl p-8 relative">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSkip}
          className="absolute top-4 right-4"
        >
          Skip
        </Button>

        {/* Step 1: Goal Picker */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold">What brings you here?</h1>
              <p className="text-muted-foreground">
                Select the communication goals that matter most to you
              </p>
            </div>

            <div className="flex flex-wrap gap-3 justify-center">
              {GOALS.map((goal) => (
                <Badge
                  key={goal}
                  variant={selectedGoals.includes(goal) ? "default" : "outline"}
                  className="cursor-pointer px-6 py-3 text-base transition-all hover:scale-105"
                  onClick={() => toggleGoal(goal)}
                >
                  {selectedGoals.includes(goal) && (
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                  )}
                  {goal}
                </Badge>
              ))}
            </div>

            <div className="flex justify-center pt-4">
              <Button
                onClick={() => setStep(2)}
                disabled={selectedGoals.length === 0}
                size="lg"
                className="group"
              >
                Continue
                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Instant Win Demo */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold">See it in action</h1>
              <p className="text-muted-foreground">
                Here's how we help you communicate better
              </p>
            </div>

            <Card className="p-6 bg-muted/50">
              <p className="text-sm font-medium mb-4">
                Scenario: Your manager asks you to take on another project, but you're already at capacity.
              </p>

              {!showDemo ? (
                <Button
                  onClick={showInstantWin}
                  variant="secondary"
                  className="w-full"
                >
                  <Sparkles className="mr-2" />
                  See how I'd say it
                </Button>
              ) : (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                  <div className="bg-background p-4 rounded-lg border">
                    <p className="text-sm leading-relaxed">
                      "I appreciate you thinking of me for this. I want to make sure I can give it the attention it deserves. 
                      Right now I'm focused on [Project A] and [Project B]. Would it make sense to discuss priorities, 
                      or should we look at timelines?"
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <Badge variant="outline" className="mt-1">Empathy</Badge>
                      <p className="text-sm text-muted-foreground">
                        Because it acknowledges their trust while setting boundaries
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <Badge variant="outline" className="mt-1">Strategy</Badge>
                      <p className="text-sm text-muted-foreground">
                        Because it reframes the conversation toward solutions
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </Card>

            <div className="flex justify-center gap-3">
              <Button variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button onClick={() => setStep(3)} size="lg" className="group">
                Continue
                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Personalization */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold">Build your playbook</h1>
              <p className="text-muted-foreground">
                Pick 3 situations you face most often
              </p>
            </div>

            <div className="flex flex-wrap gap-3 justify-center">
              {SITUATIONS.map((situation) => (
                <Badge
                  key={situation}
                  variant={selectedSituations.includes(situation) ? "default" : "outline"}
                  className="cursor-pointer px-6 py-3 text-base transition-all hover:scale-105"
                  onClick={() => toggleSituation(situation)}
                >
                  {selectedSituations.includes(situation) && (
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                  )}
                  {situation}
                </Badge>
              ))}
            </div>

            <p className="text-center text-sm text-muted-foreground">
              {selectedSituations.length}/3 selected
            </p>

            <div className="flex justify-center gap-3 pt-4">
              <Button variant="outline" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button
                onClick={handleComplete}
                disabled={selectedSituations.length !== 3}
                size="lg"
                className="group"
              >
                Get Started
                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-6 border-t text-center space-y-1">
          <p className="text-xs text-muted-foreground">
            Your data is private and secure
          </p>
          <p className="text-xs text-muted-foreground">
            Automatically deletes in 30 days
          </p>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 mt-6">
          {[1, 2, 3].map((dot) => (
            <div
              key={dot}
              className={`h-2 w-2 rounded-full transition-colors ${
                dot === step ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>
      </Card>
    </div>
  );
};

export default Onboarding;
