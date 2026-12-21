/**
 * Shapes returned by the REST API, mirroring `backend/src/modules/*`.
 *
 * Kept as hand-written types rather than imported across the package boundary
 * so the frontend builds without the backend's sources on disk.
 */

export type ImageTag =
  | "brand"
  | "partner"
  | "social"
  | "ui"
  | "slide"
  | "kids"
  | "figure"
  | "chart";

export type ImageCredit = {
  label: string;
  href: string;
};

export type ApiImage = {
  id: string;
  /** Path that serves the bytes; feed this straight to `next/image`. */
  url: string;
  alt: string;
  width: number;
  height: number;
  mimeType: string;
  bytes: number;
  tags: readonly ImageTag[];
  fit: "cover" | "contain";
  credit: ImageCredit | null;
  updatedAt: string;
};

export type NavSection = {
  label: string;
  index: number;
};

export type NavItem = {
  label: string;
  href: string;
  sections: readonly NavSection[];
};

export type MediaKind = "article" | "video" | "report";
export type MediaScope = "national" | "international";

export type MediaItem = {
  id: string;
  title: string | null;
  url: string;
  publisher: string;
  kind: MediaKind;
  scope: MediaScope;
  thumbnailUrl: string | null;
  note?: string;
};

export type SiteSocial = {
  label: string;
  imageId: string;
  imageUrl: string;
  href: string | null;
};

export type SiteResource = {
  name: string;
  description: string;
  url: string;
  contact: {
    email: string;
    department: string;
    institution: string;
  };
  social: readonly SiteSocial[];
  languages: readonly { code: string; label: string }[];
  defaultLanguage: string;
  twitter: { site: string | null; creator: string | null };
};

/** Groups a video belongs to; mirrors `VIDEO_TAGS` in the API. */
export type VideoTag = "kids" | "story" | "campaign";

/** One video as `GET /videos` and `GET /videos/:id` return it. */
export type ApiVideo = {
  id: string;
  url: string;
  title: string;
  language: string;
  description: string;
  width: number;
  height: number;
  durationSeconds: number;
  posterUrl: string | null;
  mimeType: string;
  /** Null when the bytes are hosted externally (object storage). */
  bytes: number | null;
  tags: readonly VideoTag[];
  credit: ImageCredit | null;
  /** Null when the bytes are hosted externally. */
  updatedAt: string | null;
};
