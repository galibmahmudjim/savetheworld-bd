import { Router } from "express";
import { asyncHandler } from "../../core/async-handler.js";
import * as controller from "./navigation.controller.js";

/**
 *   GET /navigation   the menu tree, with each page's deep-linkable sections
 */
export const navigationRouter: Router = Router();

navigationRouter.get("/", asyncHandler(controller.list));
