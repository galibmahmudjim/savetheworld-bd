/** @type {import('next').NextConfig} */

/**
 * Where the REST API runs. Must match `API_ORIGIN` in `lib/api/config.ts`,
 * which is what server components fetch against.
 */
const apiOrigin = process.env.API_ORIGIN ?? "http://localhost:4000";

/**
 * Set only when images are served straight from the API rather than through the
 * proxy below (`NEXT_PUBLIC_API_PATH` pointing at an absolute URL). The image
 * optimizer refuses to fetch a remote host that is not listed here.
 */
const publicApiPath = process.env.NEXT_PUBLIC_API_PATH ?? "";
const remoteApi = /^https?:\/\//i.test(publicApiPath)
  ? new URL(publicApiPath)
  : null;

const nextConfig = {
  images: {
    /**
     * Two of the figures served by the API are SVG: the wordmark in the header
     * and the recycling-routes diagram. The optimizer rejects `image/svg+xml`
     * unless this is on, and its usual escape hatch -- treating a `src` ending
     * in `.svg` as unoptimized -- cannot fire, because API URLs end in `/file`.
     *
     * The risk this flag guards against is an untrusted SVG executing script in
     * the site's origin. It does not apply here: every file comes from this
     * project's own storage via its own API, which serves each one under
     * `Content-Security-Policy: default-src 'none'`. The two settings below are
     * Next's documented hardening for exactly this case.
     */
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",

    remotePatterns: [
      ...(remoteApi
        ? [
            {
              protocol: remoteApi.protocol.replace(":", ""),
              hostname: remoteApi.hostname,
              ...(remoteApi.port ? { port: remoteApi.port } : {}),
            },
          ]
        : []),
    ],
  },

  async rewrites() {
    return {
      /**
       * `beforeFiles` so the proxy wins over anything Next might otherwise
       * resolve under `/api`, and so image bytes never fall through to a 404
       * page.
       *
       * Keeping the API on this origin is what lets `url()` in a stylesheet,
       * a plain `<img>` and `next/image` all reference the same relative path
       * with no CORS configuration and no preflight on image loads.
       */
      beforeFiles: [
        {
          source: "/api/v1/:path*",
          destination: `${apiOrigin}/api/v1/:path*`,
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },

  async redirects() {
    /*
      Only the root redirect lives here. The old mixed-case paths are mapped in
      middleware.ts instead: `source` here is matched case-insensitively, so a
      rule from "/Main" to "/main" also matches "/main" and sends it back to
      itself, which made every renamed route redirect forever.
    */
    return [
      {
        source: "/",
        destination: "/main",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
