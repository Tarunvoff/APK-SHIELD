"use client";

import React, { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Network,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  Loader2,
  Terminal,
  Globe,
  ChevronDown,
  ChevronRight,
  Zap,
  Link,
  MessageSquareWarning,
} from "lucide-react";
import { runPhase2AI, getAnalysis } from "@/lib/api";
import type {
  AnalysisDetail,
  AttackPhase,
  RuntimeFinding,
  NetworkEvent,
  BankingFraudBreakdown,
  FactorScore,
  RecommendedAction,
} from "@/types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function severityColor(s: string) {
  switch (s?.toUpperCase()) {
    case "CRITICAL": return "text-red-400 bg-red-500/10 border-red-500/30";
    case "HIGH":     return "text-red-400 bg-red-500/10 border-red-500/30";
    case "MEDIUM":   return "text-yellow-400 bg-yellow-500/10 border-yellow-500/30";
    case "LOW":      return "text-green-400 bg-green-500/10 border-green-500/30";
    default:         return "text-zinc-400 bg-zinc-500/10 border-zinc-500/30";
  }
}

function bandColor(band: string) {
  switch (band?.toUpperCase()) {
    case "CRITICAL": return { bar: "#ef4444", text: "text-red-400", bg: "bg-red-500/10 border-red-500/30", stroke: "#ef4444", glow: "rgba(239,68,68,0.3)" };
    case "HIGH":     return { bar: "#f97316", text: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/30", stroke: "#f97316", glow: "rgba(249,115,22,0.3)" };
    case "MEDIUM":   return { bar: "#eab308", text: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/30", stroke: "#eab308", glow: "rgba(234,179,8,0.3)" };
    default:         return { bar: "#22c55e", text: "text-green-400", bg: "bg-green-500/10 border-green-500/30", stroke: "#22c55e", glow: "rgba(34,197,94,0.3)" };
  }
}

function scoreBarColor(score: number) {
  if (score >= 80) return "bg-red-500";
  if (score >= 60) return "bg-orange-500";
  if (score >= 35) return "bg-yellow-500";
  return "bg-green-500";
}

function evidenceBadge(source: string) {
  switch (source?.toLowerCase()) {
    case "runtime": return "bg-purple-500/20 text-purple-300 border border-purple-500/30";
    case "network": return "bg-blue-500/20 text-blue-300 border border-blue-500/30";
    default:        return "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30";
  }
}

function priorityColor(p: string) {
  switch (p) {
    case "IMMEDIATE":   return "text-red-400";
    case "SHORT_TERM":  return "text-yellow-400";
    default:            return "text-blue-400";
  }
}

function fmtTime(ts: string) {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  } catch { return ts; }
}

function fmtArgs(args: Record<string, unknown>): string {
  const entries = Object.entries(args);
  if (!entries.length) return "—";
  return entries
    .slice(0, 3)
    .map(([k, v]) => `${k}: ${String(v).slice(0, 40)}`)
    .join(" • ");
}

// ─── Section A: Banking Fraud Risk Score Panel ────────────────────────────────

interface ScorePanelProps {
  score: number;
  breakdown: BankingFraudBreakdown;
}

const FACTOR_KEYS: Array<{ key: keyof BankingFraudBreakdown["factor_scores"]; label: string }> = [
  { key: "interception_capability",   label: "Interception Capability" },
  { key: "impersonation_capability",  label: "Impersonation Capability" },
  { key: "evasion_and_persistence",   label: "Evasion & Persistence" },
  { key: "exfiltration_capability",   label: "Exfiltration Capability" },
  { key: "threat_intel_corroboration", label: "Threat Intel Corroboration" },
];

function ScoreGauge({ score, band }: { score: number; band: string }) {
  const radius = 72;
  const sw = 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const theme = bandColor(band);
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-44 h-44 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
          <circle cx="80" cy="80" r={radius} className="stroke-zinc-800" strokeWidth={sw} fill="transparent" />
          <motion.circle
            cx="80" cy="80" r={radius}
            stroke={theme.stroke}
            strokeWidth={sw}
            fill="transparent"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.4, ease: "easeOut" }}
            style={{ filter: `drop-shadow(0 0 10px ${theme.glow})`, strokeLinecap: "round" }}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className={`text-5xl font-black tracking-tighter ${theme.text}`} style={{ textShadow: `0 0 12px ${theme.glow}` }}>{score}</span>
          <span className="text-[9px] font-bold tracking-widest text-muted-foreground uppercase mt-0.5">FRAUD RISK</span>
        </div>
      </div>
    </div>
  );
}

function FactorBar({ label, factor }: { label: string; factor: FactorScore }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="space-y-1.5">
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center justify-between text-left group"
      >
        <span className="text-xs text-zinc-300 font-medium">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-zinc-200">{factor.score}</span>
          {expanded ? <ChevronDown className="h-3 w-3 text-zinc-500" /> : <ChevronRight className="h-3 w-3 text-zinc-500" />}
        </div>
      </button>
      <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${scoreBarColor(factor.score)}`}
          initial={{ width: 0 }}
          animate={{ width: `${factor.score}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-1 pb-2 text-[11px] text-zinc-400 leading-relaxed bg-zinc-950/30 rounded-lg p-3 border border-border/20 space-y-2">
              <p>{factor.rationale}</p>
              {factor.key_evidence.length > 0 && (
                <ul className="space-y-1">
                  {factor.key_evidence.map((e, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-primary mt-0.5">›</span>
                      <span>{e}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Interactive SVG Fraud Capability Graph ───────────────────────────────────

interface FraudGraphProps {
  breakdown: BankingFraudBreakdown;
}

function FraudCapabilityGraph({ breakdown }: FraudGraphProps) {
  const [activeNode, setActiveNode] = useState<string | null>(null);

  const nodes = [
    { id: "interception", label: "Interception", val: breakdown.factor_scores.interception_capability.score, desc: breakdown.factor_scores.interception_capability.rationale, x: 120, y: 70, color: "#ef4444" },
    { id: "impersonation", label: "Impersonation", val: breakdown.factor_scores.impersonation_capability.score, desc: breakdown.factor_scores.impersonation_capability.rationale, x: 480, y: 70, color: "#f97316" },
    { id: "evasion", label: "Evasion & Persistence", val: breakdown.factor_scores.evasion_and_persistence.score, desc: breakdown.factor_scores.evasion_and_persistence.rationale, x: 80, y: 250, color: "#eab308" },
    { id: "exfiltration", label: "Exfiltration", val: breakdown.factor_scores.exfiltration_capability.score, desc: breakdown.factor_scores.exfiltration_capability.rationale, x: 520, y: 250, color: "#a855f7" },
    { id: "intel", label: "Threat Intel", val: breakdown.factor_scores.threat_intel_corroboration.score, desc: breakdown.factor_scores.threat_intel_corroboration.rationale, x: 300, y: 290, color: "#06b6d4" },
  ];

  const centerX = 300;
  const centerY = 160;

  return (
    <div className="border border-border/40 bg-gradient-to-br from-card/30 to-background/30 shadow-[0_4px_24px_rgba(0,0,0,0.4)] rounded-xl p-5 space-y-4">
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Interactive Fraud Capability Graph</h4>
        <p className="text-[10px] text-muted-foreground mt-0.5">Hover or tap nodes to inspect risk evidence mappings.</p>
      </div>

      <div className="relative w-full overflow-x-auto bg-black/20 rounded-lg border border-border/10 py-4">
        <svg className="mx-auto block min-w-[600px] h-[340px]" viewBox="0 0 600 340">
          <defs>
            <filter id="glow-svg" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <pattern id="cyber-grid-pattern" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(0, 212, 255, 0.03)" strokeWidth="0.5"/>
            </pattern>
          </defs>

          {/* Grid Background */}
          <rect width="100%" height="100%" fill="url(#cyber-grid-pattern)" />

          {/* Connectors / Edges with pulsing animations */}
          <g strokeWidth="2" strokeLinecap="round">
            {nodes.map((node) => {
              const isActive = activeNode === node.id;
              return (
                <g key={`edge-${node.id}`}>
                  {/* Background path line */}
                  <line
                    x1={centerX}
                    y1={centerY}
                    x2={node.x}
                    y2={node.y}
                    stroke={node.color}
                    strokeOpacity={isActive ? 0.8 : 0.25}
                    className="transition-all duration-300"
                  />
                  {/* Glowing pulsing dot path */}
                  {node.val > 0 && (
                    <motion.circle
                      cx={centerX}
                      cy={centerY}
                      r="3"
                      fill={node.color}
                      initial={{ cx: centerX, cy: centerY }}
                      animate={{
                        cx: [centerX, node.x],
                        cy: [centerY, node.y],
                      }}
                      transition={{
                        duration: 2.2,
                        repeat: Infinity,
                        ease: "linear",
                        delay: Math.random() * 2,
                      }}
                      style={{ filter: "url(#glow-svg)" }}
                    />
                  )}
                </g>
              );
            })}
          </g>

          {/* Central target APK node */}
          <g transform={`translate(${centerX - 24}, ${centerY - 24})`} className="cursor-pointer">
            {/* Glowing cyan pulse ring */}
            <motion.circle
              cx="24"
              cy="24"
              r="28"
              fill="transparent"
              stroke="#00d4ff"
              strokeWidth="1.5"
              strokeOpacity="0.6"
              animate={{
                r: [24, 38],
                opacity: [0.8, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
            <circle cx="24" cy="24" r="24" fill="#09090b" stroke="#00d4ff" strokeWidth="2" style={{ filter: "drop-shadow(0 0 6px rgba(0, 212, 255, 0.4))" }} />
            <foreignObject x="12" y="12" width="24" height="24">
              <Shield className="h-6 w-6 text-primary" />
            </foreignObject>
            <text x="24" y="60" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold" letterSpacing="0.05em">TARGET APK</text>
          </g>

          {/* Capability outer nodes */}
          {nodes.map((node) => {
            const isActive = activeNode === node.id;
            
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onMouseEnter={() => setActiveNode(node.id)}
                onMouseLeave={() => setActiveNode(null)}
                className="cursor-pointer group"
              >
                <circle
                  cx="0"
                  cy="0"
                  r={isActive ? 22 : 18}
                  fill="#09090b"
                  stroke={node.color}
                  strokeWidth="2"
                  className="transition-all duration-300"
                  style={isActive ? { filter: `drop-shadow(0 0 8px ${node.color}80)` } : {}}
                />
                
                {/* Score value inside the node */}
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  fill="#fff"
                  fontSize="10"
                  fontWeight="black"
                >
                  {node.val}
                </text>

                {/* Outer label */}
                <text
                  x="0"
                  y={node.y > centerY ? 32 : -26}
                  textAnchor="middle"
                  fill={isActive ? "#fff" : "#a1a1aa"}
                  fontSize="9"
                  fontWeight="bold"
                  className="transition-colors duration-200"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Tooltip Overlay */}
        <AnimatePresence>
          {activeNode && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-4 left-4 right-4 p-3 rounded-lg border border-border bg-zinc-950/95 backdrop-blur-sm shadow-xl flex items-start gap-2.5 z-20 pointer-events-none"
            >
              <div
                className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                style={{ backgroundColor: nodes.find((n) => n.id === activeNode)?.color }}
              />
              <div className="space-y-1">
                <h5 className="text-[11px] font-bold text-foreground uppercase tracking-wider">
                  {nodes.find((n) => n.id === activeNode)?.label} — {nodes.find((n) => n.id === activeNode)?.val}/100 Risk
                </h5>
                <p className="text-[10px] text-muted-foreground leading-relaxed">
                  {nodes.find((n) => n.id === activeNode)?.desc}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ScorePanel({ score, breakdown }: ScorePanelProps) {
  const theme = bandColor(breakdown.severity_band);
  const factors = breakdown.factor_scores;
  return (
    <div className="border border-border/40 bg-gradient-to-br from-card/30 to-background/30 shadow-[0_4px_24px_rgba(0,0,0,0.4)] rounded-xl p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Shield className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-bold tracking-tight">Banking Fraud Risk Score</h3>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-8">
        <ScoreGauge score={score} band={breakdown.severity_band} />
        <div className="flex-1 space-y-2">
          <div className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold border ${theme.bg} ${theme.text} mb-2 shadow-[0_0_12px_rgba(0,212,255,0.05)]`}>
            {breakdown.severity_band} — {breakdown.severity_label}
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed bg-zinc-950/20 p-3.5 border border-border/20 rounded-xl">
            {breakdown.executive_summary}
          </p>
        </div>
      </div>

      {/* Factor bars */}
      <div className="space-y-4 border-t border-border/20 pt-5">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
          5-Factor Score Breakdown
        </span>
        {FACTOR_KEYS.map(({ key, label }) => (
          <FactorBar key={key} label={label} factor={factors[key]} />
        ))}
      </div>

      {/* C2 indicators */}
      {breakdown.c2_indicators_to_block.length > 0 && (
        <div className="space-y-2 border-t border-border/20 pt-4">
          <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest flex items-center gap-1.5">
            <Link className="h-3 w-3" /> C2 Indicators to Block
          </span>
          <div className="flex flex-wrap gap-1.5">
            {breakdown.c2_indicators_to_block.map((ioc, i) => (
              <span key={i} className="px-2 py-0.5 rounded font-mono text-[10px] bg-red-500/10 text-red-300 border border-red-500/20">
                {ioc}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Customer alert */}
      {breakdown.customer_alert_warranted && breakdown.customer_alert_message && (
        <div className="border border-yellow-500/30 bg-yellow-500/5 rounded-lg p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-yellow-400 font-bold text-xs">
            <MessageSquareWarning className="h-4 w-4" />
            Customer Alert Recommended
          </div>
          <p className="text-xs text-zinc-300 leading-relaxed italic">
            &ldquo;{breakdown.customer_alert_message}&rdquo;
          </p>
        </div>
      )}

      {/* Recommended actions */}
      {breakdown.recommended_actions.length > 0 && (
        <div className="space-y-2 border-t border-border/20 pt-4">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
            Recommended Actions
          </span>
          <div className="space-y-2">
            {breakdown.recommended_actions.map((action: RecommendedAction, i: number) => (
              <div key={i} className="flex items-start gap-2.5 p-3 rounded-lg border border-border/25 bg-zinc-950/20">
                <span className={`text-[10px] font-bold uppercase mt-0.5 shrink-0 ${priorityColor(action.priority)}`}>
                  {action.priority.replace("_", " ")}
                </span>
                <span className="text-xs text-zinc-300 flex-1 leading-relaxed">{action.action}</span>
                <span className="text-[9px] font-mono text-zinc-500 shrink-0 mt-0.5">{action.owner}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Section B: Attack Chain Timeline ─────────────────────────────────────────

function AttackChainTimeline({ phases }: { phases: AttackPhase[] }) {
  return (
    <div className="border border-border/40 bg-gradient-to-br from-card/30 to-background/30 shadow-[0_4px_24px_rgba(0,0,0,0.4)] rounded-xl p-6 space-y-4">
      <div className="flex items-center gap-2">
        <Activity className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-bold tracking-tight">Attack Chain Timeline</h3>
        <span className="ml-auto text-[10px] text-muted-foreground font-mono bg-zinc-900 border border-border/40 px-2 py-0.5 rounded-full">
          {phases.length} phase{phases.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="space-y-3 relative mt-4">
        {phases.map((phase, idx) => (
          <motion.div
            key={phase.phase_number}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.08, duration: 0.35 }}
            className="flex gap-4 relative group/phase"
          >
            {/* Timeline line */}
            <div className="flex flex-col items-center">
              <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-[11px] font-bold text-primary shrink-0 z-10 shadow-[0_0_8px_rgba(0,212,255,0.25)]">
                {phase.phase_number}
              </div>
              {idx < phases.length - 1 && (
                <div className="w-px flex-1 bg-border/20 my-1" />
              )}
            </div>

            {/* Content */}
            <div className={`pb-6 flex-1 ${idx === phases.length - 1 ? "pb-0" : ""} hover:bg-zinc-900/10 border border-transparent hover:border-border/20 p-3 rounded-xl transition-all duration-300`}>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-sm font-bold text-foreground">{phase.phase_name}</span>
                {phase.mitre_id && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-primary/15 text-primary border border-primary/25">
                    {phase.mitre_id}
                  </span>
                )}
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${evidenceBadge(phase.evidence_source)}`}>
                  {phase.evidence_source}
                </span>
              </div>

              {phase.mitre_tactic && (
                <p className="text-[10px] text-zinc-500 font-mono mb-1.5">
                  MITRE Tactic: {phase.mitre_tactic}
                </p>
              )}

              <p className="text-xs text-zinc-300 leading-relaxed mb-2">
                {phase.narrative}
              </p>

              {phase.technique && (
                <p className="text-[11px] text-zinc-400 font-mono">
                  Technique: <span className="text-zinc-300">{phase.technique}</span>
                </p>
              )}

              {phase.victim_impact && (
                <div className="mt-2 flex items-start gap-1.5 text-[11px] text-orange-300/80">
                  <AlertTriangle className="h-3 w-3 shrink-0 mt-0.5 text-orange-400" />
                  <span>{phase.victim_impact}</span>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ─── Section C: Hook Events + Network Captures tables ─────────────────────────

function HookEventsTable({ events }: { events: RuntimeFinding[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[11px]">
        <thead>
          <tr className="border-b border-border/30">
            <th className="text-left py-2 px-3 text-muted-foreground font-semibold tracking-wider uppercase text-[9px] w-24">Time</th>
            <th className="text-left py-2 px-3 text-muted-foreground font-semibold tracking-wider uppercase text-[9px]">Hook Method</th>
            <th className="text-left py-2 px-3 text-muted-foreground font-semibold tracking-wider uppercase text-[9px]">Args</th>
            <th className="text-left py-2 px-3 text-muted-foreground font-semibold tracking-wider uppercase text-[9px] w-20">Severity</th>
            <th className="text-left py-2 px-3 text-muted-foreground font-semibold tracking-wider uppercase text-[9px]">Fraud Signal</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event, i) => (
            <tr key={i} className="border-b border-border/15 hover:bg-zinc-900/40 transition-colors">
              <td className="py-2.5 px-3 font-mono text-zinc-500 whitespace-nowrap">{fmtTime(event.timestamp)}</td>
              <td className="py-2.5 px-3 font-mono text-cyan-400 whitespace-nowrap">{event.hook}</td>
              <td className="py-2.5 px-3 text-zinc-400 max-w-[200px] truncate" title={JSON.stringify(event.args)}>{fmtArgs(event.args)}</td>
              <td className="py-2.5 px-3">
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border ${severityColor(event.severity)}`}>
                  {event.severity}
                </span>
              </td>
              <td className="py-2.5 px-3 text-zinc-400 max-w-[280px] leading-relaxed">{event.fraud_signal}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function NetworkTable({ events }: { events: NetworkEvent[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[11px]">
        <thead>
          <tr className="border-b border-border/30">
            <th className="text-left py-2 px-3 text-muted-foreground font-semibold tracking-wider uppercase text-[9px] w-24">Time</th>
            <th className="text-left py-2 px-3 text-muted-foreground font-semibold tracking-wider uppercase text-[9px] w-16">Method</th>
            <th className="text-left py-2 px-3 text-muted-foreground font-semibold tracking-wider uppercase text-[9px]">Host</th>
            <th className="text-left py-2 px-3 text-muted-foreground font-semibold tracking-wider uppercase text-[9px]">Path</th>
            <th className="text-left py-2 px-3 text-muted-foreground font-semibold tracking-wider uppercase text-[9px] w-24">Payload</th>
            <th className="text-left py-2 px-3 text-muted-foreground font-semibold tracking-wider uppercase text-[9px] w-24">Suspicious</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event, i) => (
            <tr key={i} className={`border-b border-border/15 hover:bg-zinc-900/40 transition-colors ${event.suspicious ? "bg-red-950/10" : ""}`}>
              <td className="py-2.5 px-3 font-mono text-zinc-500 whitespace-nowrap">{fmtTime(event.timestamp)}</td>
              <td className="py-2.5 px-3">
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                  event.method === "POST" ? "bg-orange-500/15 text-orange-300" :
                  event.method === "GET"  ? "bg-blue-500/15 text-blue-300" :
                  "bg-zinc-500/15 text-zinc-300"
                }`}>
                  {event.method}
                </span>
              </td>
              <td className="py-2.5 px-3 font-mono text-zinc-300 max-w-[160px] truncate" title={event.host}>{event.host}</td>
              <td className="py-2.5 px-3 font-mono text-zinc-400 max-w-[180px] truncate" title={event.path}>{event.path}</td>
              <td className="py-2.5 px-3 text-zinc-500 font-mono">{event.payload_shape}</td>
              <td className="py-2.5 px-3">
                {event.suspicious ? (
                  <span className="flex items-center gap-1 text-red-400 font-bold text-[9px]">
                    <AlertTriangle className="h-3 w-3" /> YES
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-green-400 text-[9px]">
                    <CheckCircle className="h-3 w-3" /> —
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Empty State + Phase 2 Trigger Button ─────────────────────────────────────

interface Phase2TriggerProps {
  analysisId: string;
  hasScore: boolean;
  onComplete: (data: AnalysisDetail) => void;
}

function Phase2TriggerButton({ analysisId, hasScore, onComplete }: Phase2TriggerProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "polling" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearTimeout(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const poll = useCallback(async () => {
    try {
      const data = await getAnalysis(analysisId);
      if (data.banking_fraud_risk_score !== null && data.banking_fraud_risk_score !== undefined) {
        setStatus("done");
        stopPolling();
        onComplete(data);
      } else {
        pollRef.current = setTimeout(poll, 3000);
      }
    } catch {
      setStatus("error");
      setErrorMsg("Polling failed. Refresh the page to check results.");
      stopPolling();
    }
  }, [analysisId, onComplete, stopPolling]);

  const handleRun = async () => {
    setStatus("loading");
    setErrorMsg("");
    try {
      await runPhase2AI(analysisId);
      setStatus("polling");
      pollRef.current = setTimeout(poll, 3000);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to trigger Phase 2 AI";
      setStatus("error");
      setErrorMsg(msg);
    }
  };

  if (hasScore) return null;

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        id="run-phase2-ai-btn"
        onClick={handleRun}
        disabled={status === "loading" || status === "polling"}
        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all border
          ${status === "loading" || status === "polling"
            ? "bg-primary/20 border-primary/30 text-primary/70 cursor-not-allowed"
            : "bg-primary/10 border-primary/40 text-primary hover:bg-primary/20 active:scale-95 cursor-pointer"
          }`}
      >
        {status === "loading" || status === "polling" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {status === "loading" ? "Queuing..." : "Analyzing..."}
          </>
        ) : (
          <>
            <Zap className="h-4 w-4" />
            Run Phase 2 AI Analysis
          </>
        )}
      </button>
      {status === "polling" && (
        <p className="text-xs text-muted-foreground animate-pulse">
          Running multi-agent AI orchestrator… polling every 3s
        </p>
      )}
      {status === "error" && (
        <p className="text-xs text-red-400">{errorMsg}</p>
      )}
    </div>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────

interface RuntimeAnalysisTabProps {
  analysis: AnalysisDetail;
  onAnalysisUpdate: (data: AnalysisDetail) => void;
}

type SubTab = "hooks" | "network";

export function RuntimeAnalysisTab({ analysis, onAnalysisUpdate }: RuntimeAnalysisTabProps) {
  const [subTab, setSubTab] = useState<SubTab>("hooks");

  const runtime = analysis.runtime_findings ?? [];
  const network = analysis.network_events ?? [];
  const phases = analysis.attack_phases ?? [];
  const score = analysis.banking_fraud_risk_score;
  const breakdown = analysis.banking_fraud_breakdown;
  const hasRuntimeData = runtime.length > 0 || network.length > 0;
  const hasScore = score !== null && score !== undefined;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">

      {/* ── Section A: Banking Fraud Score ── */}
      {hasScore && breakdown ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ScorePanel score={score!} breakdown={breakdown} />
          <FraudCapabilityGraph breakdown={breakdown} />
        </div>
      ) : (
        <div className="border border-dashed border-primary/20 bg-primary/3 rounded-xl p-8 text-center space-y-4">
          <Shield className="h-10 w-10 text-primary/40 mx-auto" />
          <div>
            <p className="text-sm font-bold text-zinc-300">Banking Fraud Risk Score not yet computed</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-lg mx-auto leading-relaxed">
              Ingest runtime and network data (optional), then run Phase 2 AI analysis to generate
              the 5-factor weighted score and attack chain.
            </p>
          </div>
          <Phase2TriggerButton
            analysisId={analysis.analysis_id}
            hasScore={hasScore}
            onComplete={onAnalysisUpdate}
          />
        </div>
      )}

      {/* ── Section B: Attack Chain Timeline ── */}
      {phases.length > 0 ? (
        <AttackChainTimeline phases={phases} />
      ) : (
        <div className="border border-border/30 bg-card/10 rounded-xl p-6 flex items-center gap-4 text-muted-foreground">
          <Activity className="h-6 w-6 shrink-0 opacity-40" />
          <div>
            <p className="text-xs font-semibold">Attack chain not yet reconstructed</p>
            <p className="text-[11px] mt-0.5">Run Phase 2 AI analysis to generate the MITRE ATT&CK-mapped attack chain.</p>
          </div>
        </div>
      )}

      {/* ── Section C: Hook Events + Network Captures ── */}
      <div className="border border-border/40 bg-card/10 rounded-xl overflow-hidden">
        {/* Sub-tab header */}
        <div className="flex border-b border-border/30">
          <button
            id="hook-events-subtab"
            onClick={() => setSubTab("hooks")}
            className={`flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all cursor-pointer
              ${subTab === "hooks" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            <Terminal className="h-3.5 w-3.5" />
            Hook Events
            {runtime.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-primary/20 text-primary text-[9px] font-bold">
                {runtime.length}
              </span>
            )}
          </button>
          <button
            id="network-captures-subtab"
            onClick={() => setSubTab("network")}
            className={`flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all cursor-pointer
              ${subTab === "network" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            <Globe className="h-3.5 w-3.5" />
            Network Captures
            {network.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-primary/20 text-primary text-[9px] font-bold">
                {network.length}
              </span>
            )}
          </button>
        </div>

        {/* Empty state when no data ingested */}
        {!hasRuntimeData && (
          <div className="p-8 text-center space-y-4">
            <Network className="h-8 w-8 text-muted-foreground/30 mx-auto" />
            <div className="text-xs text-muted-foreground leading-relaxed max-w-lg mx-auto space-y-2">
              <p className="font-semibold text-zinc-400">Runtime analysis not yet run.</p>
              <p>
                Execute <code className="bg-zinc-900 px-1.5 py-0.5 rounded font-mono text-cyan-400">frida_runner.py</code> and{" "}
                <code className="bg-zinc-900 px-1.5 py-0.5 rounded font-mono text-cyan-400">network_capture.py</code> against
                the sample, then click &lsquo;Ingest Runtime Data&rsquo;.
              </p>
            </div>
            {!hasScore && (
              <div className="pt-2">
                <Phase2TriggerButton
                  analysisId={analysis.analysis_id}
                  hasScore={hasScore}
                  onComplete={onAnalysisUpdate}
                />
              </div>
            )}
          </div>
        )}

        {/* Table content */}
        {hasRuntimeData && (
          <div className="p-0">
            {subTab === "hooks" && (
              runtime.length > 0 ? (
                <HookEventsTable events={runtime} />
              ) : (
                <div className="p-6 text-center text-xs text-muted-foreground">
                  No hook events recorded. Run frida_runner.py and ingest data.
                </div>
              )
            )}
            {subTab === "network" && (
              network.length > 0 ? (
                <NetworkTable events={network} />
              ) : (
                <div className="p-6 text-center text-xs text-muted-foreground">
                  No network captures recorded. Run network_capture.py and ingest_network.py.
                </div>
              )
            )}
          </div>
        )}

        {/* Run Phase 2 button when data is present but no score */}
        {hasRuntimeData && !hasScore && (
          <div className="p-4 border-t border-border/20 flex justify-center">
            <Phase2TriggerButton
              analysisId={analysis.analysis_id}
              hasScore={hasScore}
              onComplete={onAnalysisUpdate}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default RuntimeAnalysisTab;
