import React from "react";
import { motion } from "framer-motion";

interface RiskScoreGaugeProps {
  score: number;
  severity: string;
}

export function RiskScoreGauge({ score, severity }: RiskScoreGaugeProps) {
  const radius = 80;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  // Determine theme color based on score
  const getThemeColor = (val: number) => {
    if (val >= 80) return { stroke: "#ef4444", text: "text-red-500", glow: "rgba(239, 68, 68, 0.3)" };
    if (val >= 60) return { stroke: "#f97316", text: "text-orange-500", glow: "rgba(249, 115, 22, 0.3)" };
    if (val >= 35) return { stroke: "#eab308", text: "text-yellow-500", glow: "rgba(234, 179, 8, 0.3)" };
    return { stroke: "#22c55e", text: "text-green-500", glow: "rgba(34, 197, 94, 0.3)" };
  };

  const theme = getThemeColor(score);

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-card/30 rounded-xl border border-border/40 relative overflow-hidden backdrop-blur-sm">
      <div className="relative flex items-center justify-center w-48 h-48">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
          {/* Background circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            className="stroke-zinc-800"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Foreground animated indicator */}
          <motion.circle
            cx="100"
            cy="100"
            r={radius}
            stroke={theme.stroke}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            style={{
              filter: `drop-shadow(0 0 8px ${theme.glow})`,
              strokeLinecap: "round",
            }}
          />
        </svg>

        {/* Inner Score Text */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="text-5xl font-black tracking-tighter text-foreground">
            {score}
          </span>
          <span className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase mt-1">
            SCORE
          </span>
        </div>
      </div>

      <div className="mt-4 text-center">
        <h3 className="text-xs font-semibold text-muted-foreground tracking-widest uppercase">
          Threat Rating
        </h3>
        <p className={`text-lg font-bold tracking-wide mt-0.5 ${theme.text}`}>
          {severity}
        </p>
      </div>
    </div>
  );
}
