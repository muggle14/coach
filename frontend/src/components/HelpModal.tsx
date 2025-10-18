import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Kbd } from "@/components/ui/kbd";
import { Keyboard, Mic } from "lucide-react";

interface HelpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function HelpModal({ open, onOpenChange }: HelpModalProps) {
  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  const cmdKey = isMac ? '⌘' : 'Ctrl';

  const keyboardShortcuts = [
    { keys: [`${cmdKey}`, 'K'], description: 'Open command palette' },
    { keys: ['/', ''], description: 'Start search on page' },
    { keys: [`${cmdKey}`, 'Enter'], description: 'Insert draft' },
    { keys: ['Esc', ''], description: 'Close modals' },
    { keys: ['?', ''], description: 'Show this help dialog' },
  ];

  const voiceControls = [
    { key: 'Space', description: 'Toggle microphone (when mic button has focus)' },
    { key: 'Enter', description: 'Confirm voice input' },
    { key: 'Esc', description: 'Cancel recording' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5 text-primary" />
            Help & Shortcuts
          </DialogTitle>
          <DialogDescription>
            Keyboard shortcuts and voice controls to navigate faster
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Keyboard Shortcuts */}
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Keyboard className="h-4 w-4 text-muted-foreground" />
              Keyboard Shortcuts
            </h3>
            <div className="space-y-2">
              {keyboardShortcuts.map((shortcut, idx) => (
                <Card key={idx} className="p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">{shortcut.description}</span>
                    <div className="flex gap-1">
                      {shortcut.keys.map((key, keyIdx) => 
                        key && (
                          <Badge key={keyIdx} variant="outline" className="font-mono">
                            {key}
                          </Badge>
                        )
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Voice Controls */}
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Mic className="h-4 w-4 text-muted-foreground" />
              Voice Controls
            </h3>
            <div className="space-y-2">
              {voiceControls.map((control, idx) => (
                <Card key={idx} className="p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">{control.description}</span>
                    <Badge variant="outline" className="font-mono">
                      {control.key}
                    </Badge>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Accessibility Note */}
          <Card className="p-4 bg-muted/50">
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold">Accessibility:</span> All interactive elements are keyboard navigable. 
              If you have "Reduce motion" enabled in your system settings, animations and sound effects will be minimized.
            </p>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
