import { stat } from "node:fs/promises";
import path from "node:path";
import { env } from "../../config/index.js";
import { HttpError } from "../../core/http-error.js";
import { imageCatalog } from "./image.catalog.js";
import { mimeTypeFor } from "./image.mime.js";
import type { ImageFile, ImageRecord, ImageTag } from "./image.types.js";

/**
 * Reads image records from the catalog and resolves them against the storage
 * directory.
 *
 * Everything the rest of the module knows about where bytes live is confined
 * here, so swapping the filesystem for object storage or a database-backed
 * catalog is a change to this one file.
 */

const byId = new Map<string, ImageRecord>();

for (const record of imageCatalog) {
  if (byId.has(record.id)) {
    throw new Error(`Duplicate image id in catalog: "${record.id}".`);
  }
  if (!mimeTypeFor(record.file)) {
    throw new Error(
      `Image "${record.id}" has an unsupported file extension: "${record.file}".`,
    );
  }
  byId.set(record.id, record);
}

/** `stat` results keyed by absolute path; images on disk do not change at runtime. */
const statCache = new Map<string, { bytes: number; modifiedAt: Date }>();

export function listRecords(filter?: {
  tag?: ImageTag;
  search?: string;
}): readonly ImageRecord[] {
  let records = imageCatalog;

  if (filter?.tag) {
    const tag = filter.tag;
    records = records.filter((record) => record.tags.includes(tag));
  }

  if (filter?.search) {
    const needle = filter.search.toLowerCase();
    records = records.filter(
      (record) =>
        record.id.toLowerCase().includes(needle) ||
        record.alt.toLowerCase().includes(needle),
    );
  }

  return records;
}

export function findRecord(id: string): ImageRecord | null {
  return byId.get(id) ?? null;
}

/**
 * Resolves an id to a file on disk.
 *
 * `path.resolve` plus the prefix check means a catalog entry can never point
 * outside the storage directory, even if one is hand-edited to contain `..`.
 */
export async function resolveFile(record: ImageRecord): Promise<ImageFile> {
  const root = path.resolve(env.imageStorageDir);
  const absolutePath = path.resolve(root, record.file);

  if (absolutePath !== root && !absolutePath.startsWith(root + path.sep)) {
    throw HttpError.internal(
      `Image "${record.id}" resolves outside the storage directory.`,
    );
  }

  const mimeType = mimeTypeFor(record.file);
  if (!mimeType) {
    throw HttpError.internal(
      `Image "${record.id}" has an unsupported file extension.`,
    );
  }

  const cached = statCache.get(absolutePath);
  if (cached) {
    return { record, absolutePath, mimeType, ...cached };
  }

  let stats;
  try {
    stats = await stat(absolutePath);
  } catch {
    throw HttpError.notFound(
      `Image "${record.id}" is listed in the catalog but missing from storage.`,
    );
  }

  if (!stats.isFile()) {
    throw HttpError.internal(`Image "${record.id}" is not a regular file.`);
  }

  const entry = { bytes: stats.size, modifiedAt: stats.mtime };
  statCache.set(absolutePath, entry);

  return { record, absolutePath, mimeType, ...entry };
}

/** Drops the stat cache; used by the catalog verification script. */
export function clearStatCache(): void {
  statCache.clear();
}
