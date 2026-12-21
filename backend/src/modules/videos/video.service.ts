import { API_PREFIX } from "../../config/index.js";
import { HttpError } from "../../core/http-error.js";
import { fileUrlFor as imageFileUrlFor } from "../images/image.service.js";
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

/** Resolves the file behind an id, for the byte-serving endpoint. */
export async function getVideoFile(id: string): Promise<VideoFile> {
  const record = repository.findRecord(id);
  if (!record) {
    throw HttpError.notFound(`No video with id "${id}".`);
  }
  return repository.resolveFile(record);
}
