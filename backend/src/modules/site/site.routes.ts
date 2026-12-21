import { Router } from "express";
import { asyncHandler } from "../../core/async-handler.js";
import * as controller from "./site.controller.js";

/**
 *   GET /site   name, description, contact details, social links, languages
 */
export const siteRouter: Router = Router();

siteRouter.get("/", asyncHandler(controller.detail));
