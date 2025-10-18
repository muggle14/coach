import { Star, Share2, MoreVertical, Sparkles, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ChangelogEntry {
  category: "model" | "prompts" | "data" | "other";
  description: string;
}

interface ChangelogCardProps {
  title: string;
  subheading?: string;
  tags?: string[];
  timeframe: string; // e.g., "Last 24h" or "Last 72h"
  changes: ChangelogEntry[];
  onSave?: () => void;
  onShare?: () => void;
  onUseAsTheme?: () => void;
  onHide?: () => void;
  onMute?: () => void;
}

export const ChangelogCard = ({
  title,
  subheading,
  tags = [],
  timeframe,
  changes,
  onSave,
  onShare,
  onUseAsTheme,
  onHide,
  onMute,
}: ChangelogCardProps) => {
  const categoryColors: Record<string, string> = {
    model: "bg-primary/10 text-primary border-primary/20",
    prompts: "bg-accent/10 text-accent-foreground border-accent/20",
    data: "bg-secondary text-secondary-foreground border-border",
    other: "bg-muted text-muted-foreground border-border",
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
          <Badge variant="outline" className="gap-1 whitespace-nowrap">
            <Clock className="h-3 w-3" />
            {timeframe}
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

        {/* Changes */}
        <div className="space-y-2">
          {changes.map((change, i) => (
            <div key={i} className="flex gap-2 text-sm">
              <Badge
                variant="outline"
                className={`${categoryColors[change.category]} text-xs shrink-0`}
              >
                {change.category}
              </Badge>
              <span className="text-foreground/90">{change.description}</span>
            </div>
          ))}
        </div>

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
              <DropdownMenuItem onClick={onHide}>Hide this update</DropdownMenuItem>
              <DropdownMenuItem onClick={onMute}>Mute source</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </Card>
  );
};
