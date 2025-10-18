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

interface ThemeSuggestionCardProps {
  title: string;
  subheading?: string;
  tags: string[];
  description: string;
  confidence?: number; // 0-100
  onSave?: () => void;
  onShare?: () => void;
  onUseAsTheme?: () => void;
  onHide?: () => void;
  onMute?: () => void;
}

export const ThemeSuggestionCard = ({
  title,
  subheading,
  tags = [],
  description,
  confidence,
  onSave,
  onShare,
  onUseAsTheme,
  onHide,
  onMute,
}: ThemeSuggestionCardProps) => {
  return (
    <Card className="p-4 hover:shadow-lg transition-shadow duration-200 border-primary/20 bg-primary/5">
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <h3 className="font-semibold text-foreground leading-snug">
                {title}
              </h3>
            </div>
            {subheading && (
              <p className="text-sm text-muted-foreground mt-1">{subheading}</p>
            )}
          </div>
          {confidence !== undefined && (
            <Badge variant="outline" className="bg-background shrink-0">
              {confidence}% match
            </Badge>
          )}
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

        {/* Description */}
        <p className="text-sm text-foreground/90 leading-relaxed">
          {description}
        </p>

        {/* Footer Actions */}
        <div className="flex items-center gap-2 pt-2 border-t">
          <Button
            variant="default"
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
              <DropdownMenuItem onClick={onHide}>Hide this suggestion</DropdownMenuItem>
              <DropdownMenuItem onClick={onMute}>Mute source</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </Card>
  );
};
