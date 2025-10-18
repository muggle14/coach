import { Star, Share2, MoreVertical, Sparkles, MessageSquare } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ConversationSnippetCardProps {
  title: string;
  subheading?: string;
  tags?: string[];
  excerpt: string;
  highlightedPattern: string; // e.g., "BLUF miss", "Boundary lapse"
  source: "call" | "email" | "chat" | "other";
  timestamp?: string;
  onPractice?: () => void;
  onSave?: () => void;
  onShare?: () => void;
  onUseAsTheme?: () => void;
  onHide?: () => void;
  onMute?: () => void;
}

export const ConversationSnippetCard = ({
  title,
  subheading,
  tags = [],
  excerpt,
  highlightedPattern,
  source,
  timestamp,
  onPractice,
  onSave,
  onShare,
  onUseAsTheme,
  onHide,
  onMute,
}: ConversationSnippetCardProps) => {
  const sourceIcons = {
    call: "🎙️",
    email: "✉️",
    chat: "💬",
    other: "📄",
  };

  return (
    <Card className="p-4 hover:shadow-lg transition-shadow duration-200">
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span>{sourceIcons[source]}</span>
              <h3 className="font-semibold text-foreground leading-snug">
                {title}
              </h3>
            </div>
            {subheading && (
              <p className="text-sm text-muted-foreground mt-1">{subheading}</p>
            )}
          </div>
          {timestamp && (
            <Badge variant="outline" className="text-xs shrink-0">
              {timestamp}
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

        {/* Pattern Badge */}
        <Badge
          variant="outline"
          className="bg-warning/10 text-warning border-warning/20"
        >
          {highlightedPattern}
        </Badge>

        {/* Excerpt */}
        <div className="bg-muted/50 p-3 rounded-md border">
          <p className="text-sm text-foreground/80 italic leading-relaxed">
            "{excerpt}"
          </p>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center gap-2 pt-2 border-t">
          {onPractice && (
            <Button
              variant="outline"
              size="sm"
              onClick={onPractice}
              className="text-xs gap-1.5"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Practice
            </Button>
          )}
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
              <DropdownMenuItem onClick={onHide}>Hide this snippet</DropdownMenuItem>
              <DropdownMenuItem onClick={onMute}>Mute source</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </Card>
  );
};
