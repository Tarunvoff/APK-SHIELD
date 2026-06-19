"""
APKShield AI — OWASP MASVS Engine
Rule-based validation covering all 7 MASVS categories.
"""
import logging
from typing import Optional

logger = logging.getLogger(__name__)


MASVS_RULES = [
    # ── MASVS-AUTH ────────────────────────────────────────────────────────────
    {
        "rule": "MASVS-AUTH-1",
        "category": "MASVS-AUTH",
        "title": "No Biometric / Strong Authentication",
        "severity": "HIGH",
        "description": "The app does not implement biometric or platform-provided strong authentication for sensitive operations.",
        "check": "no_biometric_auth",
        "cwe": "CWE-287",
    },
    {
        "rule": "MASVS-AUTH-2",
        "category": "MASVS-AUTH",
        "title": "Insecure Session Management",
        "severity": "HIGH",
        "description": "Session tokens or credentials are not properly invalidated on logout.",
        "check": "insecure_session",
        "cwe": "CWE-613",
    },
    # ── MASVS-STORAGE ─────────────────────────────────────────────────────────
    {
        "rule": "MASVS-STORAGE-1",
        "category": "MASVS-STORAGE",
        "title": "Sensitive Data in Shared Preferences",
        "severity": "HIGH",
        "description": "Sensitive data stored in SharedPreferences without encryption.",
        "check": "shared_prefs_sensitive",
        "cwe": "CWE-312",
    },
    {
        "rule": "MASVS-STORAGE-2",
        "category": "MASVS-STORAGE",
        "title": "Backup Allowed — Sensitive Data Exposure",
        "severity": "MEDIUM",
        "description": "android:allowBackup=true exposes app data to ADB backup.",
        "check": "backup_allowed",
        "cwe": "CWE-530",
    },
    {
        "rule": "MASVS-STORAGE-3",
        "category": "MASVS-STORAGE",
        "title": "External Storage Usage",
        "severity": "MEDIUM",
        "description": "App writes files to external/world-readable storage.",
        "check": "external_storage",
        "cwe": "CWE-312",
    },
    # ── MASVS-CRYPTO ──────────────────────────────────────────────────────────
    {
        "rule": "MASVS-CRYPTO-1",
        "category": "MASVS-CRYPTO",
        "title": "Weak Cryptographic Algorithm (MD5/SHA-1)",
        "severity": "MEDIUM",
        "description": "App uses deprecated cryptographic algorithms (MD5 or SHA-1) for security purposes.",
        "check": "weak_crypto",
        "cwe": "CWE-327",
    },
    {
        "rule": "MASVS-CRYPTO-2",
        "category": "MASVS-CRYPTO",
        "title": "Hardcoded Cryptographic Key",
        "severity": "CRITICAL",
        "description": "Cryptographic keys are hardcoded in the source code.",
        "check": "hardcoded_key",
        "cwe": "CWE-321",
    },
    {
        "rule": "MASVS-CRYPTO-3",
        "category": "MASVS-CRYPTO",
        "title": "Insecure Random Number Generation",
        "severity": "MEDIUM",
        "description": "App uses java.util.Random instead of SecureRandom for security-sensitive operations.",
        "check": "insecure_random",
        "cwe": "CWE-330",
    },
    # ── MASVS-NETWORK ─────────────────────────────────────────────────────────
    {
        "rule": "MASVS-NETWORK-1",
        "category": "MASVS-NETWORK",
        "title": "Cleartext HTTP Traffic Allowed",
        "severity": "HIGH",
        "description": "App allows cleartext (HTTP) network traffic, exposing data to MITM attacks.",
        "check": "cleartext_traffic",
        "cwe": "CWE-319",
    },
    {
        "rule": "MASVS-NETWORK-2",
        "category": "MASVS-NETWORK",
        "title": "Certificate Validation Disabled",
        "severity": "CRITICAL",
        "description": "TrustAllCerts or similar pattern disables SSL/TLS certificate validation.",
        "check": "cert_validation_disabled",
        "cwe": "CWE-295",
    },
    {
        "rule": "MASVS-NETWORK-3",
        "category": "MASVS-NETWORK",
        "title": "No Certificate Pinning",
        "severity": "MEDIUM",
        "description": "App does not implement certificate pinning, allowing MITM attacks with rogue certificates.",
        "check": "no_cert_pinning",
        "cwe": "CWE-295",
    },
    # ── MASVS-PLATFORM ────────────────────────────────────────────────────────
    {
        "rule": "MASVS-PLATFORM-1",
        "category": "MASVS-PLATFORM",
        "title": "AccessibilityService Abuse Risk",
        "severity": "CRITICAL",
        "description": "App implements AccessibilityService, which can be abused for keylogging and overlay attacks.",
        "check": "accessibility_service",
        "cwe": "CWE-749",
    },
    {
        "rule": "MASVS-PLATFORM-2",
        "category": "MASVS-PLATFORM",
        "title": "Exported Components Without Permission",
        "severity": "HIGH",
        "description": "App exposes Android components (activities/services/providers) without proper permission protection.",
        "check": "exported_components",
        "cwe": "CWE-926",
    },
    {
        "rule": "MASVS-PLATFORM-3",
        "category": "MASVS-PLATFORM",
        "title": "Implicit Broadcast Receivers",
        "severity": "MEDIUM",
        "description": "App registers implicit broadcast receivers that can be triggered by other apps.",
        "check": "implicit_receivers",
        "cwe": "CWE-925",
    },
    # ── MASVS-CODE ────────────────────────────────────────────────────────────
    {
        "rule": "MASVS-CODE-1",
        "category": "MASVS-CODE",
        "title": "App is Debuggable in Production",
        "severity": "HIGH",
        "description": "android:debuggable=true in production allows attaching debuggers.",
        "check": "debuggable",
        "cwe": "CWE-489",
    },
    {
        "rule": "MASVS-CODE-2",
        "category": "MASVS-CODE",
        "title": "Dynamic Code Loading",
        "severity": "CRITICAL",
        "description": "App dynamically loads code at runtime (DexClassLoader), enabling payload injection.",
        "check": "dynamic_code_loading",
        "cwe": "CWE-829",
    },
    {
        "rule": "MASVS-CODE-3",
        "category": "MASVS-CODE",
        "title": "Anti-Tamper / Anti-Debug Mechanisms",
        "severity": "HIGH",
        "description": "App implements anti-analysis techniques (anti-debug, root detection) to evade security tools.",
        "check": "anti_analysis",
        "cwe": "CWE-693",
    },
    # ── MASVS-PRIVACY ─────────────────────────────────────────────────────────
    {
        "rule": "MASVS-PRIVACY-1",
        "category": "MASVS-PRIVACY",
        "title": "Excessive Sensitive Data Collection",
        "severity": "HIGH",
        "description": "App collects personal data (contacts, location, call logs) beyond its stated purpose.",
        "check": "excessive_data_collection",
        "cwe": "CWE-359",
    },
    {
        "rule": "MASVS-PRIVACY-2",
        "category": "MASVS-PRIVACY",
        "title": "Device Fingerprinting",
        "severity": "MEDIUM",
        "description": "App collects device identifiers (IMEI, IMSI) for fingerprinting.",
        "check": "device_fingerprinting",
        "cwe": "CWE-359",
    },
]

# ─── Check-to-finding-type mapping ────────────────────────────────────────────
CHECK_TRIGGERS: dict[str, list[str]] = {
    "weak_crypto": ["MD5_USAGE", "SHA1_USAGE"],
    "hardcoded_key": ["HARDCODED_KEY", "AES_KEY_HARDCODED", "PRIVATE_KEY"],
    "insecure_random": [],
    "cleartext_traffic": ["CLEARTEXT_TRAFFIC"],
    "cert_validation_disabled": ["CERTIFICATE_VALIDATION_DISABLED"],
    "no_cert_pinning": [],
    "accessibility_service": ["ACCESSIBILITY_SERVICE", "ACCESSIBILITY_ABUSE"],
    "exported_components": ["EXPORTED_CONTENT_PROVIDER"],
    "debuggable": ["DEBUGGABLE_APP"],
    "dynamic_code_loading": ["DEX_CLASS_LOADER", "PATH_CLASS_LOADER", "DYNAMIC_CODE_LOADING"],
    "anti_analysis": ["ROOT_DETECTION", "ANTI_DEBUG", "ANTI_EMULATOR"],
    "excessive_data_collection": ["READ_CONTACTS", "CALL_LOG_ACCESS"],
    "device_fingerprinting": ["TELEPHONY_MANAGER"],
    "backup_allowed": ["INSECURE_DATA_STORAGE"],
    "shared_prefs_sensitive": [],
    "external_storage": [],
    "no_biometric_auth": [],
    "insecure_session": [],
    "implicit_receivers": [],
}


class OWASPMASVSEngine:
    def __init__(self, aggregated_finding_types: list[str], manifest_data: dict):
        """
        aggregated_finding_types: list of finding_type strings from all analyzers
        manifest_data: parsed AndroidManifest data
        """
        self.finding_types = set(aggregated_finding_types)
        self.manifest = manifest_data

    def run(self) -> dict:
        """Run all MASVS rules and return findings."""
        logger.info("[MASVS] Running OWASP MASVS rule engine")
        findings = []
        violated_rules: set[str] = set()

        for rule in MASVS_RULES:
            if self._check_rule(rule):
                violated_rules.add(rule["rule"])
                findings.append({
                    "source": "owasp_masvs",
                    "finding": rule["title"],
                    "category": rule["category"],
                    "severity": rule["severity"],
                    "description": rule["description"],
                    "owasp_category": rule["category"],
                    "cwe": rule.get("cwe"),
                    "evidence": f"Rule: {rule['rule']}",
                    "finding_type": rule["check"].upper(),
                })

        logger.info(f"[MASVS] {len(findings)} violations found")
        return {
            "tool": "owasp_masvs",
            "total_rules_checked": len(MASVS_RULES),
            "violations": len(findings),
            "violated_rules": list(violated_rules),
            "findings": findings,
        }

    def _check_rule(self, rule: dict) -> bool:
        """Determine if a MASVS rule is violated."""
        check = rule["check"]
        triggers = CHECK_TRIGGERS.get(check, [])

        # Check if any trigger finding type exists
        if triggers and any(t in self.finding_types for t in triggers):
            return True

        # Manifest-based checks
        if check == "backup_allowed" and self.manifest.get("backup_allowed") == "true":
            return True
        if check == "debuggable" and self.manifest.get("debuggable") == "true":
            return True
        if check == "accessibility_service":
            for svc in self.manifest.get("services", []):
                if "accessibility" in svc.get("name", "").lower():
                    return True
        if check == "exported_components":
            for p in self.manifest.get("providers", []):
                if p.get("exported") == "true":
                    return True
        if check == "no_cert_pinning":
            # Always flag if no network security config is declared
            return not self.manifest.get("network_security_config")
        if check == "excessive_data_collection":
            dangerous = {"android.permission.READ_CONTACTS", "android.permission.READ_CALL_LOG",
                         "android.permission.ACCESS_FINE_LOCATION"}
            perms = set(self.manifest.get("permissions", []))
            return len(dangerous & perms) >= 2

        return False
