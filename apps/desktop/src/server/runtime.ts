import { openContextPilotDatabase } from "./database";
import { mockRecommendations, mockSessions, mockSummaries, mockUsageHistory } from "./mock-data";
import { NotificationRepository } from "./repositories/notificationRepository";
import { RecommendationRepository } from "./repositories/recommendationRepository";
import { SessionRepository } from "./repositories/sessionRepository";
import { SettingsRepository } from "./repositories/settingsRepository";
import { SummaryRepository } from "./repositories/summaryRepository";
import { UsageHistoryRepository } from "./repositories/usageHistoryRepository";
import { HealthService } from "./services/healthService";
import { RecommendationService } from "./services/recommendationService";
import { SessionService } from "./services/sessionService";
import { SummaryService } from "./services/summaryService";
import { UsageService } from "./services/usageService";

export const dbPath = process.env.CONTEXTPILOT_DB_PATH ?? "contextpilot.db";
export const database = openContextPilotDatabase(dbPath);

export const sessionRepository = new SessionRepository(database);
export const usageHistoryRepository = new UsageHistoryRepository(database);
export const recommendationRepository = new RecommendationRepository(database);
export const summaryRepository = new SummaryRepository(database);
export const notificationRepository = new NotificationRepository(database);
export const settingsRepository = new SettingsRepository(database);

export const healthService = new HealthService();
export const sessionService = new SessionService(
  sessionRepository,
  usageHistoryRepository,
  recommendationRepository,
  summaryRepository,
  notificationRepository,
);
export const usageService = new UsageService(usageHistoryRepository);
export const recommendationService = new RecommendationService(
  recommendationRepository,
  healthService,
);
export const summaryService = new SummaryService(summaryRepository);

export function seedDemoData() {
  if (sessionRepository.count() > 0) {
    return;
  }

  const transaction = database.transaction(() => {
    for (const session of mockSessions) {
      sessionRepository.upsert(session);
    }

    for (const point of mockUsageHistory) {
      usageHistoryRepository.upsert(point);
    }

    for (const recommendation of mockRecommendations) {
      recommendationRepository.upsert(recommendation);
    }

    for (const summary of mockSummaries) {
      summaryRepository.upsert(summary);
    }

    notificationRepository.upsert({
      id: "noti_1",
      sessionId: mockSessions[1]?.id ?? "sess_2",
      type: "desktop",
      message: "Context above 75%. Prepare a summary.",
      isRead: false,
      createdAt: Date.now() - 1000 * 60 * 12,
    });

    settingsRepository.set("theme", "dark");
    settingsRepository.set("autoDiscoverSessions", "true");
    settingsRepository.set("notificationsEnabled", "true");
    settingsRepository.set("trayEnabled", "true");
    settingsRepository.set("codex.connectionState", "disconnected");
    settingsRepository.set("codex.installed", "false");
  });

  transaction();
}

seedDemoData();
