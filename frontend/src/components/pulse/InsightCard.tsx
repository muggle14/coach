import { Star, Share2, MoreVertical, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface InsightCardProps {
  title: string;
  subheading?: string;
  tags?: string[];
  bullets: string[];
  impact: "high" | "medium" | "low";
  onSave?: () => void;
  onShare?: () => void;
  onUseAsTheme?: () => void;
  onHide?: () => void;
  onMute?: () => void;
}

export const InsightCard = ({
  title,
  subheading,
  tags = [],
  bullets,
  impact,
  onSave,
  onShare,
  onUseAsTheme,
  onHide,
  onMute,
}: InsightCardProps) => {
  const impactColors = {
    high: "bg-destructive/10 text-destructive border-destructive/20",
    medium: "bg-warning/10 text-warning border-warning/20",
    low: "bg-muted text-muted-foreground border-border",
  };

  return (
    <Card className="p-4 hover:shadow-lg transition-shadow duration-200">
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground leading-snug">{title}</h3>
            {subheading && (
              <p className="text-sm text-muted-foreground mt-1">{subheading}</p>
            )}
          </div>
          <Badge className={impactColors[impact]} variant="outline">
            {impact.charAt(0).toUpperCase() + impact.slice(1)} Impact
          </Badge>
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag, i) => (
              <Badge key={i} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Bullets */}
        <ul className="space-y-1.5 text-sm">
          {bullets.slice(0, 3).map((bullet, i) => (
            <li key={i} className="flex gap-2">
              <span className="text-primary mt-0.5">•</span>
              <span className="text-foreground/90">{bullet}</span>
            </li>
          ))}
        </ul>

        {/* Footer Actions */}
        <div className="flex items-center gap-2 pt-2 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={onUseAsTheme}
            className="text-xs gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Use as Theme
          </Button>
          <div className="flex-1" />
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onSave}
          >
            <Star className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onShare}
          >
            <Share2 className="h-4 w-4" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onHide}>Hide this insight</DropdownMenuItem>
              <DropdownMenuItem onClick={onMute}>Mute source</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </Card>
  );
};
