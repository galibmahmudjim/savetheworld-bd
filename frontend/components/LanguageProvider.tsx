"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  type Language,
} from "@/lib/site";

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  /** False during the first client render, before localStorage has been read. */
  isHydrated: boolean;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readStoredLanguage(): Language {
  try {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) === "bangla"
      ? "bangla"
      : DEFAULT_LANGUAGE;
  } catch {
    // Storage can throw in private mode or when cookies are blocked.
    return DEFAULT_LANGUAGE;
  }
}

/**
 * Holds the selected language in one place.
 *
 * Previously the header wrote `localStorage.language` and then pushed to
 * `/Main`, while `/Home` read the same key into its own `useState`. Nothing kept
 * the two in sync, the header's selected-language dot was styled purely off
 * `:hover` so it never reflected the real choice, and switching to Bangla
 * navigated to a route that has no Bangla content at all.
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(DEFAULT_LANGUAGE);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setLanguageState(readStoredLanguage());
    setIsHydrated(true);
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Persisting is best-effort; the in-memory choice still applies.
    }
  }, []);

  // Keep other tabs in step with the choice made here.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === LANGUAGE_STORAGE_KEY) {
        setLanguageState(readStoredLanguage());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo(
    () => ({ language, setLanguage, isHydrated }),
    [language, setLanguage, isHydrated],
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (context === null) {
    throw new Error("useLanguage must be used inside <LanguageProvider>");
  }
  return context;
}
