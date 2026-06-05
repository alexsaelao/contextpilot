import { Hono } from "hono";
import { sessionService, summaryService, usageService } from "../runtime";
import type { SessionSummaryRecord } from "@contextpilot/shared";

export const sessionsRoutes = new Hono();

sessionsRoutes.get("/", (c) => {
  return c.json({ sessions: sessionService.listSessions() });
});

sessionsRoutes.get("/:id", (c) => {
  const id = c.req.param("id");
  const session = sessionService.getSession(id);

  if (!session) {
    return c.json({ error: "Session not found" }, 404);
  }

  return c.json({ session });
});

sessionsRoutes.get("/:id/history", (c) => {
  const id = c.req.param("id");
  return c.json({
    sessionId: id,
    history: usageService.listBySession(id),
  });
});

sessionsRoutes.get("/:id/summary", (c) => {
  const id = c.req.param("id");
  const summary = sessionService.getSessionSummary(id);

  if (!summary) {
    return c.json({ error: "Summary not found" }, 404);
  }

  return c.json({ summary });
});

sessionsRoutes.post("/:id/summary", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => ({}));
  const session = sessionService.getSession(id);

  if (!session) {
    return c.json({ error: "Session not found" }, 404);
  }

  const generated = summaryService.generateSummary(session);
  const summary: SessionSummaryRecord = {
    id: `sum_${id}_${Date.now()}`,
    sessionId: id,
    summary: String(body.summary ?? generated.summary),
    continuationPrompt: String(body.continuationPrompt ?? generated.continuationPrompt),
    importantFiles: JSON.stringify(body.importantFiles ?? []),
    pendingTasks: JSON.stringify(body.pendingTasks ?? []),
    createdAt: Date.now(),
  };

  summaryService.save(summary);
  return c.json({ sessionId: id, summary });
});
