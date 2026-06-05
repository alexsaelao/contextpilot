import type { SessionRecord } from "./types";

export function countActiveSessions(sessions: SessionRecord[]) {
  return sessions.filter((session) => session.status === "active").length;
}

export function getAverageContextUsage(sessions: SessionRecord[]) {
  if (sessions.length === 0) {
    return 0;
  }

  return Math.round(
    sessions.reduce((total, session) => total + session.contextUsage, 0) /
      sessions.length,
  );
}

