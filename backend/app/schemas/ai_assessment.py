"""
APKShield AI — AI Assessment Schemas
"""
from typing import Optional, List
from pydantic import BaseModel


class MitreAttackEntry(BaseModel):
    technique_id: str
    tactic: str
    technique: str
    relevance: str  # HIGH, MEDIUM, LOW


class MalwareFamilyClassification(BaseModel):
    primary: str
    sub_family: Optional[str] = None
    confidence: float
    behavioral_indicators: List[str] = []
    alternative_families: List[str] = []


class RiskAssessment(BaseModel):
    banking_fraud_risk: str
    credential_theft_risk: str
    otp_interception_risk: str
    data_exfiltration_risk: str
    threat_severity: str


class AIAssessmentResponse(BaseModel):
    analysis_id: str
    malware_family: MalwareFamilyClassification
    risk_assessment: RiskAssessment
    mitre_attack_summary: List[MitreAttackEntry] = []
    executive_summary: str
    technical_summary: str
    remediation_actions: List[str] = []
    model_used: str = "gemini-2.5-pro"
