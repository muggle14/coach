import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Clock, Target } from "lucide-react";

interface DrillCardProps {
  title: string;
  goal: string;
  duration: string; // e.g., "30s", "90s", "3 min"
  tone?: "direct" | "diplomatic" | "data";
  onStart: () => void;
  className?: string;
}

export function DrillCard({
  title,
  goal,
  duration,
  tone,
  onStart,
  className,
}: DrillCardProps) {
  const getToneChipVariant = () => {
    switch (tone) {
      case "direct":
        return "solid-direct" as const;
      case "diplomatic":
        return "solid-diplomatic" as const;
      case "data":
        return "solid-data-led" as const;
      default:
        return "solid" as const;
    }
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-h3">{title}</CardTitle>
          <Chip variant="outline" size="sm" className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {duration}
          </Chip>
        </div>
        <CardDescription className="flex items-start gap-2 text-body">
          <Target className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          {goal}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {tone && (
          <Chip variant={getToneChipVariant()} size="sm">
            {tone.charAt(0).toUpperCase() + tone.slice(1)} tone
          </Chip>
        )}
        <Button onClick={onStart} className="w-full">
          Start Drill
        </Button>
      </CardContent>
    </Card>
  );
}
