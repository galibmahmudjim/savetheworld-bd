import { z } from "zod";
import { VIDEO_TAGS } from "./video.types.js";

/**
 * Validating the shape here means a hostile `:id` (path separators, `..`, a
 * URL) is rejected at the edge with a 400 instead of reaching the filesystem
 * layer at all.
 */
export const videoIdParamsSchema = z.object({
  id: z
    .string()
    .min(1)
    .max(96)
    .regex(
      /^[a-z0-9][a-z0-9-]*$/,
      "Must be lowercase letters, digits and hyphens.",
    ),
});

export type VideoIdParams = z.infer<typeof videoIdParamsSchema>;

export const videoListQuerySchema = z.object({
  tag: z.enum(VIDEO_TAGS).optional(),
  q: z.string().trim().min(1).max(96).optional(),
});

export type VideoListQuery = z.infer<typeof videoListQuerySchema>;
