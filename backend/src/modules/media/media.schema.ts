import { z } from "zod";
import { MEDIA_KINDS, MEDIA_SCOPES } from "./media.types.js";

export const mediaListQuerySchema = z.object({
  kind: z.enum(MEDIA_KINDS).optional(),
  scope: z.enum(MEDIA_SCOPES).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export type MediaListQuery = z.infer<typeof mediaListQuerySchema>;
