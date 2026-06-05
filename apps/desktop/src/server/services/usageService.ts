import type { SessionRecord } from "@contextpilot/shared";
import { UsageHistoryRepository } from "../repositories/usageHistoryRepository";

export class UsageService {
  constructor(private readonly usageHistory: UsageHistoryRepository) {}

  buildTrend(session: SessionRecord) {
    return {
      contextUsage: session.contextUsage,
      totalTokens: session.totalTokens,
      messageCount: session.messageCount,
    };
  }

  listBySession(sessionId: string) {
    return this.usageHistory.listBySession(sessionId);
  }
}

