/**
 * Groups a video belongs to. `?tag=` on the collection endpoint filters by
 * these, mirroring the image module.
 */
export const VIDEO_TAGS = ["kids", "story", "campaign"] as const;

export type VideoTag = (typeof VIDEO_TAGS)[number];

/** Attribution required by a video's licence. */
export type VideoCredit = {
  label: string;
  href: string;
};

/**
 * One catalog entry.
 *
 * As with images, `id` is the stable public handle used in URLs and `file` is
 * the name on disk, so the file can be re-encoded or renamed without changing
 * a URL the frontend depends on.
 */
export type VideoRecord = {
  id: string;
  file: string;
  title: string;
  /** Spoken/written language as a BCP 47 tag, used for the `lang` attribute. */
  language: string;
  description: string;
  width: number;
  height: number;
  /** Runtime in whole seconds, surfaced so a player can reserve layout space. */
  durationSeconds: number;
  /** Image catalog id for the still shown before playback begins. */
  posterImageId?: string;
  tags: readonly VideoTag[];
  credit?: VideoCredit;
  /**
   * Absolute URL to the bytes when they are hosted outside this service
   * (Firebase Storage, GCS, S3, any CDN). Set it and `/file` redirects there
   * instead of streaming from disk, which is what makes the service
   * deployable to a platform with no persistent filesystem.
   *
   * Whatever serves the URL must honour `Range` requests, or seeking breaks
   * and iOS Safari will not begin playback. Firebase Storage, GCS and S3 all
   * do.
   */
  publicUrl?: string;
};

/** What `GET /videos` and `GET /videos/:id` return. */
export type VideoResource = {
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
  /** Null when the bytes are hosted externally; see `publicUrl`. */
  bytes: number | null;
  tags: readonly VideoTag[];
  credit: VideoCredit | null;
  /** Null when the bytes are hosted externally. */
  updatedAt: string | null;
};

/** A resolved file ready to be streamed. */
export type VideoFile = {
  record: VideoRecord;
  absolutePath: string;
  mimeType: string;
  bytes: number;
  modifiedAt: Date;
};
