import { Hono } from "hono";
import { settingsRepository } from "../runtime";

export const settingsRoutes = new Hono();

settingsRoutes.get("/", (c) => {
  return c.json({ settings: settingsRepository.getAll() });
});

settingsRoutes.post("/", async (c) => {
  const body = await c.req.json().catch(() => ({}));

  const nextSettings = {
    theme: String(body.theme ?? "dark"),
    autoDiscoverSessions: String(body.autoDiscoverSessions ?? true),
    notificationsEnabled: String(body.notificationsEnabled ?? true),
    trayEnabled: String(body.trayEnabled ?? true),
  };

  for (const [key, value] of Object.entries(nextSettings)) {
    settingsRepository.set(key, value);
  }

  return c.json({ settings: settingsRepository.getAll() });
});
