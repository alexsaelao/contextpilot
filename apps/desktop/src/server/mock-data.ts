import type {
  RecommendationRecord,
  SessionRecord,
  SessionSummaryRecord,
  UsagePoint,
} from "@contextpilot/shared";

export const mockSessions: SessionRecord[] = [
  {
    id: "sess_1",
    name: "ContextPilot core refactor",
    contextUsage: 42,
    inputTokens: 12450,
    outputTokens: 3810,
    cachedTokens: 8800,
    totalTokens: 25060,
    messageCount: 18,
    status: "active",
    healthScore: 58,
    createdAt: Date.now() - 1000 * 60 * 60 * 4,
    updatedAt: Date.now() - 1000 * 60 * 8,
  },
  {
    id: "sess_2",
    name: "Tauri tray prototype",
    contextUsage: 76,
    inputTokens: 18230,
    outputTokens: 6400,
    cachedTokens: 9200,
    totalTokens: 33830,
    messageCount: 29,
    status: "warning",
    healthScore: 24,
    createdAt: Date.now() - 1000 * 60 * 60 * 18,
    updatedAt: Date.now() - 1000 * 60 * 20,
  },
  {
    id: "sess_3",
    name: "Session handoff notes",
    contextUsage: 91,
    inputTokens: 20400,
    outputTokens: 11200,
    cachedTokens: 10200,
    totalTokens: 41800,
    messageCount: 41,
    status: "summarized",
    healthScore: 9,
    createdAt: Date.now() - 1000 * 60 * 60 * 32,
    updatedAt: Date.now() - 1000 * 60 * 90,
  },
];

export const mockUsageHistory: UsagePoint[] = [
  {
    id: "hist_1",
    sessionId: "sess_1",
    contextUsage: 20,
    inputTokens: 2200,
    outputTokens: 300,
    cachedTokens: 1200,
    totalTokens: 3700,
    createdAt: Date.now() - 1000 * 60 * 60 * 8,
  },
  {
    id: "hist_2",
    sessionId: "sess_1",
    contextUsage: 34,
    inputTokens: 7100,
    outputTokens: 1800,
    cachedTokens: 5400,
    totalTokens: 14300,
    createdAt: Date.now() - 1000 * 60 * 45,
  },
  {
    id: "hist_3",
    sessionId: "sess_1",
    contextUsage: 42,
    inputTokens: 12450,
    outputTokens: 3810,
    cachedTokens: 8800,
    totalTokens: 25060,
    createdAt: Date.now() - 1000 * 60 * 8,
  },
];

export const mockRecommendations: RecommendationRecord[] = [
  {
    id: "rec_1",
    sessionId: "sess_2",
    level: "warning",
    message: "Context is approaching the handoff threshold. Consider generating a summary soon.",
    createdAt: Date.now() - 1000 * 60 * 12,
  },
  {
    id: "rec_2",
    sessionId: "sess_3",
    level: "critical",
    message: "This session should be archived and continued in a fresh chat.",
    createdAt: Date.now() - 1000 * 60 * 60,
  },
];

export const mockSummaries: SessionSummaryRecord[] = [
  {
    id: "sum_1",
    sessionId: "sess_3",
    summary:
      "Refactored session monitoring architecture, added dashboard scaffold, and aligned local-first data model.",
    continuationPrompt:
      "Continue from the ContextPilot scaffold. Focus on SQLite bootstrap, local API wiring, tray integration, and live Codex session discovery.",
    importantFiles:
      '["apps/desktop/src/server/app.ts","database/schema/index.ts","apps/desktop/src-tauri/src/lib.rs"]',
    pendingTasks: '["Wire dev API server","Add migrations","Implement tray menu"]',
    createdAt: Date.now() - 1000 * 60 * 70,
  },
];

