"""
APKShield AI — Threat Intelligence API Router
GET /threat-intel/{analysis_id} — VirusTotal results
"""
import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.analysis import ThreatIntelligence
from app.schemas.threat_intel import ThreatIntelResponse
from app.utils.database import get_db

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/threat-intel/{analysis_id}", response_model=ThreatIntelResponse)
async def get_threat_intel(analysis_id: str, db: AsyncSession = Depends(get_db)):
    """Get VirusTotal threat intelligence results for an analysis."""
    result = await db.execute(
        select(ThreatIntelligence).where(ThreatIntelligence.analysis_id == analysis_id)
    )
    ti = result.scalar_one_or_none()
    if not ti:
        # Return empty (VT check may still be pending)
        return ThreatIntelResponse(
            analysis_id=analysis_id,
            sha256="",
            skipped=True,
            skip_reason="Threat intelligence not yet available",
        )

    return ThreatIntelResponse(
        analysis_id=analysis_id,
        sha256=ti.sha256,
        known_malware=ti.known_malware,
        detection_ratio=ti.detection_ratio,
        malware_names=ti.malware_names or [],
        reputation_score=ti.reputation_score,
        community_votes=ti.community_votes,
        first_seen=ti.first_seen,
        last_seen=ti.last_seen,
        vt_link=ti.vt_link,
        skipped=ti.skipped,
    )
