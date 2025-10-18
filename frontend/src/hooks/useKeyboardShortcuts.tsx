import { useEffect } from "react";

interface KeyboardShortcutsConfig {
  onRewrite?: () => void;
  onInsert?: () => void;
  onMic?: () => void;
  onUndo?: () => void;
  onPause?: () => void;
  onRecommendation1?: () => void;
  onRecommendation2?: () => void;
  onRecommendation3?: () => void;
  onRecommendation4?: () => void;
  onRecommendation5?: () => void;
}

export function useKeyboardShortcuts(config: KeyboardShortcutsConfig) {
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Ignore if user is typing in an input/textarea
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const key = event.key.toLowerCase();

      switch (key) {
        case "r":
          event.preventDefault();
          config.onRewrite?.();
          break;
        case "i":
          event.preventDefault();
          config.onInsert?.();
          break;
        case "m":
          event.preventDefault();
          config.onMic?.();
          break;
        case "u":
          event.preventDefault();
          config.onUndo?.();
          break;
        case "p":
          event.preventDefault();
          config.onPause?.();
          break;
        case "1":
          event.preventDefault();
          config.onRecommendation1?.();
          break;
        case "2":
          event.preventDefault();
          config.onRecommendation2?.();
          break;
        case "3":
          event.preventDefault();
          config.onRecommendation3?.();
          break;
        case "4":
          event.preventDefault();
          config.onRecommendation4?.();
          break;
        case "5":
          event.preventDefault();
          config.onRecommendation5?.();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [config]);
}
