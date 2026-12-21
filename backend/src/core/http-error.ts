/**
 * An error carrying the status code and machine-readable code that should be
 * sent to the client. Anything thrown that is *not* an `HttpError` is treated
 * as a bug and reported as a 500 with no internal detail leaked.
 */
export class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static badRequest(message: string, details?: unknown): HttpError {
    return new HttpError(400, "bad_request", message, details);
  }

  static notFound(message: string, details?: unknown): HttpError {
    return new HttpError(404, "not_found", message, details);
  }

  static unsupportedMediaType(message: string): HttpError {
    return new HttpError(415, "unsupported_media_type", message);
  }

  static internal(message = "Internal server error"): HttpError {
    return new HttpError(500, "internal_error", message);
  }
}
