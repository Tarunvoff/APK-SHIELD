import React from "react";
import { CheckCircle2, Loader2, Circle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalysisTimelineProps {
  stages: Record<string, string> | null;
  status: string;
  errorMessage?: string | null;
}

const STAGE_LABELS: Record<string, string> = {
  upload: "APK Magic Byte & Integrity Validation",
  threat_intel: "VirusTotal Reputation Lookup",
  apktool: "Manifest & Smali Decompilation (APKTool)",
  jadx: "Source Code Decompilation (JADX)",
  androguard: "DEX Structure & Permission Extraction",
  static_scanner: "Pattern-Based Heuristic Rule Check",
  mobsf: "MobSF Static Scanner API Run",
  quark: "Quark Behavioral Crime Analysis",
  apkid: "APKiD Packer & Obfuscator Detection",
  owasp_masvs: "OWASP MASVS Verification",
  ai_analyst: "Gemini 2.5 Pro Malware Analysis",
  risk_engine: "Platform Risk Engine Scoring",
  findings_saved: "Database Registry & Finalization",
};

export function AnalysisTimeline({ stages, status, errorMessage }: AnalysisTimelineProps) {
  const allStages = [
    "upload",
    "apktool",
    "jadx",
    "androguard",
    "static_scanner",
    "mobsf",
    "quark",
    "apkid",
    "owasp_masvs",
    "ai_analyst",
    "risk_engine",
  ];

  const getStageStatus = (stage: string) => {
    if (status === "failed" && (!stages || stages[stage] === "running")) {
      return "failed";
    }
    if (!stages) return "pending";
    return stages[stage] || "pending"; // completed, running, pending
  };

  const renderIcon = (stageStatus: string) => {
    switch (stageStatus) {
      case "completed":
        return <CheckCircle2 className="h-4.5 w-4.5 text-green-500 fill-green-500/10 shrink-0" />;
      case "running":
        return <Loader2 className="h-4.5 w-4.5 text-primary animate-spin shrink-0" />;
      case "failed":
        return <AlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0" />;
      case "pending":
      default:
        return <Circle className="h-4.5 w-4.5 text-zinc-600 shrink-0" />;
    }
  };

  return (
    <div className="bg-card/20 border border-border/40 rounded-xl p-6 relative overflow-hidden">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-sm font-bold tracking-tight">Decompilation & Analysis Pipeline</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Real-time inspection trace logs</p>
        </div>
        <span className={cn(
          "px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border",
          status === "completed" ? "bg-green-500/10 text-green-400 border-green-500/20" :
          status === "failed" ? "bg-red-500/10 text-red-400 border-red-500/20" :
          "bg-primary/10 text-primary border-primary/20 animate-pulse"
        )}>
          {status}
        </span>
      </div>

      {status === "failed" && errorMessage && (
        <div className="mb-6 p-4 rounded-lg bg-red-500/5 border border-red-500/20 text-xs text-red-400 leading-relaxed font-mono">
          <span className="font-bold uppercase">Pipeline Failure Signal:</span> {errorMessage}
        </div>
      )}

      <div className="relative border-l border-zinc-800 ml-2.5 pl-6 space-y-5">
        {allStages.map((stage) => {
          const stageStatus = getStageStatus(stage);
          const label = STAGE_LABELS[stage] || stage;

          return (
            <div key={stage} className="relative flex items-center gap-3 group">
              {/* Timeline dot position overlay */}
              <div className="absolute -left-[35px] bg-background p-1 rounded-full border border-zinc-900">
                {renderIcon(stageStatus)}
              </div>
              <div className="flex-1">
                <span className={cn(
                  "text-xs font-medium transition-colors",
                  stageStatus === "completed" ? "text-zinc-300 font-normal" :
                  stageStatus === "running" ? "text-primary font-bold" :
                  stageStatus === "failed" ? "text-red-400 font-bold" :
                  "text-zinc-500 font-normal"
                )}>
                  {label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
export default AnalysisTimeline;
