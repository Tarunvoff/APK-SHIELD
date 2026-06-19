"""
APKShield AI — MobSF REST API Client
Integrates with MobSF static analysis engine via its REST API.
"""
import asyncio
import logging
from typing import Optional
import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

from app.config import settings

logger = logging.getLogger(__name__)


class MobSFClient:
    def __init__(self):
        self.base_url = settings.mobsf_url
        self.api_key = settings.mobsf_api_key
        self.headers = {"Authorization": self.api_key}

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=2, min=4, max=30))
    async def upload_and_scan(self, apk_path: str, filename: str) -> Optional[dict]:
        """Upload APK to MobSF and start scan."""
        logger.info(f"[MobSF] Uploading: {filename}")

        async with httpx.AsyncClient(timeout=300) as client:
            # Upload
            with open(apk_path, "rb") as f:
                upload_resp = await client.post(
                    f"{self.base_url}/api/v1/upload",
                    files={"file": (filename, f, "application/vnd.android.package-archive")},
                    headers=self.headers,
                )

            if upload_resp.status_code != 200:
                logger.error(f"[MobSF] Upload failed: {upload_resp.text}")
                return None

            upload_data = upload_resp.json()
            file_hash = upload_data.get("hash")
            logger.info(f"[MobSF] Uploaded. Hash: {file_hash}")

            # Scan
            scan_resp = await client.post(
                f"{self.base_url}/api/v1/scan",
                data={"hash": file_hash, "re_scan": 0},
                headers=self.headers,
            )
            if scan_resp.status_code != 200:
                logger.warning(f"[MobSF] Scan trigger failed: {scan_resp.text}")

            # Get report
            report_resp = await client.post(
                f"{self.base_url}/api/v1/report_json",
                data={"hash": file_hash},
                headers=self.headers,
            )

            if report_resp.status_code != 200:
                logger.error(f"[MobSF] Report fetch failed: {report_resp.text}")
                return None

            return report_resp.json()

    def parse_findings(self, report: dict) -> list[dict]:
        """Normalize MobSF report into unified finding schema."""
        findings = []
        if not report:
            return findings

        severity_map = {
            "high": "HIGH", "warning": "HIGH",
            "medium": "MEDIUM", "info": "INFO",
            "low": "LOW", "secure": "INFO",
            "hotspot": "MEDIUM",
        }

        # Code analysis findings
        code_analysis = report.get("code_analysis", {}).get("findings", {})
        for key, finding in code_analysis.items():
            severity = severity_map.get(finding.get("level", "medium").lower(), "MEDIUM")
            findings.append({
                "source": "mobsf",
                "finding": finding.get("title", key),
                "category": "Static Analysis",
                "severity": severity,
                "description": finding.get("description", ""),
                "evidence": "; ".join(finding.get("files", {}).keys())[:300],
                "owasp_category": "MASVS-CODE",
                "finding_type": key.upper(),
            })

        # Manifest analysis
        manifest_issues = report.get("manifest_analysis", {}).get("manifest_findings", [])
        for issue in manifest_issues:
            severity = severity_map.get(issue.get("severity", "medium").lower(), "MEDIUM")
            findings.append({
                "source": "mobsf",
                "finding": issue.get("title", "Manifest Issue"),
                "category": "Manifest Analysis",
                "severity": severity,
                "description": issue.get("description", ""),
                "evidence": issue.get("name", ""),
                "owasp_category": "MASVS-PLATFORM",
            })

        # Permission findings
        perm_analysis = report.get("permissions", {})
        for perm, perm_data in perm_analysis.items():
            if isinstance(perm_data, dict) and perm_data.get("status") in ("dangerous", "signature"):
                findings.append({
                    "source": "mobsf",
                    "finding": f"Permission: {perm.split('.')[-1]}",
                    "category": "Permission",
                    "severity": "HIGH" if perm_data.get("status") == "dangerous" else "MEDIUM",
                    "description": perm_data.get("description", f"Dangerous permission: {perm}"),
                    "evidence": perm,
                    "owasp_category": "MASVS-PLATFORM",
                })

        # Tracker detections
        trackers = report.get("trackers", {}).get("detected_trackers", [])
        if trackers:
            findings.append({
                "source": "mobsf",
                "finding": f"Analytics/Trackers Detected: {', '.join(trackers[:3])}",
                "category": "Privacy",
                "severity": "MEDIUM",
                "description": f"Third-party tracking SDKs detected: {', '.join(trackers)}",
                "evidence": str(trackers),
                "owasp_category": "MASVS-PRIVACY",
            })

        return findings

    def extract_metadata(self, report: dict) -> dict:
        """Extract app metadata from MobSF report."""
        if not report:
            return {}
        return {
            "app_name": report.get("app_name", ""),
            "package_name": report.get("package_name", ""),
            "version_name": report.get("version_name", ""),
            "version_code": report.get("version_code", ""),
            "min_sdk": report.get("min_sdk", ""),
            "target_sdk": report.get("target_sdk", ""),
        }
