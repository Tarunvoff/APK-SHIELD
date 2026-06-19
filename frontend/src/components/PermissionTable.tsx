import React, { useMemo } from "react";
import { ShieldCheck, ShieldAlert, Key } from "lucide-react";
import { ThreatSeverityBadge } from "./ThreatSeverityBadge";
import type { Finding } from "@/types";

interface PermissionTableProps {
  findings: Finding[];
}

export function PermissionTable({ findings }: PermissionTableProps) {
  const permissions = useMemo(() => {
    return findings
      .filter((f) => f.category === "Permission Abuse" || f.finding.startsWith("Dangerous Permission:"))
      .map((f) => {
        const name = f.evidence || f.finding.replace("Dangerous Permission: ", "");
        return {
          id: f.id,
          name,
          severity: f.severity,
          description: f.description,
        };
      });
  }, [findings]);

  if (permissions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 border border-dashed border-border/40 rounded-xl bg-card/10 text-center">
        <ShieldCheck className="h-8 w-8 text-green-500 mb-2" />
        <h4 className="text-xs font-bold text-foreground">No Dangerous Permissions Flagged</h4>
        <p className="text-[11px] text-muted-foreground mt-1 max-w-xs leading-relaxed">
          The APK does not request any dangerous permissions identified in the OWASP MASVS standard.
        </p>
      </div>
    );
  }

  return (
    <div className="border border-border/40 rounded-xl overflow-hidden bg-card/25 backdrop-blur-sm">
      <div className="px-5 py-4 border-b border-border/20 bg-zinc-950/20 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold tracking-tight">Requested Dangerous Permissions</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Permissions requiring user consent or system-level abuse vectors</p>
        </div>
        <span className="text-[10px] px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 font-mono font-bold rounded">
          {permissions.length} Flagged
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-950/40 border-b border-border/30 text-xs font-semibold text-muted-foreground uppercase select-none">
              <th className="px-4 py-3 w-48">Permission Name</th>
              <th className="px-4 py-3 w-28">Risk Class</th>
              <th className="px-4 py-3">Security Threat / Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/20 text-xs text-zinc-300">
            {permissions.map((perm) => (
              <tr key={perm.id} className="hover:bg-zinc-900/10 transition-colors">
                <td className="px-4 py-3.5 font-mono text-[10px] font-bold text-foreground break-all">
                  {perm.name}
                </td>
                <td className="px-4 py-3.5">
                  <ThreatSeverityBadge severity={perm.severity} />
                </td>
                <td className="px-4 py-3.5 text-muted-foreground leading-relaxed">
                  {perm.description}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default PermissionTable;
