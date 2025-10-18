import { useState, useEffect, useCallback } from "react";
import { PolicyResult, lintText, applyFix } from "@/utils/policyLint";

export const usePolicy = (text: string) => {
  const [policyResult, setPolicyResult] = useState<PolicyResult | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  // Check text for policy issues
  const checkPolicy = useCallback(async (textToCheck: string) => {
    if (!textToCheck.trim()) {
      setPolicyResult(null);
      return;
    }

    setIsChecking(true);
    
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const result = lintText(textToCheck);
    setPolicyResult(result);
    setIsChecking(false);
  }, []);

  // Auto-check when text changes
  useEffect(() => {
    const timer = setTimeout(() => {
      checkPolicy(text);
    }, 500); // Debounce

    return () => clearTimeout(timer);
  }, [text, checkPolicy]);

  // Apply a fix and return the updated text
  const fixIssue = useCallback((issueId: string): string => {
    if (!text) return text;
    
    const fixedText = applyFix(text, issueId);
    
    // Re-check after fixing
    setTimeout(() => checkPolicy(fixedText), 100);
    
    return fixedText;
  }, [text, checkPolicy]);

  return {
    policyResult,
    isChecking,
    checkPolicy,
    fixIssue,
  };
};
