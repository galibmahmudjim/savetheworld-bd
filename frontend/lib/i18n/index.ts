import { en, type Dictionary } from "./dictionaries/en";
import { bn } from "./dictionaries/bn";
import { DEFAULT_LOCALE, type Locale } from "./locales";

const DICTIONARIES: Record<Locale, Dictionary> = { en, bn };

/**
 * Copy for a locale.
 *
 * Synchronous and statically imported: both dictionaries together are a few KB,
 * far less than the round trip and loading state an async lookup would add,
 * and it keeps every page statically renderable.
 */
export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

export type { Dictionary };
export {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_LABELS,
  LOCALE_TAGS,
  isLocale,
  localePath,
  stripLocale,
  type Locale,
} from "./locales";
