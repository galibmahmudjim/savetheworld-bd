import { API_PREFIX, env } from "../../config/index.js";
import { HttpError } from "../../core/http-error.js";
import { fileUrlFor as imageFileUrlFor } from "../images/image.service.js";
import { mimeTypeFor } from "./video.mime.js";
import * as repository from "./video.repository.js";
import type {
  VideoFile,
  VideoRecord,
  VideoResource,
  VideoTag,
} from "./video.types.js";

/**
 * The path at which a video's bytes are served. Relative on purpose: the
 * Next.js app proxies `/api/v1/*` to this service, so a relative URL works in
 * a `<video src>` without anyone having to know the API's hostname.
 */
export function fileUrlFor(id: string): string {
  return `${API_PREFIX}/videos/${encodeURIComponent(id)}/file`;
}

async function toResource(record: VideoRecord): Promise<VideoResource> {
  /*
    An externally hosted record has no local file. Calling resolveFile on one
    throws "missing from storage", which turned the whole collection endpoint
    into a 404 the moment the video moved to object storage. Size and
    modification time are genuinely unknown here without a second request, so
    they are reported as null rather than guessed at.
  */
  const external = externalUrlFor(record);
  if (external) {
    return {
      id: record.id,
      url: fileUrlFor(record.id),
      title: record.title,
      language: record.language,
      description: record.description,
      width: record.width,
      height: record.height,
      durationSeconds: record.durationSeconds,
      posterUrl: record.posterImageId
        ? imageFileUrlFor(record.posterImageId)
        : null,
      mimeType: mimeTypeFor(record.file) ?? "application/octet-stream",
      bytes: null,
      tags: record.tags,
      credit: record.credit ?? null,
      updatedAt: null,
    };
  }

  const file = await repository.resolveFile(record);

  return {
    id: record.id,
    url: fileUrlFor(record.id),
    title: record.title,
    language: record.language,
    description: record.description,
    width: record.width,
    height: record.height,
    durationSeconds: record.durationSeconds,
    // The poster is an ordinary catalog image, so it is cached and optimised
    // on exactly the same path as every other image on the site.
    posterUrl: record.posterImageId
      ? imageFileUrlFor(record.posterImageId)
      : null,
    mimeType: file.mimeType,
    bytes: file.bytes,
    tags: record.tags,
    credit: record.credit ?? null,
    updatedAt: file.modifiedAt.toISOString(),
  };
}

export async function listVideos(filter: {
  tag?: VideoTag;
  search?: string;
}): Promise<readonly VideoResource[]> {
  const records = repository.listRecords(filter);
  return Promise.all(records.map(toResource));
}

export async function getVideo(id: string): Promise<VideoResource> {
  const record = repository.findRecord(id);
  if (!record) {
    throw HttpError.notFound(`No video with id "${id}".`);
  }
  return toResource(record);
}

/**
 * Where a record's bytes actually live.
 *
 * `redirect` when the file is hosted externally, `file` when it is on this
 * machine's disk. The byte endpoint branches on this, which is what lets the
 * same code run locally (filesystem) and on a serverless platform with no
 * persistent storage (Firebase Storage, GCS, S3).
 */
export type VideoTarget =
  | { kind: "redirect"; url: string }
  | { kind: "file"; file: VideoFile };

function externalUrlFor(record: VideoRecord): string | null {
  if (record.publicUrl) return record.publicUrl;

  const base = env.VIDEO_PUBLIC_BASE_URL;
  if (!base) return null;

  return `${base.replace(/\/+$/, "")}/${encodeURIComponent(record.file)}`;
}

/** Resolves the bytes behind an id, for the byte-serving endpoint. */
export async function getVideoTarget(id: string): Promise<VideoTarget> {
  const record = repository.findRecord(id);
  if (!record) {
    throw HttpError.notFound(`No video with id "${id}".`);
  }

  const url = externalUrlFor(record);
  if (url) {
    return { kind: "redirect", url };
  }

  return { kind: "file", file: await repository.resolveFile(record) };
}
