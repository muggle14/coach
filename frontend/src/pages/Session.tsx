import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WarmupStage } from "@/components/WarmupStage";
import { LiveStage } from "@/components/LiveStage";
import { DebriefStage } from "@/components/DebriefStage";
import { DraftDisplay } from "@/components/DraftDisplay";
import { ObjectionMatrix } from "@/components/ObjectionMatrix";
import { CrisisRail } from "@/components/CrisisRail";
import { SmartHintBanner } from "@/components/SmartHintBanner";
import { useDrafts } from "@/hooks/useDrafts";
import { usePrivacy } from "@/hooks/usePrivacy";
import { useSessionDefaults } from "@/hooks/useSessionDefaults";
import { ToneType } from "@/types/draft";
import { detectHighStakes, generateBLUF, getCalmCue } from "@/utils/crisisHelpers";
import { Sparkles, Shield, EyeOff } from "lucide-react";

const Session = () => {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState("warmup");
  const [transcript, setTranscript] = useState("");
  const [showObjectionMatrix, setShowObjectionMatrix] = useState(false);
  const { settings } = usePrivacy();
  const [isHighStakes, setIsHighStakes] = useState(false);
  const [bluf, setBluf] = useState(generateBLUF(""));
  const [calmCue] = useState(getCalmCue());

  const theme = searchParams.get("theme");
  const audience = searchParams.get("audience");
  const context = searchParams.get("context");
  const transform = searchParams.get("transform");
  const mode = searchParams.get("mode");
  const text = searchParams.get("text");

  const {
    suggestedTone,
    personaHint,
    savePreference,
    acceptHint,
    dismissHint,
  } = useSessionDefaults(audience || undefined, theme || undefined);

  const {
    currentDraft,
    selectedTone,
    setSelectedTone,
    createDraft,
    getCurrentVariant,
    getAvailableTones,
  } = useDrafts();

  // Create a sample draft when component mounts (for demo)
  useEffect(() => {
    const timer = setTimeout(() => {
      createDraft(
        "I appreciate you thinking of me for this project. I want to make sure I can give it the attention it deserves. Right now I'm focused on Project A and Project B. Would it make sense to discuss priorities, or should we look at adjusting timelines?",
        "Diplomatic"
      );
    }, 2000);

    return () => clearTimeout(timer);
  }, [createDraft]);

  // Detect high stakes scenarios
  useEffect(() => {
    const highStakes = detectHighStakes(transcript, searchParams);
    setIsHighStakes(highStakes);
    
    if (highStakes) {
      setBluf(generateBLUF(transcript));
    }
  }, [transcript, searchParams]);

  const handleInsert = (text: string) => {
    console.log("Insert draft:", text);
    setTranscript((prev) => prev + (prev ? " " : "") + text);
  };

  const handleInsertRebuttal = (text: string) => {
    console.log("Insert rebuttal:", text);
    setTranscript((prev) => prev + (prev ? " " : "") + text);
  };

  const handleWarmupComplete = () => {
    setActiveTab("live");
  };

  const handleGenerateEscalationEmail = () => {
    const escalationDraft = `Subject: Urgent: Decision Needed on [Project Name]

${bluf.bottomLine}

Key Risks:
${bluf.risks.map((r) => `• ${r}`).join("\n")}

Request: ${bluf.ask}

If we cannot proceed as outlined above, our fallback approach is: ${bluf.fallbackPath}

Please advise by EOD.`;

    createDraft(escalationDraft, "Direct");
  };

  // Save preferences when tone is changed
  const handleToneChange = (tone: ToneType) => {
    setSelectedTone(tone);
    if (audience) {
      savePreference({ audience, tone });
    }
  };

  const currentVariant = getCurrentVariant();
  const availableTones = getAvailableTones();

  return (
    <div className="min-h-screen bg-background">
      <div className="p-4 md:p-8">
        {/* Private Mode Banner */}
        {settings.privateMode && (
          <Alert className="mb-6 bg-destructive/10 border-destructive">
            <EyeOff className="h-4 w-4 text-destructive" />
            <AlertDescription className="text-destructive font-medium">
              Private Mode is active. This session will not be saved or logged.
            </AlertDescription>
          </Alert>
        )}

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Session</h1>
          {(theme || audience || context || transform || mode) && (
            <div className="flex flex-wrap gap-2">
              {theme && <Badge variant="secondary">Theme: {theme}</Badge>}
              {audience && <Badge variant="secondary">Audience: {audience}</Badge>}
              {context && <Badge variant="secondary">Context: {context}</Badge>}
              {transform && <Badge variant="secondary">Transform: {transform}</Badge>}
              {mode && <Badge variant="secondary">Mode: {mode}</Badge>}
            </div>
          )}
        </div>

        {/* Tab Strip */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="warmup">Warm-up</TabsTrigger>
            <TabsTrigger value="live">Live</TabsTrigger>
            <TabsTrigger value="debrief">Debrief</TabsTrigger>
          </TabsList>

          {/* Warmup Stage */}
          <TabsContent value="warmup" className="space-y-6">
            <WarmupStage onComplete={handleWarmupComplete} />
          </TabsContent>

          {/* Live Stage */}
          <TabsContent value="live">
            {/* Smart Hint Banner */}
            {(personaHint || suggestedTone) && (
              <div className="mb-6">
                <SmartHintBanner
                  personaHint={personaHint}
                  toneHint={suggestedTone}
                  onAcceptPersona={() => acceptHint("persona")}
                  onAcceptTone={() => acceptHint("tone")}
                  onDismiss={dismissHint}
                />
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left/Center Column - Voice Interface */}
              <div className="lg:col-span-7">
                {text && (
                  <Card className="p-4 bg-muted mb-6">
                    <p className="text-sm font-medium mb-2">Captured Text:</p>
                    <p className="text-sm">{text}</p>
                  </Card>
                )}
                <LiveStage onTranscriptChange={setTranscript} />
              </div>

              {/* Right Rail - Draft Display */}
              <div className="lg:col-span-5">
                <div className="lg:sticky lg:top-8 space-y-4">
                  {/* Crisis Rail */}
                  {isHighStakes && (
                    <CrisisRail
                      bluf={bluf}
                      calmCue={calmCue}
                      onGenerateEscalationEmail={handleGenerateEscalationEmail}
                    />
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-semibold">Draft</h2>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowObjectionMatrix(true)}
                      >
                        <Shield className="h-4 w-4 mr-2" />
                        Objections
                      </Button>
                      {currentDraft && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => createDraft(
                            "I appreciate you thinking of me for this project. I want to make sure I can give it the attention it deserves. Right now I'm focused on Project A and Project B. Would it make sense to discuss priorities, or should we look at adjusting timelines?",
                            "Diplomatic"
                          )}
                        >
                          <Sparkles className="h-4 w-4 mr-2" />
                          Regenerate
                        </Button>
                      )}
                    </div>
                  </div>

                  {currentVariant ? (
                    <DraftDisplay
                      text={currentVariant.text}
                      selectedTone={selectedTone}
                      availableTones={availableTones}
                      onToneChange={handleToneChange}
                      onInsert={handleInsert}
                      onTransform={(transformed) => {
                        // Update the draft with transformed text
                        console.log("Transformed text:", transformed);
                      }}
                    />
                  ) : (
                    <Card className="p-8 text-center">
                      <div className="space-y-2">
                        <Sparkles className="h-8 w-8 mx-auto text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                          Start speaking to generate a draft
                        </p>
                      </div>
                    </Card>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Debrief Stage */}
          <TabsContent value="debrief">
            <DebriefStage transcript={transcript} />
          </TabsContent>
        </Tabs>

        {/* Objection Matrix */}
        <ObjectionMatrix
          open={showObjectionMatrix}
          onOpenChange={setShowObjectionMatrix}
          onInsertRebuttal={handleInsertRebuttal}
        />
      </div>
    </div>
  );
};

export default Session;
