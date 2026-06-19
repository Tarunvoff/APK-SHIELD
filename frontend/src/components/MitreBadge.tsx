import React from "react";
import { Link2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface MitreBadgeProps {
  mitreId?: string | null;
  technique?: string | null;
  tactic?: string | null;
  className?: string;
}

export function MitreBadge({ mitreId, technique, tactic, className }: MitreBadgeProps) {
  if (!mitreId) return <span className="text-muted-foreground/40 font-mono text-[11px]">—</span>;

  // Build the MITRE lookup URL dynamically based on technique ID format
  const baseUrl = "https://attack.mitre.org/techniques";
  const url = mitreId.includes(".") 
    ? `${baseUrl}/${mitreId.split(".")[0]}/${mitreId.split(".")[1]}` 
    : `${baseUrl}/${mitreId}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-cyan-500/20 bg-cyan-950/10 text-cyan-400 font-mono text-[10px] font-semibold hover:bg-cyan-500/10 transition-colors group cursor-pointer",
        className
      )}
    >
      <span>{mitreId}</span>
      {technique && (
        <>
          <span className="text-cyan-500/40">·</span>
          <span className="truncate max-w-[120px]">{technique}</span>
        </>
      )}
      <Link2 className="h-2.5 w-2.5 opacity-40 group-hover:opacity-100 transition-opacity" />
    </a>
  );
}
export default MitreBadge;
