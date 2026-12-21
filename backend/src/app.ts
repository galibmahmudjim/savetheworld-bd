import express, { type Express, type RequestHandler } from "express";
import compression from "compression";
import cors from "cors";
import * as helmetModule from "helmet";
import type { HelmetOptions } from "helmet";
import morgan from "morgan";

/*
  helmet ships two sets of type declarations: the ESM ones (`index.d.mts`)
  export the middleware as `default`, the CJS ones (`index.d.cts`) do not.
  Which set TypeScript picks depends on the installer's node_modules layout,
  so `import helmet from "helmet"` compiles under pnpm here and fails under
  npm on Vercel with "this expression is not callable". Reading `default` when
  it is present works under either.
*/
const helmet = (
  "default" in helmetModule ? helmetModule.default : helmetModule
) as unknown as (options?: Readonly<HelmetOptions>) => RequestHandler;
import { API_PREFIX, env } from "./config/index.js";
import { errorHandler } from "./middleware/error-handler.js";
import { notFoundHandler } from "./middleware/not-found.js";
import { v1Router } from "./routes/v1.js";

/**
 * Builds the Express application.
 *
 * Kept separate from `server.ts` so the app can be constructed without binding
 * a port -- that is what makes it testable with supertest and embeddable in
 * another process.
 */
export function createApp(): Express {
  const app = express();

  // Behind the Next.js proxy (and any load balancer in front of it), the
  // client address and protocol arrive in X-Forwarded-* headers.
  app.set("trust proxy", true);
  app.disable("x-powered-by");

  app.use(
    helmet({
      // The API serves images that are embedded by the frontend on a different
      // origin in some deployments; CORP would block those loads.
      crossOriginResourcePolicy: { policy: "cross-origin" },
      // No HTML is served from here, so a document CSP has nothing to protect.
      // Image responses set their own, narrower policy.
      contentSecurityPolicy: false,
    }),
  );

  if (env.CORS_ORIGINS.length > 0) {
    app.use(
      cors({
        origin: env.CORS_ORIGINS,
        methods: ["GET", "HEAD", "OPTIONS"],
        maxAge: 86400,
      }),
    );
  }

  // `compression`'s default filter consults the `compressible` database, so
  // SVG is gzipped while already-compressed PNG and JPEG bytes pass through
  // untouched. Re-deflating them would burn CPU for nothing.
  app.use(compression());

  if (env.LOG_FORMAT !== "none") {
    app.use(morgan(env.LOG_FORMAT));
  }

  app.use(express.json({ limit: env.BODY_LIMIT }));

  app.use(API_PREFIX, v1Router);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

/*
  Vercel runs the whole Express app as one function and looks for an entry
  file at a fixed set of paths, of which `src/app.ts` is the first match here.
  It requires that file's default export to be a function or a server; a named
  `createApp` factory is not enough, and the function crashes at runtime with
  "Invalid export found in module".

  `createApp` stays exported so tests and `server.ts` can build an instance
  without binding a port.
*/
const app = createApp();

export default app;
