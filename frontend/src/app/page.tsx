"use client";

import React from "react";
import Link from "next/link";
import { Shield, ShieldAlert, Award, FileSearch, ArrowRight, Loader2, Sparkles, Upload } from "lucide-react";
import { useDashboard } from "@/hooks/useDashboard";
import { ThreatDistributionChart } from "@/components/charts/ThreatDistributionChart";
import { TopViolationsChart } from "@/components/charts/TopViolationsChart";
import { RecentAnalysesChart } from "@/components/charts/RecentAnalysesChart";
import { ThreatSeverityBadge } from "@/components/ThreatSeverityBadge";
import { MalwareFamilyBadge } from "@/components/MalwareFamilyBadge";
import { formatDate } from "@/lib/utils";

export default function DashboardPage() {
  const { stats, loading, error, refresh } = useDashboard();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
        <span className="text-xs font-semibold text-muted-foreground font-mono">
          Loading platform intelligence...
        </span>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="border border-red-500/20 bg-red-500/5 rounded-xl p-6 flex flex-col items-center text-center gap-3">
        <ShieldAlert className="h-8 w-8 text-red-500" />
        <div>
          <h3 className="text-sm font-bold text-red-400">Dashboard Intelligence Offline</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-md leading-relaxed">
            {error || "Failed to load dashboard metrics. Verify backend database connectivity."}
          </p>
        </div>
        <button
          onClick={refresh}
          className="mt-2 px-4 py-2 text-xs font-bold bg-zinc-800 border hover:bg-zinc-700 text-foreground rounded-lg transition-colors cursor-pointer"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  // Map database trends/distributions to charts
  const threatDist = (stats.malware_family_distribution || []).map((item) => ({
    name: item.family,
    value: item.count,
  }));

  const owaspDist = (stats.severity_distribution || []).map((item) => ({
    category: item.severity,
    count: item.count,
  }));

  const trendData = (stats.analysis_trend || []).map((item) => ({
    date: item.date || "",
    score: item.avg_score || 0,
    app_name: "Average Score",
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border/20 pb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-glow">
            Security Dashboard
          </h1>
          <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
            AI-assisted platform evaluating mobile application packages (APKs) for banking fraud and vulnerabilities.
          </p>
        </div>

        <Link
          href="/upload"
          className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/95 transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.45)] cursor-pointer self-start md:self-center"
        >
          <Upload className="h-4 w-4" />
          Upload New APK
        </Link>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Uploads */}
        <div className="border border-border/40 bg-card/20 rounded-xl p-5 relative overflow-hidden">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
            Total APKs Evaluated
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black tracking-tight">{stats.summary.total_analyses}</span>
            <span className="text-xs text-zinc-500 font-mono">packages</span>
          </div>
          <FileSearch className="absolute right-4 bottom-4 h-12 w-12 text-zinc-800/40 pointer-events-none" />
        </div>

        {/* Avg Risk Score */}
        <div className="border border-border/40 bg-card/20 rounded-xl p-5 relative overflow-hidden">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
            Average Risk Score
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className={`text-3xl font-black tracking-tight ${
              stats.summary.average_risk_score >= 60 ? "text-orange-400" : "text-green-400"
            }`}>
              {Math.round(stats.summary.average_risk_score || 0)}
            </span>
            <span className="text-xs text-zinc-500 font-mono">/ 100</span>
          </div>
          <Shield className="absolute right-4 bottom-4 h-12 w-12 text-zinc-800/40 pointer-events-none" />
        </div>

        {/* High Risk Count */}
        <div className="border border-border/40 bg-card/20 rounded-xl p-5 relative overflow-hidden">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
            High / Severe Threat Alerts
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black tracking-tight text-red-400">
              {stats.summary.high_risk_count}
            </span>
            <span className="text-xs text-zinc-500 font-mono">flagged</span>
          </div>
          <ShieldAlert className="absolute right-4 bottom-4 h-12 w-12 text-red-950/20 pointer-events-none" />
        </div>

        {/* Completed Pipelines */}
        <div className="border border-border/40 bg-card/20 rounded-xl p-5 relative overflow-hidden">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
            Completed Analysis Jobs
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black tracking-tight text-zinc-200">
              {stats.summary.completed_analyses}
            </span>
            <span className="text-xs text-zinc-500 font-mono">completed</span>
          </div>
          <Award className="absolute right-4 bottom-4 h-12 w-12 text-zinc-800/40 pointer-events-none" />
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Trend Line Chart */}
        <div className="border border-border/40 bg-card/20 rounded-xl p-5 lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-sm font-bold tracking-tight">Risk Score Evaluation History</h3>
            <p className="text-xs text-muted-foreground mt-0.5 font-mono">Timeline trace of platform risk scores</p>
          </div>
          <RecentAnalysesChart data={trendData} />
        </div>

        {/* Category distribution Pie Chart */}
        <div className="border border-border/40 bg-card/20 rounded-xl p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold tracking-tight">Findings Category Mix</h3>
            <p className="text-xs text-muted-foreground mt-0.5 font-mono">Total vulnerabilities grouped by category</p>
          </div>
          <ThreatDistributionChart data={threatDist} />
        </div>

        {/* OWASP violations Bar Chart */}
        <div className="border border-border/40 bg-card/20 rounded-xl p-5 lg:col-span-3 space-y-4">
          <div>
            <h3 className="text-sm font-bold tracking-tight">Top OWASP MASVS Violations</h3>
            <p className="text-xs text-muted-foreground mt-0.5 font-mono">Violated MASVS-2024 category metrics</p>
          </div>
          <TopViolationsChart data={owaspDist} />
        </div>
      </div>

      {/* Recent Analysis list */}
      <div className="border border-border/40 bg-card/20 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold tracking-tight">Recent Threat Evaluations</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Most recent APK uploads and analysis results</p>
          </div>
        </div>

        <div className="border border-border/30 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-950/40 border-b border-border/30 text-xs font-semibold text-muted-foreground uppercase">
                  <th className="px-4 py-3">APK Filename</th>
                  <th className="px-4 py-3">Package / ID</th>
                  <th className="px-4 py-3 w-40">Malware Family</th>
                  <th className="px-4 py-3 w-28">Risk Score</th>
                  <th className="px-4 py-3 w-28">Severity</th>
                  <th className="px-4 py-3 w-40">Completed At</th>
                  <th className="w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/20 text-xs text-zinc-300">
                {stats.recent_analyses.length > 0 ? (
                  stats.recent_analyses.map((analysis) => (
                    <tr key={analysis.analysis_id} className="hover:bg-zinc-900/20 transition-colors group">
                      <td className="px-4 py-3.5 truncate max-w-[220px]">
                        <div className="font-semibold text-foreground truncate">
                          {analysis.app_name || analysis.filename}
                        </div>
                        {analysis.app_name && (
                          <div className="text-[10px] text-muted-foreground truncate font-mono">
                            {analysis.filename}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 truncate max-w-[180px]">
                        <div className="font-mono text-[10px] text-zinc-300 truncate">
                          {analysis.package_name || "—"}
                        </div>
                        <div className="text-[9px] text-muted-foreground font-mono">
                          ID: {analysis.analysis_id.substring(0, 8)}...
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {analysis.status === "completed" ? (
                          <MalwareFamilyBadge family={analysis.malware_family || "Unknown"} />
                        ) : (
                          <span className="text-[10px] px-2 py-0.5 rounded border bg-zinc-900 text-muted-foreground font-semibold animate-pulse">
                            {analysis.status}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-bold font-mono text-zinc-200">
                        {analysis.risk_score !== undefined && analysis.risk_score !== null ? `${Math.round(analysis.risk_score)}/100` : "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        {analysis.risk_severity ? (
                          <ThreatSeverityBadge severity={analysis.risk_severity} />
                        ) : (
                          <span className="text-muted-foreground/30">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-zinc-400 font-mono text-[10px]">
                        {formatDate(analysis.created_at)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/analysis/${analysis.analysis_id}`}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer group"
                        >
                          View Trace <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground font-mono">
                      No analyses found. Upload an APK file to begin auditing.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
