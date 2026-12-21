import { Router } from "express";
import { asyncHandler } from "../../core/async-handler.js";
import * as controller from "./health.controller.js";

/**
 *   GET /health   liveness, uptime and image-storage readability
 */
export const healthRouter: Router = Router();

healthRouter.get("/", asyncHandler(controller.check));
