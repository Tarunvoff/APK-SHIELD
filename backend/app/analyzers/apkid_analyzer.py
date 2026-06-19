"""
APKShield AI — APKiD Analyzer
Packer, obfuscator, and protector detection
"""
import logging

logger = logging.getLogger(__name__)


class APKiDAnalyzer:
    def __init__(self, apk_path: str):
        self.apk_path = apk_path

    async def run(self) -> dict:
        """Run APKiD analysis for packer/protector detection."""
        logger.info(f"[APKiD] Analyzing: {self.apk_path}")
        findings = []
        sophistication_score = 0.0
        detections = {}

        try:
            from apkid.apkid import Scanner, Options
            from apkid.rules import RulesManager

            options = Options(
                timeout=60,
                verbose=False,
                json=True,
            )
            rules = RulesManager().compile()
            scanner = Scanner(rules, options)
            results = scanner.scan_file(self.apk_path)
            detections, findings, sophistication_score = self._process_results(results)
            logger.info(f"[APKiD] Sophistication: {sophistication_score:.2f}, Findings: {len(findings)}")

        except ImportError:
            logger.warning("[APKiD] Not installed")
            findings.append({
                "source": "apkid",
                "finding": "APKiD Not Available",
                "severity": "INFO",
                "description": "APKiD library not installed in this environment.",
                "category": "Analysis Info",
            })
        except Exception as e:
            logger.error(f"[APKiD] Error: {e}")
            findings.append({
                "source": "apkid",
                "finding": "APKiD Analysis Error",
                "severity": "INFO",
                "description": str(e),
                "category": "Analysis Error",
            })

        return {
            "tool": "apkid",
            "detections": detections,
            "sophistication_score": sophistication_score,
            "findings": findings,
        }

    def _process_results(self, results) -> tuple[dict, list, float]:
        """Process APKiD scan results into findings."""
        findings = []
        detections = {}
        score = 0.0

        if not results:
            return detections, findings, score

        for filename, matches in results.items():
            for m in matches:
                tags = [t.lower() for t in m.tags]
                rule_name = m.meta.get('description', m.rule)
                
                category = "unknown"
                is_packer = any("packer" in t or "protector" in t for t in tags)
                is_obfuscated = any("obfuscator" in t for t in tags)
                is_anti = any("anti_vm" in t or "anti_debug" in t for t in tags)
                
                if is_packer:
                    category = "packer"
                elif is_obfuscated:
                    category = "obfuscator"
                elif is_anti:
                    category = "anti_analysis"
                
                if category not in detections:
                    detections[category] = []
                if rule_name not in detections[category]:
                    detections[category].append(rule_name)

        # Generate findings from grouped detections
        for category, detected in detections.items():
            if category == "packer":
                score += 0.4
                findings.append({
                    "source": "apkid",
                    "finding": f"Packer/Protector Detected: {', '.join(detected)}",
                    "category": "Packing / Obfuscation",
                    "severity": "HIGH",
                    "description": f"APKiD detected commercial packer or protector: {', '.join(detected)}. This significantly increases reverse-engineering complexity.",
                    "evidence": str(detected),
                    "owasp_category": "MASVS-CODE",
                    "cwe": "CWE-506",
                    "finding_type": "PACKER_DETECTED",
                })
            elif category == "obfuscator":
                score += 0.3
                findings.append({
                    "source": "apkid",
                    "finding": f"Obfuscator Detected: {', '.join(detected)}",
                    "category": "Packing / Obfuscation",
                    "severity": "MEDIUM",
                    "description": f"Code obfuscator detected ({', '.join(detected)}), which hides class structures or control flow.",
                    "evidence": str(detected),
                    "owasp_category": "MASVS-CODE",
                    "finding_type": "OBFUSCATION",
                })
            elif category == "anti_analysis":
                score += 0.3
                findings.append({
                    "source": "apkid",
                    "finding": f"Anti-Analysis: {', '.join(detected)}",
                    "category": "Anti-Analysis",
                    "severity": "HIGH",
                    "description": f"APKiD detected anti-VM or anti-debugging protection: {', '.join(detected)}",
                    "evidence": str(detected),
                    "owasp_category": "MASVS-CODE",
                    "finding_type": "ANTI_DEBUG",
                })

        return detections, findings, min(score, 1.0)
