"""
APKShield AI — Pydantic Schemas for Findings
Unified finding schema with MITRE ATT&CK, OWASP, and CWE mappings
"""
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, Field
from app.models.analysis import Severity


class FindingBase(BaseModel):
    source: str
    finding: str
    category: Optional[str] = None
    severity: Severity = Severity.MEDIUM
    description: str
    evidence: Optional[str] = None
    mitre_id: Optional[str] = None
    mitre_tactic: Optional[str] = None
    mitre_technique: Optional[str] = None
    owasp_category: Optional[str] = None
    cwe: Optional[str] = None
    file_path: Optional[str] = None
    line_number: Optional[int] = None


class FindingCreate(FindingBase):
    analysis_id: UUID


class FindingResponse(FindingBase):
    id: UUID
    analysis_id: UUID

    model_config = {"from_attributes": True}


class FindingsListResponse(BaseModel):
    analysis_id: str
    total: int
    critical: int
    high: int
    medium: int
    low: int
    info: int
    findings: list[FindingResponse]
