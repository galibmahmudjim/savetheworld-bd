/**
 * Groups an image belongs to. `?tag=` on the collection endpoint filters by
 * these, which is how the frontend asks for, say, every social icon without
 * hardcoding their ids.
 */
export const IMAGE_TAGS = [
  "brand",
  "partner",
  "social",
  "ui",
  "slide",
  "kids",
  "figure",
  "chart",
] as const;

export type ImageTag = (typeof IMAGE_TAGS)[number];

/** Attribution required by an image's licence. */
export type ImageCredit = {
  label: string;
  href: string;
};

/**
 * One catalog entry.
 *
 * `id` is the stable public handle used in URLs; `file` is the name on disk.
 * Keeping the two separate is deliberate -- the legacy filenames are
 * inconsistent (`Main21.png` was referenced as `/main21.png`, which only
 * resolved because the dev machine had a case-insensitive filesystem, and
 * `logofig copy.png` carried a space) and they can now be renamed or
 * re-encoded without changing a single URL.
 */
export type ImageRecord = {
  id: string;
  file: string;
  alt: string;
  width: number;
  height: number;
  tags: readonly ImageTag[];
  /** `contain` keeps logos and diagrams whole instead of cropping them. */
  fit?: "cover" | "contain";
  credit?: ImageCredit;
};

/** What `GET /images` and `GET /images/:id` return. */
export type ImageResource = {
  id: string;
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

/** A resolved file ready to be streamed. */
export type ImageFile = {
  record: ImageRecord;
  absolutePath: string;
  mimeType: string;
  bytes: number;
  modifiedAt: Date;
};
