import { API_PREFIX } from "../../config/index.js";
import { HttpError } from "../../core/http-error.js";
import * as repository from "./image.repository.js";
import type {
  ImageFile,
  ImageRecord,
  ImageResource,
  ImageTag,
} from "./image.types.js";

/**
 * The path at which an image's bytes are served. Relative on purpose: the
 * Next.js app proxies `/api/v1/*` to this service, so a relative URL works in
 * `next/image`, in plain `<img>` and inside `url()` in a stylesheet without
 * anyone having to know the API's hostname.
 */
export function fileUrlFor(id: string): string {
  return `${API_PREFIX}/images/${encodeURIComponent(id)}/file`;
}

async function toResource(record: ImageRecord): Promise<ImageResource> {
  const file = await repository.resolveFile(record);

  return {
    id: record.id,
    url: fileUrlFor(record.id),
    alt: record.alt,
    width: record.width,
    height: record.height,
    mimeType: file.mimeType,
    bytes: file.bytes,
    tags: record.tags,
    fit: record.fit ?? "cover",
    credit: record.credit ?? null,
    updatedAt: file.modifiedAt.toISOString(),
  };
}

export async function listImages(filter: {
  tag?: ImageTag;
  search?: string;
}): Promise<readonly ImageResource[]> {
  const records = repository.listRecords(filter);
  return Promise.all(records.map(toResource));
}

export async function getImage(id: string): Promise<ImageResource> {
  const record = repository.findRecord(id);
  if (!record) {
    throw HttpError.notFound(`No image with id "${id}".`);
  }
  return toResource(record);
}

/** Resolves the file behind an id, for the byte-serving endpoint. */
export async function getImageFile(id: string): Promise<ImageFile> {
  const record = repository.findRecord(id);
  if (!record) {
    throw HttpError.notFound(`No image with id "${id}".`);
  }
  return repository.resolveFile(record);
}
