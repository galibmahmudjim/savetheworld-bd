import express, { type Express } from "express";
import compression from "compression";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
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
