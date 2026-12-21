import path from "node:path";

/**
 * Extension to media type. Deliberately a closed allow-list: the storage
 * directory is only ever served through this map, so a file that somehow lands
 * there with an unexpected extension is never handed to a browser with a
 * guessed (or worse, executable) content type.
 */
const MIME_BY_EXTENSION: Readonly<Record<string, string>> = {
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

export function mimeTypeFor(file: string): string | null {
  return MIME_BY_EXTENSION[path.extname(file).toLowerCase()] ?? null;
}

export const SUPPORTED_EXTENSIONS: readonly string[] =
  Object.keys(MIME_BY_EXTENSION);
