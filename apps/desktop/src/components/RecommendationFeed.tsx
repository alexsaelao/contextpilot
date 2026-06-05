import type { RecommendationRecord } from "@contextpilot/shared";

type RecommendationFeedProps = {
  recommendations: RecommendationRecord[];
};

export function RecommendationFeed({
  recommendations,
}: RecommendationFeedProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <h2 className="text-sm font-medium text-white/80">Recommendations</h2>
      <div className="mt-3 space-y-3">
        {recommendations.map((item) => (
          <article
            key={item.id}
            className="rounded-xl border border-white/10 bg-black/20 p-3"
          >
            <div className="mb-2 text-[11px] uppercase tracking-[0.24em] text-white/45">
              {item.level}
            </div>
            <p className="text-sm leading-6 text-white/80">{item.message}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

