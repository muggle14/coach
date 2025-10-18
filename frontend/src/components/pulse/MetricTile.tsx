import { Star, Share2, MoreVertical, Sparkles, TrendingUp, TrendingDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface MetricTileProps {
  title: string;
  subheading?: string;
  tags?: string[];
  value: string | number;
  delta?: number; // percentage change
  caption: string;
  sparklineData?: number[];
  onSave?: () => void;
  onShare?: () => void;
  onUseAsTheme?: () => void;
  onHide?: () => void;
  onMute?: () => void;
}

export const MetricTile = ({
  title,
  subheading,
  tags = [],
  value,
  delta,
  caption,
  sparklineData,
  onSave,
  onShare,
  onUseAsTheme,
  onHide,
  onMute,
}: MetricTileProps) => {
  const isPositive = delta !== undefined && delta > 0;
  const isNegative = delta !== undefined && delta < 0;

  return (
    <Card className="p-4 hover:shadow-lg transition-shadow duration-200">
      <div className="space-y-3">
        {/* Header */}
        <div>
          <h3 className="font-semibold text-foreground leading-snug">{title}</h3>
          {subheading && (
            <p className="text-sm text-muted-foreground mt-1">{subheading}</p>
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

        {/* Metric Value */}
        <div className="space-y-2">
          <div className="flex items-baseline gap-3">
            <div className="text-4xl font-bold text-foreground">{value}</div>
            {delta !== undefined && (
              <div
                className={`flex items-center gap-1 text-sm font-medium ${
                  isPositive
                    ? "text-success"
                    : isNegative
                    ? "text-destructive"
                    : "text-muted-foreground"
                }`}
              >
                {isPositive && <TrendingUp className="h-4 w-4" />}
                {isNegative && <TrendingDown className="h-4 w-4" />}
                {delta > 0 ? "+" : ""}
                {delta}%
              </div>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{caption}</p>

          {/* Optional Sparkline */}
          {sparklineData && sparklineData.length > 0 && (
            <div className="h-8 flex items-end gap-0.5">
              {sparklineData.map((value, i) => {
                const maxValue = Math.max(...sparklineData);
                const height = (value / maxValue) * 100;
                return (
                  <div
                    key={i}
                    className="flex-1 bg-primary/30 rounded-sm"
                    style={{ height: `${height}%` }}
                  />
                );
              })}
            </div>
          )}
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
              <DropdownMenuItem onClick={onHide}>Hide this metric</DropdownMenuItem>
              <DropdownMenuItem onClick={onMute}>Mute source</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </Card>
  );
};
