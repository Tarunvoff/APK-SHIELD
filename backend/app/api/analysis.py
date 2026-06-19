"""
APKShield AI — Analysis API Router
POST /analyze/{id} — trigger pipeline
GET /analysis/{id} — status + details
GET /findings/{id} — findings list
"""
import logging
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.models.analysis import Analysis, Finding, AnalysisStatus
from app.schemas.analysis import AnalysisStatusResponse, AnalysisDetailResponse, AnalyzeRequest
from app.schemas.findings import FindingsListResponse, FindingResponse
from app.utils.database import get_db
from app.workers.tasks import run_analysis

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
    """Trigger the full analysis pipeline for an uploaded APK."""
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
    """Get analysis status and full details."""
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
