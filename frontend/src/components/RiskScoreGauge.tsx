import React from "react";
import { motion } from "framer-motion";

interface RiskScoreGaugeProps {
  score: number;
  severity: string;
  bankingScore?: number | null;
  bankingSeverity?: string | null;
}

export function RiskScoreGauge({ score, severity, bankingScore, bankingSeverity }: RiskScoreGaugeProps) {
  // Determine theme color based on score
  const getThemeColor = (val: number) => {
    if (val >= 80) return { stroke: "#ef4444", text: "text-red-400", glow: "rgba(239, 68, 68, 0.3)", bg: "bg-red-500/10 border-red-500/30" };
    if (val >= 60) return { stroke: "#f97316", text: "text-orange-400", glow: "rgba(249, 115, 22, 0.3)", bg: "bg-orange-500/10 border-orange-500/30" };
    if (val >= 35) return { stroke: "#eab308", text: "text-yellow-400", glow: "rgba(234, 179, 8, 0.3)", bg: "bg-yellow-500/10 border-yellow-500/30" };
    return { stroke: "#22c55e", text: "text-green-400", glow: "rgba(34, 197, 94, 0.3)", bg: "bg-green-500/10 border-green-500/30" };
  };

  const hasBankingScore = bankingScore !== undefined && bankingScore !== null;

  // Single Gauge rendering function
  const renderGauge = (val: number, label: string, sublabel: string, sizeClass: string, radius: number, strokeWidth: number) => {
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (val / 100) * circumference;
    const theme = getThemeColor(val);

    return (
      <div className="flex flex-col items-center justify-center">
        <div className={`relative flex items-center justify-center ${sizeClass}`}>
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
            <span className={`font-black tracking-tighter ${radius > 60 ? "text-5xl" : "text-3xl"} ${theme.text}`} style={{ textShadow: `0 0 12px ${theme.glow}` }}>
              {val}
            </span>
            <span className="text-[8px] font-bold tracking-widest text-muted-foreground uppercase">
              SCORE
            </span>
          </div>
        </div>

        <div className="mt-2.5 text-center">
          <h4 className="text-[9px] font-bold text-muted-foreground tracking-widest uppercase">
            {label}
          </h4>
          <p className={`text-xs font-bold tracking-wide mt-0.5 uppercase ${theme.text}`}>
            {sublabel}
          </p>
        </div>
      </div>
    );
  };

  if (hasBankingScore) {
    return (
      <div className="flex flex-col p-5 bg-gradient-to-br from-card/30 to-background/30 shadow-[0_4px_24px_rgba(0,0,0,0.4)] rounded-xl border border-border/40 relative overflow-hidden backdrop-blur-sm gap-4">
        <div>
          <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Analysis Risk Scores</h3>
          <p className="text-[10px] text-muted-foreground mt-0.5">Static Audit vs. AI Banking Fraud Assessment</p>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-border/20 pt-4">
          {/* Static Risk Score */}
          {renderGauge(score, "Static Risk", severity, "w-28 h-28", 68, 10)}
          
          {/* Banking Fraud Risk Score */}
          {renderGauge(bankingScore!, "AI Fraud Risk", bankingSeverity || "Unknown", "w-28 h-28", 68, 10)}
        </div>
      </div>
    );
  }

  // Fallback / standard single gauge view
  return (
    <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-card/30 to-background/30 shadow-[0_4px_24px_rgba(0,0,0,0.4)] rounded-xl border border-border/40 relative overflow-hidden backdrop-blur-sm">
      {renderGauge(score, "Threat Rating", severity, "w-48 h-48", 80, 12)}
    </div>
  );
}

export default RiskScoreGauge;
