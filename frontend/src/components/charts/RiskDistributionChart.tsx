import React from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface RiskDistributionChartProps {
  breakdown: Record<string, number> | null;
}

export function RiskDistributionChart({ breakdown }: RiskDistributionChartProps) {
  const data = React.useMemo(() => {
    if (!breakdown) return [];
    return Object.entries(breakdown).map(([key, value]) => {
      // Normalize key labels
      const label = key
        .replace("weight_", "")
        .replace("score_", "")
        .replace(/_/g, " ")
        .toUpperCase();
      return {
        name: label,
        score: Math.round(value),
      };
    });
  }, [breakdown]);

  const getBarColor = (score: number) => {
    if (score >= 80) return "#ef4444";
    if (score >= 60) return "#f97316";
    if (score >= 35) return "#eab308";
    return "#22c55e";
  };

  if (data.length === 0) {
    return (
      <div className="h-60 flex items-center justify-center text-xs text-muted-foreground font-mono">
        No scoring breakdown details available.
      </div>
    );
  }

  return (
    <div className="w-full h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 10, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
          <XAxis
            dataKey="name"
            stroke="#71717a"
            fontSize={9}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#a1a1aa", fontFamily: "monospace" }}
          />
          <YAxis
            stroke="#71717a"
            fontSize={10}
            domain={[0, 100]}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#a1a1aa", fontFamily: "monospace" }}
          />
          <Tooltip
            cursor={{ fill: "rgba(255, 255, 255, 0.05)" }}
            contentStyle={{
              background: "#18181b",
              border: "1px solid rgba(63, 63, 70, 0.4)",
              borderRadius: "8px",
              fontSize: "11px",
              color: "#f4f4f5",
              fontFamily: "monospace",
            }}
          />
          <Bar dataKey="score" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getBarColor(entry.score)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
export default RiskDistributionChart;
