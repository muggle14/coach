import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Heart, AlertCircle, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Chip } from "@/components/ui/chip";
import { getObjectionsByPersona } from "@/lib/objections";
import { cn } from "@/lib/utils";
import { Persona } from "@/store/sessionStore";

type RewriteLength = 60 | 120;

interface RecommendationCategory {
  id: string;
  label: string;
  variant: "solid-direct" | "solid-diplomatic" | "solid-data-led" | "outline-warning" | "outline-success";
  suggestions: Array<{
    id: string;
    text60: string;
    text120: string;
  }>;
}

interface CoachPanelProps {
  rewriteLength: RewriteLength;
  persona: Persona;
  nudgeBudget?: number;
  onInsert?: (text?: string) => void;
  onRewrite?: () => void;
  onRewriteLengthChange?: (length: RewriteLength) => void;
  onRecommendationSelect?: (index: number) => void;
  className?: string;
}

// Dynamic recommendations from nightly review (stubbed)
const RECOMMENDATIONS: RecommendationCategory[] = [
  {
    id: "bluf",
    label: "BLUF",
    variant: "solid-direct",
    suggestions: [
      {
        id: "bluf-1",
        text60: "BLUF: I need approval to move Feature X to Q3. This protects our timeline and team capacity.",
        text120: "BLUF: I need approval to move Feature X to Q3. Based on our current velocity and Q2 commitments, this shift protects both timeline and team capacity. I'm happy to discuss trade-offs to ensure we deliver quality on our core objectives.",
      },
    ],
  },
  {
    id: "empathy-ask",
    label: "Empathy→Ask",
    variant: "solid-diplomatic",
    suggestions: [
      {
        id: "empathy-1",
        text60: "I understand this is challenging. Could we explore options that work for both teams?",
        text120: "Thank you for sharing your perspective. I understand the urgency and competing priorities. Could we explore a few options together that balance both our needs? I'm confident we can find a path forward that works for everyone.",
      },
    ],
  },
  {
    id: "trade-off",
    label: "Trade-off",
    variant: "solid-data-led",
    suggestions: [
      {
        id: "tradeoff-1",
        text60: "We can prioritize X, but that means deferring Y to Q3. Does that trade-off work?",
        text120: "We can absolutely prioritize Feature X for Q2, but doing so means we'll need to defer Feature Y to Q3 to maintain quality. The trade-off is clear: faster delivery on X, but delayed timeline on Y. Does that alignment work for your priorities?",
      },
    ],
  },
  {
    id: "boundary",
    label: "Boundary",
    variant: "outline-warning",
    suggestions: [
      {
        id: "boundary-1",
        text60: "I need to be clear: our team cannot take on additional scope without extending the timeline.",
        text120: "I want to be transparent about our constraints: our team cannot absorb additional scope without either extending the timeline or reducing quality. This isn't negotiable given our current commitments. What's the best path forward given these boundaries?",
      },
    ],
  },
  {
    id: "data-anchor",
    label: "Data-anchor",
    variant: "outline-success",
    suggestions: [
      {
        id: "data-1",
        text60: "Based on Q1 velocity (23 pts/sprint), deferring X saves 40 hours. ROI is clearer on Y first.",
        text120: "Looking at our Q1 velocity data (average 23 story points per sprint), deferring Feature X would save approximately 40 engineering hours. Our analytics show Y has 3x higher user engagement, making the ROI case stronger. The numbers support prioritizing Y for Q2 delivery.",
      },
    ],
  },
];

const loadThemeBasedRecommendations = (selectedThemes: string[]): RecommendationCategory[] => {
  if (selectedThemes.length === 0) return RECOMMENDATIONS;
  
  const savedThemes = localStorage.getItem("strategy-coach-themes");
  if (!savedThemes) return RECOMMENDATIONS;
  
  try {
    const themes = JSON.parse(savedThemes);
    const themeData = themes.filter((t: any) => selectedThemes.includes(t.id));
    
    // Filter recommendations based on theme tags
    const themeTags = new Set(themeData.flatMap((t: any) => t.tags || []));
    
    if (themeTags.size === 0) return RECOMMENDATIONS;
    
    // Return recommendations that match theme tags
    return RECOMMENDATIONS.filter(rec => {
      const recId = rec.id.toLowerCase();
      return Array.from(themeTags).some((tag: any) => 
        recId.includes(tag.toLowerCase()) || (tag as string).toLowerCase().includes(recId)
      );
    });
  } catch (error) {
    console.error("Failed to load theme recommendations:", error);
    return RECOMMENDATIONS;
  }
};

export function CoachPanel({
  rewriteLength,
  persona,
  nudgeBudget = 6,
  onInsert,
  onRewrite,
  onRewriteLengthChange,
  onRecommendationSelect,
  className,
}: CoachPanelProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showObjections, setShowObjections] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>(RECOMMENDATIONS[0].id);
  const [useKinder, setUseKinder] = useState(false);
  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);
  
  // Load selected themes from session store
  useEffect(() => {
    const sessionData = localStorage.getItem("session-store");
    if (sessionData) {
      try {
        const session = JSON.parse(sessionData);
        if (session.state?.selectedThemes) {
          setSelectedThemes(session.state.selectedThemes);
        }
      } catch (error) {
        console.error("Failed to load session themes:", error);
      }
    }
  }, []);

  const recommendations = selectedThemes.length > 0 
    ? loadThemeBasedRecommendations(selectedThemes)
    : RECOMMENDATIONS;
  
  const objections = getObjectionsByPersona(persona);
  const activeCategory = recommendations.find(r => r.id === selectedCategory) || recommendations[0];

  // Handle keyboard shortcut for recommendation selection
  useEffect(() => {
    if (onRecommendationSelect) {
      // Expose function to select recommendation by index
      (window as any).__selectRecommendation = (index: number) => {
        if (index >= 0 && index < RECOMMENDATIONS.length) {
          setSelectedCategory(RECOMMENDATIONS[index].id);
          onRecommendationSelect(index);
        }
      };
    }
    return () => {
      delete (window as any).__selectRecommendation;
    };
  }, [onRecommendationSelect]);

  const handleObjectionClick = (objectionId: string) => {
    const objection = objections.find(o => o.id === objectionId);
    if (!objection) return;
    
    // Use diplomatic counter when kinder is enabled, otherwise use first counter
    const counter = useKinder ? objection.counters.diplomatic : Object.values(objection.counters)[0];
    onInsert?.(counter);
  };

  const getSuggestionText = (suggestion: { text60: string; text120: string }) => {
    const baseText = rewriteLength === 60 ? suggestion.text60 : suggestion.text120;
    
    if (!useKinder) return baseText;
    
    // Simple kinder transformation
    return baseText
      .replace(/Let's/g, "Would you be open to")
      .replace(/I need/g, "I'd appreciate if we could")
      .replace(/We must/g, "It might help if we")
      .replace(/BLUF:/g, "I wanted to share:");
  };

  return (
    <aside
      className={cn(
        "relative h-full border-l border-border bg-card transition-all duration-300",
        isCollapsed ? "w-12" : "w-[360px] lg:w-[420px]",
        className
      )}
      aria-label="Coach Panel"
    >
      {/* Collapse/Expand button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -left-4 top-4 z-10 h-8 w-8 rounded-full border border-border bg-card shadow-soft-xl"
        aria-label={isCollapsed ? "Expand coach panel" : "Collapse coach panel"}
      >
        {isCollapsed ? (
          <ChevronLeft className="h-4 w-4" />
        ) : (
          <ChevronRight className="h-4 w-4" />
        )}
      </Button>

      {!isCollapsed && (
        <div className="flex h-full flex-col space-y-4 overflow-y-auto p-6">
          {/* Nudge Budget & Rewrite Length */}
          <Card className="border-primary/30 bg-primary/5 shadow-soft">
            <CardContent className="space-y-3 pt-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <Zap className="h-4 w-4 text-primary" />
                  Nudge Budget
                </span>
                <span className="text-sm font-bold text-primary">{nudgeBudget} / 6</span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={rewriteLength === 60 ? "default" : "outline"}
                  size="sm"
                  onClick={() => onRewriteLengthChange?.(60)}
                  className="flex-1"
                >
                  60 words
                </Button>
                <Button
                  variant={rewriteLength === 120 ? "default" : "outline"}
                  size="sm"
                  onClick={() => onRewriteLengthChange?.(120)}
                  className="flex-1"
                >
                  120 words
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Dynamic Recommendations */}
          <Card className="shadow-soft" data-testid="recommendations-panel">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Recommendations</CardTitle>
              <p className="text-xs text-muted-foreground">Based on your recent sessions</p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Category Chips */}
              <div className="flex flex-wrap gap-2" data-testid="recommendation-categories">
                {RECOMMENDATIONS.map((category) => (
                  <Chip
                    key={category.id}
                    variant={selectedCategory === category.id ? category.variant : "outline"}
                    size="sm"
                    className="cursor-pointer transition-all"
                    onClick={() => setSelectedCategory(category.id)}
                    data-testid={`recommendation-chip-${category.id}`}
                  >
                    {category.label}
                  </Chip>
                ))}
              </div>

              {/* Suggestions for Selected Category */}
              <div className="space-y-3">
                {activeCategory.suggestions.slice(0, 2).map((suggestion) => {
                  const displayText = getSuggestionText(suggestion);
                  return (
                  <Card key={suggestion.id} className="border-primary/20 bg-primary/5 shadow-soft">
                    <CardContent className="space-y-3 pt-4">
                      <p className="text-body leading-relaxed text-foreground">
                        {displayText}
                      </p>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1 text-xs"
                          onClick={() => {
                            navigator.clipboard.writeText(displayText);
                          }}
                        >
                          Copy
                        </Button>
                        <Button 
                          variant="default" 
                          size="sm" 
                          className="flex-1 text-xs"
                          onClick={() => {
                            onInsert?.(displayText);
                          }}
                        >
                          Insert
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Kinder Same Ask Toggle */}
          <Card className="border-success/30 bg-success/5 shadow-soft">
            <CardContent className="flex items-center justify-between pt-4">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-success" />
                <span className="text-sm font-medium text-foreground">Kinder same ask</span>
              </div>
              <Switch
                checked={useKinder}
                onCheckedChange={setUseKinder}
                aria-label="Toggle kinder tone"
              />
            </CardContent>
          </Card>

          {/* Objection Matrix Mini */}
          <Collapsible open={showObjections} onOpenChange={setShowObjections}>
            <Card className="shadow-soft">
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer pb-3 hover:bg-accent/50">
                  <CardTitle className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-warning" />
                      Objection Matrix (Top 5)
                    </span>
                    <ChevronRight
                      className={cn(
                        "h-4 w-4 transition-transform",
                        showObjections && "rotate-90"
                      )}
                    />
                  </CardTitle>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-2 pt-0">
                  {objections.slice(0, 5).map((item) => {
                    const counter = Object.values(item.counters)[0]; // Use first counter
                    return (
                      <button
                        key={item.id}
                        className="w-full rounded-lg border border-border bg-background p-2 text-left transition-all hover:border-primary hover:shadow-md"
                        onClick={() => handleObjectionClick(item.id)}
                      >
                        <div className="text-xs font-medium text-foreground">
                          {item.label}
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          → {counter}
                        </div>
                      </button>
                    );
                  })}
                  {objections.length === 0 && (
                    <div className="rounded-lg border border-border bg-muted/50 p-3 text-center text-xs text-muted-foreground">
                      No objections available for this persona
                    </div>
                  )}
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          {/* Keyboard Shortcuts */}
          <Card className="shadow-soft">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Keyboard Shortcuts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Insert</span>
                <kbd className="rounded bg-muted px-2 py-1 font-mono text-xs">I</kbd>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Undo</span>
                <kbd className="rounded bg-muted px-2 py-1 font-mono text-xs">U</kbd>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Mic Toggle</span>
                <kbd className="rounded bg-muted px-2 py-1 font-mono text-xs">M</kbd>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Pause Coach</span>
                <kbd className="rounded bg-muted px-2 py-1 font-mono text-xs">P</kbd>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Select Rec.</span>
                <div className="flex gap-1">
                  <kbd className="rounded bg-muted px-2 py-1 font-mono text-xs">1</kbd>
                  <kbd className="rounded bg-muted px-2 py-1 font-mono text-xs">-</kbd>
                  <kbd className="rounded bg-muted px-2 py-1 font-mono text-xs">5</kbd>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </aside>
  );
}
