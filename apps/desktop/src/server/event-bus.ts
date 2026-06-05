import { EventEmitter } from "node:events";
import type { RecommendationRecord, SessionRecord } from "@contextpilot/shared";

export const eventBus = new EventEmitter();

export type ContextPilotEventMap = {
  SessionCreated: SessionRecord;
  SessionUpdated: SessionRecord;
  SessionDeleted: { id: string };
  TokenUpdated: { sessionId: string; totalTokens: number };
  ContextUpdated: { sessionId: string; contextUsage: number };
  HealthChanged: { sessionId: string; healthScore: number };
  RecommendationCreated: RecommendationRecord;
  SummaryGenerated: { sessionId: string; summaryId: string };
  NotificationTriggered: { sessionId: string; type: string; message: string };
};

export function publishEvent<T extends keyof ContextPilotEventMap>(
  eventName: T,
  payload: ContextPilotEventMap[T],
) {
  eventBus.emit(eventName, payload);
}

export function subscribeEvent<T extends keyof ContextPilotEventMap>(
  eventName: T,
  listener: (payload: ContextPilotEventMap[T]) => void,
) {
  eventBus.on(eventName, listener);
  return () => eventBus.off(eventName, listener);
}

