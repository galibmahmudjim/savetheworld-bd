import type { Request, Response } from "express";
import { env } from "../../config/index.js";
import { sendData } from "../../core/api-response.js";
import * as service from "./navigation.service.js";

export function list(_req: Request, res: Response): void {
  const items = service.listNavigation();

  res.setHeader("Cache-Control", `public, max-age=${env.CONTENT_CACHE_MAX_AGE}`);
  sendData(res, items, { count: items.length });
}
