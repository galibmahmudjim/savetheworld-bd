import { mediaItems } from "./media.data.js";
import type { MediaItem, MediaKind, MediaScope } from "./media.types.js";

export function listMedia(filter: {
  kind?: MediaKind;
  scope?: MediaScope;
  limit?: number;
}): readonly MediaItem[] {
  let items = mediaItems;

  if (filter.kind) {
    const kind = filter.kind;
    items = items.filter((item) => item.kind === kind);
  }

  if (filter.scope) {
    const scope = filter.scope;
    items = items.filter((item) => item.scope === scope);
  }

  return filter.limit ? items.slice(0, filter.limit) : items;
}
