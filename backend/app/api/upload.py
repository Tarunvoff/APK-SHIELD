"""
APKShield AI — Upload API Router
POST /upload — Validate, hash, store APK, trigger VirusTotal check
"""
import hashlib
import logging
import os
import uuid
from datetime import datetime
from pathlib import Path

from fastapi import APIRouter, File, UploadFile, HTTPException, Depends, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.analysis import Analysis, ThreatIntelligence, AnalysisStatus
from app.schemas.upload import UploadResponse
from app.integrations.virustotal_client import VirusTotalClient
from app.utils.database import get_db

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post("/upload", response_model=UploadResponse)
async def upload_apk(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    """
    Upload an APK file for analysis.
    - Validates file type (APK only)
    - Computes SHA256, MD5, SHA1
    - Stores file on disk
    - Triggers VirusTotal SHA256 lookup in background
    - Returns analysis_id for subsequent pipeline trigger
    """
    # ── Validate file type ──────────────────────────────────────────────────
    filename_lower = (file.filename or "").lower()
    if not filename_lower.endswith(".apk"):
        raise HTTPException(status_code=400, detail="Only .apk files are accepted")

    # ── Read file ────────────────────────────────────────────────────────────
    content = await file.read()
    file_size = len(content)

    if file_size == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    if file_size > settings.max_upload_size_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Max size: {settings.max_upload_size_mb}MB"
        )

    # ── Magic bytes check ─────────────────────────────────────────────────────
    # APK files are ZIP archives: PK\x03\x04
    if not content[:4] == b"PK\x03\x04":
        raise HTTPException(status_code=400, detail="File is not a valid APK (ZIP format expected)")

    # ── Compute hashes ────────────────────────────────────────────────────────
    sha256 = hashlib.sha256(content).hexdigest()
    md5 = hashlib.md5(content).hexdigest()
    sha1 = hashlib.sha1(content).hexdigest()

    # ── Generate unique ID and save ───────────────────────────────────────────
    analysis_id = str(uuid.uuid4())
    safe_filename = f"{analysis_id}.apk"
    upload_path = os.path.join(settings.upload_dir, safe_filename)
    os.makedirs(settings.upload_dir, exist_ok=True)

    with open(upload_path, "wb") as f:
        f.write(content)

    # ── Create DB record ──────────────────────────────────────────────────────
    analysis = Analysis(
        id=analysis_id,
        filename=safe_filename,
        original_filename=file.filename or "unknown.apk",
        file_size=file_size,
        sha256=sha256,
        md5=md5,
        sha1=sha1,
        status=AnalysisStatus.UPLOADED,
        pipeline_stages={"upload": "completed"},
    )
    db.add(analysis)
    await db.commit()

    # ── Background: VirusTotal check ─────────────────────────────────────────
    background_tasks.add_task(_run_vt_check, analysis_id, sha256, db)

    logger.info(f"[Upload] APK uploaded: {analysis_id} | SHA256: {sha256[:16]}...")

    return UploadResponse(
        analysis_id=analysis_id,
        filename=safe_filename,
        original_filename=file.filename or "unknown.apk",
        file_size=file_size,
        sha256=sha256,
        md5=md5,
        sha1=sha1,
        status="uploaded",
        threat_intel_triggered=settings.is_virustotal_enabled,
    )


async def _run_vt_check(analysis_id: str, sha256: str, db: AsyncSession):
    """Background task: run VirusTotal check and save result."""
    try:
        from app.utils.database import AsyncSessionLocal
        async with AsyncSessionLocal() as new_db:
            vt = VirusTotalClient()
            result = await vt.check_hash(sha256)

            ti = ThreatIntelligence(
                analysis_id=analysis_id,
                sha256=sha256,
                known_malware=result.get("known_malware", False),
                detection_ratio=result.get("detection_ratio"),
                malware_names=result.get("malware_names", []),
                reputation_score=result.get("reputation_score"),
                community_votes=result.get("community_votes"),
                vt_link=result.get("vt_link"),
                skipped=result.get("skipped", False),
            )
            new_db.add(ti)

            # Update analysis status
            from sqlalchemy import select
            from app.models.analysis import Analysis
            res = await new_db.execute(select(Analysis).where(Analysis.id == analysis_id))
            analysis = res.scalar_one_or_none()
            if analysis:
                analysis.status = AnalysisStatus.THREAT_INTEL

            await new_db.commit()
            logger.info(f"[Upload] VT check done: {analysis_id} | Known malware: {result.get('known_malware')}")
    except Exception as e:
        logger.error(f"[Upload] VT check failed for {analysis_id}: {e}")
