import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Copy, Plus, Check, Users, Scissors, Heart } from "lucide-react";
import { ToneType, TONE_DESCRIPTIONS, TONE_COLORS } from "@/types/draft";
import { PolicyBadge } from "@/components/PolicyBadge";
import { PolicyPanel } from "@/components/PolicyPanel";
import { usePolicy } from "@/hooks/usePolicy";
import { AudienceType, transformForAudience, shortenText, makeSofter } from "@/utils/textTransforms";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

interface DraftDisplayProps {
  text: string;
  selectedTone: ToneType;
  availableTones: Set<ToneType>;
  onToneChange: (tone: ToneType) => void;
  onInsert?: (text: string) => void;
  onCopy?: (text: string) => void;
  onTransform?: (transformedText: string) => void;
}

export function DraftDisplay({
  text,
  selectedTone,
  availableTones,
  onToneChange,
  onInsert,
  onCopy,
  onTransform,
}: DraftDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [showPolicyPanel, setShowPolicyPanel] = useState(false);
  const [currentText, setCurrentText] = useState(text);
  const { policyResult, fixIssue } = usePolicy(currentText);

  const handleFix = (issueId: string) => {
    const fixedText = fixIssue(issueId);
    setCurrentText(fixedText);
    if (onTransform) {
      onTransform(fixedText);
    }
    toast({
      title: "Issue fixed",
      description: "The draft has been updated",
    });
  };

  const handleAudienceTransform = (audience: AudienceType) => {
    const transformed = transformForAudience(currentText, audience);
    setCurrentText(transformed);
    if (onTransform) {
      onTransform(transformed);
    }
    toast({
      title: `Rewritten for ${audience}`,
      description: "Draft has been adjusted for audience",
    });
  };

  const handleShorten = () => {
    const shortened = shortenText(currentText, 120);
    setCurrentText(shortened);
    if (onTransform) {
      onTransform(shortened);
    }
    toast({
      title: "Draft shortened",
      description: "Trimmed to ~120 words while preserving the ask",
    });
  };

  const handleSoften = () => {
    const softened = makeSofter(currentText);
    setCurrentText(softened);
    if (onTransform) {
      onTransform(softened);
    }
    toast({
      title: "Tone softened",
      description: "Made kinder while keeping the same ask",
    });
  };

  const tones: ToneType[] = ["Direct", "Diplomatic", "Data-led"];
  const audiences: AudienceType[] = ["Boss", "Peer", "Report", "Exec", "Vendor"];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentText);
      setCopied(true);
      toast({
        title: "Copied to clipboard",
        description: "Draft has been copied to your clipboard",
      });
      setTimeout(() => setCopied(false), 2000);
      
      if (onCopy) {
        onCopy(currentText);
      }
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Could not copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleInsert = () => {
    if (onInsert) {
      onInsert(currentText);
      toast({
        title: "Inserted",
        description: "Draft has been inserted into your transcript",
      });
    }
  };

  return (
    <Card className="overflow-hidden">
      {/* Tone Toggle */}
      <div className="flex border-b bg-muted/30">
        {tones.map((tone) => {
          const isAvailable = availableTones.has(tone);
          const isSelected = selectedTone === tone;

          return (
            <Tooltip key={tone}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => isAvailable && onToneChange(tone)}
                  disabled={!isAvailable}
                  className={cn(
                    "flex-1 px-4 py-3 text-sm font-medium transition-all border-b-2",
                    isSelected
                      ? "border-primary bg-background text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50",
                    !isAvailable && "opacity-40 cursor-not-allowed"
                  )}
                >
                  {tone}
                </button>
              </TooltipTrigger>
              <TooltipContent>
                {isAvailable ? TONE_DESCRIPTIONS[tone] : "Not available for this draft"}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      {/* Draft Content */}
      <div className="p-6 space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Badge
                variant="secondary"
                className={cn(
                  "text-white",
                  selectedTone === "Direct" && TONE_COLORS.Direct,
                  selectedTone === "Diplomatic" && TONE_COLORS.Diplomatic,
                  selectedTone === "Data-led" && TONE_COLORS["Data-led"]
                )}
              >
                {selectedTone}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {TONE_DESCRIPTIONS[selectedTone]}
              </span>
            </div>

            {/* Policy Badge */}
            {policyResult && (
              <PolicyBadge
                level={policyResult.level}
                issueCount={policyResult.issues.length}
                onClick={() => setShowPolicyPanel(true)}
              />
            )}
          </div>

          <div className="prose prose-sm max-w-none">
            <p className="text-foreground leading-relaxed whitespace-pre-wrap">
              {currentText}
            </p>
          </div>
        </div>

        {/* Power Tools */}
        <div className="flex flex-wrap gap-2 pt-2 border-t">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Users className="h-4 w-4 mr-2" />
                Rewrite for
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="z-50">
              {audiences.map((audience) => (
                <DropdownMenuItem
                  key={audience}
                  onClick={() => handleAudienceTransform(audience)}
                  className="cursor-pointer"
                >
                  {audience}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline" size="sm" onClick={handleShorten}>
            <Scissors className="h-4 w-4 mr-2" />
            Shorten to 120 words
          </Button>

          <Button variant="outline" size="sm" onClick={handleSoften}>
            <Heart className="h-4 w-4 mr-2" />
            Kinder, same ask
          </Button>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          {onInsert && (
            <Button onClick={handleInsert} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Insert
            </Button>
          )}
          <Button onClick={handleCopy} variant="outline" size="sm">
            {copied ? (
              <>
                <Check className="h-4 w-4 mr-2" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Policy Panel */}
      {policyResult && (
        <PolicyPanel
          open={showPolicyPanel}
          onOpenChange={setShowPolicyPanel}
          level={policyResult.level}
          issues={policyResult.issues}
          onFix={handleFix}
        />
      )}
    </Card>
  );
}
