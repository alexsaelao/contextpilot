import { useCallback, useEffect, useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { MetricCard } from "../components/MetricCard";
import { NotificationPanel } from "../components/NotificationPanel";
import { RecommendationFeed } from "../components/RecommendationFeed";
import { SessionTable } from "../components/SessionTable";
import { TokenUsageChart } from "../components/TokenUsageChart";
import { fetchJson } from "../services/api";
import { useCodexBridge } from "../hooks/useCodexBridge";
import {
  countActiveSessions,
  type CodexDiscoverySnapshot,
  getAverageContextUsage,
  type CodexConnectionState,
  type RecommendationRecord,
  type SessionRecord,
} from "@contextpilot/shared";

const mockSessions: SessionRecord[] = [
  {
    id: "sess_1",
    name: "ContextPilot core refactor",
    contextUsage: 42,
    inputTokens: 12450,
    outputTokens: 3810,
    cachedTokens: 8800,
    totalTokens: 25060,
    messageCount: 18,
    status: "active",
    healthScore: 58,
    createdAt: Date.now() - 1000 * 60 * 60 * 4,
    updatedAt: Date.now() - 1000 * 60 * 8,
  },
  {
    id: "sess_2",
    name: "Tauri tray prototype",
    contextUsage: 76,
    inputTokens: 18230,
    outputTokens: 6400,
    cachedTokens: 9200,
    totalTokens: 33830,
    messageCount: 29,
    status: "warning",
    healthScore: 24,
    createdAt: Date.now() - 1000 * 60 * 60 * 18,
    updatedAt: Date.now() - 1000 * 60 * 20,
  },
  {
    id: "sess_3",
    name: "Session handoff notes",
    contextUsage: 91,
    inputTokens: 20400,
    outputTokens: 11200,
    cachedTokens: 10200,
    totalTokens: 41800,
    messageCount: 41,
    status: "summarized",
    healthScore: 9,
    createdAt: Date.now() - 1000 * 60 * 60 * 32,
    updatedAt: Date.now() - 1000 * 60 * 90,
  },
];

const mockRecommendations: RecommendationRecord[] = [
  {
    id: "rec_1",
    sessionId: "sess_2",
    level: "warning",
    message: "Context is approaching the handoff threshold. Consider generating a summary soon.",
    createdAt: Date.now() - 1000 * 60 * 12,
  },
  {
    id: "rec_2",
    sessionId: "sess_3",
    level: "critical",
    message: "This session should be archived and continued in a fresh chat.",
    createdAt: Date.now() - 1000 * 60 * 60,
  },
];

export function DashboardPage() {
  const [connectionState, setConnectionState] =
    useState<CodexConnectionState>("disconnected");
  const [sessions, setSessions] = useState<SessionRecord[]>(mockSessions);
  const [recommendations, setRecommendations] = useState<RecommendationRecord[]>(
    mockRecommendations,
  );
  const [unreadNotifications, setUnreadNotifications] = useState(3);
  const [usageHistory, setUsageHistory] = useState<number[]>([20, 34, 42, 51, 63, 76, 91]);

  const loadData = useCallback(() => {
    void Promise.all([
      fetchJson<{ sessions: SessionRecord[] }>("/sessions"),
      fetchJson<{ recommendations: RecommendationRecord[] }>("/recommendations"),
      fetchJson<{ notifications: Array<{ isRead: boolean }> }>("/notifications"),
      fetchJson<{ usageHistory: Array<{ contextUsage: number }> }>("/usage"),
      fetchJson<{ connectionState: CodexConnectionState }>("/integration/codex/status"),
    ])
      .then(
        ([
          sessionsResponse,
          recommendationsResponse,
          notificationsResponse,
          usageResponse,
          statusResponse,
        ]) => {
          setConnectionState(statusResponse.connectionState);
          setSessions(
            sessionsResponse.sessions.length > 0
              ? sessionsResponse.sessions
              : mockSessions,
          );
          setRecommendations(
            recommendationsResponse.recommendations.length > 0
              ? recommendationsResponse.recommendations
              : mockRecommendations,
          );
          setUnreadNotifications(
            notificationsResponse.notifications.filter((item) => !item.isRead).length,
          );
          setUsageHistory(
            usageResponse.usageHistory.length > 0
              ? usageResponse.usageHistory
                  .slice()
                  .reverse()
                  .map((point) => point.contextUsage)
              : [20, 34, 42, 51, 63, 76, 91],
          );
        },
      )
      .catch(() => {
        setConnectionState("disconnected");
        setSessions(mockSessions);
        setRecommendations(mockRecommendations);
        setUnreadNotifications(3);
        setUsageHistory([20, 34, 42, 51, 63, 76, 91]);
      });
  }, []);

  useEffect(() => {
    void invoke("start_codex_monitoring").catch(() => {
      // Monitoring may already be running; ignore duplicates.
    });

    void invoke<CodexDiscoverySnapshot>("get_codex_snapshot")
      .then(async (snapshot) => {
        await fetch("/api/integration/codex/snapshot", {
          method: "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify(snapshot),
        });
      })
      .catch(() => {
        // Fallback to the seeded demo data if Rust isn't available yet.
      })
      .finally(() => {
        loadData();
      });
  }, [loadData]);

  useCodexBridge({
    onSnapshotSynced: loadData,
  });

  const averageContextUsage = useMemo(
    () => getAverageContextUsage(sessions),
    [sessions],
  );
  const activeSessions = useMemo(
    () => countActiveSessions(sessions),
    [sessions],
  );
  const chartLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <main className="min-h-screen bg-[#0b1020] p-6 text-white">
      <section className="mx-auto max-w-7xl space-y-6">
        <header className="space-y-2">
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/70">
            ContextPilot
          </p>
          <h1 className="text-3xl font-semibold">Monitor. Summarize. Continue.</h1>
          <p className="max-w-3xl text-sm text-white/70">
            Local-first context monitoring for AI coding sessions with health, token, and summary intelligence.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.24em] text-cyan-200/90">
              {connectionState}
            </span>
            <button
              type="button"
              className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-100 transition hover:bg-cyan-400/20"
              onClick={async () => {
                try {
                  await invoke("start_codex_login");
                } catch {
                  // Keep the UI responsive even if Codex login cannot launch.
                } finally {
                  loadData();
                }
              }}
            >
              Sign in with ChatGPT
            </button>
            <button
              type="button"
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10"
              onClick={() => {
                loadData();
              }}
            >
              Refresh
            </button>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Context Usage" value={`${averageContextUsage}%`} tone="good" />
          <MetricCard label="Health Score" value={String(Math.max(0, 100 - averageContextUsage))} tone="good" />
          <MetricCard label="Active Sessions" value={String(activeSessions)} />
          <MetricCard label="Recommendations" value={String(recommendations.length)} tone="warn" />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.6fr_0.9fr]">
          <TokenUsageChart labels={chartLabels} points={usageHistory} />
          <div className="space-y-6">
            <NotificationPanel unreadCount={unreadNotifications} />
            <RecommendationFeed recommendations={recommendations} />
          </div>
        </section>

        <SessionTable sessions={sessions} />
      </section>
    </main>
  );
}
