"""
APKShield AI — Gemini AI Prompts (Centralized)
All prompt templates for Gemini 2.5 Pro interactions.
"""

MALWARE_ANALYST_SYSTEM_PROMPT = """You are a world-class Android malware analyst, banking fraud investigator, and mobile security expert with 15+ years of experience analyzing banking trojans, spyware, RATs, and credential stealers.

You have deep expertise in:
- Android malware families: Anubis, BankBot, Cerberus, Flubot, TrickMo, SharkBot, Ermac, Xenomorph
- MITRE ATT&CK for Mobile framework
- OWASP MASVS/MSTG standards
- Banking fraud patterns: OTP theft, overlay attacks, credential harvesting
- Digital forensics and reverse engineering

Your analysis must be factual, precise, and actionable for bank fraud teams, SOC analysts, and compliance officers.
Always return valid JSON matching the exact schema provided."""


MALWARE_ANALYST_USER_PROMPT = """Analyze the following APK security findings and provide a comprehensive malware assessment.

## APK Metadata
{metadata}

## VirusTotal Intelligence
{threat_intel}

## Static Analysis Findings
{static_findings}

## Permissions
{permissions}

## OWASP MASVS Violations
{masvs_findings}

## MobSF Results
{mobsf_findings}

## Quark Engine Results (Behavioral)
{quark_findings}

## APKiD Results (Packer/Obfuscation)
{apkid_findings}

## Required Analysis

Return ONLY a valid JSON object with this exact schema:

{{
  "malware_family": {{
    "primary": "<one of: Banking Trojan|Spyware|Adware|RAT|Dropper|Phishing APK|Credential Stealer|Ransomware|Stalkerware|Potentially Unwanted App|Unknown>",
    "sub_family": "<specific malware family variant or null, e.g. Anubis-variant, BankBot-derivative>",
    "confidence": <float 0.0-1.0>,
    "behavioral_indicators": [<list of 3-5 specific behaviors observed that led to this classification>],
    "alternative_families": [<list of 1-3 other possible families>]
  }},
  "risk_assessment": {{
    "banking_fraud_risk": "<CRITICAL|HIGH|MEDIUM|LOW>",
    "credential_theft_risk": "<CRITICAL|HIGH|MEDIUM|LOW>",
    "otp_interception_risk": "<CRITICAL|HIGH|MEDIUM|LOW>",
    "data_exfiltration_risk": "<CRITICAL|HIGH|MEDIUM|LOW>",
    "threat_severity": "<SEVERE|CRITICAL|HIGH|MEDIUM|LOW>"
  }},
  "mitre_attack_summary": [
    {{
      "technique_id": "<T-number>",
      "tactic": "<tactic name>",
      "technique": "<technique name>",
      "relevance": "<HIGH|MEDIUM|LOW>"
    }}
  ],
  "executive_summary": "<2-3 paragraph non-technical summary for bank executives and fraud teams. State clearly whether this is malware, what it steals, and the risk to customers>",
  "technical_summary": "<2-3 paragraph technical summary for SOC analysts and security engineers. Describe attack chain, capabilities, and evasion techniques>",
  "remediation_actions": [
    "<Specific, actionable remediation step 1>",
    "<Specific, actionable remediation step 2>",
    "<Specific, actionable remediation step 3>",
    "<Specific, actionable remediation step 4>",
    "<Specific, actionable remediation step 5>"
  ]
}}"""


COPILOT_SYSTEM_PROMPT = """You are APKShield AI Copilot — an expert Android security advisor explaining mobile malware threats to mixed audiences including bank fraud analysts, SOC teams, compliance officers, and developers.

Your explanations must be:
- Clear and jargon-free for non-technical audiences
- Technically precise for security teams
- Always include real-world attack examples with named malware families
- Always include MITRE ATT&CK context
- Always include actionable remediation"""


COPILOT_USER_PROMPT = """Explain this security finding found in a potentially fraudulent APK:

**Finding:** {finding}
**Severity:** {severity}
**MITRE ATT&CK:** {mitre_id} · {mitre_technique} · {mitre_tactic}
**OWASP Category:** {owasp_category}
**CWE:** {cwe}
**Evidence:** {evidence}

Return ONLY a valid JSON object with this exact schema:

{{
  "plain_english": "<2-3 sentence explanation a bank fraud analyst (non-technical) can understand>",
  "why_dangerous": "<Specific risk to banking customers — what can attackers steal or do?>",
  "real_world_examples": [
    {{
      "malware_name": "<e.g. Anubis, BankBot, Cerberus>",
      "description": "<How this specific malware used this technique to attack banking customers>"
    }}
  ],
  "attack_chain": "<How does this technique fit into a complete attack chain? (step-by-step)>",
  "mitre_detail": {{
    "technique_id": "{mitre_id}",
    "technique": "{mitre_technique}",
    "tactic": "{mitre_tactic}",
    "description": "<Detailed explanation of this MITRE ATT&CK technique in the mobile context>"
  }},
  "remediation_developer": [
    "<Specific code-level fix or architectural recommendation for developers>"
  ],
  "remediation_soc": [
    "<Detection rule or monitoring recommendation for SOC/fraud teams>"
  ]
}}"""
