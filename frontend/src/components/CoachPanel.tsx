import { useState } from "react";
import { ChevronLeft, ChevronRight, Lightbulb, Target, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface CoachPanelProps {
  className?: string;
}

export function CoachPanel({ className }: CoachPanelProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "relative h-full border-l border-border bg-background transition-all duration-300",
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
        className="absolute -left-4 top-4 z-10 h-8 w-8 rounded-full border border-border bg-card shadow-sm"
        aria-label={isCollapsed ? "Expand coach panel" : "Collapse coach panel"}
      >
        {isCollapsed ? (
          <ChevronLeft className="h-4 w-4" />
        ) : (
          <ChevronRight className="h-4 w-4" />
        )}
      </Button>

      {!isCollapsed && (
        <div className="flex h-full flex-col space-y-6 p-6">
          {/* Active Insights */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Lightbulb className="h-4 w-4 text-primary" />
                Active Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-lg border border-border bg-card p-3">
                <Badge className="mb-2 bg-tone-direct text-white">Direct</Badge>
                <p className="text-sm text-foreground">
                  Try stating your ask upfront: "I need X by Y because Z"
                </p>
              </div>
              <div className="rounded-lg border border-border bg-card p-3">
                <Badge className="mb-2 bg-tone-diplomatic text-white">Diplomatic</Badge>
                <p className="text-sm text-foreground">
                  Consider: "Would it help if we explored...?"
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Session Goal */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Target className="h-4 w-4 text-success" />
                Session Goal
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Practice handling scope pushback with confidence
              </p>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Zap className="h-4 w-4 text-warning" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start">
                <kbd className="mr-2 rounded bg-muted px-1.5 py-0.5 text-xs">R</kbd>
                Rewrite with tone
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <kbd className="mr-2 rounded bg-muted px-1.5 py-0.5 text-xs">I</kbd>
                Insert suggestion
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <kbd className="mr-2 rounded bg-muted px-1.5 py-0.5 text-xs">M</kbd>
                Toggle microphone
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </aside>
  );
}
