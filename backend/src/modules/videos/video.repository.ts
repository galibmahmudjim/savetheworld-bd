import { stat } from "node:fs/promises";
import path from "node:path";
import { env } from "../../config/index.js";
import { HttpError } from "../../core/http-error.js";
import { videoCatalog } from "./video.catalog.js";
import { mimeTypeFor } from "./video.mime.js";
import type { VideoFile, VideoRecord, VideoTag } from "./video.types.js";

/**
 * Reads video records from the catalog and resolves them against the storage
 * directory.
 *
 * Everything the rest of the module knows about where bytes live is confined
 * here, so swapping the filesystem for object storage (S3, GCS, Firebase
 * Storage) is a change to this one file: `resolveFile` would return a signed
 * URL to redirect to instead of an absolute path.
 */

const byId = new Map<string, VideoRecord>();

for (const record of videoCatalog) {
  if (byId.has(record.id)) {
    throw new Error(`Duplicate video id in catalog: "${record.id}".`);
  }
  if (!mimeTypeFor(record.file)) {
    throw new Error(
      `Video "${record.id}" has an unsupported file extension: "${record.file}".`,
    );
  }
  byId.set(record.id, record);
}

/** `stat` results keyed by absolute path; videos on disk do not change at runtime. */
const statCache = new Map<string, { bytes: number; modifiedAt: Date }>();

export function listRecords(filter?: {
  tag?: VideoTag;
  search?: string;
}): readonly VideoRecord[] {
  let records = videoCatalog;

  if (filter?.tag) {
    const tag = filter.tag;
    records = records.filter((record) => record.tags.includes(tag));
  }

  if (filter?.search) {
    const needle = filter.search.toLowerCase();
    records = records.filter(
      (record) =>
        record.id.toLowerCase().includes(needle) ||
        record.title.toLowerCase().includes(needle) ||
        record.description.toLowerCase().includes(needle),
    );
  }

  return records;
}

export function findRecord(id: string): VideoRecord | undefined {
  return byId.get(id);
}

export async function resolveFile(record: VideoRecord): Promise<VideoFile> {
  const root = path.resolve(env.videoStorageDir);
  const absolutePath = path.resolve(root, record.file);

  if (absolutePath !== root && !absolutePath.startsWith(root + path.sep)) {
    throw HttpError.internal(
      `Video "${record.id}" resolves outside the storage directory.`,
    );
  }

  const mimeType = mimeTypeFor(record.file);
  if (!mimeType) {
    throw HttpError.internal(
      `Video "${record.id}" has an unsupported file extension.`,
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
      `Video "${record.id}" is listed in the catalog but missing from storage.`,
    );
  }

  if (!stats.isFile()) {
    throw HttpError.internal(`Video "${record.id}" is not a regular file.`);
  }

  const entry = { bytes: stats.size, modifiedAt: stats.mtime };
  statCache.set(absolutePath, entry);

  return { record, absolutePath, mimeType, ...entry };
}

/** Drops the stat cache; used by the catalog verification script. */
export function clearStatCache(): void {
  statCache.clear();
}
