import { Router } from "express";
import { asyncHandler } from "../../core/async-handler.js";
import { validate } from "../../middleware/validate.js";
import * as controller from "./media.controller.js";
import { mediaListQuerySchema } from "./media.schema.js";

/**
 *   GET /media?kind=&scope=&limit=   press coverage, newest-first as recorded
 */
export const mediaRouter: Router = Router();

mediaRouter.get(
  "/",
  validate("query", mediaListQuerySchema),
  asyncHandler(controller.list),
);
