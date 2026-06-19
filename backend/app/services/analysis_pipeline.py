"""
APKShield AI — Main Analysis Pipeline
Orchestrates all analyzers in sequence for a given APK.
"""
import hashlib
import json
import logging
import os
import uuid
from datetime import datetime
from pathlib import Path

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.config import settings
from app.models.analysis import Analysis, Finding, ThreatIntelligence, AnalysisStatus
from app.analyzers.apktool_analyzer import APKToolAnalyzer
from app.analyzers.jadx_analyzer import JADXAnalyzer
from app.analyzers.androguard_analyzer import AndroguardAnalyzer
from app.analyzers.static_scanner import StaticScanner
from app.analyzers.owasp_masvs_engine import OWASPMASVSEngine
from app.analyzers.quark_analyzer import QuarkAnalyzer
from app.analyzers.apkid_analyzer import APKiDAnalyzer
from app.integrations.mobsf_client import MobSFClient
from app.integrations.virustotal_client import VirusTotalClient
from app.ai.malware_analyst import MalwareAnalyst
from app.scoring.risk_engine import RiskScoringEngine
from app.services.findings_aggregator import FindingsAggregator

logger = logging.getLogger(__name__)


async def run_analysis_pipeline(analysis_id: str, db: AsyncSession):
    """
    Full analysis pipeline for a given analysis_id.
    Runs all analyzers in sequence, updates DB at each stage.
    """
    logger.info(f"[Pipeline] Starting analysis: {analysis_id}")

    # Load analysis record
    result = await db.execute(select(Analysis).where(Analysis.id == analysis_id))
    analysis = result.scalar_one_or_none()
    if not analysis:
        logger.error(f"[Pipeline] Analysis not found: {analysis_id}")
        return

    apk_path = os.path.join(settings.upload_dir, analysis.filename)
    analysis_dir = os.path.join(settings.analysis_dir, str(analysis_id))
    os.makedirs(analysis_dir, exist_ok=True)

    pipeline_stages = {}
    analysis.started_at = datetime.utcnow()

    try:
        # ── Stage 1: APKTool ────────────────────────────────────────────────
        await _update_status(db, analysis, AnalysisStatus.DECOMPILING, pipeline_stages, "apktool", "running")
        apktool = APKToolAnalyzer(apk_path, analysis_dir)
        apktool_result = await apktool.run()
        manifest_data = apktool_result.get("manifest", {})
        pipeline_stages["apktool"] = "completed"
        await db.commit()

        # ── Stage 2: JADX ───────────────────────────────────────────────────
        await _update_status(db, analysis, AnalysisStatus.DECOMPILING, pipeline_stages, "jadx", "running")
        jadx = JADXAnalyzer(apk_path, analysis_dir)
        jadx_result = await jadx.run()
        pipeline_stages["jadx"] = "completed"
        await db.commit()

        # ── Stage 3: Androguard ─────────────────────────────────────────────
        await _update_status(db, analysis, AnalysisStatus.ANALYZING, pipeline_stages, "androguard", "running")
        androguard = AndroguardAnalyzer(apk_path)
        androguard_result = await androguard.run()
        # Update metadata from Androguard
        meta = androguard_result.get("metadata", {})
        if meta:
            analysis.package_name = meta.get("package_name") or manifest_data.get("package")
            analysis.app_name = meta.get("app_name")
            analysis.version_name = meta.get("version_name") or manifest_data.get("version_name")
            analysis.version_code = meta.get("version_code") or manifest_data.get("version_code")
            analysis.min_sdk = meta.get("min_sdk") or manifest_data.get("min_sdk")
            analysis.target_sdk = meta.get("target_sdk") or manifest_data.get("target_sdk")
            analysis.certificate_info = meta.get("certificate")
        pipeline_stages["androguard"] = "completed"
        await db.commit()

        # ── Stage 4: Static Scanner ─────────────────────────────────────────
        await _update_status(db, analysis, AnalysisStatus.ANALYZING, pipeline_stages, "static_scanner", "running")
        # Scan both JADX and APKTool outputs
        scanner = StaticScanner(analysis_dir)
        static_result = await scanner.run()
        pipeline_stages["static_scanner"] = "completed"
        await db.commit()

        # ── Stage 5: MobSF ──────────────────────────────────────────────────
        await _update_status(db, analysis, AnalysisStatus.ANALYZING, pipeline_stages, "mobsf", "running")
        mobsf_result = {"tool": "mobsf", "findings": []}
        try:
            mobsf = MobSFClient()
            mobsf_report = await mobsf.upload_and_scan(apk_path, analysis.original_filename)
            if mobsf_report:
                mobsf_findings = mobsf.parse_findings(mobsf_report)
                mobsf_result = {"tool": "mobsf", "findings": mobsf_findings}
        except Exception as e:
            logger.warning(f"[Pipeline] MobSF failed: {e}")
        pipeline_stages["mobsf"] = "completed"
        await db.commit()

        # ── Stage 6: Quark Engine ───────────────────────────────────────────
        await _update_status(db, analysis, AnalysisStatus.ANALYZING, pipeline_stages, "quark", "running")
        quark = QuarkAnalyzer(apk_path)
        quark_result = await quark.run()
        pipeline_stages["quark"] = "completed"
        await db.commit()

        # ── Stage 7: APKiD ──────────────────────────────────────────────────
        await _update_status(db, analysis, AnalysisStatus.ANALYZING, pipeline_stages, "apkid", "running")
        apkid_analyzer = APKiDAnalyzer(apk_path)
        apkid_result = await apkid_analyzer.run()
        pipeline_stages["apkid"] = "completed"
        await db.commit()

        # ── Stage 8: Aggregate + MASVS ─────────────────────────────────────
        aggregator = FindingsAggregator()
        all_findings = aggregator.aggregate(
            apktool_result, androguard_result, static_result,
            mobsf_result, quark_result, apkid_result
        )
        finding_types = aggregator.get_finding_types(all_findings)

        masvs_engine = OWASPMASVSEngine(finding_types, manifest_data)
        masvs_result = masvs_engine.run()
        all_findings = aggregator.aggregate(
            {"findings": all_findings},
            masvs_result
        )
        pipeline_stages["owasp_masvs"] = "completed"

        # ── Stage 9: AI Analysis ────────────────────────────────────────────
        await _update_status(db, analysis, AnalysisStatus.AI_ASSESSMENT, pipeline_stages, "ai_analyst", "running")
        ti_data = {}
        ti_record = await _get_threat_intel(db, str(analysis.id))
        if ti_record:
            ti_data = {
                "known_malware": ti_record.known_malware,
                "detection_ratio": ti_record.detection_ratio,
                "malware_names": ti_record.malware_names,
                "reputation_score": ti_record.reputation_score,
            }

        analyst = MalwareAnalyst()
        ai_assessment = await analyst.analyze(
            metadata={"package": analysis.package_name, "app": analysis.app_name,
                      "version": analysis.version_name, "sha256": analysis.sha256},
            threat_intel=ti_data,
            all_findings=all_findings,
            manifest_data=manifest_data,
        )

        # Save AI assessment
        family = ai_assessment.get("malware_family", {})
        analysis.malware_family = family.get("primary", "Unknown")
        analysis.malware_sub_family = family.get("sub_family")
        analysis.malware_confidence = family.get("confidence", 0.0)
        analysis.ai_summary = ai_assessment.get("executive_summary", "")
        analysis.ai_assessment = ai_assessment
        pipeline_stages["ai_analyst"] = "completed"
        await db.commit()

        # ── Stage 10: Risk Scoring ──────────────────────────────────────────
        await _update_status(db, analysis, AnalysisStatus.SCORING, pipeline_stages, "risk_engine", "running")
        scorer = RiskScoringEngine(vt_enabled=bool(ti_data) and not ti_data.get("skipped"))
        score_result = scorer.calculate(
            findings=all_findings,
            quark_crime_score=quark_result.get("crime_score", 0.0),
            apkid_sophistication=apkid_result.get("sophistication_score", 0.0),
            ai_assessment=ai_assessment,
            threat_intel=ti_data,
        )
        analysis.risk_score = score_result["risk_score"]
        analysis.risk_severity = score_result["risk_severity"]
        analysis.score_breakdown = score_result["breakdown"]
        pipeline_stages["risk_engine"] = "completed"
        await db.commit()

        # ── Stage 11: Save Findings ─────────────────────────────────────────
        await _save_findings(db, str(analysis.id), all_findings)
        pipeline_stages["findings_saved"] = "completed"

        # ── Complete ────────────────────────────────────────────────────────
        analysis.status = AnalysisStatus.COMPLETED
        analysis.completed_at = datetime.utcnow()
        analysis.pipeline_stages = pipeline_stages
        await db.commit()
        logger.info(f"[Pipeline] Completed: {analysis_id} | Score: {score_result['risk_score']} ({score_result['risk_severity']})")

    except Exception as e:
        logger.exception(f"[Pipeline] FAILED for {analysis_id}: {e}")
        analysis.status = AnalysisStatus.FAILED
        analysis.error_message = str(e)
        analysis.pipeline_stages = pipeline_stages
        await db.commit()
        raise


async def _update_status(db, analysis, status, stages, stage_name, stage_status):
    analysis.status = status
    stages[stage_name] = stage_status
    analysis.pipeline_stages = dict(stages)
    await db.commit()


async def _get_threat_intel(db, analysis_id: str):
    result = await db.execute(
        select(ThreatIntelligence).where(ThreatIntelligence.analysis_id == analysis_id)
    )
    return result.scalar_one_or_none()


async def _save_findings(db: AsyncSession, analysis_id: str, findings: list[dict]):
    """Bulk save findings to database."""
    from uuid import UUID
    
    def clean_str(val):
        if val is None:
            return None
        return str(val).replace("\x00", "").replace("\u0000", "")

    for f in findings:
        finding = Finding(
            analysis_id=UUID(analysis_id),
            source=clean_str(f.get("source", "unknown")),
            finding=clean_str(f.get("finding", "Unknown Finding"))[:255],
            category=clean_str(f.get("category")),
            severity=clean_str(f.get("severity", "MEDIUM")),
            description=clean_str(f.get("description", "")),
            evidence=clean_str(f.get("evidence", ""))[:500] if f.get("evidence") else None,
            mitre_id=clean_str(f.get("mitre_id")),
            mitre_tactic=clean_str(f.get("mitre_tactic")),
            mitre_technique=clean_str(f.get("mitre_technique")),
            owasp_category=clean_str(f.get("owasp_category")),
            cwe=clean_str(f.get("cwe")),
            file_path=clean_str(f.get("file_path")),
            line_number=f.get("line_number"),
        )
        db.add(finding)
    await db.commit()
    logger.info(f"[Pipeline] Saved {len(findings)} findings to DB")
