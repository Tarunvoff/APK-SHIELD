"""
APKShield AI — Pydantic Schemas for Analysis
"""
from typing import Optional, Any
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel
from app.models.analysis import AnalysisStatus


class AnalysisStatusResponse(BaseModel):
    analysis_id: str
    filename: str
    status: AnalysisStatus
    risk_score: Optional[float] = None
    risk_severity: Optional[str] = None
    malware_family: Optional[str] = None
    malware_confidence: Optional[float] = None
    pipeline_stages: Optional[dict] = None
    created_at: datetime
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    error_message: Optional[str] = None

    model_config = {"from_attributes": True}


class AnalysisDetailResponse(BaseModel):
    analysis_id: str
    filename: str
    original_filename: str
    file_size: int
    sha256: str
    md5: str
    sha1: str
    status: AnalysisStatus
    package_name: Optional[str] = None
    app_name: Optional[str] = None
    version_name: Optional[str] = None
    version_code: Optional[str] = None
    min_sdk: Optional[str] = None
    target_sdk: Optional[str] = None
    certificate_info: Optional[dict] = None
    risk_score: Optional[float] = None
    risk_severity: Optional[str] = None
    score_breakdown: Optional[dict] = None
    malware_family: Optional[str] = None
    malware_sub_family: Optional[str] = None
    malware_confidence: Optional[float] = None
    ai_summary: Optional[str] = None
    ai_assessment: Optional[dict] = None
    pipeline_stages: Optional[dict] = None
    # Phase 2 — Dynamic Analysis fields
    runtime_findings: Optional[list] = None
    network_events: Optional[list] = None
    attack_phases: Optional[list] = None
    banking_fraud_risk_score: Optional[int] = None
    banking_fraud_breakdown: Optional[dict] = None
    created_at: datetime
    completed_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class AnalyzeRequest(BaseModel):
    priority: str = "normal"
