"""
APKShield AI — APKTool Analyzer
Extracts: AndroidManifest.xml, smali code, resources
"""
import asyncio
import json
import logging
import os
import shutil
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)

DANGEROUS_PERMISSIONS = {
    "android.permission.READ_SMS",
    "android.permission.SEND_SMS",
    "android.permission.RECEIVE_SMS",
    "android.permission.READ_CONTACTS",
    "android.permission.WRITE_CONTACTS",
    "android.permission.READ_CALL_LOG",
    "android.permission.WRITE_CALL_LOG",
    "android.permission.RECORD_AUDIO",
    "android.permission.CAMERA",
    "android.permission.ACCESS_FINE_LOCATION",
    "android.permission.ACCESS_COARSE_LOCATION",
    "android.permission.SYSTEM_ALERT_WINDOW",
    "android.permission.QUERY_ALL_PACKAGES",
    "android.permission.REQUEST_INSTALL_PACKAGES",
    "android.permission.BIND_ACCESSIBILITY_SERVICE",
    "android.permission.BIND_DEVICE_ADMIN",
    "android.permission.READ_EXTERNAL_STORAGE",
    "android.permission.WRITE_EXTERNAL_STORAGE",
    "android.permission.GET_ACCOUNTS",
    "android.permission.PROCESS_OUTGOING_CALLS",
    "android.permission.READ_PHONE_STATE",
    "android.permission.CHANGE_NETWORK_STATE",
    "android.permission.INTERNET",
}


class APKToolAnalyzer:
    def __init__(self, apk_path: str, output_dir: str):
        self.apk_path = apk_path
        self.output_dir = output_dir
        self.decompile_dir = os.path.join(output_dir, "apktool_output")

    async def run(self) -> dict:
        """Run APKTool decompilation and extract manifest data."""
        logger.info(f"[APKTool] Starting decompilation: {self.apk_path}")
        findings = []
        manifest_data = {}

        try:
            await self._decompile()
            manifest_data = await self._parse_manifest()
            findings = self._analyze_manifest(manifest_data)
            logger.info(f"[APKTool] Completed. Findings: {len(findings)}")
        except Exception as e:
            logger.error(f"[APKTool] Error: {e}")
            findings.append({
                "source": "apktool",
                "finding": "APKTool Analysis Failed",
                "severity": "INFO",
                "description": str(e),
                "category": "Analysis Error",
            })

        return {
            "tool": "apktool",
            "decompile_dir": self.decompile_dir,
            "manifest": manifest_data,
            "findings": findings,
        }

    async def _decompile(self):
        """Execute APKTool decompilation."""
        os.makedirs(self.decompile_dir, exist_ok=True)
        cmd = [
            "java", "-jar", "/usr/local/bin/apktool.jar",
            "d", self.apk_path,
            "-o", self.decompile_dir,
            "-f", "--no-res"
        ]
        proc = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        stdout, stderr = await asyncio.wait_for(proc.communicate(), timeout=300)
        if proc.returncode != 0:
            raise RuntimeError(f"APKTool failed: {stderr.decode()[:500]}")

    async def _parse_manifest(self) -> dict:
        """Parse AndroidManifest.xml from decompiled output."""
        manifest_path = os.path.join(self.decompile_dir, "AndroidManifest.xml")
        if not os.path.exists(manifest_path):
            return {}

        tree = ET.parse(manifest_path)
        root = tree.getroot()
        ns = {"android": "http://schemas.android.com/apk/res/android"}

        manifest = {
            "package": root.get("package", ""),
            "version_name": root.get("{http://schemas.android.com/apk/res/android}versionName", ""),
            "version_code": root.get("{http://schemas.android.com/apk/res/android}versionCode", ""),
            "permissions": [],
            "activities": [],
            "services": [],
            "receivers": [],
            "providers": [],
            "uses_features": [],
        }

        # Extract permissions
        for perm in root.findall("uses-permission"):
            perm_name = perm.get("{http://schemas.android.com/apk/res/android}name", "")
            if perm_name:
                manifest["permissions"].append(perm_name)

        # Extract SDK info
        sdk_elem = root.find("uses-sdk")
        if sdk_elem is not None:
            manifest["min_sdk"] = sdk_elem.get("{http://schemas.android.com/apk/res/android}minSdkVersion", "")
            manifest["target_sdk"] = sdk_elem.get("{http://schemas.android.com/apk/res/android}targetSdkVersion", "")

        # Extract application components
        app = root.find("application")
        if app is not None:
            manifest["debuggable"] = app.get("{http://schemas.android.com/apk/res/android}debuggable", "false")
            manifest["network_security_config"] = app.get("{http://schemas.android.com/apk/res/android}networkSecurityConfig")
            manifest["backup_allowed"] = app.get("{http://schemas.android.com/apk/res/android}allowBackup", "true")

            for activity in app.findall("activity"):
                name = activity.get("{http://schemas.android.com/apk/res/android}name", "")
                manifest["activities"].append({"name": name})

            for service in app.findall("service"):
                name = service.get("{http://schemas.android.com/apk/res/android}name", "")
                permission = service.get("{http://schemas.android.com/apk/res/android}permission", "")
                manifest["services"].append({"name": name, "permission": permission})

            for receiver in app.findall("receiver"):
                name = receiver.get("{http://schemas.android.com/apk/res/android}name", "")
                manifest["receivers"].append({"name": name})

            for provider in app.findall("provider"):
                name = provider.get("{http://schemas.android.com/apk/res/android}name", "")
                exported = provider.get("{http://schemas.android.com/apk/res/android}exported", "false")
                manifest["providers"].append({"name": name, "exported": exported})

        return manifest

    def _analyze_manifest(self, manifest: dict) -> list[dict]:
        """Generate findings from manifest analysis."""
        findings = []

        # Dangerous permissions
        for perm in manifest.get("permissions", []):
            if perm in DANGEROUS_PERMISSIONS:
                perm_short = perm.split(".")[-1]
                findings.append({
                    "source": "apktool",
                    "finding": f"Dangerous Permission: {perm_short}",
                    "category": "Permission Abuse",
                    "severity": self._permission_severity(perm),
                    "description": f"Application requests the dangerous permission: {perm}",
                    "evidence": perm,
                    "owasp_category": "MASVS-PLATFORM",
                    "finding_type": perm_short,
                })

        # Debuggable flag
        if manifest.get("debuggable") == "true":
            findings.append({
                "source": "apktool",
                "finding": "Application is Debuggable",
                "category": "Insecure Configuration",
                "severity": "HIGH",
                "description": "android:debuggable=true allows attackers to attach a debugger and extract sensitive data.",
                "evidence": "AndroidManifest.xml: android:debuggable=\"true\"",
                "owasp_category": "MASVS-CODE",
                "cwe": "CWE-489",
                "finding_type": "DEBUGGABLE_APP",
            })

        # Backup allowed
        if manifest.get("backup_allowed") == "true":
            findings.append({
                "source": "apktool",
                "finding": "Backup Allowed — Data at Risk",
                "category": "Data Exposure",
                "severity": "MEDIUM",
                "description": "android:allowBackup=true allows ADB backup of app data without root.",
                "evidence": "AndroidManifest.xml: android:allowBackup=\"true\"",
                "owasp_category": "MASVS-STORAGE",
                "cwe": "CWE-530",
                "finding_type": "INSECURE_DATA_STORAGE",
            })

        # AccessibilityService
        for service in manifest.get("services", []):
            if "accessibility" in service.get("name", "").lower() or \
               "accessibility" in service.get("permission", "").lower():
                findings.append({
                    "source": "apktool",
                    "finding": "AccessibilityService Registered",
                    "category": "Malware Behavior",
                    "severity": "CRITICAL",
                    "description": f"App registers an AccessibilityService ({service['name']}), commonly used by banking trojans for overlay attacks and keylogging.",
                    "evidence": service["name"],
                    "owasp_category": "MASVS-PLATFORM",
                    "cwe": "CWE-749",
                    "finding_type": "ACCESSIBILITY_SERVICE",
                })

        # Exported providers without permission
        for provider in manifest.get("providers", []):
            if provider.get("exported") == "true":
                findings.append({
                    "source": "apktool",
                    "finding": "Exported Content Provider",
                    "category": "Data Exposure",
                    "severity": "HIGH",
                    "description": f"Content provider {provider['name']} is exported without permission restriction.",
                    "evidence": provider["name"],
                    "owasp_category": "MASVS-PLATFORM",
                    "cwe": "CWE-926",
                    "finding_type": "EXPORTED_CONTENT_PROVIDER",
                })

        return findings

    def _permission_severity(self, permission: str) -> str:
        critical_perms = {
            "android.permission.BIND_ACCESSIBILITY_SERVICE",
            "android.permission.BIND_DEVICE_ADMIN",
            "android.permission.REQUEST_INSTALL_PACKAGES",
            "android.permission.SYSTEM_ALERT_WINDOW",
        }
        high_perms = {
            "android.permission.READ_SMS",
            "android.permission.SEND_SMS",
            "android.permission.RECORD_AUDIO",
            "android.permission.CAMERA",
            "android.permission.ACCESS_FINE_LOCATION",
            "android.permission.READ_CONTACTS",
            "android.permission.READ_CALL_LOG",
        }
        if permission in critical_perms:
            return "CRITICAL"
        if permission in high_perms:
            return "HIGH"
        return "MEDIUM"
