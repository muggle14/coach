import { Button } from "@/components/ui/button";
import { VUMeter } from "@/components/VUMeter";
import { Mic, MicOff, Copy, CornerDownLeft, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface BottomActionBarProps {
  isRecording: boolean;
  onMicToggle: () => void;
  onInsert: () => void;
  onCopy: () => void;
  onUndo: () => void;
  className?: string;
}

export function BottomActionBar({
  isRecording,
  onMicToggle,
  onInsert,
  onCopy,
  onUndo,
  className,
}: BottomActionBarProps) {
  return (
    <div className={cn(
      "sticky bottom-0 rounded-lg border border-border bg-card p-4 shadow-soft-xl",
      className
    )}>
      <div className="flex items-center justify-between gap-4">
        {/* Left Actions */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onInsert}
            className="gap-2"
          >
            <CornerDownLeft className="h-4 w-4" />
            Insert 
            <kbd className="ml-1 rounded bg-muted px-1.5 py-0.5 text-xs">I</kbd>
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onCopy} 
            className="gap-2"
          >
            <Copy className="h-4 w-4" />
            Copy
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onUndo} 
            className="gap-2"
          >
            <Undo2 className="h-4 w-4" />
            Undo
          </Button>
        </div>

        {/* Center Mic */}
        <div className="flex flex-col items-center gap-2">
          <Button
            variant={isRecording ? "destructive" : "default"}
            size="lg"
            onClick={onMicToggle}
            className={cn(
              "h-16 w-16 rounded-full",
              isRecording && "animate-pulse"
            )}
          >
            {isRecording ? (
              <MicOff className="h-6 w-6" />
            ) : (
              <Mic className="h-6 w-6" />
            )}
          </Button>
          {isRecording && <VUMeter isActive={isRecording} />}
          <kbd className="rounded bg-muted px-2 py-1 text-xs">M</kbd>
        </div>

        {/* Right Spacer (for balance) */}
        <div className="w-[200px]" />
      </div>
    </div>
  );
}
