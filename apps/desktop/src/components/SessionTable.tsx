import type { SessionRecord } from "@contextpilot/shared";

type SessionTableProps = {
  sessions: SessionRecord[];
};

function statusTone(status: SessionRecord["status"]) {
  if (status === "active") return "text-emerald-300";
  if (status === "warning") return "text-amber-300";
  if (status === "summarized") return "text-cyan-300";
  return "text-white/50";
}

export function SessionTable({ sessions }: SessionTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
      <div className="border-b border-white/10 px-4 py-3">
        <h2 className="text-sm font-medium text-white/80">Session Dashboard</h2>
      </div>
      <table className="min-w-full divide-y divide-white/10 text-left text-sm">
        <thead className="bg-white/5 text-white/50">
          <tr>
            <th className="px-4 py-3 font-medium">Session Name</th>
            <th className="px-4 py-3 font-medium">Context Usage</th>
            <th className="px-4 py-3 font-medium">Health Score</th>
            <th className="px-4 py-3 font-medium">Message Count</th>
            <th className="px-4 py-3 font-medium">Token Usage</th>
            <th className="px-4 py-3 font-medium">Last Activity</th>
            <th className="px-4 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {sessions.map((session) => (
            <tr key={session.id} className="text-white/80">
              <td className="px-4 py-3 font-medium text-white">{session.name}</td>
              <td className="px-4 py-3">{session.contextUsage}%</td>
              <td className="px-4 py-3">{session.healthScore}</td>
              <td className="px-4 py-3">{session.messageCount}</td>
              <td className="px-4 py-3">{session.totalTokens.toLocaleString()}</td>
              <td className="px-4 py-3">{new Date(session.updatedAt).toLocaleTimeString()}</td>
              <td className={`px-4 py-3 font-medium ${statusTone(session.status)}`}>
                {session.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

