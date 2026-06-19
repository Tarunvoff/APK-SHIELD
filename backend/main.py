"""
APKShield AI — FastAPI Application Entry Point
"""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.models.analysis import Base
from app.utils.database import engine
from app.api import upload, analysis, reports, dashboard, copilot, threat_intel

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan — startup and shutdown events."""
    # Startup
    logger.info("🚀 APKShield AI starting up...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("✅ Database tables created/verified")
    yield
    # Shutdown
    logger.info("🛑 APKShield AI shutting down...")
    await engine.dispose()


app = FastAPI(
    title="APKShield AI",
    description="AI-powered Fraudulent APK Analysis & Risk Scoring Platform",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ─── Middleware ────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=1000)

# ─── Routers ──────────────────────────────────────────────────────────────────
app.include_router(upload.router, prefix="/api/v1", tags=["Upload"])
app.include_router(analysis.router, prefix="/api/v1", tags=["Analysis"])
app.include_router(reports.router, prefix="/api/v1", tags=["Reports"])
app.include_router(dashboard.router, prefix="/api/v1", tags=["Dashboard"])
app.include_router(copilot.router, prefix="/api/v1", tags=["AI Copilot"])
app.include_router(threat_intel.router, prefix="/api/v1", tags=["Threat Intel"])


@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "service": "APKShield AI",
        "version": "1.0.0",
    }


@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "APKShield AI API",
        "docs": "/docs",
        "version": "1.0.0",
    }
