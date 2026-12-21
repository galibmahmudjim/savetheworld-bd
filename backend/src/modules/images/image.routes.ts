import { Router } from "express";
import { asyncHandler } from "../../core/async-handler.js";
import { validate } from "../../middleware/validate.js";
import * as controller from "./image.controller.js";
import { imageIdParamsSchema, imageListQuerySchema } from "./image.schema.js";

/**
 * Image routes.
 *
 *   GET /images              metadata for every image, filterable
 *   GET /images/:id          metadata for one image
 *   GET /images/:id/file     the bytes (this is what `src` attributes point at)
 *
 * Metadata and bytes are separate resources on purpose. A page that needs an
 * image's intrinsic size or alt text asks for the former once; the browser
 * fetches the latter and caches it for a month.
 */
export const imageRouter: Router = Router();

imageRouter.get(
  "/",
  validate("query", imageListQuerySchema),
  asyncHandler(controller.list),
);

imageRouter.get(
  "/:id",
  validate("params", imageIdParamsSchema),
  asyncHandler(controller.detail),
);

imageRouter.get(
  "/:id/file",
  validate("params", imageIdParamsSchema),
  asyncHandler(controller.file),
);
