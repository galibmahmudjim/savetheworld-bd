"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_TAGS,
  getDictionary,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";

type Value = { locale: Locale; t: Dictionary };

const LocaleContext = createContext<Value>({
  locale: DEFAULT_LOCALE,
  t: getDictionary(DEFAULT_LOCALE),
});

/**
 * Makes the active locale and its copy available to client components.
 *
 * Server components read the dictionary directly from their `params.locale`;
 * this exists for the interactive pieces (the slide deck, the nav, the
 * language switcher) that cannot take params.
 */
export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  // Keeps document.documentElement.lang in step with the rendered locale.
  // The root layout cannot set it per-locale without giving up static
  // rendering for the whole site.
  useEffect(() => {
    document.documentElement.lang = LOCALE_TAGS[locale];
  }, [locale]);

  return (
    <LocaleContext.Provider value={{ locale, t: getDictionary(locale) }}>
      {children}
    </LocaleContext.Provider>
  );
}

/** The active locale and its dictionary. */
export function useLocale(): Value {
  return useContext(LocaleContext);
}
