"""
APKShield AI — Analysis API Router
POST /analyze/{id}           — trigger static analysis pipeline
GET  /analysis/{id}          — status + details (Phase 1 + Phase 2)
GET  /findings/{id}          — findings list
POST /analysis/{id}/runtime-findings  — ingest Frida hook events (Phase 2)
POST /analysis/{id}/network-events    — ingest mitmproxy captures (Phase 2)
POST /analysis/{id}/run-phase2-ai     — trigger multi-agent AI orchestrator (Phase 2)
"""
import logging
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List

from app.models.analysis import Analysis, Finding, AnalysisStatus
from app.schemas.analysis import AnalysisStatusResponse, AnalysisDetailResponse, AnalyzeRequest
from app.schemas.findings import FindingsListResponse, FindingResponse
from app.utils.database import get_db
from app.workers.tasks import run_analysis, run_phase2_ai

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post("/analyze/{analysis_id}")
async def trigger_analysis(
    analysis_id: str,
    background_tasks: BackgroundTasks,
    force: bool = False,
    request: AnalyzeRequest = None,
    db: AsyncSession = Depends(get_db),
):
    """Trigger the full static analysis pipeline for an uploaded APK."""
    result = await db.execute(select(Analysis).where(Analysis.id == analysis_id))
    analysis = result.scalar_one_or_none()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    if analysis.status in (AnalysisStatus.ANALYZING, AnalysisStatus.DECOMPILING):
        return {"message": "Analysis already in progress", "analysis_id": analysis_id}

    if analysis.status == AnalysisStatus.COMPLETED and not force:
        return {"message": "Analysis already completed", "analysis_id": analysis_id}

    # If re-running, delete old findings
    if force and analysis.status in (AnalysisStatus.COMPLETED, AnalysisStatus.FAILED):
        from sqlalchemy import delete
        await db.execute(delete(Finding).where(Finding.analysis_id == analysis_id))
        analysis.risk_score = None
        analysis.risk_severity = None
        analysis.score_breakdown = None
        analysis.ai_assessment = None
        analysis.ai_summary = None
        analysis.malware_family = None
        analysis.malware_sub_family = None
        analysis.malware_confidence = None
        analysis.error_message = None
        analysis.completed_at = None

    # Queue the Celery task
    run_analysis.apply_async(
        args=[analysis_id],
        queue="analysis",
    )

    analysis.status = AnalysisStatus.QUEUED
    await db.commit()

    return {"message": "Analysis queued", "analysis_id": analysis_id, "status": "queued"}


@router.get("/analysis/{analysis_id}", response_model=AnalysisDetailResponse)
async def get_analysis(analysis_id: str, db: AsyncSession = Depends(get_db)):
    """Get analysis status and full details (Phase 1 + Phase 2 fields)."""
    result = await db.execute(select(Analysis).where(Analysis.id == analysis_id))
    analysis = result.scalar_one_or_none()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    return AnalysisDetailResponse(
        analysis_id=str(analysis.id),
        filename=analysis.filename,
        original_filename=analysis.original_filename,
        file_size=analysis.file_size,
        sha256=analysis.sha256,
        md5=analysis.md5,
        sha1=analysis.sha1,
        status=analysis.status,
        package_name=analysis.package_name,
        app_name=analysis.app_name,
        version_name=analysis.version_name,
        version_code=analysis.version_code,
        min_sdk=analysis.min_sdk,
        target_sdk=analysis.target_sdk,
        certificate_info=analysis.certificate_info,
        risk_score=analysis.risk_score,
        risk_severity=analysis.risk_severity,
        score_breakdown=analysis.score_breakdown,
        malware_family=analysis.malware_family,
        malware_sub_family=analysis.malware_sub_family,
        malware_confidence=analysis.malware_confidence,
        ai_summary=analysis.ai_summary,
        ai_assessment=analysis.ai_assessment,
        pipeline_stages=analysis.pipeline_stages,
        # Phase 2 fields
        runtime_findings=analysis.runtime_findings,
        network_events=analysis.network_events,
        attack_phases=analysis.attack_phases,
        banking_fraud_risk_score=analysis.banking_fraud_risk_score,
        banking_fraud_breakdown=analysis.banking_fraud_breakdown,
        created_at=analysis.created_at,
        completed_at=analysis.completed_at,
    )


@router.get("/findings/{analysis_id}", response_model=FindingsListResponse)
async def get_findings(
    analysis_id: str,
    source: str = None,
    severity: str = None,
    db: AsyncSession = Depends(get_db),
):
    """Get all findings for an analysis, with optional source/severity filters."""
    query = select(Finding).where(Finding.analysis_id == analysis_id)
    if source:
        query = query.where(Finding.source == source)
    if severity:
        query = query.where(Finding.severity == severity.upper())

    result = await db.execute(query)
    findings = result.scalars().all()

    severity_counts = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0, "INFO": 0}
    for f in findings:
        sev = str(f.severity.value) if hasattr(f.severity, 'value') else str(f.severity)
        severity_counts[sev] = severity_counts.get(sev, 0) + 1

    return FindingsListResponse(
        analysis_id=analysis_id,
        total=len(findings),
        critical=severity_counts["CRITICAL"],
        high=severity_counts["HIGH"],
        medium=severity_counts["MEDIUM"],
        low=severity_counts["LOW"],
        info=severity_counts["INFO"],
        findings=[
            FindingResponse(
                id=f.id,
                analysis_id=f.analysis_id,
                source=f.source,
                finding=f.finding,
                category=f.category,
                severity=f.severity,
                description=f.description,
                evidence=f.evidence,
                mitre_id=f.mitre_id,
                mitre_tactic=f.mitre_tactic,
                mitre_technique=f.mitre_technique,
                owasp_category=f.owasp_category,
                cwe=f.cwe,
                file_path=f.file_path,
                line_number=f.line_number,
            )
            for f in findings
        ],
    )


# ─── Phase 2: Dynamic Analysis Ingestion ──────────────────────────────────────

@router.post("/analysis/{analysis_id}/runtime-findings")
async def ingest_runtime_findings(
    analysis_id: str,
    payload: List[dict],
    db: AsyncSession = Depends(get_db),
):
    """
    Ingest Frida hook events from frida_runner.py.
    Stores the full list into analysis.runtime_findings.
    Body: list of { hook, args, severity, fraud_signal, timestamp } dicts.
    """
    result = await db.execute(select(Analysis).where(Analysis.id == analysis_id))
    analysis = result.scalar_one_or_none()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    if not isinstance(payload, list):
        raise HTTPException(status_code=422, detail="Body must be a JSON array of event objects")

    try:
        analysis.runtime_findings = payload
        await db.commit()
        logger.info(f"[Phase2] Stored {len(payload)} runtime findings for {analysis_id}")
        return {"status": "ok", "count": len(payload)}
    except Exception as e:
        logger.exception(f"[Phase2] Failed to store runtime findings: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to store findings: {str(e)}")


@router.post("/analysis/{analysis_id}/network-events")
async def ingest_network_events(
    analysis_id: str,
    payload: List[dict],
    db: AsyncSession = Depends(get_db),
):
    """
    Ingest mitmproxy network captures from ingest_network.py.
    Stores the full list into analysis.network_events.
    Body: list of { timestamp, method, url, host, path, payload_shape, content_length, suspicious } dicts.
    """
    result = await db.execute(select(Analysis).where(Analysis.id == analysis_id))
    analysis = result.scalar_one_or_none()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    if not isinstance(payload, list):
        raise HTTPException(status_code=422, detail="Body must be a JSON array of event objects")

    try:
        analysis.network_events = payload
        await db.commit()
        logger.info(f"[Phase2] Stored {len(payload)} network events for {analysis_id}")
        return {"status": "ok", "count": len(payload)}
    except Exception as e:
        logger.exception(f"[Phase2] Failed to store network events: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to store events: {str(e)}")


@router.post("/analysis/{analysis_id}/run-phase2-ai")
async def trigger_phase2_ai(
    analysis_id: str,
    db: AsyncSession = Depends(get_db),
):
    """
    Trigger the multi-agent AI orchestrator (Phase 2).
    Queues a Celery task; poll GET /analysis/{id} until banking_fraud_risk_score is populated.
    Returns: { status: "queued", analysis_id }
    """
    result = await db.execute(select(Analysis).where(Analysis.id == analysis_id))
    analysis = result.scalar_one_or_none()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    try:
        run_phase2_ai.apply_async(
            args=[analysis_id],
            queue="analysis",
        )
        logger.info(f"[Phase2] Queued phase2 AI task for {analysis_id}")
        return {
            "status": "queued",
            "analysis_id": analysis_id,
            "message": "Phase 2 AI orchestrator queued. Poll GET /analysis/{id} for banking_fraud_risk_score.",
        }
    except Exception as e:
        logger.exception(f"[Phase2] Failed to queue phase2 task: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to queue task: {str(e)}")
