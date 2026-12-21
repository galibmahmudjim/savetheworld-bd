import { apiGet } from "./client";
import type { MediaItem, MediaKind, MediaScope } from "./types";

export function getMedia(filter?: {
  kind?: MediaKind;
  scope?: MediaScope;
  limit?: number;
}): Promise<MediaItem[]> {
  return apiGet<MediaItem[]>("/media", {
    searchParams: {
      kind: filter?.kind,
      scope: filter?.scope,
      limit: filter?.limit,
    },
  });
}
