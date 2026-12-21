import type { RequestHandler } from "express";
import { sendError } from "../core/api-response.js";

/** Catch-all for unmatched routes, so a typo returns JSON rather than HTML. */
export const notFoundHandler: RequestHandler = (req, res) => {
  sendError(
    res,
    404,
    "route_not_found",
    `No route matches ${req.method} ${req.originalUrl}.`,
  );
};
