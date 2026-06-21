"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  Cpu,
  Activity,
  Terminal,
  Server,
  HardDrive,
  Globe,
  Sliders,
  Database,
  Network,
  Code,
  AlertTriangle,
  PlayCircle,
  ArrowRight,
  Layers,
  FileText,
  CheckCircle2,
  Lock,
  Settings,
  AlertCircle
} from "lucide-react";

type ArchSection = "workflow" | "static" | "dynamic" | "ai" | "scoring";

export default function ArchitecturePage() {
  const [activeSection, setActiveSection] = useState<ArchSection>("workflow");

  const sections = [
    { id: "workflow", label: "Project Workflow", icon: Layers },
    { id: "static", label: "Static Pipeline", icon: HardDrive },
    { id: "dynamic", label: "Dynamic Sandbox", icon: Terminal },
    { id: "ai", label: "AI Agent Orchestration", icon: Cpu },
    { id: "scoring", label: "Risk Scorer Model", icon: Sliders },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border/20 pb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-glow text-foreground">
            System Architecture
          </h1>
          <p className="text-xs text-muted-foreground mt-1.5 max-w-xl leading-relaxed">
            APKShield AI utilizes a hybrid static-dynamic analysis engine combined with a multi-agent AI orchestration layer.
            Explore the deep technical specifications of our sandbox and processing pipelines below.
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-[11px] font-semibold text-primary font-mono">
          <Activity className="h-3 w-3 animate-pulse" />
          ACTIVE DEPLOYMENT: V2-MVP
        </div>
      </div>

      {/* Visual SVG Data Flow Diagram */}
      <div className="border border-border/40 bg-card/15 rounded-2xl p-6 backdrop-blur-sm shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-6">
          APKShield AI Processing Flow
        </h3>
        
        <div className="w-full flex justify-center py-4 overflow-x-auto">
          <svg className="min-w-[800px] h-[340px]" viewBox="0 0 1000 340">
            {/* Definitions for gradients and shadows */}
            <defs>
              <linearGradient id="glow-cyan" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#0891b2" stopOpacity="0.3" />
              </linearGradient>
              <linearGradient id="glow-purple" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a855f7" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#7e22ce" stopOpacity="0.3" />
              </linearGradient>
              <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000" floodOpacity="0.5" />
              </filter>
            </defs>

            {/* Connecting lines */}
            <g stroke="#27272a" strokeWidth="2" strokeDasharray="4 4">
              {/* Decompile to engines */}
              <line x1="200" y1="90" x2="360" y2="50" />
              <line x1="200" y1="90" x2="360" y2="120" />
              <line x1="200" y1="90" x2="360" y2="190" />
              
              {/* Decompile to Sandbox */}
              <line x1="200" y1="90" x2="360" y2="280" />

              {/* Static outputs to Orchestrator */}
              <line x1="520" y1="120" x2="680" y2="170" />
              {/* Sandbox outputs to Orchestrator */}
              <line x1="520" y1="280" x2="680" y2="170" />

              {/* Orchestrator to Verdict */}
              <line x1="840" y1="170" x2="900" y2="170" />
            </g>

            {/* Input APK Node */}
            <g transform="translate(40, 50)" filter="url(#shadow)">
              <rect width="160" height="80" rx="12" fill="#09090b" stroke="#00d4ff" strokeWidth="1.5" />
              <text x="80" y="36" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold">Uploaded APK</text>
              <text x="80" y="56" textAnchor="middle" fill="#00d4ff" fontSize="10" fontFamily="monospace">JADX & APKTool</text>
            </g>

            {/* STATIC PIPELINE BOX */}
            <rect x="250" y="10" width="310" height="210" rx="16" fill="none" stroke="#27272a" strokeWidth="1.5" />
            <text x="270" y="32" fill="#a1a1aa" fontSize="10" fontWeight="bold" letterSpacing="0.05em">STATIC SCANNING PIPELINE</text>

            <g transform="translate(270, 50)">
              <rect width="250" height="40" rx="8" fill="#18181b" stroke="#27272a" />
              <text x="15" y="24" fill="#fff" fontSize="11" fontWeight="bold">APKiD & Androguard</text>
              <text x="235" y="24" textAnchor="end" fill="#71717a" fontSize="10">Packers & Metadata</text>
            </g>

            <g transform="translate(270, 105)">
              <rect width="250" height="40" rx="8" fill="#18181b" stroke="#27272a" />
              <text x="15" y="24" fill="#fff" fontSize="11" fontWeight="bold">MobSF & Quark Engine</text>
              <text x="235" y="24" textAnchor="end" fill="#71717a" fontSize="10">Vulnerabilities & Crimes</text>
            </g>

            <g transform="translate(270, 160)">
              <rect width="250" height="40" rx="8" fill="#18181b" stroke="#27272a" />
              <text x="15" y="24" fill="#fff" fontSize="11" fontWeight="bold">OWASP MASVS Audits</text>
              <text x="235" y="24" textAnchor="end" fill="#71717a" fontSize="10">Compliance Check</text>
            </g>

            {/* DYNAMIC PIPELINE BOX */}
            <rect x="250" y="235" width="310" height="90" rx="16" fill="none" stroke="#27272a" strokeWidth="1.5" />
            <text x="270" y="255" fill="#a1a1aa" fontSize="10" fontWeight="bold" letterSpacing="0.05em">DYNAMIC SANDBOX LAYER</text>

            <g transform="translate(270, 268)">
              <rect width="250" height="45" rx="8" fill="#18181b" stroke="#a855f7" strokeWidth="1.2" style={{ filter: "drop-shadow(0 0 4px rgba(168,85,247,0.15))" }} />
              <text x="15" y="26" fill="#fff" fontSize="11" fontWeight="bold">Frida Hooks + mitmproxy</text>
              <text x="235" y="26" textAnchor="end" fill="#a855f7" fontSize="10" fontWeight="bold">Real-time Telemetry</text>
            </g>

            {/* AI ORCHESTRATOR */}
            <g transform="translate(620, 110)" filter="url(#shadow)">
              <rect width="220" height="120" rx="16" fill="#09090b" stroke="#eab308" strokeWidth="1.5" style={{ filter: "drop-shadow(0 0 6px rgba(234,179,8,0.2))" }} />
              <text x="110" y="32" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold">3-Agent AI Orchestrator</text>
              
              <text x="30" y="62" fill="#eab308" fontSize="10">1. Capability Extraction</text>
              <text x="30" y="82" fill="#eab308" fontSize="10">2. Attack Chain Timeline</text>
              <text x="30" y="82" fill="#eab308" fontSize="10" stroke="none">      (MITRE ATT&CK Mobile)</text>
              <text x="30" y="105" fill="#eab308" fontSize="10">3. 5-Factor Risk Scorer</text>
            </g>

            {/* VERDICT OUTLET */}
            <g transform="translate(880, 130)">
              <circle cx="40" cy="40" r="36" fill="#09090b" stroke="#ef4444" strokeWidth="2" style={{ filter: "drop-shadow(0 0 8px rgba(239,68,68,0.3))" }} />
              <text x="40" y="44" textAnchor="middle" fill="#ef4444" fontSize="11" fontWeight="black">FRAUD</text>
              <text x="40" y="56" textAnchor="middle" fill="#a1a1aa" fontSize="8" fontFamily="monospace">VERDICT</text>
            </g>
          </svg>
        </div>
      </div>

      {/* Tech Spec Explorer Tabs */}
      <div className="space-y-6">
        
        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b border-border/40 pb-px overflow-x-auto">
          {sections.map((sect) => {
            const Icon = sect.icon;
            const isActive = activeSection === sect.id;
            return (
              <button
                key={sect.id}
                onClick={() => setActiveSection(sect.id as ArchSection)}
                className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                  isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                {sect.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content Panels */}
        <div className="min-h-[450px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* SECTION: WORKFLOW */}
              {activeSection === "workflow" && (
                <div className="space-y-6">
                  <div className="border border-border/30 bg-card/25 rounded-2xl p-6 space-y-4">
                    <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                      <Layers className="h-5 w-5 text-primary" />
                      In-Depth Project Analysis Workflow
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed max-w-4xl">
                      APKShield AI runs a highly coordinated, multi-stage pipeline triggered upon uploading an APK file. 
                      Every stage is managed asynchronously to support scale and resilience. Below is the step-by-step execution path
                      mapped from initial upload to final risk verdict generation.
                    </p>

                    <div className="relative border-l border-border/40 pl-6 ml-4 space-y-8 mt-6">
                      
                      {/* Step 1 */}
                      <div className="relative">
                        <div className="absolute -left-[31px] top-1 bg-zinc-950 border border-primary text-primary rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold">
                          1
                        </div>
                        <h4 className="text-xs font-bold text-foreground">Ingestion, Validation & Queuing</h4>
                        <p className="text-[11px] text-muted-foreground mt-1 max-w-3xl">
                          The client uploads the suspect APK. The FastAPI backend validates file metadata, calculates cryptographic hashes 
                          (<code className="text-primary">SHA-256</code>, <code className="text-primary">MD5</code>, <code className="text-primary">SHA-1</code>), 
                          stores the binary securely in the volume directory, and schedules a background task in **Celery** via a **Redis** message broker.
                        </p>
                      </div>

                      {/* Step 2 */}
                      <div className="relative">
                        <div className="absolute -left-[31px] top-1 bg-zinc-950 border border-primary text-primary rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold">
                          2
                        </div>
                        <h4 className="text-xs font-bold text-foreground">Reverse-Engineering & Static Assessment</h4>
                        <p className="text-[11px] text-muted-foreground mt-1 max-w-3xl">
                          The Celery worker starts decompilation. **JADX** decompiles the compiled DEX classes to readable Java sources, 
                          while **APKTool** decodes the binary resources and manifest variables back to cleartext XML. 
                          The decompiled outputs are parsed by **APKiD** (detecting obfuscators) and passed to static code scanners.
                        </p>
                      </div>

                      {/* Step 3 */}
                      <div className="relative">
                        <div className="absolute -left-[31px] top-1 bg-zinc-950 border border-primary text-primary rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold">
                          3
                        </div>
                        <h4 className="text-xs font-bold text-foreground">Dynamic Sandbox Execution</h4>
                        <p className="text-[11px] text-muted-foreground mt-1 max-w-3xl">
                          If static checks flag indicators of potential fraud, the worker starts the emulator execution pipeline. 
                          The APK is pushed to a rooted **Android Virtual Device (AVD)**. A custom script connects via **Frida** to hook core system APIs. 
                          Concurrent network redirection redirects emulator TCP traffic through a **mitmproxy** instance.
                        </p>
                      </div>

                      {/* Step 4 */}
                      <div className="relative">
                        <div className="absolute -left-[31px] top-1 bg-zinc-950 border border-primary text-primary rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold">
                          4
                        </div>
                        <h4 className="text-xs font-bold text-foreground">AI Orchestration & Threat Reconstruction</h4>
                        <p className="text-[11px] text-muted-foreground mt-1 max-w-3xl">
                          Both static analysis reports and raw sandbox execution logs (intercepted API calls, network payloads) are normalized. 
                          This structured database context is formatted into XML variables and fed into the **3-Agent Generative AI Pipeline** (powered by Gemini) 
                          to extract logical attacker capabilities, reconstruct the causal attack timeline, and assign risk.
                        </p>
                      </div>

                      {/* Step 5 */}
                      <div className="relative">
                        <div className="absolute -left-[31px] top-1 bg-zinc-950 border border-primary text-primary rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold">
                          5
                        </div>
                        <h4 className="text-xs font-bold text-foreground">Risk Verdict & Playbook Generation</h4>
                        <p className="text-[11px] text-muted-foreground mt-1 max-w-3xl">
                          The final weighted **5-Factor Banking Risk Score** is computed based on AI and heuristic findings. 
                          If the risk is critical, the advisor module automatically outputs active SOC alerts, target C2 domain blocks, 
                          and templates an SMS/email notification to alert compromised banking users.
                        </p>
                      </div>

                    </div>
                  </div>
                </div>
              )}

              {/* SECTION: STATIC */}
              {activeSection === "static" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Column: Flow narrative */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="border border-border/30 bg-card/25 rounded-2xl p-6 space-y-4">
                      <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                        <HardDrive className="h-5 w-5 text-primary" />
                        Multi-Engine Decompilation & Static Audits
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Static analysis forms the bedrock of our inspection pipeline. By deconstructing the application bundle 
                        without executing it, we map out the complete declared attack surface, analyze configuration safety, 
                        and look for bytecode signatures that match known malicious behavior sets.
                      </p>

                      <div className="bg-zinc-900/40 border border-border/20 rounded-xl p-4 space-y-3.5">
                        <div className="flex items-start gap-2.5 text-xs text-zinc-300">
                          <Code className="h-4.5 w-4.5 text-primary shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-foreground block">Reverse-Engineering Flow</span>
                            <span className="text-[11px] text-muted-foreground block mt-1 leading-relaxed">
                              When an APK is processed, we trigger the following toolchain inside our Celery runtime container:
                            </span>
                            <ul className="list-disc list-inside space-y-1.5 mt-2 text-[11px] text-zinc-400 font-mono">
                              <li><strong className="text-zinc-200">APKTool:</strong> Extracts app resources, translates raw assets, and decodes binary <code className="bg-zinc-950 px-1 py-0.5 rounded text-[10px]">AndroidManifest.xml</code> files into plaintext XML to inspect declared tags.</li>
                              <li><strong className="text-zinc-200">JADX (Command Line):</strong> Reconstructs DEX (Dalvik Executable) bytecode back to a readable Java class tree, allowing static semantic keyword scanners to check source files.</li>
                              <li><strong className="text-zinc-200">APKiD:</strong> Scans file magic bytes, entrypoints, and zip configurations to determine if the application is packed with commercial wrappers (e.g. DexGuard, Bangcle, SecShell) or custom compilers that hide native imports.</li>
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Compliance & Rule Enforcement</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="border border-border/20 bg-zinc-900/10 p-4 rounded-xl space-y-1.5">
                            <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                              <Shield className="h-3.5 w-3.5 text-primary" />
                              OWASP MASVS Mapping
                            </span>
                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                              Findings are mapped to the **OWASP Mobile Application Security Verification Standard (MASVS v2)**. 
                              This standardizes compliance scoring across storage security, cryptography, network communication, platform APIs, and code resilience.
                            </p>
                          </div>
                          <div className="border border-border/20 bg-zinc-900/10 p-4 rounded-xl space-y-1.5">
                            <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                              <AlertCircle className="h-3.5 w-3.5 text-primary" />
                              Quark Android Crime Rules
                            </span>
                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                              Quark Engine maps Android API execution pairs to identify behavior patterns. By analyzing smali instruction paths, 
                              it flags logical crimes like *"Reading account login state and writing to external SMS"* regardless of variable renaming.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Engine spec details */}
                  <div className="space-y-4">
                    <div className="border border-border/40 bg-card/25 rounded-xl p-5 space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Static Scanning Engines</h4>
                      
                      <div className="space-y-3.5">
                        <div className="border-b border-border/10 pb-3.5">
                          <span className="text-xs font-bold text-foreground block">MobSF (Mobile Security Framework)</span>
                          <span className="text-[11px] text-muted-foreground leading-relaxed block mt-1">
                            An automated open-source security tool run as a dedicated Docker container on port 8008.
                            It audits Manifest misconfigurations, permissions, and security parameters (e.g. <code>allowBackup</code>, <code>debuggable</code> flags).
                          </span>
                        </div>
                        <div className="border-b border-border/10 pb-3.5">
                          <span className="text-xs font-bold text-foreground block">Quark Engine</span>
                          <span className="text-[11px] text-muted-foreground leading-relaxed block mt-1">
                            Focuses on behavior patterns (Android crime logic). Quark maps combinations of Android framework APIs to specific actions (e.g. reading browser history and writing to SMS).
                          </span>
                        </div>
                        <div>
                          <span className="text-xs font-bold text-foreground block">APKiD Classifier</span>
                          <span className="text-[11px] text-muted-foreground leading-relaxed block mt-1">
                            Checks DEX headers for signs of obfuscators (ProGuard, R8), packers (Jiagu, DexGuard), and compilers. 
                            Helps determine if the code has been wrapped to evade traditional anti-virus signatures.
                          </span>
                        </div>
                      </div>

                    </div>
                  </div>

                </div>
              )}

              {/* SECTION: DYNAMIC */}
              {activeSection === "dynamic" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Column: Sandbox details */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="border border-border/30 bg-card/25 rounded-2xl p-6 space-y-4">
                      <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                        <Terminal className="h-5 w-5 text-primary" />
                        Isolated Dynamic Execution Sandbox
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        To capture real-time behavior, suspicious APKs are executed inside a heavily instrumented runtime environment. 
                        By executing the file in an isolated virtual system, we capture raw API calls, network packets, 
                        and interface modifications (like overlays) that are hidden during static analysis.
                      </p>

                      {/* Technical specifications */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="border border-border/20 bg-zinc-900/10 p-4 rounded-xl space-y-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                            <Settings className="h-4 w-4 text-purple-400" />
                            Emulator Architecture
                          </div>
                          <p className="text-[11px] text-muted-foreground leading-relaxed">
                            We deploy a custom rooted **Android Virtual Device (AVD)** running **Android 10.0 (API Level 29)** on an x86_64 emulator image.
                          </p>
                          <ul className="text-[10px] text-zinc-400 list-disc list-inside space-y-1 mt-1 font-mono">
                            <li>Root Access via Magisk/su binary</li>
                            <li>Bypassed system certificate validation</li>
                            <li>Simulated telephony / cell data</li>
                            <li>Isolated container environment</li>
                          </ul>
                        </div>
                        
                        <div className="border border-border/20 bg-zinc-900/10 p-4 rounded-xl space-y-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                            <Globe className="h-4 w-4 text-cyan-400" />
                            mitmproxy Transparent Gateway
                          </div>
                          <p className="text-[11px] text-muted-foreground leading-relaxed">
                            All emulator TCP network traffic is redirected through **mitmproxy** using Android <code className="text-cyan-400">iptables</code> rules.
                          </p>
                          <ul className="text-[10px] text-zinc-400 list-disc list-inside space-y-1 mt-1 font-mono">
                            <li>Intercepts C2 heartbeats & target URLs</li>
                            <li>Captures cleartext HTTPS JSON bodies</li>
                            <li>Flags unencrypted HTTP PII leaks</li>
                            <li>Detects DGA (Domain Gen) calls</li>
                          </ul>
                        </div>
                      </div>

                      {/* Code Block for Frida hooks */}
                      <div className="space-y-2.5">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                          <Code className="h-4 w-4 text-primary" />
                          Curated Frida Instrumentation Code
                        </h4>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">
                          A local Python runner controls `frida-server` on the emulator and injects custom hooks into the target process 
                          to trap actions associated with banking trojans:
                        </p>
                        <pre className="bg-zinc-950 p-4 rounded-xl border border-border/30 text-[10px] text-zinc-300 font-mono overflow-x-auto max-h-60 leading-normal">
{`// 1. Hooking SMS Received APIs (Intercept OTPs)
Java.perform(function() {
    var SmsMessage = Java.use("android.telephony.SmsMessage");
    SmsMessage.createFromPdu.overload("[B").implementation = function(pdu) {
        var msg = this.createFromPdu(pdu);
        var sender = msg.getOriginatingAddress();
        var body = msg.getMessageBody();
        send({ event: "sms_intercepted", sender: sender, body: body });
        return msg;
    };

    // 2. Hooking WindowManager to detect UI Overlay hijacking
    var WindowManager = Java.use("android.view.WindowManagerImpl");
    WindowManager.addView.implementation = function(view, params) {
        // Look for application overlay flags used to draw fake login boxes
        if (params.type.value === 2038 /* TYPE_APPLICATION_OVERLAY */) {
            send({ event: "overlay_draw_detected", params: params.toString() });
        }
        return this.addView(view, params);
    };

    // 3. Hooking Accessibility Services to trap automated clicks
    var AccessibilityService = Java.use("android.accessibilityservice.AccessibilityService");
    AccessibilityService.performGlobalAction.implementation = function(action) {
        send({ event: "accessibility_abuse", action: action });
        return this.performGlobalAction(action);
    };
});`}
                        </pre>
                      </div>

                      {/* Alert Card */}
                      <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-4 flex gap-3 text-xs text-yellow-400 leading-relaxed">
                        <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-yellow-500" />
                        <div>
                          <span className="font-bold block">Production vs Demo Routing</span>
                          For our demo pipeline, we utilize a pre-instrumented run configuration linked to simulated environment databases. In production, this spawns dynamic Docker-Android emulators containing automated Android UI triggers to run target workflows autonomously.
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Execution sequence details */}
                  <div className="space-y-4">
                    <div className="border border-border/40 bg-card/25 rounded-xl p-5 space-y-3.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Dynamic Analysis Setup</h4>
                      
                      <div className="space-y-3 text-[11px] text-muted-foreground">
                        <div>
                          <strong className="text-foreground block">1. Device Configuration</strong>
                          Android Virtual Device (AVD) running Android 10.0 (API 29), x86_64, rooted using Magisk/su, with SSL Pinning bypassed globally.
                        </div>
                        <div>
                          <strong className="text-foreground block">2. Instrumented Hooking</strong>
                          Start <code>frida-server</code> on target emulator via adb shell, then execute <code>frida_runner.py</code> to inject custom javascript hooks into target processes.
                        </div>
                        <div>
                          <strong className="text-foreground block">3. Traffic Interception</strong>
                          Redirect port 80/443 to local <code>mitmproxy</code> instance using iptables redirect rules inside the Android system:
                          <code className="block bg-zinc-950 p-2 rounded text-[10px] font-mono text-cyan-400 border border-border/20 mt-1.5">
                            iptables -t nat -A OUTPUT -p tcp --dport 80 -j REDIRECT --to-ports 8080<br/>
                            iptables -t nat -A OUTPUT -p tcp --dport 443 -j REDIRECT --to-ports 8080
                          </code>
                        </div>
                        <div>
                          <strong className="text-foreground block">4. Telemetry Extraction</strong>
                          Export JSON reports from hook logs and HTTP capture databases and upload via the backend ingestion worker.
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* SECTION: AI */}
              {activeSection === "ai" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Column: agent flow description */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="border border-border/30 bg-card/25 rounded-2xl p-6 space-y-4">
                      <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                        <Cpu className="h-5 w-5 text-primary" />
                        Triple-Agent Generative Reasoning Workflow
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Rather than using simple, static signature rules that fail when code is obfuscated, APKShield AI maps decompiler 
                        outputs and runtime telemetry into a multi-stage context, running three distinct AI agents sequentially.
                      </p>

                      <div className="space-y-4">
                        {/* Agent 1 */}
                        <div className="border border-border/20 bg-zinc-900/10 p-4 rounded-xl space-y-2">
                          <div className="flex items-center justify-between border-b border-border/10 pb-2">
                            <span className="text-xs font-bold text-foreground flex items-center gap-1.5 uppercase tracking-wider">
                              <Database className="h-4 w-4 text-primary" />
                              Agent 1: Security Capability Extractor
                            </span>
                            <span className="px-2 py-0.5 text-[9px] font-mono bg-primary/20 text-primary border border-primary/30 rounded-full font-bold">STAGE 1</span>
                          </div>
                          <p className="text-[11px] text-muted-foreground leading-relaxed">
                            Reads raw lists of decompiled manifest items, declared permissions, Quark behavioral mappings, and Frida hooks telemetry logs. 
                            It strips irrelevant lines and translates low-level code anomalies into logical attacker capabilities.
                          </p>
                          <div className="text-[10px] text-zinc-400 bg-zinc-950 p-2.5 rounded font-mono border border-border/10">
                            <strong>Output Concept:</strong> &quot;Declared SMS permission and window-overlay creation capability, combined with dynamic hooks triggering on real-time screen overlays, indicates a target overlay capability.&quot;
                          </div>
                        </div>

                        {/* Agent 2 */}
                        <div className="border border-border/20 bg-zinc-900/10 p-4 rounded-xl space-y-2">
                          <div className="flex items-center justify-between border-b border-border/10 pb-2">
                            <span className="text-xs font-bold text-foreground flex items-center gap-1.5 uppercase tracking-wider">
                              <Network className="h-4 w-4 text-purple-400" />
                              Agent 2: Attack Chain Architect
                            </span>
                            <span className="px-2 py-0.5 text-[9px] font-mono bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-full font-bold">STAGE 2</span>
                          </div>
                          <p className="text-[11px] text-muted-foreground leading-relaxed">
                            Ingests the capabilities mapped by Agent 1 and models them into a sequential attack scenario. 
                            All capabilities and logs are mapped directly onto the **MITRE ATT&CK Mobile (v14)** matrix to represent a cohesive timeline.
                          </p>
                          <div className="text-[10px] text-zinc-400 bg-zinc-950 p-2.5 rounded font-mono border border-border/10">
                            <strong>Output Concept:</strong> Initial Access (WhatsApp Link) &rarr; Defense Evasion (Hiding Launcher Icon) &rarr; Credential Access (Fake Banking Overlays) &rarr; Collection (SMS Interception) &rarr; Exfiltration (C2 HTTP Post).
                          </div>
                        </div>

                        {/* Agent 3 */}
                        <div className="border border-border/20 bg-zinc-900/10 p-4 rounded-xl space-y-2">
                          <div className="flex items-center justify-between border-b border-border/10 pb-2">
                            <span className="text-xs font-bold text-foreground flex items-center gap-1.5 uppercase tracking-wider">
                              <Shield className="h-4 w-4 text-yellow-500" />
                              Agent 3: Risk Scorer & CISO Advisor
                            </span>
                            <span className="px-2 py-0.5 text-[9px] font-mono bg-yellow-500/20 text-yellow-500 border border-yellow-500/30 rounded-full font-bold">STAGE 3</span>
                          </div>
                          <p className="text-[11px] text-muted-foreground leading-relaxed">
                            Translates findings into metrics. Evaluates risk bands (Low to Critical), lists specific C2 domain/IP indicators to block, 
                            determines whether a customer-facing threat alert is warranted, and drafts the actual advisory messages.
                          </p>
                          <div className="text-[10px] text-zinc-400 bg-zinc-950 p-2.5 rounded font-mono border border-border/10">
                            <strong>Output Concept:</strong> Emergency CISO Playbook, raw C2 domains to block (e.g. `boi-kyc-update.com`), and customer-facing alert templates.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: prompt details */}
                  <div className="space-y-4">
                    <div className="border border-border/40 bg-card/25 rounded-xl p-5 space-y-3.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">AI Pipeline Specifications</h4>
                      
                      <div className="space-y-3 text-[11px] text-muted-foreground">
                        <div>
                          <strong className="text-foreground block">Execution Engine</strong>
                          Uses <code>gemini-2.5-flash</code> running in structured JSON mode to guarantee compliance with database schemas.
                        </div>
                        <div>
                          <strong className="text-foreground block">Prompt Context Window</strong>
                          Structures contextual decompiler logs and unique findings inside custom XML markers (e.g. <code>&lt;findings&gt;</code>) to avoid prompt fragmentation.
                        </div>
                        <div>
                          <strong className="text-foreground block">Execution Safety Net</strong>
                          Features local model temperature adjustments and schema fallback validation to handle network timeouts or malformed JSON formats.
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* SECTION: SCORING */}
              {activeSection === "scoring" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Column: Math & Model */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="border border-border/30 bg-card/25 rounded-2xl p-6 space-y-4">
                      <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                        <Sliders className="h-5 w-5 text-primary" />
                        5-Factor Weighted Banking Risk Model
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        To differentiate banking trojans and overlay abuse from generic malware, APKShield AI computes a structured 
                        Banking Fraud Risk Score. The score uses a mathematical weighted formula that separates threat capabilities.
                      </p>

                      <div className="bg-zinc-950/40 border border-border/30 rounded-xl p-5 space-y-4 font-mono">
                        <div className="text-center py-2.5 border-b border-border/25">
                          <span className="text-xs text-zinc-400 block mb-1">SCORE FORMULA</span>
                          <span className="text-sm font-bold text-primary text-glow leading-normal">
                            Score = 0.30 × Interception + 0.25 × Impersonation + 0.20 × Evasion + 0.15 × Exfiltration + 0.10 × ThreatIntel
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px] text-zinc-300">
                          <div className="space-y-1">
                            <span className="text-primary font-bold">Interception (30%)</span>
                            <span className="text-zinc-500 block">OTP interception, background SMS reads, clipboard logging, keystroke recording.</span>
                          </div>
                          <div className="space-y-1">
                            <span className="text-orange-400 font-bold">Impersonation (25%)</span>
                            <span className="text-zinc-500 block">Deploying overlays, drawing window helper, hijacking banking interface panels.</span>
                          </div>
                          <div className="space-y-1 text-zinc-300">
                            <span className="text-yellow-400 font-bold">Evasion & Persistence (20%)</span>
                            <span className="text-zinc-500 block">Root checks, emulator checks, packing wrappers, hiding system launcher icon.</span>
                          </div>
                          <div className="space-y-1">
                            <span className="text-purple-400 font-bold">Exfiltration (15%)</span>
                            <span className="text-zinc-500 block">Leaking phone identifiers, uploading SMS databases to unknown hosts.</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          Coexistence Principle (Dormancy Resilience)
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          Banking malware often employs anti-sandbox checks (checking kernel paths, emulator indicators) to delay execution 
                          when inside a virtualized system.
                        </p>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          To counter this evasion tactic, we enforce a **Coexistence Principle**. If dynamic triggers do not fire because of dormancy, 
                          the static analysis baseline (MobSF flags, APKiD packer matches, and Quark engine crimes) guarantees that a high risk score remains. 
                          However, if sandbox telemetry confirms active accessibility abuse or overlay injection, the score scales to the Critical band.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: DB specs */}
                  <div className="space-y-4">
                    <div className="border border-border/40 bg-card/25 rounded-xl p-5 space-y-3.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Database Schema Extension</h4>
                      
                      <div className="space-y-3 text-[11px] text-muted-foreground">
                        <div>
                          <strong className="text-foreground block">analyses table updates</strong>
                          Extended the PostgreSQL table to store <code>banking_fraud_risk_score</code> (Integer), <code>banking_fraud_breakdown</code> (JSONB), and <code>attack_phases</code> (JSONB) to cache pipeline traces.
                        </div>
                        <div>
                          <strong className="text-foreground block">recalculations</strong>
                          Calculations are executed and committed on the Python server-side, preventing potential scoring variance from loose AI output values.
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
}
