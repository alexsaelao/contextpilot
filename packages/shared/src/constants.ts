export const HEALTH_THRESHOLDS = {
  healthyMax: 60,
  warningMax: 80,
  prepareSummaryMax: 90,
} as const;

export const SESSION_STATUS = {
  active: "active",
  warning: "warning",
  summarized: "summarized",
  archived: "archived",
} as const;

export const CONNECTION_STATE = {
  connected: "connected",
  connecting: "connecting",
  disconnected: "disconnected",
} as const;

export const EVENT_NAMES = {
  sessionCreated: "SessionCreated",
  sessionUpdated: "SessionUpdated",
  sessionDeleted: "SessionDeleted",
  tokenUpdated: "TokenUpdated",
  contextUpdated: "ContextUpdated",
  healthChanged: "HealthChanged",
  recommendationCreated: "RecommendationCreated",
  summaryGenerated: "SummaryGenerated",
  notificationTriggered: "NotificationTriggered",
} as const;

