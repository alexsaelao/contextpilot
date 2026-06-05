type MetricCardProps = {
  label: string;
  value: string;
  tone?: "neutral" | "good" | "warn" | "critical";
};

export function MetricCard({
  label,
  value,
  tone = "neutral",
}: MetricCardProps) {
  const toneClass =
    tone === "good"
      ? "border-emerald-500/30 bg-emerald-500/10"
      : tone === "warn"
        ? "border-amber-500/30 bg-amber-500/10"
        : tone === "critical"
          ? "border-red-500/30 bg-red-500/10"
          : "border-white/10 bg-white/5";

  return (
    <div className={`rounded-xl border p-4 ${toneClass}`}>
      <div className="text-xs uppercase tracking-[0.2em] text-white/60">
        {label}
      </div>
      <div className="mt-2 text-2xl font-semibold text-white">{value}</div>
    </div>
  );
}

