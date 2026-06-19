import React from "react";
import { ShieldAlert, ShieldCheck, Heart, AlertCircle, Link2, ExternalLink } from "lucide-react";
import { type ThreatIntel } from "@/types";

interface VirusTotalCardProps {
  data: ThreatIntel | null;
  loading?: boolean;
}

export function VirusTotalCard({ data, loading }: VirusTotalCardProps) {
  if (loading) {
    return (
      <div className="border border-border/40 bg-card/20 rounded-xl p-5 space-y-4 animate-pulse">
        <div className="h-6 w-48 bg-zinc-800 rounded"></div>
        <div className="h-20 bg-zinc-800 rounded"></div>
      </div>
    );
  }

  if (!data || data.skipped) {
    return (
      <div className="border border-yellow-500/20 bg-yellow-500/5 rounded-xl p-5 flex items-start gap-3.5">
        <AlertCircle className="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-yellow-500">Threat Intel Skipped</h3>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
            VirusTotal scanning was not run. Verify your <code>VIRUSTOTAL_API_KEY</code> environment configuration.
          </p>
        </div>
      </div>
    );
  }

  const { known_malware, detection_ratio, malware_names, reputation_score, community_votes, vt_link } = data;

  // Compute malicious percentage for color mapping
  let percent = 0;
  if (detection_ratio) {
    const [mal, tot] = detection_ratio.split("/").map(Number);
    if (tot > 0) percent = (mal / tot) * 100;
  }

  const isHighRisk = percent >= 20 || known_malware;

  return (
    <div className={`border rounded-xl p-5 bg-card/20 backdrop-blur-sm shadow-sm ${
      isHighRisk ? "border-red-500/20 bg-red-500/5" : "border-border/40"
    }`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${isHighRisk ? "bg-red-500/10 text-red-400" : "bg-green-500/10 text-green-400"}`}>
            {isHighRisk ? <ShieldAlert className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight">VirusTotal Threat Intelligence</h3>
            <p className="text-xs text-muted-foreground mt-0.5">SHA256 Hash Reputation Check</p>
          </div>
        </div>

        {vt_link && (
          <a
            href={vt_link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline group cursor-pointer"
          >
            VT Report <ExternalLink className="h-3 w-3 opacity-60 group-hover:opacity-100 transition-opacity" />
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5 pt-4 border-t border-border/20">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Detection Ratio</span>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-2xl font-black ${isHighRisk ? "text-red-400" : "text-green-400"}`}>
              {detection_ratio || "0/0"}
            </span>
            <span className="text-xs text-muted-foreground">engines flagged</span>
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Reputation Score</span>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-2xl font-black ${reputation_score !== undefined && reputation_score < 0 ? "text-red-400" : "text-zinc-400"}`}>
              {reputation_score !== undefined ? reputation_score : "—"}
            </span>
            <span className="text-xs text-muted-foreground">community score</span>
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Community Consensus</span>
          <div className="flex gap-4 items-center h-8">
            {community_votes && (
              <>
                <div className="flex items-center gap-1.5 text-xs text-green-400 font-semibold">
                  <Heart className="h-3.5 w-3.5 fill-current" /> {community_votes.harmless}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-red-400 font-semibold">
                  <ShieldAlert className="h-3.5 w-3.5 fill-current" /> {community_votes.malicious}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {malware_names && malware_names.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border/20">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">
            Identified Malware Signatures
          </span>
          <div className="flex flex-wrap gap-1.5">
            {malware_names.map((name, idx) => (
              <span
                key={idx}
                className="inline-flex px-2 py-0.5 rounded text-[10px] font-mono bg-red-500/10 text-red-300 border border-red-500/20"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
export default VirusTotalCard;
