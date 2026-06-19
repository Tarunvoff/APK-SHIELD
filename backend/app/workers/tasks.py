"""
APKShield AI — Celery Background Tasks
"""
import asyncio
import logging
from app.workers.celery_app import celery_app
from app.utils.database import AsyncSessionLocal
from app.services.analysis_pipeline import run_analysis_pipeline

logger = logging.getLogger(__name__)


@celery_app.task(name="app.workers.tasks.run_analysis", bind=True, max_retries=1)
def run_analysis(self, analysis_id: str):
    """Background task: run full static analysis pipeline."""
    logger.info(f"[Task] Starting analysis task: {analysis_id}")

    async def _run():
        async with AsyncSessionLocal() as db:
            await run_analysis_pipeline(analysis_id, db)

    try:
        asyncio.run(_run())
        logger.info(f"[Task] Analysis completed: {analysis_id}")
    except Exception as exc:
        logger.exception(f"[Task] Failed: {analysis_id}: {exc}")
        raise self.retry(exc=exc, countdown=30)
