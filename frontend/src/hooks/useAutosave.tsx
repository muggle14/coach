import { useEffect, useRef } from "react";

interface AutosaveConfig {
  data: any;
  key: string;
  delay?: number; // milliseconds
}

export function useAutosave({ data, key, delay = 2000 }: AutosaveConfig) {
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout for autosave
    timeoutRef.current = setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify(data));
        console.log(`Autosaved: ${key}`);
      } catch (error) {
        console.error("Autosave failed:", error);
      }
    }, delay);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [data, key, delay]);
}

export function loadAutosaved<T>(key: string, defaultValue: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultValue;
  } catch (error) {
    console.error("Failed to load autosaved data:", error);
    return defaultValue;
  }
}
