import { Hono } from "hono";
import { dbPath, settingsRepository } from "../runtime";

export const healthRoutes = new Hono();

healthRoutes.get("/", (c) =>
  c.json({
    ok: true,
    service: "contextpilot-local-api",
    dbPath,
    connectionState: settingsRepository.get("codex.connectionState") ?? "disconnected",
  }),
);
