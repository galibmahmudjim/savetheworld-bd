import type { Request, Response } from "express";
import { env } from "../../config/index.js";
import { sendData } from "../../core/api-response.js";
import { validated } from "../../middleware/validate.js";
import * as service from "./image.service.js";
import type { ImageIdParams, ImageListQuery } from "./image.schema.js";

export async function list(_req: Request, res: Response): Promise<void> {
  const query = validated<ImageListQuery>(res);

  const images = await service.listImages({
    tag: query.tag,
    search: query.q,
  });

  res.setHeader("Cache-Control", `public, max-age=${env.CONTENT_CACHE_MAX_AGE}`);

  sendData(res, images, {
    count: images.length,
    filters: { tag: query.tag ?? null, q: query.q ?? null },
  });
}

export async function detail(_req: Request, res: Response): Promise<void> {
  const { id } = validated<ImageIdParams>(res);
  const image = await service.getImage(id);

  res.setHeader("Cache-Control", `public, max-age=${env.CONTENT_CACHE_MAX_AGE}`);

  sendData(res, image);
}

/**
 * Streams the bytes.
 *
 * `res.sendFile` is doing the heavy lifting: it sets `ETag` and
 * `Last-Modified`, answers `If-None-Match`/`If-Modified-Since` with a 304,
 * supports range requests, and returns an empty body for `HEAD` (which Express
 * routes to this same handler). The headers set beforehand are the ones it
 * will not overwrite -- `send` only guesses a content type when none is
 * present, so the catalog's allow-listed media type wins over its extension
 * sniffing.
 */
export async function file(_req: Request, res: Response): Promise<void> {
  const { id } = validated<ImageIdParams>(res);
  const image = await service.getImageFile(id);

  res.setHeader("Content-Type", image.mimeType);
  res.setHeader(
    "Cache-Control",
    `public, max-age=${env.IMAGE_CACHE_MAX_AGE}, stale-while-revalidate=86400`,
  );
  // An SVG is a document as far as a browser is concerned; this stops one from
  // loading anything of its own if it is ever opened directly.
  res.setHeader("Content-Security-Policy", "default-src 'none'");

  await new Promise<void>((resolve, reject) => {
    res.sendFile(image.absolutePath, { lastModified: true }, (error) => {
      // A client that navigates away aborts the stream mid-flight; by then the
      // headers are out and there is nothing left to report.
      if (error && !res.headersSent) {
        reject(error);
        return;
      }
      resolve();
    });
  });
}
