import type { ErrorRequestHandler } from "express";
import { env } from "../config/index.js";
import { HttpError } from "../core/http-error.js";
import { sendError } from "../core/api-response.js";

/**
 * Terminal error middleware. Express identifies it by its four-argument
 * signature, so `next` must stay in the list even though it is unused.
 */
export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  // Headers already flushed (e.g. a stream failed mid-send): the only correct
  // move is to let Express destroy the socket.
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof HttpError) {
    sendError(res, error.status, error.code, error.message, error.details);
    return;
  }

  // A malformed JSON body surfaces as a SyntaxError from body-parser.
  if (
    error instanceof SyntaxError &&
    "status" in error &&
    (error as { status?: number }).status === 400
  ) {
    sendError(res, 400, "invalid_json", "Request body is not valid JSON.");
    return;
  }

  const message = error instanceof Error ? error.message : String(error);
  console.error("[error]", message, error instanceof Error ? error.stack : "");

  sendError(
    res,
    500,
    "internal_error",
    env.isProduction ? "Internal server error." : message,
  );
};
