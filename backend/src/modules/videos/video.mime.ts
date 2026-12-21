import path from "node:path";

/**
 * Extension to media type. A closed allow-list, like the image module's: the
 * storage directory is only ever served through this map, so a file that
 * somehow lands there with an unexpected extension is never handed to a
 * browser with a guessed content type.
 */
const MIME_BY_EXTENSION: Readonly<Record<string, string>> = {
  ".mp4": "video/mp4",
  ".m4v": "video/mp4",
  ".webm": "video/webm",
  ".ogv": "video/ogg",
};

export function mimeTypeFor(file: string): string | null {
  return MIME_BY_EXTENSION[path.extname(file).toLowerCase()] ?? null;
}

export const SUPPORTED_EXTENSIONS: readonly string[] =
  Object.keys(MIME_BY_EXTENSION);
