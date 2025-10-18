import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAutosave } from "@/hooks/useAutosave";

export default function CoachOnboarding() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    goal: "",
    context: "",
  });

  // Autosave form data
  useAutosave({
    data: formData,
    key: "coach-onboarding",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Save to session state
    sessionStorage.setItem("coach-session", JSON.stringify({
      ...formData,
      startedAt: new Date().toISOString(),
    }));
    navigate("/warmup");
  };

  return (
    <div className="flex min-h-[calc(100vh-120px)] items-center justify-center">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-3xl">Welcome to AI Coach</CardTitle>
          <CardDescription className="text-base">
            Let's set up your practice session. Tell us what you want to work on today.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Your Name</Label>
              <Input
                id="name"
                placeholder="Enter your name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="goal">Session Goal</Label>
              <Input
                id="goal"
                placeholder="e.g., Practice handling scope pushback"
                value={formData.goal}
                onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                required
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="context">Context (Optional)</Label>
              <Textarea
                id="context"
                placeholder="Any background or specific scenarios you want to practice?"
                value={formData.context}
                onChange={(e) => setFormData({ ...formData, context: e.target.value })}
                rows={4}
                className="resize-none"
              />
            </div>

            <Button type="submit" size="lg" className="w-full">
              Start Session
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
