import type { Request, Response } from "express";
import { env } from "../../config/index.js";
import { sendData } from "../../core/api-response.js";
import { validated } from "../../middleware/validate.js";
import * as service from "./media.service.js";
import type { MediaListQuery } from "./media.schema.js";

export function list(_req: Request, res: Response): void {
  const query = validated<MediaListQuery>(res);
  const items = service.listMedia(query);

  res.setHeader("Cache-Control", `public, max-age=${env.CONTENT_CACHE_MAX_AGE}`);

  sendData(res, items, {
    count: items.length,
    filters: { kind: query.kind ?? null, scope: query.scope ?? null },
  });
}
