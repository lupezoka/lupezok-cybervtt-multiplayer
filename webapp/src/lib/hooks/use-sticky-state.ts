import { useState, useEffect } from "react";

export function useStickyState<T>(defaultValue: T, key: string): [T, React.Dispatch<React.SetStateAction<T>>, boolean] {
  const [value, setValue] = useState<T>(defaultValue);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stickyValue = window.localStorage.getItem(key);
    if (stickyValue !== null) {
      try {
        setValue(JSON.parse(stickyValue));
      } catch (e) {
        console.error(`Error parsing localStorage key "${key}":`, e);
      }
    }
    setIsLoaded(true);
  }, [key]);

  useEffect(() => {
    if (isLoaded) {
      const timeout = setTimeout(() => {
        try {
          window.localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
          if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
            console.warn(`LocalStorage quota exceeded for key "${key}". Data may not be saved.`);
          } else {
            console.error("LocalStorage setItem error:", e);
          }
        }
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [key, value, isLoaded]);

  return [value, setValue, isLoaded];
}

import * as db from "@/lib/storage";

export function useAsyncStickyState<T>(defaultValue: T, key: string): [T, React.Dispatch<React.SetStateAction<T>>, boolean] {
  const [value, setValue] = useState<T>(defaultValue);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    db.getItem<T>(key).then((stored) => {
      if (stored !== null) {
        setValue(stored);
      }
      setIsLoaded(true);
    });
  }, [key]);

  useEffect(() => {
    if (!isLoaded) return;
    
    // Debounce IndexedDB writes to 1s to prevent overhead during high-frequency updates (e.g. dragging)
    const timeout = setTimeout(() => {
      db.setItem(key, value);
    }, 1000);

    return () => clearTimeout(timeout);
  }, [key, value, isLoaded]);

  return [value, setValue, isLoaded];
}
