import { getHealthBand, getHealthScore } from "../lib/health";

export function useSessionHealth(contextUsage: number) {
  const healthScore = getHealthScore(contextUsage);
  const band = getHealthBand(contextUsage);

  return {
    band,
    healthScore,
    label:
      band === "healthy"
        ? "Healthy"
        : band === "warning"
          ? "Warning"
          : band === "prepare-summary"
            ? "Prepare Summary"
            : "Critical",
  };
}

