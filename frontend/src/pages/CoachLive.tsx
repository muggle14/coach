import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useAutosave } from "@/hooks/useAutosave";
import { Mic, MicOff, RotateCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Tone = "direct" | "diplomatic" | "data-led";

export default function CoachLive() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [selectedTone, setSelectedTone] = useState<Tone>("direct");
  const [drafts, setDrafts] = useState<Array<{ tone: Tone; text: string }>>([]);

  useAutosave({
    data: { transcript, drafts, selectedTone },
    key: "coach-live",
  });

  const handleRewrite = () => {
    if (!transcript.trim()) return;
    
    // Simulate AI rewrite
    const rewrittenText = `[${selectedTone.toUpperCase()}] ${transcript}`;
    setDrafts([...drafts, { tone: selectedTone, text: rewrittenText }]);
    
    toast({
      title: "Rewritten",
      description: `Generated ${selectedTone} version`,
    });
  };

  const handleInsert = () => {
    toast({
      title: "Inserted",
      description: "Suggestion inserted into transcript",
    });
  };

  const handleMicToggle = () => {
    setIsRecording(!isRecording);
    toast({
      title: isRecording ? "Recording stopped" : "Recording started",
      description: isRecording ? "Processing your speech..." : "Speak now",
    });
  };

  useKeyboardShortcuts({
    onRewrite: handleRewrite,
    onInsert: handleInsert,
    onMic: handleMicToggle,
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-foreground">Live Practice</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Practice your conversation with real-time AI coaching.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recording Area */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Your Response</span>
              <Button
                variant={isRecording ? "destructive" : "default"}
                size="sm"
                onClick={handleMicToggle}
                aria-label={isRecording ? "Stop recording" : "Start recording"}
              >
                {isRecording ? (
                  <>
                    <MicOff className="mr-2 h-4 w-4" />
                    Stop
                  </>
                ) : (
                  <>
                    <Mic className="mr-2 h-4 w-4" />
                    Record <kbd className="ml-2 rounded bg-muted px-1.5 py-0.5 text-xs">M</kbd>
                  </>
                )}
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Type or speak your response..."
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows={8}
              className="resize-none"
              aria-live="polite"
            />

            {/* Tone Selection */}
            <div className="mt-4 flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Tone:</span>
              <Badge
                className={`cursor-pointer ${selectedTone === "direct" ? "bg-tone-direct" : "bg-muted"} text-white`}
                onClick={() => setSelectedTone("direct")}
              >
                Direct <kbd className="ml-1 text-xs">1</kbd>
              </Badge>
              <Badge
                className={`cursor-pointer ${selectedTone === "diplomatic" ? "bg-tone-diplomatic" : "bg-muted"} text-white`}
                onClick={() => setSelectedTone("diplomatic")}
              >
                Diplomatic <kbd className="ml-1 text-xs">2</kbd>
              </Badge>
              <Badge
                className={`cursor-pointer ${selectedTone === "data-led" ? "bg-tone-data-led" : "bg-muted"} text-white`}
                onClick={() => setSelectedTone("data-led")}
              >
                Data-led <kbd className="ml-1 text-xs">3</kbd>
              </Badge>
            </div>

            <div className="mt-4 flex gap-2">
              <Button onClick={handleRewrite} variant="outline" size="sm">
                <RotateCw className="mr-2 h-4 w-4" />
                Rewrite <kbd className="ml-2 rounded bg-muted px-1.5 py-0.5 text-xs">R</kbd>
              </Button>
              <Button onClick={handleInsert} variant="outline" size="sm">
                Insert <kbd className="ml-2 rounded bg-muted px-1.5 py-0.5 text-xs">I</kbd>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Drafts */}
        <Card>
          <CardHeader>
            <CardTitle>Alternative Versions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {drafts.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Press <kbd className="rounded bg-muted px-1.5 py-0.5">R</kbd> to generate rewrites
                </p>
              ) : (
                drafts.map((draft, index) => (
                  <div key={index} className="rounded-lg border border-border bg-card p-3">
                    <Badge
                      className={`mb-2 ${
                        draft.tone === "direct"
                          ? "bg-tone-direct"
                          : draft.tone === "diplomatic"
                          ? "bg-tone-diplomatic"
                          : "bg-tone-data-led"
                      } text-white`}
                    >
                      {draft.tone}
                    </Badge>
                    <p className="text-sm text-foreground">{draft.text}</p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button size="lg" onClick={() => navigate("/debrief")}>
          End Session & Debrief
        </Button>
      </div>
    </div>
  );
}
