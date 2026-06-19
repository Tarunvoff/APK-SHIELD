import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

interface ThreatDistributionChartProps {
  data: { name: string; value: number }[];
}

const COLORS = ["#ef4444", "#f97316", "#eab308", "#06b6d4", "#6366f1", "#a855f7", "#ec4899"];

export function ThreatDistributionChart({ data }: ThreatDistributionChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="h-60 flex items-center justify-center text-xs text-muted-foreground font-mono">
        No threat category data available.
      </div>
    );
  }

  return (
    <div className="w-full h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={4}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: "#18181b",
              border: "1px solid rgba(63, 63, 70, 0.4)",
              borderRadius: "8px",
              fontSize: "11px",
              color: "#f4f4f5",
              fontFamily: "monospace",
            }}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            iconType="circle"
            iconSize={8}
            wrapperStyle={{
              fontSize: "10px",
              fontFamily: "monospace",
              color: "#a1a1aa",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
export default ThreatDistributionChart;
