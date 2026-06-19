"""
APKShield AI — Risk Scoring Engine
Weighted risk score 0-100 across 8 components.
"""
import logging
from app.config import settings

logger = logging.getLogger(__name__)

SEVERITY_SCORE = {"CRITICAL": 10, "HIGH": 7, "MEDIUM": 4, "LOW": 2, "INFO": 0}
RISK_LEVELS = [
    (20, "Low"), (40, "Medium"), (60, "High"), (80, "Critical"), (101, "Severe")
]


class RiskScoringEngine:
    def __init__(self, vt_enabled: bool = True):
        self.vt_enabled = vt_enabled

    def calculate(
        self,
        findings: list[dict],
        quark_crime_score: float = 0.0,
        apkid_sophistication: float = 0.0,
        ai_assessment: dict = None,
        threat_intel: dict = None,
    ) -> dict:
        """Calculate weighted risk score 0-100."""

        # ── Component scores ────────────────────────────────────────────────
        perm_score = self._permissions_score(findings)
        static_score = self._static_score(findings)
        owasp_score = self._owasp_score(findings)
        mobsf_score = self._mobsf_score(findings)
        quark_score = min(quark_crime_score * 100, 100)
        apkid_score = min(apkid_sophistication * 100, 100)
        ai_score = self._ai_score(ai_assessment)
        vt_score = self._vt_score(threat_intel)

        # ── Get weights ─────────────────────────────────────────────────────
        w = self._get_weights()

        # ── Weighted sum ─────────────────────────────────────────────────────
        total = (
            perm_score * w["permissions"] +
            static_score * w["static"] +
            owasp_score * w["owasp"] +
            mobsf_score * w["mobsf"] +
            quark_score * w["quark"] +
            apkid_score * w["apkid"] +
            ai_score * w["ai"] +
            vt_score * w["virustotal"]
        )
        total = min(round(total, 1), 100.0)

        severity = self._get_severity(total)
        logger.info(f"[RiskEngine] Score: {total} ({severity})")

        return {
            "risk_score": total,
            "risk_severity": severity,
            "breakdown": {
                "permissions": round(perm_score, 1),
                "static_analysis": round(static_score, 1),
                "owasp_violations": round(owasp_score, 1),
                "mobsf": round(mobsf_score, 1),
                "quark_behavioral": round(quark_score, 1),
                "apkid_sophistication": round(apkid_score, 1),
                "ai_assessment": round(ai_score, 1),
                "virustotal": round(vt_score, 1),
            },
            "weights_used": w,
        }

    def _get_weights(self) -> dict:
        """Return weight config, redistributing VT weight if disabled."""
        if self.vt_enabled:
            return {
                "permissions": settings.weight_permissions,
                "static": settings.weight_static,
                "owasp": settings.weight_owasp,
                "mobsf": settings.weight_mobsf,
                "quark": settings.weight_quark,
                "apkid": settings.weight_apkid,
                "ai": settings.weight_ai,
                "virustotal": settings.weight_virustotal,
            }
        # Redistribute VT weight proportionally
        vt_w = settings.weight_virustotal
        factor = 1 / (1 - vt_w)
        return {
            "permissions": round(settings.weight_permissions * factor, 4),
            "static": round(settings.weight_static * factor, 4),
            "owasp": round(settings.weight_owasp * factor, 4),
            "mobsf": round(settings.weight_mobsf * factor, 4),
            "quark": round(settings.weight_quark * factor, 4),
            "apkid": round(settings.weight_apkid * factor, 4),
            "ai": round(settings.weight_ai * factor, 4),
            "virustotal": 0.0,
        }

    def _permissions_score(self, findings: list[dict]) -> float:
        perm_findings = [f for f in findings if f.get("category") == "Permission Abuse"]
        if not perm_findings:
            return 0.0
        score = sum(SEVERITY_SCORE.get(f.get("severity", "INFO"), 0) for f in perm_findings)
        return min(score * 4, 100)

    def _static_score(self, findings: list[dict]) -> float:
        static_findings = [f for f in findings if f.get("source") == "static_scanner"]
        if not static_findings:
            return 0.0
        score = sum(SEVERITY_SCORE.get(f.get("severity", "INFO"), 0) for f in static_findings)
        return min(score * 2.5, 100)

    def _owasp_score(self, findings: list[dict]) -> float:
        masvs_findings = [f for f in findings if f.get("source") == "owasp_masvs"]
        if not masvs_findings:
            return 0.0
        critical = sum(1 for f in masvs_findings if f.get("severity") == "CRITICAL")
        high = sum(1 for f in masvs_findings if f.get("severity") == "HIGH")
        medium = sum(1 for f in masvs_findings if f.get("severity") == "MEDIUM")
        return min((critical * 15 + high * 8 + medium * 4), 100)

    def _mobsf_score(self, findings: list[dict]) -> float:
        mobsf_findings = [f for f in findings if f.get("source") == "mobsf"]
        if not mobsf_findings:
            return 0.0
        score = sum(SEVERITY_SCORE.get(f.get("severity", "INFO"), 0) for f in mobsf_findings)
        return min(score * 3, 100)

    def _ai_score(self, ai_assessment: dict) -> float:
        if not ai_assessment:
            return 0.0
        severity_map = {"SEVERE": 100, "CRITICAL": 85, "HIGH": 65, "MEDIUM": 40, "LOW": 15}
        threat_sev = ai_assessment.get("risk_assessment", {}).get("threat_severity", "MEDIUM")
        return severity_map.get(threat_sev, 40)

    def _vt_score(self, threat_intel: dict) -> float:
        if not threat_intel or threat_intel.get("skipped"):
            return 0.0
        if threat_intel.get("known_malware"):
            ratio_str = threat_intel.get("detection_ratio", "0/0")
            try:
                malicious, total = map(int, ratio_str.split("/"))
                if total > 0:
                    detection_rate = malicious / total
                    return min(detection_rate * 120, 100)  # Scale up
            except Exception:
                pass
            return 90.0
        rep_score = threat_intel.get("reputation_score")
        if rep_score is None:
            rep_score = 0
        return max(0, min(-rep_score / 2, 50))

    def _get_severity(self, score: float) -> str:
        for threshold, label in RISK_LEVELS:
            if score < threshold:
                return label
        return "Severe"
