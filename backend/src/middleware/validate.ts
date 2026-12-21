import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { HttpError } from "../core/http-error.js";

type Source = "params" | "query" | "body";

/**
 * Validates one part of the request and stores the parsed result on
 * `res.locals.validated`.
 *
 * Express 5 makes `req.query` a getter, so the parsed value cannot be written
 * back over it the way Express 4 allowed. Handlers read the typed value with
 * `validated<T>(res)` instead.
 */
export function validate(source: Source, schema: ZodType): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      next(
        HttpError.badRequest(
          `Invalid request ${source}.`,
          result.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        ),
      );
      return;
    }

    res.locals.validated = result.data;
    next();
  };
}

/** Reads what the matching `validate()` call put on the response. */
export function validated<T>(res: { locals: Record<string, unknown> }): T {
  return res.locals.validated as T;
}
