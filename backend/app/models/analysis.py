"""
APKShield AI — SQLAlchemy Database Models
"""
import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Column, String, Float, Integer, Boolean,
    DateTime, Text, JSON, ForeignKey, Enum as SAEnum
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship, DeclarativeBase
import enum


class Base(DeclarativeBase):
    pass


class AnalysisStatus(str, enum.Enum):
    UPLOADED = "uploaded"
    THREAT_INTEL = "threat_intel"
    QUEUED = "queued"
    DECOMPILING = "decompiling"
    ANALYZING = "analyzing"
    AI_ASSESSMENT = "ai_assessment"
    SCORING = "scoring"
    REPORT_GENERATION = "report_generation"
    COMPLETED = "completed"
    FAILED = "failed"


class Severity(str, enum.Enum):
    INFO = "INFO"
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class MalwareFamily(str, enum.Enum):
    BANKING_TROJAN = "Banking Trojan"
    SPYWARE = "Spyware"
    ADWARE = "Adware"
    RAT = "RAT"
    DROPPER = "Dropper"
    PHISHING_APK = "Phishing APK"
    CREDENTIAL_STEALER = "Credential Stealer"
    RANSOMWARE = "Ransomware"
    STALKERWARE = "Stalkerware"
    POTENTIALLY_UNWANTED = "Potentially Unwanted App"
    UNKNOWN = "Unknown"


class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    filename = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=False)
    file_size = Column(Integer, nullable=False)
    sha256 = Column(String(64), nullable=False, index=True)
    md5 = Column(String(32), nullable=False)
    sha1 = Column(String(40), nullable=False)

    status = Column(SAEnum(AnalysisStatus), default=AnalysisStatus.UPLOADED, nullable=False)
    error_message = Column(Text, nullable=True)

    # APK Metadata
    package_name = Column(String(255), nullable=True)
    app_name = Column(String(255), nullable=True)
    version_name = Column(String(50), nullable=True)
    version_code = Column(String(20), nullable=True)
    min_sdk = Column(String(10), nullable=True)
    target_sdk = Column(String(10), nullable=True)
    certificate_info = Column(JSON, nullable=True)

    # Risk Scoring
    risk_score = Column(Float, nullable=True)
    risk_severity = Column(String(20), nullable=True)  # Low/Medium/High/Critical/Severe
    score_breakdown = Column(JSON, nullable=True)

    # AI Assessment
    malware_family = Column(String(100), nullable=True)
    malware_sub_family = Column(String(100), nullable=True)
    malware_confidence = Column(Float, nullable=True)
    ai_summary = Column(Text, nullable=True)
    ai_assessment = Column(JSON, nullable=True)

    # Phase 2 — Dynamic Analysis
    runtime_findings = Column(JSON, nullable=True)        # list of Frida hook event dicts
    network_events = Column(JSON, nullable=True)          # list of mitmproxy capture dicts
    attack_phases = Column(JSON, nullable=True)           # AI-generated attack chain
    banking_fraud_risk_score = Column(Integer, nullable=True)  # 0-100
    banking_fraud_breakdown = Column(JSON, nullable=True)      # 5-factor sub-scores + full Agent 3 output

    # Pipeline stages completion
    pipeline_stages = Column(JSON, nullable=True)

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)

    # Relationships
    findings = relationship("Finding", back_populates="analysis", cascade="all, delete-orphan")
    report = relationship("Report", back_populates="analysis", uselist=False, cascade="all, delete-orphan")
    threat_intelligence = relationship("ThreatIntelligence", back_populates="analysis", uselist=False, cascade="all, delete-orphan")


class Finding(Base):
    __tablename__ = "findings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    analysis_id = Column(UUID(as_uuid=True), ForeignKey("analyses.id"), nullable=False)

    # Source of finding
    source = Column(String(50), nullable=False)  # static_scanner, mobsf, quark, masvs, apkid, androguard

    # Finding details
    finding = Column(String(255), nullable=False)
    category = Column(String(100), nullable=True)
    severity = Column(SAEnum(Severity), nullable=False, default=Severity.MEDIUM)
    description = Column(Text, nullable=False)
    evidence = Column(Text, nullable=True)

    # MITRE ATT&CK
    mitre_id = Column(String(20), nullable=True)
    mitre_tactic = Column(String(100), nullable=True)
    mitre_technique = Column(String(200), nullable=True)

    # Standards mapping
    owasp_category = Column(String(50), nullable=True)
    cwe = Column(String(20), nullable=True)

    # Code location
    file_path = Column(String(500), nullable=True)
    line_number = Column(Integer, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    analysis = relationship("Analysis", back_populates="findings")


class Report(Base):
    __tablename__ = "reports"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    analysis_id = Column(UUID(as_uuid=True), ForeignKey("analyses.id"), nullable=False)

    json_path = Column(String(500), nullable=True)
    html_path = Column(String(500), nullable=True)
    pdf_path = Column(String(500), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    analysis = relationship("Analysis", back_populates="report")


class ThreatIntelligence(Base):
    __tablename__ = "threat_intelligence"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    analysis_id = Column(UUID(as_uuid=True), ForeignKey("analyses.id"), nullable=False)

    sha256 = Column(String(64), nullable=False)
    known_malware = Column(Boolean, default=False)
    detection_ratio = Column(String(20), nullable=True)
    malware_names = Column(JSON, nullable=True)
    reputation_score = Column(Integer, nullable=True)
    community_votes = Column(JSON, nullable=True)
    first_seen = Column(DateTime, nullable=True)
    last_seen = Column(DateTime, nullable=True)
    vt_link = Column(String(255), nullable=True)
    skipped = Column(Boolean, default=False)
    raw_response = Column(JSON, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    analysis = relationship("Analysis", back_populates="threat_intelligence")
