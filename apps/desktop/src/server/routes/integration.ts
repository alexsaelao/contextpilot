import { Hono } from "hono";
import type {
  CodexDiscoverySnapshot,
  CodexIndexedSession,
  RecommendationRecord,
  SessionRecord,
  UsagePoint,
} from "@contextpilot/shared";
import {
  notificationRepository,
  recommendationRepository,
  sessionRepository,
  settingsRepository,
  summaryService,
  usageHistoryRepository,
} from "../runtime";
import { rowsToJsonArray } from "../repositories/utils";

export const integrationRoutes = new Hono();

integrationRoutes.get("/codex/status", (c) => {
  const installed = settingsRepository.get("codex.installed") === "true";

  return c.json({
    connectionState: settingsRepository.get("codex.connectionState") ?? "disconnected",
    lastSyncedAt: settingsRepository.get("codex.lastSyncedAt"),
    installed,
  });
});

integrationRoutes.post("/codex/snapshot", async (c) => {
  const payload = (await c.req.json()) as CodexDiscoverySnapshot;
  const now = Date.now();

  for (const session of payload.sessions) {
    const sessionRecord = snapshotToSession(session, payload.connectionState, now);
    sessionRepository.upsert(sessionRecord);

    const usagePoint: UsagePoint = {
      id: `${session.id}_${session.updatedAt}`,
      sessionId: session.id,
      contextUsage: session.estimatedContextUsage,
      inputTokens: session.estimatedInputTokens,
      outputTokens: session.estimatedOutputTokens,
      cachedTokens: session.estimatedCachedTokens,
      totalTokens: session.estimatedTotalTokens,
      createdAt: Date.parse(session.updatedAt) || now,
    };
    usageHistoryRepository.upsert(usagePoint);

    if (session.estimatedContextUsage >= 60) {
      recommendationRepository.upsert({
        id: `rec_${session.id}_${session.updatedAt}`,
        sessionId: session.id,
        level: session.estimatedContextUsage >= 90 ? "critical" : "warning",
        message:
          session.estimatedContextUsage >= 90
            ? "Codex session is critical. Generate a summary and continue in a new chat."
            : "Codex session is approaching the summary threshold.",
        createdAt: now,
      });
    }

    if (session.estimatedContextUsage >= 90) {
      const generated = summaryService.generateSummary(sessionRecord);
      summaryService.save({
        id: `sum_${session.id}_${session.updatedAt}`,
        sessionId: session.id,
        summary: generated.summary,
        continuationPrompt: generated.continuationPrompt,
        importantFiles: JSON.stringify(
          rowsToJsonArray<string>(settingsRepository.get("codex.importantFiles")),
        ),
        pendingTasks: JSON.stringify(
          rowsToJsonArray<string>(settingsRepository.get("codex.pendingTasks")),
        ),
        createdAt: now,
      });
      notificationRepository.upsert({
        id: `noti_${session.id}_${session.updatedAt}`,
        sessionId: session.id,
        type: "desktop",
        message: "Context critical. A summary was generated.",
        isRead: false,
        createdAt: now,
      });
    }
  }

  settingsRepository.set("codex.connectionState", payload.connectionState);
  settingsRepository.set("codex.lastSyncedAt", payload.generatedAt);
  settingsRepository.set("codex.installed", payload.codexCliPath ? "true" : "false");

  return c.json({
    ok: true,
    sessionsUpdated: payload.sessions.length,
  });
});

function snapshotToSession(
  session: CodexIndexedSession,
  connectionState: CodexDiscoverySnapshot["connectionState"],
  now: number,
): SessionRecord {
  return {
    id: session.id,
    name: session.threadName,
    contextUsage: session.estimatedContextUsage,
    inputTokens: session.estimatedInputTokens,
    outputTokens: session.estimatedOutputTokens,
    cachedTokens: session.estimatedCachedTokens,
    totalTokens: session.estimatedTotalTokens,
    messageCount: session.estimatedMessageCount,
    status:
      session.estimatedContextUsage >= 90
        ? "summarized"
        : session.estimatedContextUsage >= 80
          ? "warning"
          : connectionState === "connected"
            ? "active"
            : "archived",
    healthScore: session.estimatedHealthScore,
    createdAt: Date.parse(session.updatedAt) || now,
    updatedAt: Date.parse(session.updatedAt) || now,
  };
}
