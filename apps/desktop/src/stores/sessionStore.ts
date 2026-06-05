import { create } from "zustand";
import type { ConnectionState, SessionRecord } from "@contextpilot/shared";

interface SessionState {
  connectionState: ConnectionState;
  activeSessionId: string | null;
  sessions: SessionRecord[];
  setConnectionState: (state: ConnectionState) => void;
  setSessions: (sessions: SessionRecord[]) => void;
  setActiveSessionId: (sessionId: string | null) => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  connectionState: "disconnected",
  activeSessionId: null,
  sessions: [],
  setConnectionState: (connectionState) => set({ connectionState }),
  setSessions: (sessions) => set({ sessions }),
  setActiveSessionId: (activeSessionId) => set({ activeSessionId }),
}));

