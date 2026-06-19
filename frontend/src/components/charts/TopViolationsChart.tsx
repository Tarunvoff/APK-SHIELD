import React from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface TopViolationsChartProps {
  data: { category: string; count: number }[];
}

export function TopViolationsChart({ data }: TopViolationsChartProps) {
  const chartData = React.useMemo(() => {
    if (!data) return [];
    return data
      .map((item) => ({
        name: item.category,
        count: item.count,
      }))
      .slice(0, 5); // top 5 only
  }, [data]);

  if (chartData.length === 0) {
    return (
      <div className="h-60 flex items-center justify-center text-xs text-muted-foreground font-mono">
        No OWASP MASVS violations recorded yet.
      </div>
    );
  }

  return (
    <div className="w-full h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={chartData}
          margin={{ top: 20, right: 10, left: 10, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
          <XAxis
            type="number"
            stroke="#71717a"
            fontSize={10}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#a1a1aa", fontFamily: "monospace" }}
          />
          <YAxis
            type="category"
            dataKey="name"
            stroke="#71717a"
            fontSize={9}
            tickLine={false}
            axisLine={false}
            width={120}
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
          <Bar dataKey="count" fill="#06b6d4" radius={[0, 4, 4, 0]} barSize={14} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
export default TopViolationsChart;
