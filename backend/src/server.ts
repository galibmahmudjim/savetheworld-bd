import { createApp } from "./app.js";
import { API_PREFIX, env } from "./config/index.js";

/**
 * Process entry point: binds the port and shuts the server down cleanly.
 *
 * Without the signal handlers below, `docker stop` or a Ctrl-C would drop
 * in-flight image streams mid-response instead of letting them finish.
 */
const app = createApp();

const server = app.listen(env.PORT, env.HOST, () => {
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : env.PORT;

  console.log(
    `[api] listening on http://${env.HOST}:${port}${API_PREFIX} (${env.NODE_ENV})`,
  );
  console.log(`[api] serving images from ${env.imageStorageDir}`);
});

let shuttingDown = false;

function shutdown(signal: NodeJS.Signals): void {
  if (shuttingDown) return;
  shuttingDown = true;

  console.log(`[api] ${signal} received, closing server`);

  server.close((error) => {
    if (error) {
      console.error("[api] error while closing", error);
      process.exitCode = 1;
    }
    process.exit();
  });

  // Stop waiting on sockets that refuse to drain.
  setTimeout(() => {
    console.error("[api] forced exit after shutdown timeout");
    process.exit(1);
  }, 10_000).unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

process.on("unhandledRejection", (reason) => {
  console.error("[api] unhandled rejection", reason);
});
