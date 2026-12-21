import type { Request, Response } from "express";
import { env } from "../../config/index.js";
import { sendData } from "../../core/api-response.js";
import { validated } from "../../middleware/validate.js";
import * as service from "./video.service.js";
import type { VideoIdParams, VideoListQuery } from "./video.schema.js";

export async function list(_req: Request, res: Response): Promise<void> {
  const query = validated<VideoListQuery>(res);

  const videos = await service.listVideos({
    tag: query.tag,
    search: query.q,
  });

  res.setHeader("Cache-Control", `public, max-age=${env.CONTENT_CACHE_MAX_AGE}`);

  sendData(res, videos, {
    count: videos.length,
    filters: { tag: query.tag ?? null, q: query.q ?? null },
  });
}

export async function detail(_req: Request, res: Response): Promise<void> {
  const { id } = validated<VideoIdParams>(res);
  const video = await service.getVideo(id);

  res.setHeader("Cache-Control", `public, max-age=${env.CONTENT_CACHE_MAX_AGE}`);

  sendData(res, video);
}

/**
 * Streams the bytes.
 *
 * `res.sendFile` answers `Range` with a `206 Partial Content` and advertises
 * `Accept-Ranges: bytes`, which is what makes a 159MB file usable: the browser
 * fetches only the segment it is about to play, seeking works, and Safari on
 * iOS will not begin playback at all without it. It also handles conditional
 * requests and returns an empty body for `HEAD`.
 *
 * Note that the response is never compressed — `compression`'s default filter
 * consults the `compressible` database, and MP4 is already-compressed bytes.
 * Deflating them would burn CPU, delay the first frame, and break the byte
 * offsets that range requests depend on.
 */
export async function file(_req: Request, res: Response): Promise<void> {
  const { id } = validated<VideoIdParams>(res);
  const target = await service.getVideoTarget(id);

  // Hosted elsewhere: hand the browser the real location and let it make its
  // own range requests straight to that origin. Streaming 159MB through this
  // service would otherwise be pure relay cost, and on a serverless platform
  // it would not work at all.
  if (target.kind === "redirect") {
    res.setHeader(
      "Cache-Control",
      `public, max-age=${env.VIDEO_CACHE_MAX_AGE}, stale-while-revalidate=86400`,
    );
    res.redirect(302, target.url);
    return;
  }

  const video = target.file;

  res.setHeader("Content-Type", video.mimeType);
  res.setHeader(
    "Cache-Control",
    `public, max-age=${env.VIDEO_CACHE_MAX_AGE}, stale-while-revalidate=86400`,
  );

  await new Promise<void>((resolve, reject) => {
    res.sendFile(video.absolutePath, { lastModified: true }, (error) => {
      // Seeking and tab closes abort the stream mid-flight, which is routine
      // for video; by then the headers are out and there is nothing to report.
      if (error && !res.headersSent) {
        reject(error);
        return;
      }
      resolve();
    });
  });
}
