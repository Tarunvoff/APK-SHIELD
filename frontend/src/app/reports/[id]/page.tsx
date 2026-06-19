"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Printer, ArrowLeft, ShieldCheck, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { formatDate, formatBytes } from "@/lib/utils";

export default function ReportPreviewPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadReport = async () => {
      try {
        const { data } = await api.get(`/report/${id}?format=json`);
        setReport(data);
      } catch (err: any) {
        console.error(err);
        setError("Failed to load report data.");
      } finally {
        setLoading(false);
      }
    };
    loadReport();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-3">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
        <span className="text-xs font-semibold text-muted-foreground font-mono">
          Generating printable document layout...
        </span>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="max-w-md mx-auto mt-12 p-6 border border-red-500/20 bg-red-500/5 rounded-xl text-center space-y-4">
        <h2 className="text-sm font-bold text-red-400">Report Not Found</h2>
        <p className="text-xs text-muted-foreground leading-relaxed">
          The report could not be loaded. Ensure the analysis is completed.
        </p>
        <button
          onClick={() => router.back()}
          className="px-4 py-2 text-xs font-semibold border rounded-lg hover:bg-zinc-900 transition-colors"
        >
          Go Back
        </button>
      </div>
    );
  }

  const { apk_metadata, risk_score, ai_assessment, findings } = report;

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8 print:py-0 print:max-w-full print:text-black">
      
      {/* Control Actions (hidden on print) */}
      <div className="flex justify-between items-center print:hidden border-b border-border/20 pb-4">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </button>
        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground font-bold text-xs rounded-lg hover:bg-primary/95 transition-all shadow-[0_0_12px_rgba(6,182,212,0.2)] cursor-pointer"
        >
          <Printer className="h-4 w-4" /> Print / Save PDF
        </button>
      </div>

      {/* Main Report Document Sheet */}
      <div className="border border-border/40 bg-zinc-950/20 p-8 sm:p-12 rounded-2xl space-y-8 print:border-none print:bg-white print:p-0 print:text-zinc-900">
        
        {/* Title */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-6 border-b-2 border-primary/40 pb-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight text-glow uppercase print:text-zinc-900">
              APKShield Security Assessment
            </h1>
            <p className="text-xs text-muted-foreground font-mono print:text-zinc-500">
              ID: {id} | Generated: {formatDate(report.report_metadata.generated_at)}
            </p>
          </div>
          <div className="text-left sm:text-right font-mono text-xs">
            <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider print:text-zinc-500">
              Audit Version
            </div>
            <div className="font-bold text-foreground print:text-zinc-800">APKShield AI v1.0</div>
          </div>
        </div>

        {/* APK Info & Risk score banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-primary print:text-zinc-800">
              Package Metadata
            </h2>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-muted-foreground block print:text-zinc-500">App Name:</span>
                <span className="font-semibold">{apk_metadata.app_name || "—"}</span>
              </div>
              <div>
                <span className="text-muted-foreground block print:text-zinc-500">Package:</span>
                <span className="font-semibold break-all">{apk_metadata.package_name || "—"}</span>
              </div>
              <div>
                <span className="text-muted-foreground block print:text-zinc-500">Version:</span>
                <span className="font-semibold">{apk_metadata.version_name || "—"}</span>
              </div>
              <div>
                <span className="text-muted-foreground block print:text-zinc-500">File Size:</span>
                <span className="font-semibold">{formatBytes(apk_metadata.file_size)}</span>
              </div>
            </div>
          </div>

          <div className="border border-border/40 bg-zinc-950/40 p-4 rounded-xl flex flex-col items-center justify-center text-center print:border-zinc-350 print:bg-zinc-50">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest print:text-zinc-500">
              Overall Risk Score
            </span>
            <span className="text-4xl font-black text-primary mt-1 print:text-zinc-900">
              {Math.round(risk_score.score)}/100
            </span>
            <span className="text-[10px] font-bold text-red-400 mt-1 uppercase tracking-wider">
              {risk_score.severity}
            </span>
          </div>
        </div>

        {/* AI summary block */}
        <div className="space-y-3 pt-4 border-t border-border/10 print:border-zinc-200">
          <h2 className="text-xs font-bold uppercase tracking-wider text-primary print:text-zinc-800">
            AI Malware Threat Assessment
          </h2>
          <div className="text-xs space-y-3 bg-zinc-950/20 p-4 border border-border/20 rounded-xl print:bg-zinc-50 print:border-zinc-200">
            <div className="flex gap-4 items-center">
              <div>
                <span className="text-muted-foreground print:text-zinc-500">Family: </span>
                <span className="font-bold">{ai_assessment.malware_family || "Unknown"}</span>
              </div>
              <div>
                <span className="text-muted-foreground print:text-zinc-500">Confidence: </span>
                <span className="font-bold">{Math.round((ai_assessment.malware_confidence || 0) * 100)}%</span>
              </div>
            </div>
            <p className="text-muted-foreground leading-relaxed print:text-zinc-700">
              {ai_assessment.executive_summary}
            </p>
          </div>
        </div>

        {/* Findings register list */}
        <div className="space-y-4 pt-4 border-t border-border/10 print:border-zinc-200">
          <h2 className="text-xs font-bold uppercase tracking-wider text-primary print:text-zinc-800">
            Security Findings Register ({findings.length})
          </h2>

          <div className="border border-border/40 rounded-xl overflow-hidden print:border-zinc-300">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-zinc-950/40 border-b border-border/30 text-muted-foreground uppercase print:bg-zinc-100 print:text-zinc-700 print:border-zinc-300">
                  <th className="px-4 py-2.5 w-24">Severity</th>
                  <th className="px-4 py-2.5">Finding Details</th>
                  <th className="px-4 py-2.5 w-32">Source</th>
                  <th className="px-4 py-2.5 w-32">MITRE ID</th>
                  <th className="px-4 py-2.5 w-32">OWASP MASVS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/20 print:divide-zinc-200 text-zinc-300 print:text-zinc-800">
                {findings.length > 0 ? (
                  findings.map((f: any) => (
                    <tr key={f.id} className="print:bg-white">
                      <td className="px-4 py-3 font-bold uppercase tracking-wide">
                        <span className={
                          f.severity === "CRITICAL" || f.severity === "HIGH" ? "text-red-500" :
                          f.severity === "MEDIUM" ? "text-yellow-500" : "text-green-500"
                        }>
                          {f.severity}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-foreground print:text-zinc-900">{f.finding}</div>
                        <div className="text-muted-foreground text-[11px] mt-0.5 leading-relaxed print:text-zinc-500">
                          {f.description}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[10px] text-zinc-400 capitalize print:text-zinc-600">
                        {f.source}
                      </td>
                      <td className="px-4 py-3 font-mono text-[10px] text-zinc-400 print:text-zinc-600">
                        {f.mitre_id || "—"}
                      </td>
                      <td className="px-4 py-3 font-semibold text-cyan-400 print:text-cyan-800">
                        {f.owasp_category || "—"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground font-mono">
                      No vulnerability findings recorded.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer notice */}
        <div className="text-center text-[10px] font-mono text-muted-foreground pt-8 border-t border-border/10 print:text-zinc-500 print:border-zinc-200">
          Report generated securely by APKShield AI Security Agent. Confidential audit trace.
        </div>
      </div>
    </div>
  );
}
