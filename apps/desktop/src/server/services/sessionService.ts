import type { SessionRecord } from "@contextpilot/shared";
import { NotificationRepository } from "../repositories/notificationRepository";
import { RecommendationRepository } from "../repositories/recommendationRepository";
import { SessionRepository } from "../repositories/sessionRepository";
import { SummaryRepository } from "../repositories/summaryRepository";
import { UsageHistoryRepository } from "../repositories/usageHistoryRepository";

export class SessionService {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly usageHistory: UsageHistoryRepository,
    private readonly recommendations: RecommendationRepository,
    private readonly summaries: SummaryRepository,
    private readonly notifications: NotificationRepository,
  ) {}

  listSessions(): SessionRecord[] {
    return this.sessions.list();
  }

  getSession(id: string): SessionRecord | null {
    return this.sessions.getById(id);
  }

  getSessionHistory(id: string) {
    return this.usageHistory.listBySession(id);
  }

  getSessionRecommendations(id: string) {
    return this.recommendations.listBySession(id);
  }

  getSessionSummary(id: string) {
    return this.summaries.latestBySession(id);
  }

  getUnreadNotificationCount() {
    return this.notifications.unreadCount();
  }
}

