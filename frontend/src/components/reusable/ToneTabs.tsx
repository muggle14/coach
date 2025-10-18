import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Tone = "direct" | "diplomatic" | "data";

interface ToneTabsProps {
  activeTone: Tone;
  onToneChange: (tone: Tone) => void;
  suggestions?: {
    direct: string;
    diplomatic: string;
    data: string;
  };
  className?: string;
}

const DEFAULT_SUGGESTIONS = {
  direct: "BLUF: Here's what I need and why it matters for our Q2 goals.",
  diplomatic: "I appreciate your perspective. Could we explore an approach that works for both teams?",
  data: "Based on our velocity metrics, the optimal path is to prioritize X over Y.",
};

export function ToneTabs({
  activeTone,
  onToneChange,
  suggestions = DEFAULT_SUGGESTIONS,
  className,
}: ToneTabsProps) {
  const toneColors = {
    direct: "bg-tone-direct",
    diplomatic: "bg-tone-diplomatic",
    data: "bg-tone-data-led",
  };

  return (
    <Tabs 
      value={activeTone} 
      onValueChange={(value) => onToneChange(value as Tone)}
      className={className}
    >
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger 
          value="direct" 
          className="relative data-[state=active]:bg-tone-direct/10"
        >
          <div className="flex items-center gap-2">
            <div className={cn("h-2 w-2 rounded-full", toneColors.direct)} />
            <span className="text-xs font-medium">Direct</span>
          </div>
        </TabsTrigger>
        <TabsTrigger 
          value="diplomatic"
          className="relative data-[state=active]:bg-tone-diplomatic/10"
        >
          <div className="flex items-center gap-2">
            <div className={cn("h-2 w-2 rounded-full", toneColors.diplomatic)} />
            <span className="text-xs font-medium">Diplomatic</span>
          </div>
        </TabsTrigger>
        <TabsTrigger 
          value="data"
          className="relative data-[state=active]:bg-tone-data-led/10"
        >
          <div className="flex items-center gap-2">
            <div className={cn("h-2 w-2 rounded-full", toneColors.data)} />
            <span className="text-xs font-medium">Data-led</span>
          </div>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="direct" className="mt-4">
        <Card className={cn("border-tone-direct/30 bg-tone-direct/5 shadow-soft")}>
          <CardContent className="py-4">
            <Badge className="mb-2 bg-tone-direct text-white">Direct</Badge>
            <p className="text-body text-foreground">
              {suggestions.direct}
            </p>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="diplomatic" className="mt-4">
        <Card className={cn("border-tone-diplomatic/30 bg-tone-diplomatic/5 shadow-soft")}>
          <CardContent className="py-4">
            <Badge className="mb-2 bg-tone-diplomatic text-white">Diplomatic</Badge>
            <p className="text-body text-foreground">
              {suggestions.diplomatic}
            </p>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="data" className="mt-4">
        <Card className={cn("border-tone-data-led/30 bg-tone-data-led/5 shadow-soft")}>
          <CardContent className="py-4">
            <Badge className="mb-2 bg-tone-data-led text-white">Data-led</Badge>
            <p className="text-body text-foreground">
              {suggestions.data}
            </p>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
