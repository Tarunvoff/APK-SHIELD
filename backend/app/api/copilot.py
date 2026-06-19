"""
APKShield AI — AI Copilot API Router
GET /copilot/explain/{finding_id} — AI explanation with MITRE context
"""
import logging
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.analysis import Finding
from app.ai.copilot import AICopilot
from app.utils.database import get_db

router = APIRouter()
logger = logging.getLogger(__name__)
_copilot = AICopilot()


@router.get("/copilot/explain/{finding_id}")
async def explain_finding(finding_id: str, db: AsyncSession = Depends(get_db)):
    """
    AI Copilot: explain a specific finding with MITRE ATT&CK context,
    real-world attack examples, and remediation guidance.
    """
    try:
        uuid_id = UUID(finding_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid finding ID format")

    result = await db.execute(select(Finding).where(Finding.id == uuid_id))
    finding = result.scalar_one_or_none()
    if not finding:
        raise HTTPException(status_code=404, detail="Finding not found")

    finding_dict = {
        "finding": finding.finding,
        "severity": str(finding.severity.value) if hasattr(finding.severity, 'value') else finding.severity,
        "description": finding.description,
        "evidence": finding.evidence,
        "mitre_id": finding.mitre_id,
        "mitre_tactic": finding.mitre_tactic,
        "mitre_technique": finding.mitre_technique,
        "owasp_category": finding.owasp_category,
        "cwe": finding.cwe,
    }

    explanation = await _copilot.explain_finding(finding_dict)

    return {
        "finding_id": finding_id,
        "finding": finding.finding,
        "mitre_id": finding.mitre_id,
        "mitre_tactic": finding.mitre_tactic,
        "mitre_technique": finding.mitre_technique,
        "explanation": explanation,
    }
