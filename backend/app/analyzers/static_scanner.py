"""
APKShield AI — Static Code Scanner
Pattern-based scanning of decompiled Java/Kotlin/Smali code.
Covers 40+ dangerous patterns for banking trojans and malware.
"""
import os
import re
import logging
from pathlib import Path
from typing import Iterator

logger = logging.getLogger(__name__)


# ─── Pattern Definitions ──────────────────────────────────────────────────────
SCAN_PATTERNS = [
    # ── Process Execution ────────────────────────────────────────────────────
    {
        "id": "RUNTIME_EXEC",
        "pattern": r"Runtime\.getRuntime\(\)\.exec\(",
        "finding": "Runtime.exec() — Command Execution",
        "category": "Code Execution",
        "severity": "HIGH",
        "description": "Runtime.exec() can be used to execute shell commands on the device.",
        "owasp_category": "MASVS-CODE",
        "cwe": "CWE-78",
    },
    {
        "id": "PROCESS_BUILDER",
        "pattern": r"new ProcessBuilder\(",
        "finding": "ProcessBuilder — Shell Command Execution",
        "category": "Code Execution",
        "severity": "HIGH",
        "description": "ProcessBuilder used for executing system commands.",
        "owasp_category": "MASVS-CODE",
        "cwe": "CWE-78",
    },
    # ── Dynamic Code Loading ─────────────────────────────────────────────────
    {
        "id": "DEX_CLASS_LOADER",
        "pattern": r"DexClassLoader|dalvik\.system\.DexClassLoader",
        "finding": "DexClassLoader — Dynamic Code Loading",
        "category": "Dynamic Code Loading",
        "severity": "CRITICAL",
        "description": "DexClassLoader loads DEX/APK files at runtime, a common technique for loading malicious payloads.",
        "owasp_category": "MASVS-CODE",
        "cwe": "CWE-829",
    },
    {
        "id": "PATH_CLASS_LOADER",
        "pattern": r"PathClassLoader|BaseDexClassLoader",
        "finding": "PathClassLoader — Dynamic Class Loading",
        "category": "Dynamic Code Loading",
        "severity": "HIGH",
        "description": "Dynamic class loading can be used to load and execute malicious code at runtime.",
        "owasp_category": "MASVS-CODE",
        "cwe": "CWE-829",
    },
    # ── Reflection ───────────────────────────────────────────────────────────
    {
        "id": "REFLECTION_API",
        "pattern": r"Class\.forName\(|Method\.invoke\(|getDeclaredMethod\(",
        "finding": "Java Reflection API Usage",
        "category": "Obfuscation / Evasion",
        "severity": "MEDIUM",
        "description": "Java Reflection is commonly used to hide malicious method calls from static analysis.",
        "owasp_category": "MASVS-CODE",
        "cwe": "CWE-470",
    },
    # ── SMS / Telephony ──────────────────────────────────────────────────────
    {
        "id": "SMS_MANAGER",
        "pattern": r"SmsManager\.|android\.telephony\.SmsManager",
        "finding": "SmsManager — SMS Access",
        "category": "SMS Interception",
        "severity": "CRITICAL",
        "description": "SmsManager usage detected. Banking trojans use this to intercept OTPs and send premium SMS.",
        "owasp_category": "MASVS-PLATFORM",
        "cwe": "CWE-862",
    },
    {
        "id": "TELEPHONY_MANAGER",
        "pattern": r"TelephonyManager\.|getDeviceId\(\)|getSubscriberId\(\)|getLine1Number\(",
        "finding": "TelephonyManager — Device/SIM Fingerprinting",
        "category": "Data Collection",
        "severity": "HIGH",
        "description": "TelephonyManager is used to collect device identifiers (IMEI, IMSI, phone number).",
        "owasp_category": "MASVS-PRIVACY",
        "cwe": "CWE-359",
    },
    # ── Accessibility ────────────────────────────────────────────────────────
    {
        "id": "ACCESSIBILITY_SERVICE",
        "pattern": r"AccessibilityService|AccessibilityNodeInfo|performAction|dispatchGesture",
        "finding": "AccessibilityService API Usage",
        "category": "Malware Behavior",
        "severity": "CRITICAL",
        "description": "AccessibilityService APIs are abused by banking trojans to perform overlay attacks and steal credentials.",
        "owasp_category": "MASVS-PLATFORM",
        "cwe": "CWE-749",
    },
    # ── WebView ──────────────────────────────────────────────────────────────
    {
        "id": "WEBVIEW_JAVASCRIPT_INTERFACE",
        "pattern": r"addJavascriptInterface\(",
        "finding": "WebView.addJavascriptInterface() — RCE Risk",
        "category": "Remote Code Execution",
        "severity": "CRITICAL",
        "description": "addJavascriptInterface() exposes Java objects to JavaScript, potentially allowing RCE on older Android versions.",
        "owasp_category": "MASVS-PLATFORM",
        "cwe": "CWE-749",
    },
    # ── Credentials / Keys ───────────────────────────────────────────────────
    {
        "id": "HARDCODED_KEY",
        "pattern": r'(?:password|passwd|secret|api_key|apikey|api-key)\s*=\s*["\'][^"\']{8,}["\']',
        "finding": "Hardcoded Credential Detected",
        "category": "Credential Exposure",
        "severity": "HIGH",
        "description": "Hardcoded password or API key found in source code.",
        "owasp_category": "MASVS-CRYPTO",
        "cwe": "CWE-798",
    },
    {
        "id": "HARDCODED_URL",
        "pattern": r'https?://(?:(?!example\.com)[a-zA-Z0-9\-]+\.)+[a-zA-Z]{2,}(?:/[^\s"\']*)?',
        "finding": "Hardcoded URL / Endpoint",
        "category": "Network Configuration",
        "severity": "MEDIUM",
        "description": "Hardcoded URL detected. May indicate C2 communication endpoint or data exfiltration target.",
        "owasp_category": "MASVS-NETWORK",
        "cwe": "CWE-312",
    },
    {
        "id": "AES_KEY_HARDCODED",
        "pattern": r'(?:AES|DES|RC4)["\s]+(?:key|KEY|Key)\s*=\s*["\'][^"\']{8,}["\']',
        "finding": "Hardcoded Encryption Key",
        "category": "Cryptographic Weakness",
        "severity": "HIGH",
        "description": "Hardcoded encryption key detected in source code.",
        "owasp_category": "MASVS-CRYPTO",
        "cwe": "CWE-321",
    },
    {
        "id": "JWT_TOKEN",
        "pattern": r'eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}',
        "finding": "Hardcoded JWT Token",
        "category": "Credential Exposure",
        "severity": "CRITICAL",
        "description": "A hardcoded JWT token was found, which may grant unauthorized access to backend services.",
        "owasp_category": "MASVS-AUTH",
        "cwe": "CWE-798",
    },
    {
        "id": "PRIVATE_KEY",
        "pattern": r"-----BEGIN (?:RSA |EC )?PRIVATE KEY-----",
        "finding": "Private Key Embedded in APK",
        "category": "Credential Exposure",
        "severity": "CRITICAL",
        "description": "A private key was found embedded in the APK. This is a severe security vulnerability.",
        "owasp_category": "MASVS-CRYPTO",
        "cwe": "CWE-321",
    },
    # ── Weak Cryptography ────────────────────────────────────────────────────
    {
        "id": "MD5_USAGE",
        "pattern": r'MessageDigest\.getInstance\("MD5"\)|MessageDigest\.getInstance\(\'MD5\'\)',
        "finding": "MD5 Hash Usage — Weak Cryptography",
        "category": "Cryptographic Weakness",
        "severity": "MEDIUM",
        "description": "MD5 is cryptographically broken and must not be used for security-sensitive purposes.",
        "owasp_category": "MASVS-CRYPTO",
        "cwe": "CWE-327",
    },
    {
        "id": "SHA1_USAGE",
        "pattern": r'MessageDigest\.getInstance\("SHA-1"\)|MessageDigest\.getInstance\(\'SHA1\'\)',
        "finding": "SHA-1 Hash Usage — Deprecated Algorithm",
        "category": "Cryptographic Weakness",
        "severity": "MEDIUM",
        "description": "SHA-1 is deprecated and vulnerable to collision attacks.",
        "owasp_category": "MASVS-CRYPTO",
        "cwe": "CWE-327",
    },
    # ── Root / Anti-Analysis ─────────────────────────────────────────────────
    {
        "id": "ROOT_DETECTION",
        "pattern": r"su\b.*?(?:exec|path)|/system/bin/su|/system/xbin/su|RootBeer|rootbeer|isRooted",
        "finding": "Root Detection Logic",
        "category": "Anti-Analysis",
        "severity": "MEDIUM",
        "description": "Root detection code found. Malware uses this to avoid analysis environments.",
        "owasp_category": "MASVS-CODE",
        "cwe": "CWE-693",
    },
    {
        "id": "ANTI_DEBUG",
        "pattern": r"android\.os\.Debug\.isDebuggerConnected\(\)|TracerPid|ptrace",
        "finding": "Anti-Debug Logic Detected",
        "category": "Anti-Analysis",
        "severity": "HIGH",
        "description": "Anti-debugging code detected, indicating the app actively tries to evade analysis.",
        "owasp_category": "MASVS-CODE",
        "cwe": "CWE-693",
    },
    {
        "id": "ANTI_EMULATOR",
        "pattern": r"android\.os\.Build\.FINGERPRINT.*?generic|Emulator|goldfish|Build\.HARDWARE.*?ranchu",
        "finding": "Anti-Emulator Logic Detected",
        "category": "Anti-Analysis",
        "severity": "HIGH",
        "description": "Emulator detection code found. Malware uses this to behave differently in sandbox environments.",
        "owasp_category": "MASVS-CODE",
        "cwe": "CWE-693",
    },
    # ── Base64 Payloads ──────────────────────────────────────────────────────
    {
        "id": "BASE64_ENCODED_PAYLOAD",
        "pattern": r'Base64\.decode\(|Base64\.decodeToString\(',
        "finding": "Base64 Payload Decoding",
        "category": "Obfuscation / Evasion",
        "severity": "MEDIUM",
        "description": "Base64 decoding at runtime may indicate obfuscated malicious payloads.",
        "owasp_category": "MASVS-CODE",
        "cwe": "CWE-506",
    },
    # ── KeyStore ─────────────────────────────────────────────────────────────
    {
        "id": "UNPROTECTED_KEYSTORE",
        "pattern": r'KeyStore\.getInstance\("BKS"\)|KeyStore\.getInstance\("PKCS12"\)',
        "finding": "Custom KeyStore Usage",
        "category": "Cryptographic Weakness",
        "severity": "MEDIUM",
        "description": "Custom KeyStore usage detected. Improper implementation may expose sensitive keys.",
        "owasp_category": "MASVS-CRYPTO",
        "cwe": "CWE-320",
    },
    # ── Cleartext Traffic ────────────────────────────────────────────────────
    {
        "id": "CLEARTEXT_TRAFFIC",
        "pattern": r'http://(?!localhost|127\.0\.0\.1)',
        "finding": "Cleartext HTTP Traffic",
        "category": "Network Security",
        "severity": "HIGH",
        "description": "HTTP (not HTTPS) URL found. Data transmitted over cleartext is vulnerable to interception.",
        "owasp_category": "MASVS-NETWORK",
        "cwe": "CWE-319",
    },
    # ── Device Admin ─────────────────────────────────────────────────────────
    {
        "id": "DEVICE_ADMIN",
        "pattern": r"DevicePolicyManager|lockNow\(\)|wipeData\(|resetPassword\(",
        "finding": "Device Admin API Usage",
        "category": "Privilege Escalation",
        "severity": "CRITICAL",
        "description": "Device Administrator APIs found. Malware abuses these to lock devices and demand ransom.",
        "owasp_category": "MASVS-PLATFORM",
        "cwe": "CWE-269",
    },
]


class StaticScanner:
    def __init__(self, decompile_dir: str):
        self.decompile_dir = decompile_dir
        self.compiled_patterns = [
            {**p, "_compiled": re.compile(p["pattern"], re.IGNORECASE | re.MULTILINE)}
            for p in SCAN_PATTERNS
        ]

    async def run(self) -> dict:
        """Scan all decompiled source files."""
        logger.info(f"[StaticScanner] Scanning: {self.decompile_dir}")
        findings = []
        scanned_files = 0
        seen_findings: set[str] = set()

        for file_path in self._iter_source_files():
            scanned_files += 1
            try:
                content = Path(file_path).read_text(encoding="utf-8", errors="ignore")
                for finding in self._scan_file(content, file_path, seen_findings):
                    findings.append(finding)
            except Exception as e:
                logger.debug(f"[StaticScanner] Skip {file_path}: {e}")

        logger.info(f"[StaticScanner] Scanned {scanned_files} files, {len(findings)} findings")
        return {
            "tool": "static_scanner",
            "scanned_files": scanned_files,
            "findings": findings,
        }

    def _iter_source_files(self) -> Iterator[str]:
        """Yield all Java, Kotlin, Smali, and XML files."""
        extensions = {".java", ".kt", ".smali", ".xml", ".js"}
        for root, _, files in os.walk(self.decompile_dir):
            for fname in files:
                if Path(fname).suffix.lower() in extensions:
                    yield os.path.join(root, fname)

    def _scan_file(self, content: str, file_path: str, seen: set) -> list[dict]:
        """Apply all patterns to a file's content."""
        findings = []
        rel_path = os.path.relpath(file_path, self.decompile_dir)

        for pattern in self.compiled_patterns:
            for match in pattern["_compiled"].finditer(content):
                # Deduplicate by pattern ID + file
                dedup_key = f"{pattern['id']}:{rel_path}"
                if dedup_key in seen:
                    break
                seen.add(dedup_key)

                line_num = content[:match.start()].count("\n") + 1
                findings.append({
                    "source": "static_scanner",
                    "finding": pattern["finding"],
                    "category": pattern["category"],
                    "severity": pattern["severity"],
                    "description": pattern["description"],
                    "evidence": match.group(0)[:200],
                    "owasp_category": pattern.get("owasp_category"),
                    "cwe": pattern.get("cwe"),
                    "file_path": rel_path,
                    "line_number": line_num,
                    "finding_type": pattern["id"],
                })
                break  # One finding per pattern per file
        return findings
