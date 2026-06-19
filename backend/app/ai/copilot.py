"""
APKShield AI — AI Copilot
Explains individual findings with MITRE context and real-world attack examples.
"""
import logging

from app.ai.gemini_client import GeminiClient
from app.ai.prompts import COPILOT_SYSTEM_PROMPT, COPILOT_USER_PROMPT

logger = logging.getLogger(__name__)


class AICopilot:
    def __init__(self):
        self.client = GeminiClient()

    async def explain_finding(self, finding: dict) -> dict:
        """Generate AI explanation for a single finding."""
        logger.info(f"[Copilot] Explaining: {finding.get('finding', 'Unknown')}")

        prompt = COPILOT_USER_PROMPT.format(
            finding=finding.get("finding", "Unknown"),
            severity=finding.get("severity", "MEDIUM"),
            mitre_id=finding.get("mitre_id") or "N/A",
            mitre_technique=finding.get("mitre_technique") or "N/A",
            mitre_tactic=finding.get("mitre_tactic") or "N/A",
            owasp_category=finding.get("owasp_category") or "N/A",
            cwe=finding.get("cwe") or "N/A",
            evidence=str(finding.get("evidence", ""))[:300],
        )

        fallback = {
            "plain_english": f"This finding ({finding.get('finding', '')}) indicates a potential security vulnerability.",
            "why_dangerous": "This could expose banking customers to data theft or unauthorized access.",
            "real_world_examples": [],
            "attack_chain": "Manual analysis required.",
            "mitre_detail": {
                "technique_id": finding.get("mitre_id", "N/A"),
                "technique": finding.get("mitre_technique", "N/A"),
                "tactic": finding.get("mitre_tactic", "N/A"),
                "description": "Configure GOOGLE_API_KEY for detailed MITRE analysis.",
            },
            "remediation_developer": ["Review and fix this security issue"],
            "remediation_soc": ["Monitor for suspicious activity related to this finding"],
        }

        result = await self.client.generate_json(
            system_prompt=COPILOT_SYSTEM_PROMPT,
            user_prompt=prompt,
            fallback=fallback,
        )
        return result
