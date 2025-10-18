import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, tags: string[], source?: string, notes?: string, sourceInsight?: { title: string; description: string }) => void;
  sourceInsight?: {
    title: string;
    description: string;
  };
  source?: string; // Source of the theme (e.g., "Pulse Insight", "Manual")
  initialTheme?: {
    name: string;
    tags: string[];
    notes?: string;
  };
}

export function ThemeModal({ isOpen, onClose, onSave, sourceInsight, source, initialTheme }: ThemeModalProps) {
  const { toast } = useToast();
  const [themeName, setThemeName] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [notes, setNotes] = useState("");

  // Initialize with existing theme data or source insight
  useEffect(() => {
    if (initialTheme) {
      setThemeName(initialTheme.name);
      setTags(initialTheme.tags);
      setNotes(initialTheme.notes || "");
    } else if (sourceInsight) {
      setThemeName(sourceInsight.title);
      setTags([]);
      setNotes("");
    } else {
      setThemeName("");
      setTags([]);
      setNotes("");
    }
  }, [initialTheme, sourceInsight, isOpen]);

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleSave = () => {
    if (!themeName.trim()) {
      toast({
        title: "Theme name required",
        description: "Please enter a name for your theme",
        variant: "destructive",
      });
      return;
    }

    onSave(themeName, tags, source, notes, sourceInsight);

    // Reset and close
    setThemeName("");
    setTags([]);
    setTagInput("");
    setNotes("");
    onClose();
  };

  const handleClose = () => {
    setThemeName("");
    setTags([]);
    setTagInput("");
    setNotes("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-h2">
            {sourceInsight ? "Use as Theme" : "Create Theme"}
          </DialogTitle>
          <DialogDescription className="text-body">
            {sourceInsight 
              ? "Create a new theme from this insight"
              : "Create a custom theme for your sessions"
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Source Insight (if provided) */}
          {sourceInsight && (
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
              <p className="text-xs font-medium text-muted-foreground mb-1">Source Insight:</p>
              <p className="text-sm font-medium">{sourceInsight.title}</p>
              <p className="text-xs text-muted-foreground mt-1">{sourceInsight.description}</p>
            </div>
          )}

          {/* Theme Name */}
          <div className="space-y-2">
            <Label htmlFor="theme-name" className="text-sm font-semibold">
              Theme Name
            </Label>
            <Input
              id="theme-name"
              placeholder="e.g., Boundary Setting, BLUF Practice"
              value={themeName}
              onChange={(e) => setThemeName(e.target.value)}
              className="h-12"
            />
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label htmlFor="tags" className="text-sm font-semibold">
              Tags
            </Label>
            <div className="flex gap-2">
              <Input
                id="tags"
                placeholder="Add a tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="h-10"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddTag}
                disabled={!tagInput.trim()}
              >
                Add
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="gap-1 pr-1"
                  >
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-1 rounded-full hover:bg-muted"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Source (Read-only) */}
          {source && (
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Source</Label>
              <div className="rounded-lg border bg-muted/50 px-3 py-2">
                <p className="text-sm text-muted-foreground">{source}</p>
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-sm font-semibold">
              Notes (optional)
            </Label>
            <Textarea
              id="notes"
              placeholder="Add any additional context or notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="resize-none"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Theme
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
