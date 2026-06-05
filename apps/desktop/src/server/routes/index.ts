import { Hono } from "hono";
import { healthRoutes } from "./health";
import { integrationRoutes } from "./integration";
import { notificationsRoutes } from "./notifications";
import { recommendationsRoutes } from "./recommendations";
import { sessionsRoutes } from "./sessions";
import { summariesRoutes } from "./summaries";
import { settingsRoutes } from "./settings";
import { usageRoutes } from "./usage";

export const apiRoutes = new Hono()
  .route("/health", healthRoutes)
  .route("/integration", integrationRoutes)
  .route("/sessions", sessionsRoutes)
  .route("/usage", usageRoutes)
  .route("/summaries", summariesRoutes)
  .route("/recommendations", recommendationsRoutes)
  .route("/notifications", notificationsRoutes)
  .route("/settings", settingsRoutes);
