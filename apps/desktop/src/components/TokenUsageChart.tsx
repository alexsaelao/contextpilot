import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";

type TokenUsageChartProps = {
  points: number[];
  labels: string[];
};

export function TokenUsageChart({ points, labels }: TokenUsageChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) {
      return;
    }

    const chart = new Chart(canvasRef.current, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Context Usage",
            data: points,
            borderColor: "#22d3ee",
            backgroundColor: "rgba(34, 211, 238, 0.12)",
            tension: 0.35,
            fill: true,
            pointRadius: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
        },
        scales: {
          x: {
            ticks: { color: "rgba(255,255,255,0.55)" },
            grid: { color: "rgba(255,255,255,0.08)" },
          },
          y: {
            min: 0,
            max: 100,
            ticks: { color: "rgba(255,255,255,0.55)" },
            grid: { color: "rgba(255,255,255,0.08)" },
          },
        },
      },
    });

    return () => {
      chart.destroy();
    };
  }, [labels, points]);

  return (
    <div className="h-72 rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="mb-3 text-sm font-medium text-white/80">Token Analytics</div>
      <div className="h-56">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}

