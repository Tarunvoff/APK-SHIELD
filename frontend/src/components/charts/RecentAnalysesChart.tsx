import React from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { formatDate } from "@/lib/utils";

interface RecentAnalysesChartProps {
  data: { date: string; score: number; app_name: string }[];
}

export function RecentAnalysesChart({ data }: RecentAnalysesChartProps) {
  const chartData = React.useMemo(() => {
    if (!data) return [];
    return [...data]
      .reverse() // Display chronological order
      .map((item) => ({
        dateLabel: new Date(item.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        score: Math.round(item.score),
        app: item.app_name || "Unknown APK",
        fullDate: formatDate(item.date),
      }));
  }, [data]);

  if (chartData.length === 0) {
    return (
      <div className="h-60 flex items-center justify-center text-xs text-muted-foreground font-mono">
        No recent analyses recorded.
      </div>
    );
  }

  return (
    <div className="w-full h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 20, right: 20, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
          <XAxis
            dataKey="dateLabel"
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
            contentStyle={{
              background: "#18181b",
              border: "1px solid rgba(63, 63, 70, 0.4)",
              borderRadius: "8px",
              fontSize: "11px",
              color: "#f4f4f5",
              fontFamily: "monospace",
            }}
            labelFormatter={(label, items) => {
              const item = items[0]?.payload;
              return item ? `${item.app} (${item.fullDate})` : label;
            }}
          />
          <Line
            type="monotone"
            dataKey="score"
            stroke="#06b6d4"
            strokeWidth={2}
            dot={{ r: 4, strokeWidth: 1, fill: "#09090b" }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
export default RecentAnalysesChart;
