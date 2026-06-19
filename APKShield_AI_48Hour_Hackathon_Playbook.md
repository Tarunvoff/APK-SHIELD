# APKShield AI — 48-Hour Hackathon Execution Playbook
### Bank of India Hackathon: Generative AI-Based Automated Analysis and Risk Scoring of Fraudulent APKs

---

## ✅ IMPLEMENTATION STATUS (as of project audit)

**Legend:** ✅ Done · ⚠️ Partial · ❌ Not built

### Phase 1 — Static Analysis Platform (STRONG)
| Item | Status |
|---|---|
| APKTool integration | ✅ |
| JADX decompilation | ✅ |
| Androguard DEX analysis | ✅ |
| MobSF integration (Docker sidecar) | ✅ |
| Quark behavioral rules | ✅ |
| APKiD packer detection | ✅ |
| Static scanner (regex / code patterns) | ✅ |
| OWASP MASVS rule engine | ✅ |
| MITRE ATT&CK Mobile mapping | ✅ |
| VirusTotal threat intel (hash-only) | ✅ |
| Gemini AI malware analyst | ✅ |
| Gemini AI copilot (per-finding explainer) | ✅ |
| Generic risk scoring engine (8-factor) | ✅ |
| Vulnerability Register (DB + API + UI tab) | ✅ |
| Permissions Audit UI tab | ✅ |
| Gemini AI Assessment UI tab | ✅ |
| Upload → analyze → poll flow | ✅ |
| Analysis pipeline progress timeline | ✅ |
| Report export API | ✅ |
| FastAPI + Celery + PostgreSQL + Redis | ✅ |
| Docker Compose (postgres, redis, mobsf, backend, worker, frontend) | ✅ |
| Next.js 15 SOC dashboard | ✅ |

### Phase 2 — Hackathon MVP (MOSTLY NOT BUILT)
| Item | Status |
|---|---|
| Frida runtime monitoring (6 hooks) | ❌ stub only (`frida_stub.py`) |
| mitmproxy network capture | ❌ |
| Isolated Android emulator setup | ❌ |
| `runtime_findings` DB field + ingestion | ❌ |
| `network_events` DB field + ingestion | ❌ |
| Banking Fraud Risk Score (5-factor formula) | ❌ |
| Banking Fraud Risk Score UI panel | ❌ |
| AI Attack Chain Reconstruction (`attack_phases[]`) | ⚠️ prose in Gemini prompt only |
| Overlay/Accessibility heuristic detector (dedicated) | ⚠️ scattered static signals only |
| Runtime & Network Findings dashboard tab | ❌ |
| Attack Chain Timeline UI (victim narrative) | ❌ |
| Fraud Capability Graph (visual) | ❌ |
| Combined static + runtime + network JSON | ❌ |
| Demo sample prep / rehearsed demo / PPT deck | ❌ |

**Overall:** Phase 1 is ~95% complete. Phase 2 P0 items are ~5% complete (stubs + partial AI labels only).

---

## TASK 1 — Solution Maturity vs. BOI Problem Statement

The problem statement asks for four capabilities. Here is the honest gap assessment:

| Problem Statement Requirement | Current Maturity | Gap | **Built?** |
|---|---|---|---|
| Automated APK analysis | ✅ Strong (APKTool, JADX, Androguard, MobSF, Quark, APKiD) | None — this is your strongest asset | ✅ |
| Reverse engineering / code interpretation | ✅ Strong (decompilation + Gemini summarization) | Missing: *runtime* reverse engineering (everything is static) | ✅ static only |
| Detection of runtime activities & network communications | ❌ Not built | This is the single largest hole — judges will ask "what does it do when it *runs*?" | ❌ |
| Malware pattern recognition + threat severity classification | ✅ Strong (Gemini classification, MITRE/OWASP mapping, risk score) | Needs a banking-specific lens, not generic malware lens | ✅ |
| Risk scores + investigation reports with recommendations | ✅ Strong | Needs a distinctly "Banking Fraud Risk Score" framing vs. generic malware score | ⚠️ generic score only |

**Verdict:** You have built an excellent **static** triage engine. What you are missing is the part that makes judges lean forward: proof the APK actually *does* something malicious when executed, and a fraud-specific (not generic-malware) verdict. That gap is exactly what 48 hours should close — narrowly.

---

## TASK 2 — Highest-Impact Missing Features

Ranked by what most directly closes the gap above:

1. **Lightweight Runtime Monitoring (Frida-based)** — proves "dynamic analysis" claim with real evidence, not just a roadmap slide. ❌
2. **Network Communication Capture (mitmproxy)** — shows C2/exfiltration in real packets, the most visceral evidence of fraud. ❌
3. **Banking Fraud Risk Score (separate from generic malware score)** — directly answers the problem statement's "risk scoring" language in bank-relevant terms. ❌
4. **AI Attack Chain Reconstruction** — turns disconnected findings into a single causal narrative ("this is how the customer's money would have been stolen"). ⚠️
5. **Overlay/Accessibility Heuristic Detector** — the single most relevant Indian-banking-trojan signature; cheap to build, very high relevance. ⚠️

Everything else (multi-agent orchestration, vector DB attribution, threat knowledge graphs, emulator cloaking, etc.) is Phase 3/4 territory — do not touch it in 48 hours.

---

## TASK 3 — Feature Ranking Matrix

Scored 1–10 (10 = highest):

| Feature | Effort (lower=better, inverted shown) | Demo Value | Innovation | Judge Appeal | **Build Priority** | **Built?** |
|---|---|---|---|---|---|---|
| Frida Runtime Monitor (curated hooks) | 6/10 effort | 10 | 8 | 10 | **P0** | ❌ |
| Network Capture (mitmproxy, no SSL bypass needed if using a controlled sample) | 4/10 effort | 9 | 6 | 9 | **P0** | ❌ |
| Banking Fraud Risk Score model | 3/10 effort | 8 | 7 | 10 | **P0** | ❌ |
| AI Attack Chain Reconstruction (prompt-engineered, not new infra) | 3/10 effort | 10 | 9 | 10 | **P0** | ⚠️ |
| Overlay/Accessibility heuristic flagging | 4/10 effort | 7 | 6 | 9 | **P1** | ⚠️ |
| Fraud Capability Graph (visual) | 5/10 effort | 9 | 7 | 9 | **P1** | ❌ |
| SSL pinning bypass automation | 8/10 effort | 5 | 6 | 5 | **Skip** |
| Multi-agent orchestration framework | 9/10 effort | 4 | 8 | 4 | **Skip** |
| Malware family DNA/vector attribution | 9/10 effort | 4 | 7 | 4 | **Skip** |
| Threat Knowledge Graph (Neo4j) | 9/10 effort | 3 | 6 | 3 | **Skip** |
| Sandbox anti-evasion (STDNeut, kernel hooks) | 10/10 effort | 2 | 8 | 2 | **Skip** |

**P0 items are the entire scope of the 48-hour MVP. P1 items are stretch goals only if P0 finishes early.**

---

## TASK 4 — Smallest Possible Phase 2 MVP

Design principle: **do not build a real dynamic-analysis platform. Build a believable, narrow, demo-safe slice of one.**

### MVP Scope (exactly this, nothing more):
1. **One pre-vetted malicious sample** (e.g., a known banking trojan APK from a public malware research corpus, run only in an isolated emulator/VM you control — never live customer infrastructure). ❌
2. **A fixed Frida script bundle** with ~6 hardcoded hooks (not a dynamic hook-generation engine): ❌
   - `AccessibilityService.performGlobalAction()` / `dispatchGesture()` ❌
   - `SmsManager.sendTextMessage()` / inbound SMS receiver ❌
   - `WindowManager.addView()` with `TYPE_APPLICATION_OVERLAY` ❌
   - `ClipboardManager.getPrimaryClip()` ❌
   - `DexClassLoader.loadClass()` ❌
   - `HttpURLConnection`/`OkHttp` request logging ❌
3. **mitmproxy** running in transparent mode on the emulator capturing the resulting traffic (domains, POST payload shapes — not full decryption unless trivially needed for your one sample). ❌
4. **A single results JSON** combining Phase 1 static findings + these 6 runtime signals + the captured network events. ❌ *(static findings only ✅)*
5. **One Gemini prompt** that takes that JSON and produces: Banking Fraud Risk Score, attack chain narrative, MITRE mapping. (No new agent framework — just one well-engineered call into your existing Gemini integration.) ⚠️ *(Gemini + MITRE ✅; banking score + attack chain schema ❌)*
6. **One new dashboard tab**: "Runtime & Network Findings" + "Banking Fraud Risk Score" panel + "Attack Chain Timeline." ❌

### Explicitly out of scope for the MVP:
- Anti-emulator evasion countermeasures
- Automated UI exercising (Appium) — manually trigger the 3–4 actions needed for your one demo sample
- SSL pinning bypass — pick a sample that doesn't pin, or capture pre-pinning traffic
- Any "autonomous agent that writes its own hooks" — this is Phase 3, not Phase 2

This MVP is fully scriptable, deterministic, and rehearsable — which matters more than generality during a 3-minute demo.

---

## TASK 5 — Compelling Banking Fraud Case Study

### "Operation Fake BOI KYC" (composite, modeled on real Indian banking-trojan TTPs — BankBot-YNRK / KYCShadow / Drinik patterns)

**Narrative for the deck and demo:**

> A Bank of India customer receives a WhatsApp message: *"Your KYC will expire in 24 hours. Update now to avoid account freeze."* with a link to `BOI-KYC-Update.apk`. The customer installs it. The app requests Accessibility access disguised as "required for KYC verification." Once granted, it:
> 1. Hides its own launcher icon to avoid suspicion.
> 2. Silently grants itself SMS and overlay permissions using auto-click via Accessibility.
> 3. Waits for the customer to open the real BOI banking app, then injects a pixel-perfect fake login overlay.
> 4. Captures the entered net-banking credentials and UPI PIN.
> 5. Intercepts the OTP SMS from the bank, suppresses the notification sound, and forwards it via HTTP POST to a C2 server.
> 6. The attacker completes a fraudulent transaction before the customer notices anything wrong.

This single narrative becomes the **spine of your entire presentation and demo** — every slide should map back to "where in this story does APKShield AI intervene?"

---

## TASK 6 — 3-Minute Demo Flow

| Time | Step | Screen | What You Say | **Built?** |
|---|---|---|---|---|
| 0:00–0:20 | Upload | Upload page, drag-and-drop the sample APK | "This is the exact APK a BOI customer would receive over WhatsApp claiming to be a KYC update." | ✅ |
| 0:20–0:45 | Reverse Engineering | Analysis detail page, live progress tracker | "APKShield decompiles it instantly — APKTool, JADX, Androguard pull apart the manifest and bytecode in seconds." | ✅ |
| 0:45–1:10 | Static Findings | Vulnerability Register tab | "Already we see dangerous permissions, hardcoded endpoints, and OWASP MASVS violations — this alone would take a human analyst hours." | ✅ |
| 1:10–1:40 | Runtime Monitoring | New "Runtime Findings" tab | "Now watch what happens when we actually execute it. Accessibility auto-clicks, an overlay window deploys the instant the real BOI app opens." | ❌ |
| 1:40–2:05 | Network Detection | Network tab with captured traffic | "Here's the OTP being silently POSTed to a C2 domain in Southeast Asia, encoded and encrypted — captured live." | ❌ |
| 2:05–2:30 | Banking Fraud Risk Score | Risk score gauge, banking-specific breakdown | "This isn't a generic malware score. It's a 94/100 *Banking Fraud Risk* — broken down into Interception, Impersonation, Evasion, and Exfiltration capability." | ⚠️ *(generic gauge ✅; banking breakdown ❌)* |
| 2:30–2:50 | Attack Chain Reconstruction | AI-generated timeline/graph | "Gemini reconstructs the full attack chain — from install to money loss — mapped to MITRE ATT&CK Mobile." | ⚠️ *(MITRE + AI summary ✅; attack chain timeline ❌)* |
| 2:50–3:00 | Executive Recommendation | Executive summary card | "And finally, a plain-English recommendation a fraud team or CISO can act on immediately — block this C2 IP, alert customers who received this APK hash." | ⚠️ *(AI assessment prose ✅; C2-specific actions need runtime data ❌)* |

**Expected judge reaction at each peak moment:** the overlay deployment (1:10–1:40) and the live OTP exfiltration capture (1:40–2:05) are your two "wow" beats — design the demo so nothing technical can fail right before or during those two moments. Have a recorded video backup.

---

## TASK 7 — Banking Fraud Risk Score Model ❌ *Not implemented — generic 8-factor score exists instead*

A weighted, explainable model — deliberately simple enough to defend live under judge questioning.

```
Banking Fraud Risk Score (0–100) =
   0.30 × Interception Capability Score      (SMS/OTP read, clipboard, keylogging via Accessibility)
 + 0.25 × Impersonation Capability Score      (overlay injection, fake login screens, banking package targeting)
 + 0.20 × Evasion & Persistence Score         (icon hiding, device admin abuse, anti-uninstall, obfuscation/packer use)
 + 0.15 × Exfiltration Score                  (C2 communication post-credential-capture, encrypted POST payloads, DGA-like domains)
 + 0.10 × Threat Intelligence Corroboration   (VirusTotal hits, known malicious ASN/IP, known banking-trojan string signatures)
```

Each sub-score (0–100) is itself a simple rule-based aggregation of binary/graded signals already produced by your pipeline (static + new runtime + network signals) — **not** a black-box ML model. This is intentional: judges (especially security architects) trust explainable scoring far more than an opaque ML number, and it's defensible in Q&A.

**Severity bands:** 0–30 Low · 31–60 Medium · 61–80 High · 81–100 Critical (Active Banking Trojan).

Frame this explicitly against the existing generic malware score in your deck: *"VirusTotal tells you it's malicious. APKShield tells you it's actively trying to steal money from a BOI customer, and how."*

---

## TASK 8 — Runtime Monitoring MVP (Frida) ❌ *Stub only — not wired to pipeline*

**Architecture (build exactly this, nothing more):**

```
Sample APK → Isolated Android Emulator (controlled lab VM, network-isolated except to your mitmproxy)
           → frida-server attached
           → Fixed hook bundle (6 hooks, see Task 4) loaded via Java.perform()
           → Each hook writes a structured event to a local JSONL log:
                { "timestamp", "hook", "method", "args_summary", "thread" }
           → Manual trigger script (you tap through: grant permission → open fake "BOI app" stub → wait for overlay → wait for SMS simulation)
           → Log file ingested by backend as "runtime_findings" linked to the existing Analysis record
```

**Key engineering shortcut:** you do not need a generic instrumentation framework. Hardcode the hook script for your one demo sample (or 2–3 backup samples). Generalizing hook selection is Phase 3 work — for the hackathon, a fixed script that reliably fires every time you press "run" is far more valuable than a flexible system that might fail live.

**Safety note:** run this only against your own controlled/isolated sample(s), in an isolated VM/emulator with no access to real networks or real banking infrastructure — both for legal/ethical safety and demo reliability.

---

## TASK 9 — AI Attack Chain Reconstruction Module ⚠️ *Partial — Gemini prompt exists; no `attack_phases[]` schema or dedicated module*

This does **not** require new agent infrastructure — it's a single, well-designed Gemini call against your existing integration.

**Input payload (JSON):**
```json
{
  "static_findings": [...],          // existing Phase 1 output
  "runtime_events": [...],           // new: the 6-hook JSONL log, summarized
  "network_events": [...],           // new: mitmproxy capture summary (domains, payload shapes, timing)
  "threat_intel": {...},             // existing VirusTotal data
  "permissions": [...]               // existing
}
```

**Prompt skeleton:**
```
SYSTEM: You are a senior mobile fraud forensics analyst. Given the telemetry below,
reconstruct the precise, chronological attack chain a victim would experience, from
installation to financial loss. For each phase, name the technique, the MITRE ATT&CK
Mobile mapping, and the evidence (file/line, hook, or network event) supporting it.

OUTPUT SCHEMA:
{
  "attack_phases": [
     {"phase": "", "technique": "", "mitre_id": "", "evidence": "", "narrative": ""}
  ],
  "executive_summary": "",
  "banking_fraud_risk_score": int,
  "recommended_actions": []
}
```

This single structured call produces the timeline, the executive summary, and feeds the risk score panel — three UI elements from one engineered prompt. This is your highest "innovation-per-hour-of-work" feature.

---

## TASK 10 — Final 48-Hour Execution Plan

### Hour 0–6: Setup & Sample Prep
- Lock down 1 primary + 1 backup malicious sample (isolated lab use only) matching the BOI-KYC narrative. ❌
- Stand up isolated emulator + frida-server + mitmproxy in your lab VM. ❌
- Confirm the sample actually exercises Accessibility/overlay/SMS/network behavior reliably. ❌

### Hour 6–16: Runtime Monitoring Build
- Write and test the fixed 6-hook Frida script. ❌
- Build the JSONL → backend ingestion endpoint, link to existing `Analysis` model (extend, don't redesign schema). ❌
- Validate hooks fire consistently across 5+ repeated runs. ❌

### Hour 16–24: Network Capture
- Configure mitmproxy transparent mode on the emulator. ❌
- Capture and summarize traffic for the demo sample (domains, payload shape, timing relative to OTP receipt). ❌
- Pipe network summary into the same ingestion endpoint. ❌

### Hour 24–32: Risk Score + Attack Chain
- Implement the Banking Fraud Risk Score formula (Task 7) as a pure backend function over existing + new findings. ❌
- Build and test the Gemini attack-chain prompt (Task 9); iterate on output quality with real data from your sample. ⚠️

### Hour 32–40: Frontend Integration
- Add "Runtime & Network Findings" tab. ❌
- Add Banking Fraud Risk Score gauge/breakdown panel. ❌ *(generic `RiskScoreGauge` ✅)*
- Add Attack Chain Timeline visual (simple vertical stepper is enough — do not over-engineer). ❌ *(pipeline `AnalysisTimeline` ✅ — different feature)*

### Hour 40–44: Rehearsed Demo + Recorded Backup
- Run the full pipeline end-to-end 5+ times. ⚠️ *(static pipeline only)*
- Record a clean video backup of the exact demo flow in case of live failure. ❌
- Time the walkthrough to fit 3 minutes precisely. ❌

### Hour 44–48: Deck Finalization + Q&A Prep
- Finalize all 20 slides (Section below). ❌
- Run a mock judge Q&A session using Section 17 questions. ❌
- Sleep. Seriously — judges notice a sharp, rested team more than one extra slide. —

---

## TASK 11 — Final 20-Slide PPT Structure

Depth tags: **B**=Business, **T**=Technical, **R**=Research, **I**=Innovation, **D**=Demo

| # | Slide Title | Objective | Key Message | Visual Layout | Diagrams Required | Depth | Judge Takeaway | **Product Ready?** |
|---|---|---|---|---|---|---|---|---|
| 1 | The Problem: A Trillion-Rupee Blind Spot | Frame mobile fraud as systemic | Banks lose visibility the moment fraud moves to a customer's phone | Full-bleed stat visual, minimal text | Stat callouts (loss figures, mobile fraud growth) | B | "This is a real, large, growing problem" | N/A |
| 2 | Banking Fraud by the Numbers | Quantify urgency | India-specific UPI/OTP fraud trend | Bar/line chart of fraud growth | Trend chart | B | Urgency is data-backed | N/A |
| 3 | BOI Problem Statement, Decoded | Show precise alignment | Every clause of the problem statement is addressed | 4-quadrant mapping diagram | Requirement→Capability mapping diagram | B | "They read the brief carefully" | ⚠️ |
| 4 | Why Existing Tools Fall Short | Differentiate | Scanners say "malicious," not "how it steals money" | Comparison table (MobSF/VT/CrowdStrike vs. APKShield) | Comparison matrix | B/T | Competitive awareness | N/A |
| 5 | Introducing APKShield AI | Vision statement | A Banking Fraud Intelligence Platform, not a scanner | Single bold diagram: Scanner vs. CTI Platform | Conceptual diagram | I | Memorable positioning line | N/A |
| 6 | System Architecture (End-to-End) | Show full pipeline | Upload → Static → Runtime → Network → AI → Score → Report | Full architecture diagram | Architecture flow diagram | T | "This is real engineering, not a mockup" | ⚠️ *(static half ✅)* |
| 7 | Static Analysis Pipeline | Detail Phase 1 | 6 engines fused into one normalized findings set | Pipeline diagram (APKTool→JADX→Androguard→MobSF→Quark→APKiD) | Pipeline diagram | T | Depth of existing build | ✅ |
| 8 | Reverse Engineering at Machine Speed | Show decompilation value | Minutes, not days | Before/after code snippet visual | Code diff/snippet visual (minimal) | T | Time compression is real | ✅ |
| 9 | Threat Intelligence Layer | External enrichment | VirusTotal-grounded, privacy-safe (hash-only) | Data flow diagram: hash→VT→reputation | Threat intel flow diagram | T | Privacy-conscious design | ✅ |
| 10 | GenAI Malware Analyst | Explain Gemini's role | Structured JSON in, structured verdict out | Input/output schema visual | I/O schema diagram | T/I | Not "magic AI," an engineered pipeline | ✅ |
| 11 | Risk Scoring Engine | Explain base scoring | Quark + APKiD + VT fused into one score | Formula visual + gauge | Scoring formula diagram | T | Explainability builds trust | ✅ |
| 12 | MITRE ATT&CK Mobile Mapping | Show standards alignment | Every finding maps to a recognized framework | MITRE matrix heatmap | ATT&CK heatmap | T/R | Industry-standard rigor | ✅ |
| 13 | Banking Fraud Risk Score (NEW) | Differentiator #1 | Risk reframed in financial-crime terms, not generic malware terms | Radial gauge + 5-factor breakdown bars | Risk breakdown chart | I | "This is built *for banks*" | ❌ |
| 14 | Dynamic Analysis Architecture (NEW) | Show Phase 2 build | Frida + isolated emulator + mitmproxy | Architecture diagram (emulator/hooks/proxy) | Dynamic analysis architecture diagram | T/I | Proof of "runtime" claim | ❌ |
| 15 | Runtime Monitoring in Action (NEW) | Show real signals | Accessibility abuse + overlay + SMS hooks firing | Hook event timeline/log visual | Event timeline diagram | T/D | Concrete, not theoretical | ❌ |
| 16 | Attack Chain Reconstruction (NEW) | Show AI synthesis | Raw signals → single causal fraud narrative | Vertical attack-chain stepper diagram | Attack chain diagram | I/D | The "aha" moment before the demo | ⚠️ |
| 17 | Case Study: The Fake BOI KYC APK | Ground everything in one story | Walk the narrative from Task 5 | Comic-strip style attack-chain panels | Narrative storyboard diagram | D | Emotional + technical anchor | N/A |
| 18 | Live Demo Walkthrough | Execute Task 6 demo | (Live or recorded backup) | Full-screen product UI | None (live product) | D | Direct product credibility | ⚠️ *(static demo only)* |
| 19 | Research Contributions | Show academic rigor | Multi-source fused detection is a publishable contribution | Short bullet list + 1 citation graphic | Minimal — citation graphic | R | Differentiates from "just a coding project" | N/A |
| 20 | Roadmap & Ask | Close with vision + scale | Phase 3/4 vision, banking pilot ask | Simple 4-phase timeline (no overpromising on Phase 2 work already shown) | Phased roadmap timeline | B | Leaves judges thinking "fundable" | N/A |

**Visual ratio check:** every slide above is diagram/chart/visual-led with short supporting text — this naturally enforces the 70/30 visual-to-text ratio.

---

## TASK 12 — Visual Storytelling Strategy (Section 14 detail)

| Visual Type | Where Used | Why It Speeds Judge Comprehension |
|---|---|---|
| Architecture flow diagram | Slides 6, 14 | Judges (especially architects) grasp system design in seconds vs. paragraphs |
| ATT&CK heatmap | Slide 12 | Instantly signals "industry-standard," no explanation needed |
| Risk breakdown bar/radial chart | Slide 13 | Makes an abstract "94/100" feel evidence-based, not arbitrary |
| Event timeline (runtime hooks) | Slide 15 | Shows *temporal* causality — proves it's not a static checklist |
| Attack-chain stepper/storyboard | Slides 16–17 | Converts technical findings into a story a non-technical exec can retell afterward |
| Comparison matrix | Slide 4 | One glance shows competitive whitespace without reading prose |
| Live UI screenshots | Slide 18 | Product credibility — judges trust working software over slides |

Avoid: dense bullet slides, paragraph-heavy research citations on-slide (move citations to an appendix/backup slide), generic stock startup imagery.

---

## TASK 13 — Technical Depth Calibration (Section 15 check)

Target: 20% Business / 50% Technical / 15% Research / 15% Innovation

| Category | Slides | Count | % |
|---|---|---|---|
| Business | 1, 2, 3, 4(partial), 20 | 5 | 25%* |
| Technical | 6, 7, 8, 9, 11, 12, 14, 15 | 8 | 40% |
| Research | 19, 12(partial) | ~2 | 10%* |
| Innovation | 5, 10, 13, 16 | 4 | 20%* |
| Demo | 17, 18 | 2 | 10% |

*Slides 4 and 12 are dual-tagged in the table above (B/T and T/R respectively), which is why raw percentages shift slightly from the 20/50/15/15 target — this is intentional: dual-purpose slides are more time-efficient for a 20-slide cap than forcing artificially separated single-purpose slides. If a judge panel skews more technical (architects/SOC), spend more live time on slides 6–16; if it skews executive, spend more time on 1–5 and 13.

---

## TASK 16 — Top 25 Judge Questions & Defenses

**Security Architects**
1. *Why use Gemini specifically?* — Strong structured-output reliability, large context window for decompiled code, and Google's safety tooling for production deployment; architecture is model-agnostic, so it can be swapped for an on-prem LLM for data-sovereignty-sensitive banking deployments.
2. *Why not just use MobSF?* — MobSF is one engine inside our pipeline, not a replacement for it; we fuse MobSF with five other engines plus runtime/network telemetry plus AI synthesis — MobSF alone gives raw findings, not a fraud verdict.
3. *How is this different from VirusTotal?* — VT tells you a hash has been seen before; APKShield tells you what an *unseen* sample does, even with zero prior detections, by reasoning over decompiled code and runtime behavior.
4. *Is the static scanner just regex — how robust is that really?* — Regex catches known patterns cheaply; it's one of six fused signals, not the sole detector — APKiD/Quark/MobSF and runtime hooks catch what regex misses.
5. *How do you handle obfuscated/packed APKs?* — Phase 1 flags packing via APKiD; Phase 2 (built in this 48-hour sprint) adds runtime memory/string capture via Frida specifically to unpack at execution time, since static tools alone are blind to runtime-decrypted payloads.
6. *What's your false positive rate?* — Honest answer: not yet benchmarked against a labeled dataset at hackathon scale; the explainable, weighted scoring design (not opaque ML) is specifically chosen to keep false positives interpretable and tunable rather than claiming an unverified number.
7. *Is the system itself secure (can a malicious APK attack APKShield)?* — All execution happens in an isolated, network-restricted emulator/VM; no sample code runs on production infrastructure; this is explicitly called out as a Phase 2 design constraint.

**BOI Executives**
8. *What's the cost to run this at scale?* — Static pipeline is cheap (commodity compute); dynamic/runtime analysis is the expensive tier — architecture intentionally gates only high-risk/ambiguous samples into the costly dynamic pipeline.
9. *How fast is a full scan?* — Static pipeline: seconds to low minutes; runtime/network tier: a few minutes per sample, run selectively, not on every file.
10. *Can this integrate into our existing fraud workflow?* — Yes, via API — designed so a bank's app can silently forward a customer-reported APK and receive a structured risk verdict.
11. *What's the ROI case?* — Reduces analyst hours per investigation from hours/days to minutes, and reduces successful ATO fraud by catching distribution before mass exploitation.
12. *Is customer data ever exposed to third parties (VirusTotal, Gemini)?* — Only the SHA256 hash is sent to VirusTotal (not the binary or customer data); Gemini receives decompiled code/metadata, not customer PII — this should be explicitly verified in your actual implementation before claiming it live.
13. *Why should we trust an AI-generated verdict for fraud decisions?* — The AI synthesizes findings already produced by deterministic engines (MITRE mapping, static rules, runtime hooks); it's a narrative/reasoning layer over verifiable evidence, not the sole source of truth — every AI claim is traceable to underlying evidence.

**SOC Analysts**
14. *Can analysts override or annotate findings?* — This should be a near-term roadmap item if not already in the dashboard; flag honestly if not yet built.
15. *Does it integrate with our SIEM?* — Not in the 48-hour MVP; structured JSON output is designed to be SIEM-ingestible as a near-term integration.
16. *How do you avoid alert fatigue?* — Single unified Banking Fraud Risk Score plus severity-tiered findings, instead of dumping raw logs — explicitly designed against the "wall of alerts" problem competitors create.
17. *What happens with ambiguous/borderline samples?* — They get routed into the dynamic analysis tier for deeper evidence rather than a binary verdict at the static stage.

**AI/ML Experts**
18. *How do you prevent hallucination in the AI verdict?* — Structured JSON output schema, grounded entirely in pipeline-extracted evidence fields (not freeform generation), with every claim traceable to a specific finding/hook/network event.
19. *Why not train a custom classifier instead of using an LLM?* — Classifiers suffer from concept drift against rapidly evolving obfuscation; an LLM reasoning over decompiled semantics generalizes better to novel variants without retraining — acknowledged as a hypothesis to validate, not a proven claim, at hackathon stage.
20. *How do you handle prompt injection from malicious code/strings inside the APK?* — Inputs to the LLM are structured/escaped JSON fields, not raw execution of APK-embedded text as instructions; this is a known risk class ("Promptware") that should be explicitly designed against, not ignored.
21. *What's your evaluation methodology?* — Reference the recommended datasets (e.g., labeled malware corpora) as the intended benchmarking approach; be honest that hackathon-stage validation is on a small curated sample set, not a full benchmark.

**Malware Analysts**
22. *Can this detect zero-day/unknown malware families?* — Behavioral/capability-based detection (Accessibility abuse, overlay injection, OTP interception patterns) doesn't depend on known signatures, unlike hash/YARA-based tools — this is the core argument for why it generalizes.
23. *How do you defeat anti-emulator/anti-Frida malware?* — Acknowledged as a known limitation at hackathon stage; Phase 2/3 roadmap (stealthy emulation, kernel-level hooking) is the architecturally correct next step, explicitly not attempted in 48 hours.
24. *What if the malware doesn't trigger its payload during your fixed runtime window?* — Honest limitation of a time-boxed MVP; full product would use automated UI exercising and longer dwell time/condition-triggering simulation.
25. *Can this scale to thousands of samples a day for a bank?* — Static tier scales horizontally easily; dynamic tier requires a gating ML/heuristic model to triage which samples deserve the expensive runtime pipeline — described as architecture, not yet load-tested.

---

## TASK 18 — Winning Strategy: Feature Comparison & Emphasis

**Typical hackathon competitor:** "APK Scanner + LLM Summary" — runs one static tool, feeds output into an LLM for a paragraph summary.

| Capability | Typical Competitor | APKShield AI | **Built?** |
|---|---|---|---|
| Static Analysis | Single tool, shallow | 6 fused engines, OWASP MASVS + MITRE mapped | ✅ |
| Dynamic Analysis | None | Frida runtime hooks + network capture (built in this sprint) | ❌ |
| Threat Intelligence | None or generic | VirusTotal, hash-only privacy-safe | ✅ |
| Fraud Attribution | None ("it's malware") | Banking-specific capability categorization | ⚠️ |
| Attack Chain Reconstruction | None | AI-synthesized causal narrative w/ MITRE mapping | ⚠️ |
| Risk Scoring | Generic 0–100 "maliciousness" | Banking Fraud Risk Score, 5-factor explainable model | ⚠️ *(generic score ✅)* |
| AI Role | Summarization only | Structured reasoning grounded in deterministic evidence | ✅ |

### Feature ranking for presentation emphasis (highest to lowest):

1. **Banking Fraud Risk Score** — highest BOI relevance, highest judge impact, easy to explain in 30 seconds.
2. **Attack Chain Reconstruction** — highest innovation + demo value combined; this is your "wow" slide.
3. **Runtime Monitoring (Frida)** — proves you went beyond static analysis; closes your biggest credibility gap.
4. **Network Communication Detection** — most visceral, concrete evidence ("look, it's stealing the OTP right now").
5. **MITRE/OWASP-grounded static pipeline** — your foundation; necessary credibility but not the emotional centerpiece.

**The presentation should spend disproportionate time on items 1–4.** Item 5 (your existing Phase 1 work) should be compressed into 2–3 slides max — it's necessary proof of engineering depth, but it's not what wins; it's what *qualifies* you to be taken seriously while items 1–4 win the room.

---

## TASK 12 (final) — What Should NOT Be Built Before the Deadline

Explicitly do not attempt any of the following in 48 hours — each is a credible Phase 3/4 item that will burn your remaining time without proportional demo payoff:

- Anti-emulator/sandbox-cloaking countermeasures (STDNeut, kernel-level syscall monitoring)
- Automated SSL pinning bypass for arbitrary apps (pick non-pinning or pre-pinned-capture samples instead)
- A generic/dynamic hook-generation engine (hardcode the hook bundle)
- Multi-agent orchestration framework (LangChain/LlamaIndex, multiple specialized agents) — use one well-engineered prompt instead
- Vector database / malware DNA similarity attribution
- Neo4j threat knowledge graph
- Automated UI exercising via Appium across arbitrary apps (manually trigger your one demo sample's behavior)
- Any claim of production-scale benchmarking, false-positive rates, or large-dataset evaluation you haven't actually run
- New authentication, multi-tenant, or enterprise deployment infrastructure
- Building support for more than 1–2 demo samples — depth and reliability on one sample beats breadth across many

**Guiding principle for the next 48 hours:** every hour should go toward making the existing static pipeline + one narrow, reliable runtime/network/AI slice *demo-perfect*, not toward adding features that exist only as roadmap bullet points.
