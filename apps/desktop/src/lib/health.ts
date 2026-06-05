import { HEALTH_THRESHOLDS } from "@contextpilot/shared";

export type HealthBand = "healthy" | "warning" | "prepare-summary" | "critical";

export function getHealthBand(contextUsage: number): HealthBand {
  if (contextUsage >= HEALTH_THRESHOLDS.prepareSummaryMax) {
    return "critical";
  }

  if (contextUsage >= HEALTH_THRESHOLDS.warningMax) {
    return "prepare-summary";
  }

  if (contextUsage >= HEALTH_THRESHOLDS.healthyMax) {
    return "warning";
  }

  return "healthy";
}

export function getHealthScore(contextUsage: number): number {
  const clamped = Math.max(0, Math.min(100, contextUsage));
  return 100 - clamped;
}

