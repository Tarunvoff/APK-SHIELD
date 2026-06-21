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


@celery_app.task(name="app.workers.tasks.run_phase2_ai", bind=True, max_retries=1)
def run_phase2_ai(self, analysis_id: str):
    """
    Background task: run Phase 2 multi-agent AI orchestrator.
    Reads existing analysis record (including runtime_findings + network_events),
    runs 3 sequential Gemini agents, and writes results back to DB.
    """
    logger.info(f"[Task] Starting Phase 2 AI task: {analysis_id}")

    async def _run():
        import sys
        import os
        # Ensure /app (or the backend directory) is in sys.path
        app_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
        if app_root not in sys.path:
            sys.path.insert(0, app_root)

        from sqlalchemy import select
        from app.models.analysis import Analysis, Finding
        from agents.orchestrator import run_phase2_orchestrator

        async with AsyncSessionLocal() as db:
            result = await db.execute(select(Analysis).where(Analysis.id == analysis_id))
            analysis = result.scalar_one_or_none()
            if not analysis:
                logger.error(f"[Phase2 Task] Analysis not found: {analysis_id}")
                return

            # Fetch static findings
            findings_res = await db.execute(select(Finding).where(Finding.analysis_id == analysis_id))
            raw_findings = findings_res.scalars().all()
            
            # Deduplicate findings to prevent Gemini context bloating & threat repetition warnings
            deduped_findings = []
            seen = set()
            for f in raw_findings:
                key = (f.source, f.finding, f.severity.value if hasattr(f.severity, 'value') else f.severity)
                if key not in seen:
                    seen.add(key)
                    deduped_findings.append({
                        "source": f.source,
                        "finding": f.finding,
                        "category": f.category,
                        "severity": f.severity.value if hasattr(f.severity, 'value') else f.severity,
                        "description": f.description,
                        "mitre_id": f.mitre_id,
                        "mitre_tactic": f.mitre_tactic,
                        "mitre_technique": f.mitre_technique,
                    })

            # Run orchestrator (synchronous Gemini calls wrapped in executor)
            import asyncio
            loop = asyncio.get_event_loop()
            orch_result = await loop.run_in_executor(
                None, run_phase2_orchestrator, analysis, deduped_findings
            )

            agent2 = orch_result.get("agent2", {})
            agent3 = orch_result.get("agent3", {})

            # Store results back to Analysis record
            analysis.attack_phases = agent2.get("attack_phases", [])
            analysis.banking_fraud_risk_score = int(agent3.get("banking_fraud_risk_score", 0))
            analysis.banking_fraud_breakdown = agent3

            # Merge executive summary into existing AI summary
            exec_summary = agent3.get("executive_summary", "")
            if exec_summary:
                existing = analysis.ai_summary or ""
                analysis.ai_summary = f"{existing}\n\n[PHASE 2 BANKING FRAUD ASSESSMENT]\n{exec_summary}".strip()

            await db.commit()
            logger.info(
                f"[Phase2 Task] Completed: {analysis_id} | "
                f"Score={analysis.banking_fraud_risk_score} | "
                f"Phases={len(analysis.attack_phases or [])}"
            )

    try:
        asyncio.run(_run())
        logger.info(f"[Task] Phase 2 AI completed: {analysis_id}")
    except Exception as exc:
        logger.exception(f"[Task] Phase 2 AI failed: {analysis_id}: {exc}")
        raise self.retry(exc=exc, countdown=30)
