"""
APKShield AI — Phase 2 Multi-Agent AI Orchestrator

Three sequential Gemini calls that produce:
  Agent 1 → static capability signals (interception, impersonation, evasion, exfiltration)
  Agent 2 → behavioral attack chain (MITRE ATT&CK mapped, chronological)
  Agent 3 → banking fraud risk score (5-factor weighted, 0-100) + executive output

Run with:
    from agents.orchestrator import run_phase2_orchestrator
    result = await run_phase2_orchestrator(analysis)

ALTER TABLE commands for existing PostgreSQL databases:
    ALTER TABLE analyses ADD COLUMN IF NOT EXISTS runtime_findings JSONB;
    ALTER TABLE analyses ADD COLUMN IF NOT EXISTS network_events JSONB;
    ALTER TABLE analyses ADD COLUMN IF NOT EXISTS attack_phases JSONB;
    ALTER TABLE analyses ADD COLUMN IF NOT EXISTS banking_fraud_risk_score INTEGER;
    ALTER TABLE analyses ADD COLUMN IF NOT EXISTS banking_fraud_breakdown JSONB;
"""
import json
import logging
from typing import Optional

import google.generativeai as genai

from app.config import settings

logger = logging.getLogger(__name__)


# ─── Gemini JSON helper ───────────────────────────────────────────────────────

def _build_model():
    """Build a Gemini model instance configured for JSON output."""
    if not settings.is_ai_enabled:
        return None
    genai.configure(api_key=settings.google_api_key)
    return genai.GenerativeModel(
        model_name=settings.gemini_model,
        generation_config=genai.GenerationConfig(
            response_mime_type="application/json",
            temperature=0.1,
            top_p=0.9,
            max_output_tokens=8192,
        ),
    )


def _call_gemini(model, system_prompt: str, user_prompt: str, fallback: dict) -> dict:
    """
    Make a single synchronous Gemini call and parse JSON.
    Retries once on JSON parse failure, then returns fallback.
    """
    if model is None:
        logger.warning("[Orchestrator] AI disabled — no API key, returning fallback")
        return fallback

    full_prompt = f"{system_prompt}\n\n{user_prompt}"

    for attempt in range(2):
        try:
            response = model.generate_content(full_prompt)
            text = response.text.strip()
            # Strip markdown code fences if present
            if text.startswith("```json"):
                text = text[7:]
            if text.startswith("```"):
                text = text[3:]
            if text.endswith("```"):
                text = text[:-3]
            return json.loads(text.strip())
        except json.JSONDecodeError as e:
            if attempt == 0:
                logger.warning(f"[Orchestrator] JSON parse error (attempt 1), retrying: {e}")
                continue
            logger.error(f"[Orchestrator] JSON parse failed after retry: {e}")
            return {**fallback, "parse_error": True, "raw_text": text[:500]}
        except Exception as e:
            logger.error(f"[Orchestrator] Gemini API error: {e}")
            return {**fallback, "api_error": str(e)}

    return fallback


# ─── Agent 1: Static Capability Analyst ──────────────────────────────────────

AGENT1_SYSTEM = """
You are an expert mobile malware reverse engineer and Threat Intelligence analyst specializing in Android Banking Trojans (e.g., Anubis, Cerberus, TeaBot, Xenomorph, Hydra).
Your role is to perform static capability mapping by analyzing decompiled findings, permissions, API calls, and indicators.

Look specifically for the following banking fraud signals:
1. Interception Capabilities: SMS broadcast receivers, notification listener services, call forward handlers, or audio recording permissions.
2. Impersonation Capabilities: System alert window (overlay permissions), accessibility service usage for auto-granting permissions or click-jacking, query package managers targeting banking or crypto wallet apps.
3. Evasion & Persistence: Device admin requests, boot completed receivers, root check APIs, emulator detection signatures, packers, or obfuscated smali/dex loading.
4. Exfiltration: Hardcoded C2 domains/IPs, socket/HTTP upload endpoints, contact list access, location access, or SMS sending commands.

Provide high-fidelity mapping of these signals based on the input data.
Return ONLY a valid JSON object matching the requested schema. No markdown formatting.
""".strip()

AGENT1_USER_TEMPLATE = """
Static findings: {static_findings_json}
Permissions: {permissions_json}
VirusTotal data: {vt_json}

Extract banking-fraud-relevant capability signals. Return this exact schema:
{{
  "interception_signals": [{{"signal": "", "evidence": "", "confidence": "HIGH|MEDIUM|LOW"}}],
  "impersonation_signals": [{{"signal": "", "evidence": "", "confidence": "HIGH|MEDIUM|LOW"}}],
  "evasion_signals": [{{"signal": "", "evidence": "", "confidence": "HIGH|MEDIUM|LOW"}}],
  "exfiltration_signals": [{{"signal": "", "evidence": "", "confidence": "HIGH|MEDIUM|LOW"}}],
  "targeted_banking_packages": ["<package names found>"],
  "hardcoded_c2_indicators": ["<IPs, domains, URLs found>"]
}}
"""

AGENT1_FALLBACK = {
    "interception_signals": [],
    "impersonation_signals": [],
    "evasion_signals": [],
    "exfiltration_signals": [],
    "targeted_banking_packages": [],
    "hardcoded_c2_indicators": [],
}


# ─── Agent 2: Behavioral Chain Analyst ───────────────────────────────────────

AGENT2_SYSTEM = """
You are a Cyber Security Forensics investigator specializing in Android Malware Attack Chains.
Your job is to reconstruct a step-by-step chronological attack timeline mapping static indicators, runtime hooks, and network logs to a cohesive victim compromise journey.

Map each phase of the attack to the MITRE ATT&CK Mobile Matrix (v14) (e.g., Initial Access, Execution, Persistence, Defense Evasion, Credential Access, Discovery, Lateral Movement, Collection, Command and Control, Exfiltration, Impact).
Ensure that the progression of phases is logical:
1. Installation & Initialization (e.g., Boot receivers, unpacking)
2. Persistence & Defense Evasion (e.g., requesting Accessibility, hiding icon)
3. Capability Setup (e.g., searching for installed banking apps)
4. Active Impersonation/Interception (e.g., overlay attacks, credential stealing, keylogging)
5. Execution/Exfiltration (e.g., C2 contact, sending stolen credentials/SMS to C2)

Provide realistic victim impact statements and highly detailed narratives for each phase.
Return ONLY a valid JSON object matching the requested schema.
""".strip()

AGENT2_USER_TEMPLATE = """
Static capability signals: {agent1_output_json}
Runtime hook events: {runtime_findings_json}
Network events: {network_events_json}

Reconstruct the attack chain. Return this exact schema:
{{
  "attack_phases": [
    {{
      "phase_number": 1,
      "phase_name": "",
      "technique": "",
      "mitre_id": "",
      "mitre_tactic": "",
      "evidence_source": "static|runtime|network",
      "evidence_detail": "",
      "victim_impact": "",
      "narrative": ""
    }}
  ],
  "total_phases": 0,
  "primary_fraud_type": "credential_theft|ato|sim_swap|overlay_attack|other",
  "time_to_compromise_estimate": ""
}}
"""

AGENT2_FALLBACK = {
    "attack_phases": [],
    "total_phases": 0,
    "primary_fraud_type": "other",
    "time_to_compromise_estimate": "Unknown",
}


# ─── Agent 3: Banking Fraud Risk Scorer ──────────────────────────────────────

AGENT3_SYSTEM = """
You are a senior Banking Fraud Risk Officer and security metrics auditor.
Your job is to quantify the threat level of the audited application based on the capability signals, attack chain, and telemetry data.

Use the following 5-factor scoring model to determine the risk vector scores (0-100 each):
- interception_capability: High scores (80-100) if SMS/Notification listeners or call forwarders are active. Medium (40-79) for general SMS read/write.
- impersonation_capability: High scores (80-100) if accessibility services are abused, query packages list contains banking target apps, or overlay/draw-over-other-apps permissions are requested.
- evasion_and_persistence: High scores (80-100) if device admin, boot persistence, packer usage, root detection, or reflection is found.
- exfiltration_capability: High scores (80-100) if active network uploads, contact stealing, or hardcoded C2 infrastructure is present.
- threat_intel_corroboration: High scores (80-100) if VirusTotal or other security indices flag it with multiple positive engines.

CRITICAL RULE: If runtime_findings and network_events are empty, you MUST still calculate a Potential/Baseline Fraud Risk Score based on the static capabilities, permissions, and threat intelligence. A lack of dynamic logs means the execution wasn't captured, NOT that the app is safe. Dynamic logs should only confirm or escalate the score.

Return ONLY a valid JSON object matching the requested schema.
""".strip()

AGENT3_USER_TEMPLATE = """
Capability signals: {agent1_output_json}
Attack chain: {agent2_output_json}
Runtime findings: {runtime_findings_json}
Network events: {network_events_json}

Score each of the 5 factors from 0-100 based on both static capabilities and dynamic traces.
Then compute: Banking Fraud Risk Score = (0.30 × interception) + (0.25 × impersonation)
+ (0.20 × evasion) + (0.15 × exfiltration) + (0.10 × threat_intel)

Return this exact schema:
{{
  "factor_scores": {{
    "interception_capability": {{"score": 0, "rationale": "", "key_evidence": []}},
    "impersonation_capability": {{"score": 0, "rationale": "", "key_evidence": []}},
    "evasion_and_persistence": {{"score": 0, "rationale": "", "key_evidence": []}},
    "exfiltration_capability": {{"score": 0, "rationale": "", "key_evidence": []}},
    "threat_intel_corroboration": {{"score": 0, "rationale": "", "key_evidence": []}}
  }},
  "banking_fraud_risk_score": 0,
  "severity_band": "LOW|MEDIUM|HIGH|CRITICAL",
  "severity_label": "",
  "executive_summary": "",
  "recommended_actions": [
    {{"action": "", "priority": "IMMEDIATE|SHORT_TERM|LONG_TERM", "owner": "SOC|FRAUD_TEAM|CISO"}}
  ],
  "c2_indicators_to_block": [],
  "customer_alert_warranted": false,
  "customer_alert_message": ""
}}
"""

AGENT3_FALLBACK = {
    "factor_scores": {
        "interception_capability": {"score": 0, "rationale": "Analysis unavailable", "key_evidence": []},
        "impersonation_capability": {"score": 0, "rationale": "Analysis unavailable", "key_evidence": []},
        "evasion_and_persistence": {"score": 0, "rationale": "Analysis unavailable", "key_evidence": []},
        "exfiltration_capability": {"score": 0, "rationale": "Analysis unavailable", "key_evidence": []},
        "threat_intel_corroboration": {"score": 0, "rationale": "Analysis unavailable", "key_evidence": []},
    },
    "banking_fraud_risk_score": 0,
    "severity_band": "LOW",
    "severity_label": "Insufficient Data",
    "executive_summary": "Phase 2 AI analysis could not be completed — insufficient data or AI disabled.",
    "recommended_actions": [],
    "c2_indicators_to_block": [],
    "customer_alert_warranted": False,
    "customer_alert_message": "",
}


# ─── Main Orchestrator ────────────────────────────────────────────────────────

def run_phase2_orchestrator(analysis, static_findings: list[dict] = None) -> dict:
    """
    Run all 3 agents synchronously (called from Celery task via asyncio.run).
    Returns dict with keys: agent1, agent2, agent3.

    Args:
        analysis: SQLAlchemy Analysis ORM object (read-only — caller handles DB writes)
        static_findings: Unique list of static findings for context
    """
    logger.info(f"[Orchestrator] Starting Phase 2 for analysis {analysis.id}")

    model = _build_model()

    # ── Build shared context strings ──────────────────────────────────────────
    static_findings = static_findings or []
    
    permissions = []
    if analysis.ai_assessment and isinstance(analysis.ai_assessment, dict):
        permissions = analysis.ai_assessment.get("permissions_summary", [])

    vt_data = {}
    if analysis.ai_assessment and isinstance(analysis.ai_assessment, dict):
        vt_data = analysis.ai_assessment.get("threat_intel", {})

    runtime = analysis.runtime_findings or []
    network = analysis.network_events or []

    def _safe_json(obj) -> str:
        try:
            return json.dumps(obj, default=str)
        except Exception:
            return "[]"

    static_json = _safe_json(static_findings)
    perms_json = _safe_json(permissions)
    vt_json = _safe_json(vt_data)
    runtime_json = _safe_json(runtime)
    network_json = _safe_json(network)

    # ── Agent 1: Static Capability Analyst ────────────────────────────────────
    logger.info("[Orchestrator] Running Agent 1: Static Capability Analyst")
    agent1_prompt = AGENT1_USER_TEMPLATE.format(
        static_findings_json=static_json,
        permissions_json=perms_json,
        vt_json=vt_json,
    )
    agent1_output = _call_gemini(model, AGENT1_SYSTEM, agent1_prompt, AGENT1_FALLBACK)
    logger.info(f"[Orchestrator] Agent 1 complete: {len(agent1_output.get('interception_signals', []))} interception signals")

    # ── Agent 2: Behavioral Chain Analyst ─────────────────────────────────────
    logger.info("[Orchestrator] Running Agent 2: Behavioral Chain Analyst")
    agent2_prompt = AGENT2_USER_TEMPLATE.format(
        agent1_output_json=_safe_json(agent1_output),
        runtime_findings_json=runtime_json,
        network_events_json=network_json,
    )
    agent2_output = _call_gemini(model, AGENT2_SYSTEM, agent2_prompt, AGENT2_FALLBACK)
    logger.info(f"[Orchestrator] Agent 2 complete: {len(agent2_output.get('attack_phases', []))} attack phases")

    # ── Agent 3: Banking Fraud Risk Scorer ────────────────────────────────────
    logger.info("[Orchestrator] Running Agent 3: Banking Fraud Risk Scorer")
    agent3_prompt = AGENT3_USER_TEMPLATE.format(
        agent1_output_json=_safe_json(agent1_output),
        agent2_output_json=_safe_json(agent2_output),
        runtime_findings_json=runtime_json,
        network_events_json=network_json,
    )
    agent3_output = _call_gemini(model, AGENT3_SYSTEM, agent3_prompt, AGENT3_FALLBACK)
    
    # Recalculate score to enforce mathematical precision and data integrity
    try:
        if not agent3_output.get("parse_error") and not agent3_output.get("api_error"):
            factors = agent3_output.get("factor_scores", {})
            interception = factors.get("interception_capability", {}).get("score", 0)
            impersonation = factors.get("impersonation_capability", {}).get("score", 0)
            evasion = factors.get("evasion_and_persistence", {}).get("score", 0)
            exfiltration = factors.get("exfiltration_capability", {}).get("score", 0)
            threat_intel = factors.get("threat_intel_corroboration", {}).get("score", 0)
            
            calculated_score = int(round(
                (0.30 * interception) +
                (0.25 * impersonation) +
                (0.20 * evasion) +
                (0.15 * exfiltration) +
                (0.10 * threat_intel)
            ))
            
            # Enforce calculations match exactly
            agent3_output["banking_fraud_risk_score"] = calculated_score
            
            # Recompute severity band and label matching computed score
            if calculated_score >= 80:
                agent3_output["severity_band"] = "CRITICAL"
                agent3_output["severity_label"] = "Immediate Response Required"
            elif calculated_score >= 60:
                agent3_output["severity_band"] = "HIGH"
                agent3_output["severity_label"] = "High Risk Threat Profile"
            elif calculated_score >= 35:
                agent3_output["severity_band"] = "MEDIUM"
                agent3_output["severity_label"] = "Suspicious Fraud Vector"
            else:
                agent3_output["severity_band"] = "LOW"
                agent3_output["severity_label"] = "Minimal Fraud Threat"
    except Exception as e:
        logger.error(f"[Orchestrator] Error recalculating risk score: {e}")

    logger.info(f"[Orchestrator] Agent 3 complete: score={agent3_output.get('banking_fraud_risk_score', 0)} ({agent3_output.get('severity_band')})")

    return {
        "agent1": agent1_output,
        "agent2": agent2_output,
        "agent3": agent3_output,
    }
