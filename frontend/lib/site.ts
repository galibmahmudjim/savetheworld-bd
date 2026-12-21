/**
 * Client-side language state keys.
 *
 * Everything else that used to live here -- site name, description, URL,
 * Twitter handles -- now comes from `GET /api/v1/site`; see `lib/api/site.ts`.
 * What remains is the part that is genuinely local to the browser: which
 * language this visitor picked and where that choice is stored.
 */
export type Language = "english" | "bangla";

export const LANGUAGE_STORAGE_KEY = "language";
export const DEFAULT_LANGUAGE: Language = "english";
