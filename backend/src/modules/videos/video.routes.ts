import { Router } from "express";
import { asyncHandler } from "../../core/async-handler.js";
import { validate } from "../../middleware/validate.js";
import * as controller from "./video.controller.js";
import { videoIdParamsSchema, videoListQuerySchema } from "./video.schema.js";

/**
 * Video routes.
 *
 *   GET /videos              metadata for every video, filterable
 *   GET /videos/:id          metadata for one video
 *   GET /videos/:id/file     the bytes (this is what `<video src>` points at)
 *
 * Metadata and bytes are separate resources for the same reason as images: a
 * player needs the poster, dimensions and duration before it has downloaded a
 * single frame, and those should not cost a 159MB request.
 */
export const videoRouter: Router = Router();

videoRouter.get(
  "/",
  validate("query", videoListQuerySchema),
  asyncHandler(controller.list),
);

videoRouter.get(
  "/:id",
  validate("params", videoIdParamsSchema),
  asyncHandler(controller.detail),
);

videoRouter.get(
  "/:id/file",
  validate("params", videoIdParamsSchema),
  asyncHandler(controller.file),
);
