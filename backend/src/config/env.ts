import { fileURLToPath } from "node:url";
import path from "node:path";
import { z } from "zod";

/**
 * `src/config` at dev time, `dist/config` after a build. The storage directory
 * lives next to the package root in both cases, so resolve it from here rather
 * than from `process.cwd()` -- the latter depends on where the process was
 * launched from and silently breaks when the API is started from the repo root.
 */
const packageRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);

const csv = z
  .string()
  .transform((value) =>
    value
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean),
  );

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  HOST: z.string().min(1).default("0.0.0.0"),
  PORT: z.coerce.number().int().min(0).max(65535).default(4000),

  /**
   * Origins allowed to call the API from a browser. The Next.js app proxies
   * `/api/v1/*` to this service by default, so in that deployment the browser
   * never makes a cross-origin request and this list can stay empty.
   */
  CORS_ORIGINS: csv.default([]),

  /** Absolute or package-relative path to the image files. */
  IMAGE_STORAGE_DIR: z.string().min(1).default("storage/images"),

  /** `Cache-Control: max-age` in seconds for image bytes. */
  IMAGE_CACHE_MAX_AGE: z.coerce.number().int().min(0).default(60 * 60 * 24 * 30),

  /** Absolute or package-relative path to the video files. */
  VIDEO_STORAGE_DIR: z.string().min(1).default("storage/videos"),

  /** `Cache-Control: max-age` in seconds for video bytes. */
  VIDEO_CACHE_MAX_AGE: z.coerce.number().int().min(0).default(60 * 60 * 24 * 30),

  /**
   * Prefix for externally hosted video, e.g.
   * `https://storage.googleapis.com/<bucket>/videos`. When set, `/file`
   * redirects to `<prefix>/<file>` for any record without its own
   * `publicUrl`. Leave empty to stream from the local filesystem.
   */
  VIDEO_PUBLIC_BASE_URL: z.string().url().optional(),

  /** `Cache-Control: max-age` in seconds for JSON content responses. */
  CONTENT_CACHE_MAX_AGE: z.coerce.number().int().min(0).default(300),

  /** morgan preset; `none` disables request logging. */
  LOG_FORMAT: z
    .enum(["none", "dev", "combined", "common", "short", "tiny"])
    .default("dev"),

  /** Largest JSON body accepted, as an `express.json` limit string. */
  BODY_LIMIT: z.string().min(1).default("64kb"),
});

export type Env = z.infer<typeof envSchema> & {
  readonly isProduction: boolean;
  readonly imageStorageDir: string;
  readonly videoStorageDir: string;
};

function load(): Env {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid environment configuration:\n${detail}`);
  }

  const value = parsed.data;

  return {
    ...value,
    isProduction: value.NODE_ENV === "production",
    imageStorageDir: path.isAbsolute(value.IMAGE_STORAGE_DIR)
      ? value.IMAGE_STORAGE_DIR
      : path.join(packageRoot, value.IMAGE_STORAGE_DIR),
    videoStorageDir: path.isAbsolute(value.VIDEO_STORAGE_DIR)
      ? value.VIDEO_STORAGE_DIR
      : path.join(packageRoot, value.VIDEO_STORAGE_DIR),
  };
}

export const env: Env = load();
