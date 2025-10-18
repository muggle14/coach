import { useState } from "react";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface Rewrite {
  tone: "direct" | "diplomatic" | "data-led";
  text60: string;
  text120: string;
}

interface EnhancedCoachPanelProps {
  className?: string;
  rewrites?: Rewrite[];
}

export function EnhancedCoachPanel({ className, rewrites = [] }: EnhancedCoachPanelProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [wordCount, setWordCount] = useState<60 | 120>(60);

  const defaultRewrites: Rewrite[] = [
    {
      tone: "direct",
      text60: "To hit Q2 goals, let's move Feature X to Q3; happy to trade Y to protect Z.",
      text120: "To hit Q2 goals, I'm proposing we move Feature X to Q3. This keeps our timeline intact and gives us bandwidth to deliver Y at quality. I'm happy to trade lower-priority items if needed to protect Z. Let me know if this works.",
    },
    {
      tone: "diplomatic",
      text60: "Thanks for looping me in — agar timeline shift ho sakta hai, priorities align kar lein?",
      text120: "Thanks for bringing this up. I appreciate the context. Agar possible hai, can we explore shifting the timeline slightly? That way hum priorities better align kar sakte hain and quality maintain kar sakte hain. Happy to discuss trade-offs.",
    },
    {
      tone: "data-led",
      text60: "Based on Q1 velocity (23 pts/sprint), deferring X saves 40 hours. ROI clear on Y first.",
      text120: "Looking at our Q1 velocity data (average 23 story points per sprint), deferring Feature X would save approximately 40 engineering hours. Our analytics show Y has 3x higher user engagement, so ROI is clearer there. Numbers support prioritizing Y for Q2.",
    },
  ];

  const displayRewrites = rewrites.length > 0 ? rewrites : defaultRewrites;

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
        className="absolute -left-4 top-4 z-10 h-8 w-8 rounded-full border border-border bg-card shadow-soft"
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
          {/* Word Count Toggle */}
          <div className="flex gap-2">
            <Button
              variant={wordCount === 60 ? "default" : "outline"}
              size="sm"
              onClick={() => setWordCount(60)}
              className="flex-1"
            >
              60 words
            </Button>
            <Button
              variant={wordCount === 120 ? "default" : "outline"}
              size="sm"
              onClick={() => setWordCount(120)}
              className="flex-1"
            >
              120 words
            </Button>
          </div>

          {/* Tone Tabs with Rewrites */}
          <Tabs defaultValue="direct" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="direct" className="text-xs">
                Direct
              </TabsTrigger>
              <TabsTrigger value="diplomatic" className="text-xs">
                Diplomatic
              </TabsTrigger>
              <TabsTrigger value="data-led" className="text-xs">
                Data-led
              </TabsTrigger>
            </TabsList>

            {displayRewrites.map((rewrite) => (
              <TabsContent key={rewrite.tone} value={rewrite.tone} className="space-y-3">
                <Card className="shadow-soft">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <Badge
                        className={cn(
                          "text-white",
                          rewrite.tone === "direct" && "bg-tone-direct",
                          rewrite.tone === "diplomatic" && "bg-tone-diplomatic",
                          rewrite.tone === "data-led" && "bg-tone-data-led"
                        )}
                      >
                        {rewrite.tone.charAt(0).toUpperCase() + rewrite.tone.slice(1)}
                      </Badge>
                      {wordCount} words
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm leading-relaxed text-foreground">
                      {wordCount === 60 ? rewrite.text60 : rewrite.text120}
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1 text-xs">
                        Copy
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1 text-xs">
                        Insert
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Kinder Same Ask */}
                <Card className="border-success/30 bg-success/5 shadow-soft">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-xs">
                      <Heart className="h-3 w-3 text-success" />
                      Kinder Same Ask
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      I understand the pressure. If we had a bit more time, we could ensure higher quality. Can we explore this together?
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>

          {/* Quick Actions */}
          <Card className="shadow-soft">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Keyboard Shortcuts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Rewrite</span>
                <kbd className="rounded bg-muted px-2 py-1 font-mono text-xs">R</kbd>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Insert</span>
                <kbd className="rounded bg-muted px-2 py-1 font-mono text-xs">I</kbd>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Mic Toggle</span>
                <kbd className="rounded bg-muted px-2 py-1 font-mono text-xs">M</kbd>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Switch Tones</span>
                <div className="flex gap-1">
                  <kbd className="rounded bg-muted px-2 py-1 font-mono text-xs">1</kbd>
                  <kbd className="rounded bg-muted px-2 py-1 font-mono text-xs">2</kbd>
                  <kbd className="rounded bg-muted px-2 py-1 font-mono text-xs">3</kbd>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </aside>
  );
}
