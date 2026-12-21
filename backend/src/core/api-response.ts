import type { Response } from "express";

/**
 * Every JSON response from this API has the same shape, so clients can unwrap
 * it with one helper instead of branching per endpoint.
 */
export type ApiSuccess<T> = {
  data: T;
  meta?: Record<string, unknown>;
};

export type ApiFailure = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export function sendData<T>(
  res: Response,
  data: T,
  meta?: Record<string, unknown>,
): void {
  const body: ApiSuccess<T> = meta ? { data, meta } : { data };
  res.status(200).json(body);
}

export function sendError(
  res: Response,
  status: number,
  code: string,
  message: string,
  details?: unknown,
): void {
  const body: ApiFailure = {
    error: details === undefined ? { code, message } : { code, message, details },
  };
  res.status(status).json(body);
}
