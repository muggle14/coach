import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useAutosave } from "@/hooks/useAutosave";
import { Lightbulb } from "lucide-react";

export default function CoachWarmup() {
  const navigate = useNavigate();
  const [warmupData, setWarmupData] = useState({
    objective: "",
    risk: "",
    ask: "",
  });

  useAutosave({
    data: warmupData,
    key: "coach-warmup",
  });

  const handleContinue = () => {
    sessionStorage.setItem("coach-warmup", JSON.stringify(warmupData));
    navigate("/live");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-foreground">Warm-up</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Define your objective, identify risks, and state your ask clearly.
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>What's your objective?</CardTitle>
            <CardDescription>
              What do you want to achieve in this conversation?
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="e.g., Get agreement to defer Feature X to next quarter"
              value={warmupData.objective}
              onChange={(e) => setWarmupData({ ...warmupData, objective: e.target.value })}
              rows={3}
              className="resize-none"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>What's at risk?</CardTitle>
            <CardDescription>
              What could go wrong if you don't handle this well?
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="e.g., Team morale drops, timeline slips, stakeholder trust erodes"
              value={warmupData.risk}
              onChange={(e) => setWarmupData({ ...warmupData, risk: e.target.value })}
              rows={3}
              className="resize-none"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>What's your ask?</CardTitle>
            <CardDescription>
              State it clearly and directly.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="e.g., I need approval to reduce scope by 20% while keeping the launch date"
              value={warmupData.ask}
              onChange={(e) => setWarmupData({ ...warmupData, ask: e.target.value })}
              rows={3}
              className="resize-none"
            />
          </CardContent>
        </Card>

        {warmupData.objective && warmupData.risk && warmupData.ask && (
          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Lightbulb className="h-5 w-5 text-primary" />
                Suggested Talk Track
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 rounded-lg bg-card p-4 text-sm">
                <p className="font-medium text-foreground">Opening:</p>
                <p className="text-muted-foreground">
                  "I want to discuss the timeline for Feature X. I've been analyzing our capacity, 
                  and I'd like to propose deferring it to next quarter."
                </p>
                
                <p className="mt-4 font-medium text-foreground">Your Ask:</p>
                <p className="text-muted-foreground">{warmupData.ask}</p>
                
                <div className="mt-4 flex gap-2">
                  <Badge className="bg-tone-direct text-white">Direct</Badge>
                  <Badge className="bg-tone-diplomatic text-white">Diplomatic</Badge>
                  <Badge className="bg-tone-data-led text-white">Data-led</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="flex justify-end">
        <Button
          size="lg"
          onClick={handleContinue}
          disabled={!warmupData.objective || !warmupData.risk || !warmupData.ask}
        >
          Continue to Live Practice
        </Button>
      </div>
    </div>
  );
}
