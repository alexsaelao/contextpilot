import type { RecommendationRecord, SessionRecord } from "@contextpilot/shared";
import { RecommendationRepository } from "../repositories/recommendationRepository";
import { HealthService } from "./healthService";

export class RecommendationService {
  constructor(
    private readonly recommendations: RecommendationRepository,
    private readonly health: HealthService,
  ) {}

  buildRecommendations(session: SessionRecord): RecommendationRecord[] {
    if (session.contextUsage < 60) {
      return [];
    }

    return [
      {
        id: `rec_${session.id}`,
        sessionId: session.id,
        level: session.contextUsage >= 90 ? "critical" : "warning",
        message:
          session.contextUsage >= 90
            ? "Context is critical. Generate a summary and start a fresh session."
            : "Context is rising. Prepare a summary and continuation prompt.",
        createdAt: Date.now(),
      },
    ];
  }

  list() {
    return this.recommendations.list();
  }

  buildFromSession(session: SessionRecord) {
    const status = this.health.getStatus(session.contextUsage);
    if (status === "healthy") {
      return [];
    }

    return this.buildRecommendations(session);
  }
}

