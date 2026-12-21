import { Router } from "express";
import { API_PREFIX } from "../config/index.js";
import { sendData } from "../core/api-response.js";
import { healthRouter } from "../modules/health/health.routes.js";
import { imageRouter } from "../modules/images/image.routes.js";
import { mediaRouter } from "../modules/media/media.routes.js";
import { navigationRouter } from "../modules/navigation/navigation.routes.js";
import { siteRouter } from "../modules/site/site.routes.js";
import { videoRouter } from "../modules/videos/video.routes.js";

/**
 * Version 1 of the API.
 *
 * Each module owns its own router; this file only decides where they mount.
 * Adding a module means one import and one `use` here, and nothing else in the
 * application wiring changes.
 */
export const v1Router: Router = Router();

v1Router.get("/", (_req, res) => {
  sendData(res, {
    version: "v1",
    resources: {
      health: `${API_PREFIX}/health`,
      images: `${API_PREFIX}/images`,
      navigation: `${API_PREFIX}/navigation`,
      media: `${API_PREFIX}/media`,
      site: `${API_PREFIX}/site`,
      videos: `${API_PREFIX}/videos`,
    },
  });
});

v1Router.use("/health", healthRouter);
v1Router.use("/images", imageRouter);
v1Router.use("/navigation", navigationRouter);
v1Router.use("/media", mediaRouter);
v1Router.use("/site", siteRouter);
v1Router.use("/videos", videoRouter);
