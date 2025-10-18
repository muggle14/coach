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
import { LineChart, Line, ResponsiveContainer } from "recharts";

interface TrendMiniProps {
  title: string;
  subheading?: string;
  tags?: string[];
  data: number[];
  interpretation: string;
  onSave?: () => void;
  onShare?: () => void;
  onUseAsTheme?: () => void;
  onHide?: () => void;
  onMute?: () => void;
}

export const TrendMini = ({
  title,
  subheading,
  tags = [],
  data,
  interpretation,
  onSave,
  onShare,
  onUseAsTheme,
  onHide,
  onMute,
}: TrendMiniProps) => {
  const chartData = data.map((value, index) => ({ value, index }));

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

        {/* Chart */}
        <div className="h-24">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <Line
                type="monotone"
                dataKey="value"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Interpretation */}
        <p className="text-sm text-foreground/80 leading-relaxed">
          {interpretation}
        </p>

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
              <DropdownMenuItem onClick={onHide}>Hide this trend</DropdownMenuItem>
              <DropdownMenuItem onClick={onMute}>Mute source</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </Card>
  );
};
