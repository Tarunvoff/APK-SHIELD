import React from "react";
import { Sparkles, ShieldAlert, Award, ArrowUpRight, Shield, AlertTriangle, CheckCircle, Zap, Link } from "lucide-react";
import { MalwareFamilyBadge } from "./MalwareFamilyBadge";
import type { AIAssessment, BankingFraudBreakdown, RecommendedAction } from "@/types";

interface AIAssessmentCardProps {
  assessment: {
    malware_family?: string | null;
    malware_sub_family?: string | null;
    malware_confidence?: number | null;
    executive_summary?: string | null;
    full_assessment?: AIAssessment | null;
  } | null;
  bankingFraudBreakdown?: BankingFraudBreakdown | null;
  loading?: boolean;
}

// ─── Banking Fraud Summary Card ───────────────────────────────────────────────

function priorityColor(p: string) {
  switch (p) {
    case "IMMEDIATE":   return "text-red-400 border-red-500/30 bg-red-500/5";
    case "SHORT_TERM":  return "text-yellow-400 border-yellow-500/30 bg-yellow-500/5";
    default:            return "text-blue-400 border-blue-500/30 bg-blue-500/5";
  }
}

function bandColor(band: string) {
  switch (band?.toUpperCase()) {
    case "CRITICAL": return { text: "text-red-400",    bg: "bg-red-500/10 border-red-500/30" };
    case "HIGH":     return { text: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/30" };
    case "MEDIUM":   return { text: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/30" };
    default:         return { text: "text-green-400",  bg: "bg-green-500/10 border-green-500/30" };
  }
}

function BankingFraudSummaryCard({ breakdown }: { breakdown: BankingFraudBreakdown }) {
  const theme = bandColor(breakdown.severity_band);
  return (
    <div className="border border-border/40 bg-gradient-to-br from-card/20 to-primary/3 rounded-xl p-5 space-y-4 mb-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="bg-primary/10 p-1.5 rounded-lg">
            <Shield className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight">Banking Fraud Risk Assessment</h3>
            <p className="text-[10px] text-muted-foreground mt-0.5">Phase 2 Multi-Agent AI Analysis</p>
          </div>
        </div>

        {/* Score badge */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest block">
              Fraud Risk Score
            </span>
            <span className="text-3xl font-black tracking-tighter text-primary">
              {breakdown.banking_fraud_risk_score}
            </span>
          </div>
          <div className={`px-3 py-1.5 rounded-lg border text-xs font-bold uppercase tracking-wider ${theme.bg} ${theme.text}`}>
            {breakdown.severity_band}
            {breakdown.severity_label && (
              <span className="block text-[9px] font-normal mt-0.5 lowercase tracking-normal">
                {breakdown.severity_label}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Executive summary */}
      {breakdown.executive_summary && (
        <div className="bg-zinc-950/30 border border-border/20 rounded-lg p-4">
          <p className="text-xs text-zinc-300 leading-relaxed">{breakdown.executive_summary}</p>
        </div>
      )}

      {/* Recommended actions */}
      {breakdown.recommended_actions?.length > 0 && (
        <div className="space-y-2">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
            Recommended Actions
          </span>
          <div className="space-y-1.5">
            {breakdown.recommended_actions.slice(0, 4).map((action: RecommendedAction, i: number) => (
              <div key={i} className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-[11px] ${priorityColor(action.priority)}`}>
                <span className="font-bold uppercase text-[9px] shrink-0 mt-0.5 leading-tight">
                  {action.priority.replace("_", " ")}
                </span>
                <span className="text-zinc-300 flex-1 leading-relaxed">{action.action}</span>
                <span className="text-[9px] font-mono text-zinc-500 shrink-0 mt-0.5">{action.owner}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom row: alerts */}
      <div className="flex flex-wrap gap-3 pt-1">
        {/* Customer alert badge */}
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
          breakdown.customer_alert_warranted
            ? "bg-yellow-500/10 border-yellow-500/30 text-yellow-400"
            : "bg-zinc-800/30 border-border/20 text-zinc-500"
        }`}>
          {breakdown.customer_alert_warranted ? (
            <AlertTriangle className="h-3.5 w-3.5" />
          ) : (
            <CheckCircle className="h-3.5 w-3.5" />
          )}
          Customer Alert {breakdown.customer_alert_warranted ? "Warranted" : "Not Required"}
        </div>

        {/* C2 indicators count */}
        {breakdown.c2_indicators_to_block?.length > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-red-500/10 border-red-500/30 text-red-400 text-xs font-semibold">
            <Link className="h-3.5 w-3.5" />
            {breakdown.c2_indicators_to_block.length} C2 Indicator{breakdown.c2_indicators_to_block.length !== 1 ? "s" : ""} to Block
          </div>
        )}
      </div>

      {/* C2 indicators list */}
      {breakdown.c2_indicators_to_block?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {breakdown.c2_indicators_to_block.map((ioc, i) => (
            <span key={i} className="px-2 py-0.5 rounded font-mono text-[10px] bg-red-500/10 text-red-300 border border-red-500/20">
              {ioc}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function AIAssessmentCard({ assessment, bankingFraudBreakdown, loading }: AIAssessmentCardProps) {
  if (loading) {
    return (
      <div className="border border-border/40 bg-card/20 rounded-xl p-6 space-y-4 animate-pulse">
        <div className="h-6 w-1/3 bg-zinc-800 rounded"></div>
        <div className="h-32 bg-zinc-800 rounded"></div>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {/* Phase 2 Banking Fraud Summary Card — shown only if score is available */}
      {bankingFraudBreakdown && bankingFraudBreakdown.banking_fraud_risk_score != null && !bankingFraudBreakdown.parse_error && (
        <BankingFraudSummaryCard breakdown={bankingFraudBreakdown} />
      )}

      {/* Phase 1 AI Assessment */}
      {!assessment ? (
        <div className="border border-dashed border-border/40 bg-card/10 rounded-xl p-8 text-center text-muted-foreground font-mono text-xs">
          AI assessment details not available. Run pipeline to trigger analysis.
        </div>
      ) : (
        <div className="border border-border/40 bg-card/15 backdrop-blur-sm rounded-xl p-6 space-y-6">
          {/* Top Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/20">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <Sparkles className="h-5 w-5 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold tracking-tight">AI Malware Analyst Brain</h3>
                <p className="text-xs text-muted-foreground mt-0.5">AI Analyst assessment</p>
              </div>
            </div>

            {/* Malware family tag */}
            {assessment.malware_family && (
              <div className="flex items-center gap-3 self-start sm:self-center">
                <div className="text-right">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
                    Primary Classification
                  </span>
                  {assessment.malware_sub_family && (
                    <span className="text-[11px] text-zinc-400 font-mono">
                      Variant: {assessment.malware_sub_family}
                    </span>
                  )}
                </div>
                <MalwareFamilyBadge family={assessment.malware_family} />
              </div>
            )}
          </div>

          {/* Confidence Indicator & Alternatives */}
          {(() => {
            const indicators: string[] = assessment.full_assessment?.malware_family?.behavioral_indicators || [];
            const alternativeFamilies: string[] = assessment.full_assessment?.malware_family?.alternative_families || [];
            const confidencePercent = Math.round((assessment.malware_confidence || 0) * 100);
            return (
              <>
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
                    {assessment.executive_summary || "No executive summary available."}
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
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}

export default AIAssessmentCard;
