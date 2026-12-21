import { apiGet } from "./client";
import { API_PATH } from "./config";
import type { ApiImage, ImageTag } from "./types";

/**
 * The URL that serves an image's bytes.
 *
 * A pure string builder with no network call, so it is safe in client
 * components and in render paths that cannot await. It produces the same URL
 * the API reports in `ApiImage.url`; the two are kept in step by
 * `backend/src/modules/images/image.service.ts`.
 */
export function imageUrl(id: string): string {
  return `${API_PATH}/images/${encodeURIComponent(id)}/file`;
}

/** Metadata for one image: alt text, intrinsic size, credit, media type. */
export function getImage(id: string): Promise<ApiImage> {
  return apiGet<ApiImage>(`/images/${encodeURIComponent(id)}`);
}

export function listImages(filter?: {
  tag?: ImageTag;
  q?: string;
}): Promise<ApiImage[]> {
  return apiGet<ApiImage[]>("/images", {
    searchParams: { tag: filter?.tag, q: filter?.q },
  });
}

/**
 * Metadata for several images in one round trip, in the order asked for.
 *
 * The collection endpoint is one request regardless of how many ids are
 * wanted, so this beats calling `getImage` in a loop. Ids with no catalog
 * entry are dropped rather than throwing -- a slide with one missing figure
 * should still render.
 */
export async function getImages(ids: readonly string[]): Promise<ApiImage[]> {
  const all = await listImages();
  const byId = new Map(all.map((image) => [image.id, image]));

  return ids
    .map((id) => byId.get(id))
    .filter((image): image is ApiImage => image !== undefined);
}
