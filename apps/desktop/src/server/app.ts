import { Hono } from "hono";
import { apiRoutes } from "./routes";

export const app = new Hono();

app.route("/api", apiRoutes);

app.get("/health", (c) =>
  c.json({
    ok: true,
    service: "contextpilot-local-api",
  }),
);
