/**
 * Where the REST API lives, from the two places that need to reach it.
 *
 * The default deployment proxies `/api/v1/*` through Next.js to the backend
 * (see `next.config.mjs`), which is why `API_PATH` is a *relative* prefix:
 *
 *  - a relative URL works unchanged in `next/image`, in a plain `<img>` and
 *    inside `url()` in a stylesheet, none of which can read an env var;
 *  - the browser makes same-origin requests, so there is no CORS to configure
 *    and no preflight on image loads.
 *
 * Point `NEXT_PUBLIC_API_PATH` at an absolute URL to bypass the proxy and
 * serve images straight from the API (or a CDN in front of it). Doing so also
 * requires a matching `images.remotePatterns` entry in `next.config.mjs`.
 */
export const API_PATH = process.env.NEXT_PUBLIC_API_PATH ?? "/api/v1";

/**
 * Origin used for fetches made on the server, where a relative URL has nothing
 * to resolve against. Server components and the `next.config.mjs` rewrite both
 * read this, so they always agree on the destination.
 */
export const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:4000";

/** True when `API_PATH` is already absolute and needs no origin prepended. */
export const API_PATH_IS_ABSOLUTE = /^https?:\/\//i.test(API_PATH);

/** How long Next.js may serve a cached API response before revalidating. */
export const API_REVALIDATE_SECONDS = Number(
  process.env.API_REVALIDATE_SECONDS ?? 300,
);
