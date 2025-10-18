import { useState, useCallback } from "react";
import { Draft, DraftVariant, ToneType } from "@/types/draft";

// Generate placeholder variants based on the primary text
const generatePlaceholderVariants = (primaryText: string, primaryTone: ToneType): DraftVariant[] => {
  const variants: DraftVariant[] = [];
  const tones: ToneType[] = ["Direct", "Diplomatic", "Data-led"];

  tones.forEach((tone) => {
    if (tone === primaryTone) return;

    let transformedText = primaryText;

    switch (tone) {
      case "Direct":
        transformedText = primaryText
          .replace(/I appreciate/gi, "Thanks")
          .replace(/would it make sense to/gi, "let's")
          .replace(/perhaps we could/gi, "we should");
        break;

      case "Diplomatic":
        transformedText = primaryText
          .replace(/We need to/gi, "It would be beneficial if we could")
          .replace(/You should/gi, "Perhaps you could consider")
          .replace(/I can't/gi, "I'm unable to at this time, but");
        break;

      case "Data-led":
        transformedText = primaryText
          .replace(/I think/gi, "Based on our analysis")
          .replace(/maybe/gi, "our data suggests")
          .replace(/probably/gi, "with 75% confidence");
        break;
    }

    variants.push({ tone, text: transformedText });
  });

  return variants;
};

export const useDrafts = () => {
  const [currentDraft, setCurrentDraft] = useState<Draft | null>(null);
  const [selectedTone, setSelectedTone] = useState<ToneType>("Diplomatic");

  const createDraft = useCallback((text: string, tone: ToneType = "Diplomatic") => {
    const primary: DraftVariant = { tone, text };
    const variants = generatePlaceholderVariants(text, tone);

    setCurrentDraft({
      primary,
      variants,
    });
    setSelectedTone(tone);
  }, []);

  const setDraftFromServer = useCallback((draft: Draft) => {
    setCurrentDraft(draft);
    setSelectedTone(draft.primary.tone);
  }, []);

  const getCurrentVariant = useCallback((): DraftVariant | null => {
    if (!currentDraft) return null;

    if (currentDraft.primary.tone === selectedTone) {
      return currentDraft.primary;
    }

    return currentDraft.variants.find((v) => v.tone === selectedTone) || currentDraft.primary;
  }, [currentDraft, selectedTone]);

  const getAvailableTones = useCallback((): Set<ToneType> => {
    if (!currentDraft) return new Set();

    const tones = new Set<ToneType>([currentDraft.primary.tone]);
    currentDraft.variants.forEach((v) => tones.add(v.tone));
    
    return tones;
  }, [currentDraft]);

  const clearDraft = useCallback(() => {
    setCurrentDraft(null);
    setSelectedTone("Diplomatic");
  }, []);

  return {
    currentDraft,
    selectedTone,
    setSelectedTone,
    createDraft,
    setDraftFromServer,
    getCurrentVariant,
    getAvailableTones,
    clearDraft,
  };
};
