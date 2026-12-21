import type { Request, Response } from "express";
import { access, constants } from "node:fs/promises";
import { env } from "../../config/index.js";
import { sendData, sendError } from "../../core/api-response.js";
import { imageCatalog } from "../images/image.catalog.js";

const startedAt = Date.now();

/**
 * Liveness plus the one dependency that can realistically be missing: the
 * image storage directory. A container built without the volume mounted
 * reports unhealthy here rather than returning 404s for every image.
 */
export async function check(_req: Request, res: Response): Promise<void> {
  let storageReadable = true;
  try {
    await access(env.imageStorageDir, constants.R_OK);
  } catch {
    storageReadable = false;
  }

  const body = {
    status: storageReadable ? ("ok" as const) : ("degraded" as const),
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    environment: env.NODE_ENV,
    checks: {
      imageStorage: {
        readable: storageReadable,
        catalogSize: imageCatalog.length,
      },
    },
  };

  res.setHeader("Cache-Control", "no-store");

  if (!storageReadable) {
    sendError(
      res,
      503,
      "storage_unavailable",
      "Image storage directory is not readable.",
      body,
    );
    return;
  }

  sendData(res, body);
}
