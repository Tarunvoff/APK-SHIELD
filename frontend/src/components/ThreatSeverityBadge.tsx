import React from "react";
import { cn } from "@/lib/utils";

interface ThreatSeverityBadgeProps {
  severity: string;
  className?: string;
}

export function ThreatSeverityBadge({ severity, className }: ThreatSeverityBadgeProps) {
  const getStyles = (sev: string) => {
    switch (sev.toUpperCase()) {
      case "CRITICAL":
        return "bg-red-500/10 text-red-400 border-red-500/30";
      case "HIGH":
        return "bg-orange-500/10 text-orange-400 border-orange-500/30";
      case "MEDIUM":
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/30";
      case "LOW":
        return "bg-green-500/10 text-green-400 border-green-500/30";
      case "INFO":
      default:
        return "bg-zinc-500/10 text-zinc-400 border-zinc-500/30";
    }
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 text-[10px] font-bold tracking-wider rounded border uppercase select-none",
        getStyles(severity),
        className
      )}
    >
      {severity}
    </span>
  );
}
