import {
  API_ORIGIN,
  API_PATH,
  API_PATH_IS_ABSOLUTE,
  API_REVALIDATE_SECONDS,
} from "./config";

/** The envelope every endpoint responds with. */
type ApiEnvelope<T> = {
  data: T;
  meta?: Record<string, unknown>;
};

type ApiErrorBody = {
  error: { code: string; message: string; details?: unknown };
};

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

/**
 * Builds the URL for an API path.
 *
 * On the server a relative URL has no origin to resolve against, so
 * `API_ORIGIN` is prepended. In the browser the relative form is kept, which
 * keeps the request same-origin and lets the proxy do its job.
 */
export function apiUrl(path: string): string {
  const suffix = path.startsWith("/") ? path : `/${path}`;

  if (API_PATH_IS_ABSOLUTE) {
    return `${API_PATH}${suffix}`;
  }

  const relative = `${API_PATH}${suffix}`;
  return typeof window === "undefined" ? `${API_ORIGIN}${relative}` : relative;
}

type GetOptions = {
  /** Seconds Next.js may cache the response. 0 opts out entirely. */
  revalidate?: number;
  searchParams?: Record<string, string | number | undefined>;
};

/**
 * Fetches one resource and unwraps the envelope.
 *
 * Failures throw `ApiError` rather than returning a partial shape, so a broken
 * backend surfaces through the nearest `error.tsx` boundary instead of
 * rendering a page with silently missing content.
 */
export async function apiGet<T>(
  path: string,
  options: GetOptions = {},
): Promise<T> {
  const { revalidate = API_REVALIDATE_SECONDS, searchParams } = options;

  let url = apiUrl(path);

  if (searchParams) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (value !== undefined) params.set(key, String(value));
    }
    const query = params.toString();
    if (query) url += `?${query}`;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Accept: "application/json" },
      next: revalidate > 0 ? { revalidate } : undefined,
      cache: revalidate > 0 ? undefined : "no-store",
    });
  } catch (cause) {
    throw new ApiError(
      503,
      "api_unreachable",
      `Could not reach the API at ${url}. Is the backend running?`,
    );
  }

  if (!response.ok) {
    let code = "http_error";
    let message = `${response.status} ${response.statusText}`;

    try {
      const body = (await response.json()) as Partial<ApiErrorBody>;
      if (body.error) {
        code = body.error.code;
        message = body.error.message;
      }
    } catch {
      // Not every failure comes back as JSON (a proxy 502, for instance).
    }

    throw new ApiError(response.status, code, message);
  }

  const body = (await response.json()) as ApiEnvelope<T>;
  return body.data;
}
