"""
APKShield AI — Report Pydantic Schemas
"""
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.schemas.findings import FindingResponse
from app.schemas.ai_assessment import AIAssessmentResponse
from app.schemas.threat_intel import ThreatIntelResponse


class ReportMetadata(BaseModel):
    analysis_id: str
    generated_at: str
    platform: str


class APKMetadata(BaseModel):
    filename: str
    package_name: Optional[str] = None
    app_name: Optional[str] = None
    version_name: Optional[str] = None
    file_size: int
    sha256: str
    md5: str
    sha1: str
    min_sdk: Optional[str] = None
    target_sdk: Optional[str] = None
    certificate: Optional[dict] = None


class FindingsSummary(BaseModel):
    total: int
    critical: int
    high: int
    medium: int
    low: int


class RiskScoreInfo(BaseModel):
    score: float
    severity: str
    breakdown: Optional[dict] = None


class AnalysisTimelineInfo(BaseModel):
    uploaded_at: str
    started_at: Optional[str] = None
    completed_at: Optional[str] = None


class ReportOut(BaseModel):
    report_metadata: ReportMetadata
    apk_metadata: APKMetadata
    threat_intelligence: ThreatIntelResponse
    risk_score: RiskScoreInfo
    ai_assessment: AIAssessmentResponse
    findings_summary: FindingsSummary
    findings: List[FindingResponse]
    analysis_timeline: AnalysisTimelineInfo
