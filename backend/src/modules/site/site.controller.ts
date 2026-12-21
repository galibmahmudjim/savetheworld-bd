import type { Request, Response } from "express";
import { env } from "../../config/index.js";
import { sendData } from "../../core/api-response.js";
import * as service from "./site.service.js";

export function detail(_req: Request, res: Response): void {
  res.setHeader("Cache-Control", `public, max-age=${env.CONTENT_CACHE_MAX_AGE}`);
  sendData(res, service.getSite());
}
