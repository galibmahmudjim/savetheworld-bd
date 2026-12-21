import { apiGet } from "./client";
import { API_PATH } from "./config";
import type { ApiVideo, VideoTag } from "./types";

/**
 * The URL that serves a video's bytes.
 *
 * A pure string builder with no network call, so it is safe in client
 * components. It produces the same URL the API reports in `ApiVideo.url`; the
 * two are kept in step by `backend/src/modules/videos/video.service.ts`.
 */
export function videoUrl(id: string): string {
  return `${API_PATH}/videos/${encodeURIComponent(id)}/file`;
}

/** Metadata for one video: title, dimensions, duration, poster, media type. */
export function getVideo(id: string): Promise<ApiVideo> {
  return apiGet<ApiVideo>(`/videos/${encodeURIComponent(id)}`);
}

export function listVideos(filter?: {
  tag?: VideoTag;
  q?: string;
}): Promise<ApiVideo[]> {
  return apiGet<ApiVideo[]>("/videos", {
    searchParams: { tag: filter?.tag, q: filter?.q },
  });
}
