export type ConnectionState = "connected" | "connecting" | "disconnected";

export type SessionStatus = "active" | "warning" | "summarized" | "archived";

export type HealthBand = "healthy" | "warning" | "prepare-summary" | "critical";

export type RecommendationLevel = "info" | "warning" | "critical";

export interface SessionRecord {
  id: string;
  name: string;
  contextUsage: number;
  inputTokens: number;
  outputTokens: number;
  cachedTokens: number;
  totalTokens: number;
  messageCount: number;
  status: SessionStatus;
  healthScore: number;
  createdAt: number;
  updatedAt: number;
}

export interface UsagePoint {
  id: string;
  sessionId: string;
  contextUsage: number;
  inputTokens: number;
  outputTokens: number;
  cachedTokens: number;
  totalTokens: number;
  createdAt: number;
}

export interface RecommendationRecord {
  id: string;
  sessionId: string;
  level: RecommendationLevel;
  message: string;
  createdAt: number;
}

export interface SessionSummaryRecord {
  id: string;
  sessionId: string;
  summary: string;
  continuationPrompt: string;
  importantFiles: string;
  pendingTasks: string;
  createdAt: number;
}
