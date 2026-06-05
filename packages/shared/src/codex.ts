export type CodexConnectionState = "connected" | "connecting" | "disconnected";

export interface CodexIndexedSession {
  id: string;
  threadName: string;
  updatedAt: string;
  shellSnapshotCount: number;
  estimatedContextUsage: number;
  estimatedInputTokens: number;
  estimatedOutputTokens: number;
  estimatedCachedTokens: number;
  estimatedTotalTokens: number;
  estimatedMessageCount: number;
  estimatedHealthScore: number;
}

export interface CodexDiscoverySnapshot {
  connectionState: CodexConnectionState;
  codexHome: string;
  codexCliPath: string | null;
  overallStatus: string;
  authStatus: string;
  generatedAt: string;
  sessions: CodexIndexedSession[];
  watchedPaths: string[];
}

