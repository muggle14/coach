import { useState, useCallback } from "react";
import { PrivacySettings } from "@/types/privacy";
import { useToast } from "@/hooks/use-toast";

const DEFAULT_SETTINGS: PrivacySettings = {
  redact: false,
  privateMode: false,
};

export const usePrivacy = () => {
  const [settings, setSettings] = useState<PrivacySettings>(() => {
    const stored = localStorage.getItem("privacy-settings");
    return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const updateSettings = useCallback(async (newSettings: Partial<PrivacySettings>) => {
    setIsLoading(true);
    const updated = { ...settings, ...newSettings };

    try {
      // Would call API: POST /api/prefs/privacy
      // const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/privacy-settings`, {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(updated),
      // });

      // For now, just save to localStorage
      localStorage.setItem("privacy-settings", JSON.stringify(updated));
      setSettings(updated);

      toast({
        title: "Settings updated",
        description: "Your privacy preferences have been saved.",
      });
    } catch (error) {
      console.error("Failed to update privacy settings:", error);
      toast({
        title: "Error",
        description: "Failed to update settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [settings, toast]);

  const redactText = useCallback((text: string): string => {
    if (!settings.redact) return text;

    // Redact email addresses
    let redacted = text.replace(
      /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
      "[EMAIL_REDACTED]"
    );

    // Redact common name patterns (capitalized words that might be names)
    // This is a simple heuristic - in production would use NER
    redacted = redacted.replace(
      /\b([A-Z][a-z]+ [A-Z][a-z]+)\b/g,
      "[NAME_REDACTED]"
    );

    return redacted;
  }, [settings.redact]);

  return {
    settings,
    isLoading,
    updateSettings,
    redactText,
  };
};
