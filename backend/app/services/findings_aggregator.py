"""
APKShield AI — Findings Aggregator
Deduplicates, normalizes, and MITRE-tags findings from all analyzers.
"""
import logging
from typing import Optional
from app.analyzers.mitre_mapper import map_finding_to_mitre

logger = logging.getLogger(__name__)

SEVERITY_ORDER = {"CRITICAL": 4, "HIGH": 3, "MEDIUM": 2, "LOW": 1, "INFO": 0}


class FindingsAggregator:
    def __init__(self):
        self.seen: set[str] = set()

    def aggregate(self, *result_args) -> list[dict]:
        """
        Aggregate findings from multiple analyzer results.
        Each arg can be:
          - A dict with a "findings" key (single analyzer result)
          - A list of dicts (pre-aggregated findings list)
          - A list of result dicts each with a "findings" key
        Deduplicates, MITRE-tags, normalizes, and sorts by severity.
        """
        all_findings = []
        for arg in result_args:
            if isinstance(arg, dict):
                # Single result dict like {"tool": "...", "findings": [...]}
                if "findings" in arg:
                    all_findings.extend(arg["findings"])
            elif isinstance(arg, list):
                for item in arg:
                    if isinstance(item, dict):
                        if "findings" in item:
                            all_findings.extend(item["findings"])
                        else:
                            # It's a raw finding dict itself
                            all_findings.append(item)

        deduplicated = self._deduplicate(all_findings)
        mitre_tagged = [self._tag_mitre(f) for f in deduplicated]
        normalized = [self._normalize_severity(f) for f in mitre_tagged]
        sorted_findings = sorted(
            normalized,
            key=lambda f: SEVERITY_ORDER.get(f.get("severity", "INFO"), 0),
            reverse=True,
        )

        logger.info(f"[Aggregator] Total: {len(all_findings)} → Deduplicated: {len(sorted_findings)}")
        return sorted_findings

    def _deduplicate(self, findings: list[dict]) -> list[dict]:
        """Remove duplicate findings by source+finding+file."""
        seen: set[str] = set()
        unique = []
        for f in findings:
            key = f"{f.get('source', '')}|{f.get('finding', '')}|{f.get('file_path', '')}"
            if key not in seen:
                seen.add(key)
                unique.append(f)
        return unique

    def _tag_mitre(self, finding: dict) -> dict:
        """Add MITRE ATT&CK fields if not already present."""
        if finding.get("mitre_id"):
            return finding  # Already tagged

        finding_type = finding.get("finding_type", finding.get("finding", ""))
        mitre = map_finding_to_mitre(finding_type)
        return {**finding, **mitre}

    def _normalize_severity(self, finding: dict) -> dict:
        """Normalize severity values to standard set."""
        sev = str(finding.get("severity", "MEDIUM")).upper()
        mapping = {
            "CRITICAL": "CRITICAL", "HIGH": "HIGH", "MEDIUM": "MEDIUM",
            "LOW": "LOW", "INFO": "INFO", "WARNING": "HIGH",
            "WARN": "MEDIUM", "SECURE": "INFO", "HOTSPOT": "MEDIUM",
        }
        finding["severity"] = mapping.get(sev, "MEDIUM")
        return finding

    def get_finding_types(self, findings: list[dict]) -> list[str]:
        """Extract unique finding_type strings for MASVS engine input."""
        types = set()
        for f in findings:
            ft = f.get("finding_type")
            if ft:
                types.add(ft.upper())
        return list(types)

    def severity_counts(self, findings: list[dict]) -> dict:
        counts = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0, "INFO": 0}
        for f in findings:
            sev = f.get("severity", "INFO")
            counts[sev] = counts.get(sev, 0) + 1
        return counts
