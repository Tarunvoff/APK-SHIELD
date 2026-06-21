"""
APKShield AI — Dashboard API Router
GET /dashboard/stats — aggregate statistics for the dashboard
"""
import logging
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, text

from app.models.analysis import Analysis, AnalysisStatus
from app.utils.database import get_db

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/dashboard/stats")
async def get_dashboard_stats(db: AsyncSession = Depends(get_db)):
    """Returns aggregate stats for the main dashboard."""

    # Total analyses
    total_result = await db.execute(select(func.count()).select_from(Analysis))
    total = total_result.scalar() or 0

    # Completed analyses
    completed_result = await db.execute(
        select(func.count()).select_from(Analysis).where(Analysis.status == AnalysisStatus.COMPLETED)
    )
    completed = completed_result.scalar() or 0

    # Average risk score
    avg_result = await db.execute(
        select(func.avg(Analysis.risk_score)).where(Analysis.risk_score.isnot(None))
    )
    avg_score = round(avg_result.scalar() or 0, 1)

    # High risk count (score >= 61)
    high_risk_result = await db.execute(
        select(func.count()).select_from(Analysis).where(
            Analysis.risk_score >= 61, Analysis.status == AnalysisStatus.COMPLETED
        )
    )
    high_risk = high_risk_result.scalar() or 0

    # Recent analyses (last 10)
    recent_result = await db.execute(
        select(Analysis)
        .order_by(desc(Analysis.created_at))
        .limit(10)
    )
    recent = recent_result.scalars().all()

    # Malware family distribution
    family_result = await db.execute(
        select(Analysis.malware_family, func.count().label("count"))
        .where(Analysis.malware_family.isnot(None))
        .group_by(Analysis.malware_family)
        .order_by(desc("count"))
    )
    family_dist = [{"family": r[0], "count": r[1]} for r in family_result.all()]

    # Risk distribution by severity
    severity_result = await db.execute(
        select(Analysis.risk_severity, func.count().label("count"))
        .where(Analysis.risk_severity.isnot(None))
        .group_by(Analysis.risk_severity)
    )
    severity_dist = [{"severity": r[0], "count": r[1]} for r in severity_result.all()]

    # Last 30 days trend
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    trend_result = await db.execute(
        select(
            func.date_trunc("day", Analysis.created_at).label("date"),
            func.count().label("count"),
            func.avg(Analysis.risk_score).label("avg_score"),
        )
        .where(Analysis.created_at >= thirty_days_ago)
        .group_by(text("date"))
        .order_by("date")
    )
    trend = [
        {
            "date": str(r[0].date()) if r[0] else None,
            "count": r[1],
            "avg_score": round(r[2] or 0, 1),
        }
        for r in trend_result.all()
    ]

    return {
        "summary": {
            "total_analyses": total,
            "completed_analyses": completed,
            "average_risk_score": avg_score,
            "high_risk_count": high_risk,
            "high_risk_percentage": round((high_risk / completed * 100) if completed > 0 else 0, 1),
        },
        "recent_analyses": [
            {
                "analysis_id": str(a.id),
                "filename": a.original_filename,
                "app_name": a.app_name,
                "package_name": a.package_name,
                "status": a.status,
                "risk_score": a.risk_score,
                "risk_severity": a.risk_severity,
                "malware_family": a.malware_family,
                "created_at": a.created_at.isoformat(),
            }
            for a in recent
        ],
        "malware_family_distribution": family_dist,
        "severity_distribution": severity_dist,
        "analysis_trend": trend,
    }
