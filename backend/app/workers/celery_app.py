"""
APKShield AI — Celery Worker Configuration
"""
from celery import Celery
from app.config import settings

celery_app = Celery(
    "apkshield",
    broker=settings.celery_broker_url,
    backend=settings.celery_result_backend,
    include=["app.workers.tasks"],
)

celery_app.conf.update(
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone="UTC",
    enable_utc=True,
    task_routes={"app.workers.tasks.*": {"queue": "analysis"}},
    task_track_started=True,
    result_expires=86400,  # 24h
    worker_prefetch_multiplier=1,  # One task at a time per worker
)
