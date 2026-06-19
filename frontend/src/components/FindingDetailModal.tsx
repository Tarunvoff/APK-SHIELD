import React, { useState, useEffect } from "react";
import { X, Loader2, Sparkles, AlertTriangle, ShieldCheck, HelpCircle } from "lucide-react";
import { explainFinding } from "@/lib/api";
import { ThreatSeverityBadge } from "./ThreatSeverityBadge";
import { MitreBadge } from "./MitreBadge";
import type { Finding, CopilotExplanation } from "@/types";

interface FindingDetailModalProps {
  finding: Finding | null;
  isOpen: boolean;
  onClose: () => void;
}

export function FindingDetailModal({ finding, isOpen, onClose }: FindingDetailModalProps) {
  const [explanation, setExplanation] = useState<CopilotExplanation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!finding || !isOpen) {
      setExplanation(null);
      return;
    }

    const loadExplanation = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await explainFinding(finding.id);
        setExplanation(data);
      } catch (err: any) {
        console.error(err);
        setError("Failed to fetch AI explanation. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadExplanation();
  }, [finding, isOpen]);

  if (!isOpen || !finding) return null;

  // Simple, elegant Markdown to HTML renderer for clean UI styling
  const renderMarkdown = (text?: string) => {
    if (!text) return null;
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      if (line.startsWith("### ")) {
        return (
          <h4 key={idx} className="text-sm font-bold text-primary tracking-wider uppercase mt-4 mb-2">
            {line.replace("### ", "")}
          </h4>
        );
      }
      if (line.startsWith("## ")) {
        return (
          <h3 key={idx} className="text-base font-bold text-foreground border-b border-border/40 pb-1 mt-5 mb-3">
            {line.replace("## ", "")}
          </h3>
        );
      }
      if (line.startsWith("# ")) {
        return (
          <h2 key={idx} className="text-lg font-black text-glow tracking-tight mt-6 mb-4">
            {line.replace("# ", "")}
          </h2>
        );
      }
      if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
        return (
          <li key={idx} className="text-xs text-muted-foreground list-disc ml-5 mb-1 leading-relaxed">
            {line.trim().substring(2)}
          </li>
        );
      }
      if (/^\d+\.\s/.test(line.trim())) {
        return (
          <li key={idx} className="text-xs text-muted-foreground list-decimal ml-5 mb-1 leading-relaxed">
            {line.trim().replace(/^\d+\.\s/, "")}
          </li>
        );
      }
      if (!line.trim()) {
        return <div key={idx} className="h-2" />;
      }
      return (
        <p key={idx} className="text-xs text-muted-foreground leading-relaxed mb-2">
          {line}
        </p>
      );
    });
  };

  // Render structured explanation from the CopilotExplanation object
  const renderExplanation = (exp: CopilotExplanation) => {
    const e = exp.explanation;
    return (
      <div className="space-y-5">
        {/* Plain English */}
        <div>
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1.5">Plain English</span>
          <p className="text-xs text-zinc-300 leading-relaxed">{e.plain_english}</p>
        </div>

        {/* Why Dangerous */}
        <div>
          <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest block mb-1.5">Why It's Dangerous</span>
          <p className="text-xs text-zinc-300 leading-relaxed">{e.why_dangerous}</p>
        </div>

        {/* Attack Chain */}
        {e.attack_chain && (
          <div>
            <span className="text-[10px] font-bold text-orange-400 uppercase tracking-widest block mb-1.5">Attack Chain</span>
            <p className="text-xs text-zinc-300 leading-relaxed">{e.attack_chain}</p>
          </div>
        )}

        {/* Real World Examples */}
        {e.real_world_examples?.length > 0 && (
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">Real-World Malware</span>
            <div className="space-y-2">
              {e.real_world_examples.map((ex, i) => (
                <div key={i} className="p-2.5 bg-zinc-950/30 border border-border/20 rounded-lg">
                  <span className="text-[11px] font-bold text-primary block">{ex.malware_name}</span>
                  <span className="text-[11px] text-zinc-400 leading-relaxed">{ex.description}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MITRE Detail */}
        {e.mitre_detail && (
          <div>
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest block mb-1.5">
              MITRE ATT&CK — {e.mitre_detail.technique_id}
            </span>
            <p className="text-xs text-zinc-300 leading-relaxed">{e.mitre_detail.description}</p>
          </div>
        )}

        {/* Developer Remediation */}
        {e.remediation_developer?.length > 0 && (
          <div>
            <span className="text-[10px] font-bold text-green-400 uppercase tracking-widest block mb-1.5">Developer Remediation</span>
            <ul className="space-y-1">
              {e.remediation_developer.map((r, i) => (
                <li key={i} className="text-xs text-zinc-300 list-disc ml-4 leading-relaxed">{r}</li>
              ))}
            </ul>
          </div>
        )}

        {/* SOC Remediation */}
        {e.remediation_soc?.length > 0 && (
          <div>
            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest block mb-1.5">SOC Analyst Actions</span>
            <ul className="space-y-1">
              {e.remediation_soc.map((r, i) => (
                <li key={i} className="text-xs text-zinc-300 list-disc ml-4 leading-relaxed">{r}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
      <div className="w-full max-w-3xl max-h-[85vh] flex flex-col bg-card/90 border border-border/80 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/40 bg-zinc-950/20">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-1.5 rounded-lg text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground leading-tight">Gemini AI Finding Explainer</h2>
              <p className="text-[10px] text-muted-foreground font-mono">MITRE ATT&CK &amp; MASVS Tagger</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-zinc-800 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Finding Core Info */}
          <div className="border border-border/40 bg-zinc-950/30 p-4 rounded-xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <ThreatSeverityBadge severity={finding.severity} />
              <span className="text-[10px] px-2 py-0.5 rounded border border-border/60 bg-zinc-900 font-mono text-muted-foreground uppercase">
                Source: {finding.source}
              </span>
              <MitreBadge mitreId={finding.mitre_id} technique={finding.mitre_technique} />
              {finding.owasp_category && (
                <span className="text-[10px] px-2 py-0.5 rounded border border-cyan-500/20 bg-cyan-950/10 text-cyan-400 font-semibold uppercase">
                  {finding.owasp_category}
                </span>
              )}
            </div>

            <h3 className="text-base font-bold text-foreground">{finding.finding}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">{finding.description}</p>

            {finding.evidence && (
              <div className="pt-2">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1">
                  Evidence Tracer
                </span>
                <pre className="text-[11px] font-mono p-3 bg-zinc-950 border border-border/20 rounded-lg overflow-x-auto text-zinc-300">
                  {finding.evidence}
                </pre>
              </div>
            )}

            {(finding.file_path || finding.line_number) && (
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-500 mt-1">
                <span className="font-semibold text-zinc-400">Location:</span>
                <span className="truncate max-w-sm">{finding.file_path || "Unknown path"}</span>
                {finding.line_number && <span>:L{finding.line_number}</span>}
              </div>
            )}
          </div>

          {/* AI Copilot Explanation */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-primary tracking-wider uppercase">
              <Sparkles className="h-4 w-4 animate-pulse text-cyan-400" />
              AI Copilot Deep Dive Explanation
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 border border-dashed border-border/40 rounded-xl bg-zinc-950/10 gap-3">
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
                <span className="text-xs font-semibold text-muted-foreground font-mono">
                  Gemini is analyzing threat patterns...
                </span>
              </div>
            ) : error ? (
              <div className="flex items-center gap-3 p-4 border border-red-500/20 bg-red-500/5 text-red-400 rounded-xl text-xs">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                {error}
              </div>
            ) : explanation ? (
              <div className="border border-border/40 bg-zinc-950/20 p-5 rounded-xl text-left">
                {renderExplanation(explanation)}
              </div>
            ) : (
              <div className="flex items-center gap-2 p-4 border border-zinc-800 rounded-xl text-xs text-muted-foreground">
                <HelpCircle className="h-4 w-4" />
                No explanation details available.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border/40 bg-zinc-950/20 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold rounded-lg border border-border hover:bg-zinc-800 text-foreground transition-colors cursor-pointer"
          >
            Close Analyst View
          </button>
        </div>
      </div>
    </div>
  );
}
export default FindingDetailModal;
