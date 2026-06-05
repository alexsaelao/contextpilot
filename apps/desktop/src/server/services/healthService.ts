export class HealthService {
  calculateHealthScore(contextUsage: number) {
    return 100 - Math.max(0, Math.min(100, contextUsage));
  }

  getStatus(contextUsage: number) {
    if (contextUsage >= 90) {
      return "critical";
    }

    if (contextUsage >= 80) {
      return "warning";
    }

    if (contextUsage >= 60) {
      return "prepare-summary";
    }

    return "healthy";
  }
}

