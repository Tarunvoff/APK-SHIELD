"""
APKShield AI — Quark Engine Analyzer
Behavioral malware detection for banking trojans
"""
import logging

logger = logging.getLogger(__name__)


BANKING_TROJAN_RULES = [
    "accessibility_service_sendSMS",
    "sendSMS_thenReadSMS",
    "getDeviceID_thenHTTPPost",
    "openSocket_thenSendData",
    "accessibilityService_performGlobalAction",
    "readSMS_forwardSMS",
    "keylogger_via_accessibility",
    "overlay_attack_via_accessibility",
    "credential_harvest",
    "otp_interception",
    "c2_callback_via_http",
    "data_exfiltration_contacts",
]


class QuarkAnalyzer:
    def __init__(self, apk_path: str):
        self.apk_path = apk_path

    async def run(self) -> dict:
        """Run Quark Engine behavioral analysis."""
        logger.info(f"[Quark] Analyzing: {self.apk_path}")
        findings = []
        crime_score = 0.0

        try:
            from quark.script import Quark, Rule
            from quark import config
            import os
            import json

            quark = Quark(self.apk_path)
            target_labels = {'sms', 'accessibility service', 'network', 'telephony', 'evasion', 'persistence', 'keylogging', 'icon-hide'}
            rules_dir = config.DIR_PATH
            
            if not os.path.exists(rules_dir):
                logger.warning(f"[Quark] Rules directory {rules_dir} does not exist. Running freshquark.")
                import subprocess
                subprocess.run(["freshquark"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)

            if os.path.exists(rules_dir):
                rule_files = [os.path.join(rules_dir, f) for f in os.listdir(rules_dir) if f.endswith('.json')]
                target_files = [rf for rf in rule_files if any(lbl in target_labels for lbl in json.load(open(rf)).get('label', []))]
                
                logger.info(f"[Quark] Running Quark on {len(target_files)} core behavioral rules")
                for rf in target_files:
                    try:
                        r = Rule(rf, json.load(open(rf)))
                        quark.run(r)
                        if r.check_item.count(True) > 0:
                            quark.generate_json_report(r)
                    except Exception as e:
                        logger.debug(f"[Quark] Failed on rule {rf}: {e}")
            else:
                logger.warning("[Quark] Rules directory not found even after freshquark.")

            # Check for behavioral patterns manually
            findings = self._detect_behavioral_patterns(quark)
            
            # Simple crime scoring: ratio of matched core rules (up to 1.0)
            if len(findings) > 0:
                crime_score = min(len(findings) * 0.1, 1.0)
            
            logger.info(f"[Quark] Crime score: {crime_score:.2f}, Findings: {len(findings)}")

        except ImportError:
            logger.warning("[Quark] quark-engine not installed, running fallback")
            findings, crime_score = self._fallback_analysis()
        except Exception as e:
            logger.error(f"[Quark] Error: {e}")
            crime_score = 0.0
            findings.append({
                "source": "quark",
                "finding": "Quark Analysis Error",
                "severity": "INFO",
                "description": str(e),
                "category": "Analysis Error",
            })

        return {
            "tool": "quark",
            "crime_score": crime_score,
            "findings": findings,
        }

    def _detect_behavioral_patterns(self, quark) -> list[dict]:
        """Detect known banking trojan behavioral patterns."""
        findings = []
        try:
            crimes = getattr(getattr(quark, "quark_analysis", None), "json_report", []) or []
            
            for crime in crimes:
                confidence = crime.get("confidence", "0%")
                conf_pct = int(confidence.replace("%", "")) if "%" in str(confidence) else 0

                if conf_pct >= 60:
                    findings.append({
                        "source": "quark",
                        "finding": f"Behavioral Pattern: {crime.get('crime', 'Unknown')}",
                        "category": "Malware Behavior",
                        "severity": "CRITICAL" if conf_pct >= 80 else "HIGH",
                        "description": f"Quark Engine detected malicious behavioral pattern with {confidence} confidence: {crime.get('crime', '')}",
                        "evidence": f"Confidence: {confidence}",
                        "owasp_category": "MASVS-CODE",
                        "finding_type": "BEHAVIORAL_PATTERN",
                    })
        except Exception as e:
            logger.debug(f"[Quark] Pattern detection error: {e}")
        return findings

    def _fallback_analysis(self) -> tuple[list[dict], float]:
        """Return empty results when Quark is unavailable."""
        return [], 0.0
