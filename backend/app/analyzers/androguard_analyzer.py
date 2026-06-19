"""
APKShield AI — Androguard Analyzer
Deep DEX analysis: permissions, classes, certs, native libs
"""
import logging
import os
from typing import Optional

logger = logging.getLogger(__name__)


class AndroguardAnalyzer:
    def __init__(self, apk_path: str):
        self.apk_path = apk_path

    async def run(self) -> dict:
        """Run Androguard analysis on APK."""
        logger.info(f"[Androguard] Analyzing: {self.apk_path}")
        findings = []
        metadata = {}

        try:
            from androguard.core.bytecodes.apk import APK
            from androguard.core.bytecodes.dvm import DalvikVMFormat
            from androguard.core.analysis.analysis import Analysis

            apk = APK(self.apk_path)
            metadata = self._extract_metadata(apk)
            findings = self._analyze(apk, metadata)
            logger.info(f"[Androguard] Completed. Findings: {len(findings)}")

        except ImportError:
            logger.warning("[Androguard] Not installed, using fallback")
            findings.append({
                "source": "androguard",
                "finding": "Androguard Not Available",
                "severity": "INFO",
                "description": "Androguard library not installed in this environment.",
                "category": "Analysis Info",
            })
        except Exception as e:
            logger.error(f"[Androguard] Error: {e}")
            findings.append({
                "source": "androguard",
                "finding": "Androguard Analysis Error",
                "severity": "INFO",
                "description": str(e),
                "category": "Analysis Error",
            })

        return {
            "tool": "androguard",
            "metadata": metadata,
            "findings": findings,
        }

    def _extract_metadata(self, apk) -> dict:
        """Extract APK metadata."""
        cert_info = {}
        try:
            certs = apk.get_certificates()
            if certs:
                cert = certs[0]
                cert_info = {
                    "issuer": str(cert.issuer),
                    "subject": str(cert.subject),
                    "serial_number": str(cert.serial_number),
                    "not_valid_before": str(cert.not_valid_before_utc),
                    "not_valid_after": str(cert.not_valid_after_utc),
                    "signature_algorithm": cert.signature_hash_algorithm.name if cert.signature_hash_algorithm else "unknown",
                }
        except Exception as e:
            logger.debug(f"[Androguard] Cert extraction error: {e}")

        return {
            "package_name": apk.get_package(),
            "app_name": apk.get_app_name(),
            "version_name": apk.get_androidversion_name(),
            "version_code": apk.get_androidversion_code(),
            "min_sdk": apk.get_min_sdk_version(),
            "target_sdk": apk.get_target_sdk_version(),
            "permissions": list(apk.get_permissions()),
            "declared_permissions": list(apk.get_declared_permissions()),
            "activities": list(apk.get_activities()),
            "services": list(apk.get_services()),
            "receivers": list(apk.get_receivers()),
            "providers": list(apk.get_providers()),
            "native_libraries": list(apk.get_libraries()),
            "certificate": cert_info,
            "is_valid_apk": apk.is_valid_APK(),
            "is_multidex": len(list(apk.get_all_dex())) > 1,
            "dex_count": len(list(apk.get_all_dex())),
        }

    def _analyze(self, apk, metadata: dict) -> list[dict]:
        """Generate security findings from Androguard analysis."""
        findings = []

        # Debug certificate (self-signed with default CN)
        cert = metadata.get("certificate", {})
        if cert:
            issuer = cert.get("issuer", "")
            subject = cert.get("subject", "")
            if issuer == subject:
                findings.append({
                    "source": "androguard",
                    "finding": "Self-Signed Certificate",
                    "category": "Certificate Security",
                    "severity": "HIGH",
                    "description": "The APK is signed with a self-signed certificate (issuer == subject), indicating it is not from a trusted publisher.",
                    "evidence": f"Issuer: {issuer}",
                    "owasp_category": "MASVS-CODE",
                    "cwe": "CWE-297",
                    "finding_type": "SELF_SIGNED_CERT",
                })

            # Weak signature algorithm
            sig_algo = cert.get("signature_algorithm", "")
            if "md5" in sig_algo.lower() or "sha1" in sig_algo.lower():
                findings.append({
                    "source": "androguard",
                    "finding": f"Weak Certificate Signature: {sig_algo}",
                    "category": "Cryptographic Weakness",
                    "severity": "MEDIUM",
                    "description": f"APK uses weak signature algorithm ({sig_algo}). Upgrade to SHA-256.",
                    "evidence": sig_algo,
                    "owasp_category": "MASVS-CRYPTO",
                    "cwe": "CWE-327",
                    "finding_type": "WEAK_CRYPTO",
                })

        # Multi-DEX (common in packed/complex malware)
        if metadata.get("is_multidex"):
            findings.append({
                "source": "androguard",
                "finding": f"Multi-DEX APK ({metadata['dex_count']} DEX files)",
                "category": "APK Structure",
                "severity": "MEDIUM",
                "description": "Multi-DEX apps may be harder to analyze and are sometimes used to hide malicious code in secondary DEX files.",
                "evidence": f"{metadata['dex_count']} DEX files detected",
                "owasp_category": "MASVS-CODE",
                "finding_type": "DYNAMIC_CODE_LOADING",
            })

        # Native libraries (potential code execution)
        native_libs = metadata.get("native_libraries", [])
        if native_libs:
            findings.append({
                "source": "androguard",
                "finding": f"Native Libraries Present: {', '.join(native_libs[:3])}",
                "category": "Native Code",
                "severity": "MEDIUM",
                "description": "Native libraries (.so files) may contain obfuscated malicious code not visible in Java/Kotlin analysis.",
                "evidence": ", ".join(native_libs),
                "owasp_category": "MASVS-CODE",
                "cwe": "CWE-829",
                "finding_type": "NATIVE_CODE",
            })

        return findings
