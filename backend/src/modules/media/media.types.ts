export const MEDIA_KINDS = ["article", "video", "report"] as const;
export type MediaKind = (typeof MEDIA_KINDS)[number];

export const MEDIA_SCOPES = ["national", "international"] as const;
export type MediaScope = (typeof MEDIA_SCOPES)[number];

/**
 * A piece of press coverage.
 *
 * `title` is `null` where the recorded title was a placeholder and the URL
 * carries no descriptive slug to recover it from; the client shows the
 * publisher instead rather than printing "Example Title 5" to a visitor.
 *
 * `thumbnailUrl` points at the publisher's own CDN and is deliberately left
 * outside the image API: these files are not ours to host or re-serve. Entries
 * whose thumbnail was a `via.placeholder.com` stand-in carry `null`, so the
 * client can render a real fallback rather than hotlinking a dead service.
 */
export type MediaItem = {
  id: string;
  title: string | null;
  url: string;
  publisher: string;
  kind: MediaKind;
  scope: MediaScope;
  thumbnailUrl: string | null;
  /** Set when the recorded URL is known to be wrong; see `media.data.ts`. */
  note?: string;
};
