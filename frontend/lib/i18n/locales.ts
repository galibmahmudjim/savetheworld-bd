/**
 * The site is published in English and Bangla.
 *
 * English keeps the bare paths (`/main`) and Bangla is prefixed (`/bn/main`),
 * so each language has its own shareable, indexable URL. Middleware rewrites
 * the unprefixed paths onto the default locale, which is why `en` never
 * appears in a URL.
 */
export const LOCALES = ["en", "bn"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** What each language calls itself, for the switcher. */
export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  bn: "বাংলা",
};

/** `lang` attribute and `hreflang` value. */
export const LOCALE_TAGS: Record<Locale, string> = {
  en: "en",
  bn: "bn-BD",
};

/**
 * Prefixes a path for a locale. The default locale is unprefixed, so this is
 * the single place that rule is expressed.
 */
export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return locale === DEFAULT_LOCALE ? clean : `/${locale}${clean}`;
}

/** Strips a locale prefix, returning the path as the route tree knows it. */
export function stripLocale(pathname: string): {
  locale: Locale;
  path: string;
} {
  const match = /^\/([a-z]{2})(?=\/|$)/.exec(pathname);
  if (match && isLocale(match[1]!)) {
    const rest = pathname.slice(match[0].length);
    return { locale: match[1]!, path: rest === "" ? "/" : rest };
  }
  return { locale: DEFAULT_LOCALE, path: pathname };
}
