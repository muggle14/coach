import { useState, useCallback, useEffect } from "react";
import { SessionDefaults, PreferenceHistory, PersonaType } from "@/types/persona";
import { ToneType } from "@/types/draft";
import { detectPersona, getArtifactForAudience } from "@/types/persona";
import { useToast } from "@/hooks/use-toast";

const STORAGE_KEY = "session-defaults";
const HISTORY_KEY = "preference-history";

export const useSessionDefaults = (audience?: string, theme?: string) => {
  const [defaults, setDefaults] = useState<SessionDefaults>({});
  const [history, setHistory] = useState<PreferenceHistory[]>([]);
  const [suggestedTone, setSuggestedTone] = useState<ToneType | null>(null);
  const [personaHint, setPersonaHint] = useState<PersonaType | null>(null);
  const { toast } = useToast();

  // Load defaults and history from localStorage
  useEffect(() => {
    const storedDefaults = localStorage.getItem(STORAGE_KEY);
    const storedHistory = localStorage.getItem(HISTORY_KEY);

    if (storedDefaults) {
      setDefaults(JSON.parse(storedDefaults));
    }

    if (storedHistory) {
      setHistory(JSON.parse(storedHistory));
    }
  }, []);

  // Determine smart defaults based on audience and theme
  useEffect(() => {
    if (!audience) return;

    // Get persona hint based on theme and recent choices
    const recentPersonas = history
      .filter((h) => h.audience === audience)
      .slice(-5)
      .map((h) => defaults.personaHint as PersonaType)
      .filter(Boolean);

    const detectedPersona = detectPersona(theme, recentPersonas);
    setPersonaHint(detectedPersona);

    // Find most common tone for this audience
    const audienceHistory = history.filter((h) => h.audience === audience);
    if (audienceHistory.length > 0) {
      const sortedByCount = [...audienceHistory].sort((a, b) => b.count - a.count);
      const mostCommonTone = sortedByCount[0].tone as ToneType;
      setSuggestedTone(mostCommonTone);
    }
  }, [audience, theme, history, defaults]);

  const savePreference = useCallback(
    async (preference: SessionDefaults) => {
      const updated = { ...defaults, ...preference };
      setDefaults(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

      // Update preference history
      if (preference.audience && preference.tone) {
        const existingIndex = history.findIndex(
          (h) => h.audience === preference.audience && h.tone === preference.tone
        );

        let updatedHistory: PreferenceHistory[];
        if (existingIndex >= 0) {
          updatedHistory = [...history];
          updatedHistory[existingIndex] = {
            ...updatedHistory[existingIndex],
            count: updatedHistory[existingIndex].count + 1,
            lastUsed: new Date().toISOString(),
          };
        } else {
          updatedHistory = [
            ...history,
            {
              audience: preference.audience,
              tone: preference.tone,
              count: 1,
              lastUsed: new Date().toISOString(),
            },
          ];
        }

        setHistory(updatedHistory);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
      }

      // In production: POST /api/prefs/sessionDefaults
      try {
        // const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/session-defaults`, {
        //   method: "POST",
        //   headers: { "Content-Type": "application/json" },
        //   body: JSON.stringify(preference),
        // });
      } catch (error) {
        console.error("Failed to save preference:", error);
      }
    },
    [defaults, history]
  );

  const getArtifactType = useCallback(
    (audienceParam?: string) => {
      const targetAudience = audienceParam || audience;
      if (!targetAudience) return "Email";

      // Check saved defaults first
      if (defaults.artifact) {
        return defaults.artifact;
      }

      // Otherwise, use smart detection
      return getArtifactForAudience(targetAudience);
    },
    [audience, defaults]
  );

  const acceptHint = useCallback(
    (type: "tone" | "persona") => {
      if (type === "tone" && suggestedTone) {
        savePreference({ tone: suggestedTone });
        toast({
          title: "Tone preference saved",
          description: `${suggestedTone} tone will be preselected for this audience`,
        });
      } else if (type === "persona" && personaHint) {
        savePreference({ personaHint });
        toast({
          title: "Persona saved",
          description: `${personaHint} persona will be suggested for similar contexts`,
        });
      }
    },
    [suggestedTone, personaHint, savePreference, toast]
  );

  const dismissHint = useCallback(() => {
    setSuggestedTone(null);
    setPersonaHint(null);
  }, []);

  return {
    defaults,
    suggestedTone,
    personaHint,
    savePreference,
    getArtifactType,
    acceptHint,
    dismissHint,
  };
};
