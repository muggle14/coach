import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Drill, DrillMessage, DrillScore, THEME_COLORS } from "@/types/drills";
import { useDrills } from "@/hooks/useDrills";
import { Target, MessageCircle, Loader2, Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface MicroDrillModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MicroDrillModal({ open, onOpenChange }: MicroDrillModalProps) {
  const {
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
  } = useDrills();

  const [reply, setReply] = useState("");

  useEffect(() => {
    if (open && drills.length === 0) {
      fetchDrills();
    }
  }, [open, drills.length, fetchDrills]);

  const handleStartDrill = (drill: Drill) => {
    startDrill(drill);
  };

  const handleSubmitReply = () => {
    if (reply.trim()) {
      submitReply(reply.trim());
      setReply("");
    }
  };

  const handleClose = () => {
    closeDrill();
    onOpenChange(false);
  };

  const progress = currentDrill
    ? score
      ? 100
      : (userReplyCount / 2) * 100
    : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Micro-Drills
          </DialogTitle>
          <DialogDescription>
            3-minute practice scenarios to sharpen your communication skills
          </DialogDescription>
        </DialogHeader>

        {!currentDrill ? (
          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-3 pr-4">
              {drills.map((drill) => (
                <Card
                  key={drill.id}
                  className="p-4 hover:bg-accent/50 transition-colors cursor-pointer"
                  onClick={() => handleStartDrill(drill)}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold">{drill.title}</h3>
                      <Badge
                        variant="outline"
                        className={cn("text-xs flex-shrink-0", THEME_COLORS[drill.theme])}
                      >
                        {drill.theme}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {drill.difficulty}
                      </Badge>
                      <span className="text-xs text-muted-foreground">~3 min</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </ScrollArea>
        ) : (
          <div className="space-y-4">
            {/* Progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {score ? "Complete" : `Reply ${userReplyCount + 1} of 2`}
                </span>
                <Badge
                  variant="outline"
                  className={cn("text-xs", THEME_COLORS[currentDrill.theme])}
                >
                  {currentDrill.theme}
                </Badge>
              </div>
              <Progress value={progress} className="h-1" />
            </div>

            {/* Messages */}
            <ScrollArea className="max-h-[40vh] min-h-[200px]">
              <div className="space-y-3 pr-4">
                {messages.map((msg, idx) => (
                  <Card
                    key={idx}
                    className={cn(
                      "p-3",
                      msg.role === "user" && "bg-primary/5 ml-8",
                      msg.role === "counter" && "bg-destructive/5"
                    )}
                  >
                    <div className="flex items-start gap-2">
                      {msg.role !== "user" && (
                        <MessageCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-muted-foreground" />
                      )}
                      <div className="flex-1">
                        {msg.role === "scenario" && (
                          <p className="text-xs font-semibold text-muted-foreground mb-1">
                            SCENARIO
                          </p>
                        )}
                        {msg.role === "counter" && (
                          <p className="text-xs font-semibold text-destructive mb-1">
                            COUNTER
                          </p>
                        )}
                        <p className="text-sm">{msg.content}</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </ScrollArea>

            {/* Score Display */}
            {score && (
              <Card className="p-4 bg-muted/50 space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Star className="h-4 w-4 text-primary" />
                  Your Score
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {score.clarity}/5
                    </div>
                    <div className="text-xs font-semibold text-muted-foreground mb-1">
                      Clarity
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {score.clarityEvidence}
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {score.empathy}/5
                    </div>
                    <div className="text-xs font-semibold text-muted-foreground mb-1">
                      Empathy
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {score.empathyEvidence}
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {score.influence}/5
                    </div>
                    <div className="text-xs font-semibold text-muted-foreground mb-1">
                      Influence
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {score.influenceEvidence}
                    </p>
                  </div>
                </div>
              </Card>
            )}

            {/* Reply Input */}
            {!score && (
              <div className="space-y-2">
                <Textarea
                  placeholder="Type your response..."
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  rows={3}
                  disabled={isLoading || userReplyCount >= 2}
                />
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={handleClose}>
                    Exit
                  </Button>
                  <Button
                    onClick={handleSubmitReply}
                    disabled={!reply.trim() || isLoading || userReplyCount >= 2}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      `Submit Reply ${userReplyCount + 1}`
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* Done Button */}
            {score && (
              <div className="flex gap-2 justify-end">
                <Button onClick={handleClose}>Done</Button>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
