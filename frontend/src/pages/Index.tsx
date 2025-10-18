import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Brain, TrendingUp, MessageSquare, BarChart3, Clock, CheckCircle2, Target, BookOpen, LineChart, Settings, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { useSessionStore } from "@/store/sessionStore";

const Index = () => {
  const navigate = useNavigate();
  const sessionStore = useSessionStore();
  const [showResumeDialog, setShowResumeDialog] = useState(false);

  useEffect(() => {
    // Check if there's an active session with some progress
    const hasProgress = 
      sessionStore.goals.length > 0 || 
      sessionStore.warmup.objective || 
      sessionStore.live.transcript ||
      sessionStore.debrief.wins.length > 0;
    
    if (hasProgress) {
      setShowResumeDialog(true);
    }
  }, []);

  const handleResume = () => {
    // Resume to warmup if that's incomplete, otherwise live, otherwise onboarding
    if (sessionStore.warmup.objective && sessionStore.warmup.risk && sessionStore.warmup.ask) {
      navigate("/live");
    } else if (sessionStore.goals.length > 0) {
      navigate("/warmup");
    } else {
      navigate("/onboarding");
    }
    setShowResumeDialog(false);
  };

  const handleNewSession = () => {
    sessionStore.reset();
    setShowResumeDialog(false);
    navigate("/onboarding");
  };

  const getCurrentStep = () => {
    if (sessionStore.debrief.wins.length > 0) return "Debrief";
    if (sessionStore.live.transcript) return "Live";
    if (sessionStore.warmup.objective) return "Warm-up";
    if (sessionStore.goals.length > 0) return "Onboarding";
    return "Not started";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-8">
              <Link to="/" className="text-lg font-semibold text-foreground">
                Strategy Coach
              </Link>
              <div className="flex items-center gap-4">
                <Link
                  to="/pulse"
                  className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Target className="h-4 w-4" />
                  Pulse
                </Link>
                <Link
                  to="/onboarding"
                  className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Brain className="h-4 w-4" />
                  Practice
                </Link>
                <Link
                  to="/themes"
                  className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Layers className="h-4 w-4" />
                  Themes
                </Link>
                <Link
                  to="/winbook"
                  className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <BookOpen className="h-4 w-4" />
                  Winbook
                </Link>
                <Link
                  to="/analytics"
                  className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <LineChart className="h-4 w-4" />
                  Analytics
                </Link>
                <Link
                  to="/settings"
                  className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Resume Session Dialog */}
      <AlertDialog open={showResumeDialog} onOpenChange={setShowResumeDialog}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-h2">
              <Clock className="h-5 w-5 text-primary" />
              Resume Last Session?
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-4 pt-4">
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Session Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Goals:</span>
                    <span className="font-medium text-foreground">
                      {sessionStore.goals.length > 0 ? sessionStore.goals.join(", ") : "Not set"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Current Step:</span>
                    <Badge variant="outline" className="border-primary text-primary">
                      {getCurrentStep()}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Started:</span>
                    <span className="font-medium text-foreground">
                      {new Date(sessionStore.startedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Last Updated:</span>
                    <span className="font-medium text-foreground">
                      {new Date(sessionStore.lastUpdated).toLocaleTimeString()}
                    </span>
                  </div>
                </CardContent>
                <CardFooter className="pt-3">
                  <div className="flex w-full items-center gap-2">
                    <div className="flex-1">
                      <div className="h-2 w-full rounded-full bg-border">
                        <div
                          className="h-2 rounded-full bg-primary transition-all"
                          style={{ 
                            width: `${
                              sessionStore.debrief.wins.length > 0 ? 100 :
                              sessionStore.live.transcript ? 75 :
                              sessionStore.warmup.objective ? 50 :
                              sessionStore.goals.length > 0 ? 25 : 0
                            }%` 
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </CardFooter>
              </Card>
              <p className="text-sm text-muted-foreground">
                Continue where you left off or start a fresh session.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleNewSession}>Start New</AlertDialogCancel>
            <AlertDialogAction onClick={handleResume} className="gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Resume Session
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="mx-auto max-w-7xl px-6 py-16">
        {/* Hero */}
        <div className="text-center">
          <h1 className="text-5xl font-bold text-foreground">
            Strategy Coach
          </h1>
          <p className="mt-4 text-xl text-muted-foreground">
            BLUF: Practice high-stakes conversations with real-time AI feedback.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button size="lg" onClick={() => navigate("/onboarding")}>
              Start Practice Session
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/analytics")}>
              View Analytics
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="mt-20 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <Card className="shadow-soft">
            <CardHeader>
              <Brain className="h-8 w-8 text-primary" />
              <CardTitle className="mt-4">Smart Coaching</CardTitle>
              <CardDescription>
                Get real-time suggestions as you practice
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <MessageSquare className="h-8 w-8 text-tone-diplomatic" />
              <CardTitle className="mt-4">Tone Variants</CardTitle>
              <CardDescription>
                See your message in Direct, Diplomatic, and Data-led styles
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <TrendingUp className="h-8 w-8 text-success" />
              <CardTitle className="mt-4">Track Progress</CardTitle>
              <CardDescription>
                Monitor your skills over time with detailed analytics
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <BarChart3 className="h-8 w-8 text-warning" />
              <CardTitle className="mt-4">Session Debriefs</CardTitle>
              <CardDescription>
                Review what worked and opportunities to grow
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* How it Works */}
        <div className="mt-20">
          <h2 className="text-center text-3xl font-bold text-foreground">
            How It Works
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-4">
            {[
              { step: "1", title: "Onboarding", desc: "Set your goal and pick a persona" },
              { step: "2", title: "Warm-up", desc: "Define objective, risk, and ask (60s)" },
              { step: "3", title: "Live", desc: "Practice with AI coaching" },
              { step: "4", title: "Debrief", desc: "Review and improve (90s)" },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                  {item.step}
                </div>
                <h3 className="mt-4 font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
