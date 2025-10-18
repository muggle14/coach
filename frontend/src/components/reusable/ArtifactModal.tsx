import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";

type OutputType = "email" | "teams";
type Tone = "direct" | "diplomatic" | "data";

interface ArtifactModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultContent?: string;
  onGenerate?: (config: ArtifactConfig) => string;
}

interface ArtifactConfig {
  outputType: OutputType;
  tone: Tone;
  includeBullets: boolean;
}

export function ArtifactModal({
  isOpen,
  onClose,
  defaultContent = "",
  onGenerate,
}: ArtifactModalProps) {
  const [config, setConfig] = useState<ArtifactConfig>({
    outputType: "email",
    tone: "direct",
    includeBullets: true,
  });
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState("");

  const handleGenerate = () => {
    const generated = onGenerate?.(config) || generateDefaultArtifact(config);
    setPreview(generated);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(preview);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const generateDefaultArtifact = (cfg: ArtifactConfig): string => {
    const emailTemplate = {
      direct: `Subject: Action Required: [Topic]

BLUF: I need [specific ask] by [deadline].

Context:
${cfg.includeBullets ? "• Key point 1\n• Key point 2\n• Key point 3" : "Detailed context here."}

Next Steps:
${cfg.includeBullets ? "• Action 1\n• Action 2" : "Next actions outlined."}

Let me know if you have questions.

Best regards`,
      diplomatic: `Subject: Discussion: [Topic]

Hi team,

I'd appreciate your input on [topic]. Here's what I'm thinking:

${cfg.includeBullets ? "• Consideration 1\n• Consideration 2\n• Consideration 3" : "Detailed thoughts here."}

Would you be open to exploring this further? Happy to discuss.

Thanks,`,
      data: `Subject: Data Review: [Topic]

Team,

Based on our latest metrics, here are the findings:

${cfg.includeBullets ? "• Metric 1: +15%\n• Metric 2: -8%\n• Recommendation: Prioritize X" : "Detailed analysis here."}

The data suggests we should [action]. Thoughts?

Best,`,
    };

    const teamsTemplate = {
      direct: `**BLUF:** [Your specific ask]

**Context:**
${cfg.includeBullets ? "- Point 1\n- Point 2\n- Point 3" : "Details here"}

**Next Steps:**
${cfg.includeBullets ? "- [ ] Action 1\n- [ ] Action 2" : "Tasks outlined"}

@mention if needed`,
      diplomatic: `**Topic:** [Discussion point]

**Thoughts:**
${cfg.includeBullets ? "- Consideration 1\n- Consideration 2" : "Details here"}

Would appreciate your perspective. Happy to chat! 💬`,
      data: `**Data Snapshot:**

${cfg.includeBullets ? "- Metric 1: ↑ 15%\n- Metric 2: ↓ 8%\n- Recommendation: Focus on X" : "Analysis here"}

**Suggested Action:** [Next step]

📊 Full report attached`,
    };

    const template = cfg.outputType === "email" ? emailTemplate : teamsTemplate;
    return template[cfg.tone];
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-h2">Create Artifact</DialogTitle>
          <DialogDescription className="text-body">
            Generate a follow-up email or Teams message from your session
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Output Type */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Output Type</Label>
            <Select
              value={config.outputType}
              onValueChange={(value) => setConfig({ ...config, outputType: value as OutputType })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="teams">Teams Message</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tone */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Tone</Label>
            <Select
              value={config.tone}
              onValueChange={(value) => setConfig({ ...config, tone: value as Tone })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="direct">Direct</SelectItem>
                <SelectItem value="diplomatic">Diplomatic</SelectItem>
                <SelectItem value="data">Data-led</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Include Bullets */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="bullets"
              checked={config.includeBullets}
              onCheckedChange={(checked) =>
                setConfig({ ...config, includeBullets: checked as boolean })
              }
            />
            <Label htmlFor="bullets" className="text-sm">
              Include bullet points
            </Label>
          </div>

          {/* Generate Button */}
          <Button onClick={handleGenerate} className="w-full">
            Generate Preview
          </Button>

          {/* Preview */}
          {preview && (
            <div className="relative">
              <Textarea
                value={preview}
                onChange={(e) => setPreview(e.target.value)}
                rows={12}
                className="resize-none font-mono text-sm"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="absolute right-2 top-2 gap-2"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
