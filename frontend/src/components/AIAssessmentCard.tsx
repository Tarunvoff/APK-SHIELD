import React from "react";
import { Sparkles, ShieldAlert, Award, ArrowUpRight } from "lucide-react";
import { MalwareFamilyBadge } from "./MalwareFamilyBadge";
import type { AIAssessment } from "@/types";

interface AIAssessmentCardProps {
  assessment: {
    malware_family?: string | null;
    malware_sub_family?: string | null;
    malware_confidence?: number | null;
    executive_summary?: string | null;
    full_assessment?: AIAssessment | null;
  } | null;
  loading?: boolean;
}

export function AIAssessmentCard({ assessment, loading }: AIAssessmentCardProps) {
  if (loading) {
    return (
      <div className="border border-border/40 bg-card/20 rounded-xl p-6 space-y-4 animate-pulse">
        <div className="h-6 w-1/3 bg-zinc-800 rounded"></div>
        <div className="h-32 bg-zinc-800 rounded"></div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="border border-dashed border-border/40 bg-card/10 rounded-xl p-8 text-center text-muted-foreground font-mono text-xs">
        AI assessment details not available. Run pipeline to trigger analysis.
      </div>
    );
  }

  const {
    malware_family,
    malware_sub_family,
    malware_confidence,
    executive_summary,
    full_assessment,
  } = assessment;

  // Extract variables from full_assessment nested JSON
  const indicators: string[] = full_assessment?.malware_family?.behavioral_indicators || [];
  const alternativeFamilies: string[] = full_assessment?.malware_family?.alternative_families || [];
  const confidencePercent = Math.round((malware_confidence || 0) * 100);

  return (
    <div className="border border-border/40 bg-card/15 backdrop-blur-sm rounded-xl p-6 space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/20">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <Sparkles className="h-5 w-5 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight">AI Malware Analyst Brain</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Gemini 2.5 Pro assessment</p>
          </div>
        </div>

        {/* Malware family tag */}
        {malware_family && (
          <div className="flex items-center gap-3 self-start sm:self-center">
            <div className="text-right">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
                Primary Classification
              </span>
              {malware_sub_family && (
                <span className="text-[11px] text-zinc-400 font-mono">
                  Variant: {malware_sub_family}
                </span>
              )}
            </div>
            <MalwareFamilyBadge family={malware_family} />
          </div>
        )}
      </div>

      {/* Confidence Indicator & Alternatives */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Confidence Meter */}
        <div className="border border-border/25 bg-zinc-950/20 p-4 rounded-xl space-y-2.5">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
            Classification Confidence
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-primary tracking-tighter">
              {confidencePercent}%
            </span>
            <span className="text-xs text-zinc-500 font-mono">match</span>
          </div>
          {/* Progress bar */}
          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-cyan-400 rounded-full"
              style={{ width: `${confidencePercent}%` }}
            />
          </div>
        </div>

        {/* Alternative Classifications */}
        <div className="border border-border/25 bg-zinc-950/20 p-4 rounded-xl space-y-2.5 md:col-span-2">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
            Alternative Classifications Considered
          </span>
          <div className="flex flex-wrap gap-2 pt-1">
            {alternativeFamilies.length > 0 ? (
              alternativeFamilies.map((alt, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg border border-border bg-background text-[11px] font-medium text-zinc-400"
                >
                  {alt}
                </span>
              ))
            ) : (
              <span className="text-xs text-zinc-600 italic">No alternative profiles matched.</span>
            )}
          </div>
        </div>
      </div>

      {/* Executive Summary */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold text-foreground tracking-wider uppercase flex items-center gap-1.5">
          <Award className="h-4 w-4 text-cyan-400" />
          Executive Threat Summary
        </h4>
        <p className="text-xs text-muted-foreground leading-relaxed bg-zinc-950/30 p-4 border border-border/20 rounded-xl">
          {executive_summary || "No executive summary available."}
        </p>
      </div>

      {/* Behavioral Indicators */}
      {indicators.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-foreground tracking-wider uppercase flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4 text-red-400" />
            Key Behavioral Indicators
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {indicators.map((ind, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-3 rounded-lg border border-border/30 bg-zinc-950/15"
              >
                <ArrowUpRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span className="text-xs text-zinc-300 leading-normal">{ind}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
export default AIAssessmentCard;
