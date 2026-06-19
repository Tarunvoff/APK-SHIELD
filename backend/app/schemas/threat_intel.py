"""
APKShield AI — Threat Intelligence Schemas (VirusTotal)
"""
from typing import Optional, List, Dict
from datetime import datetime
from pydantic import BaseModel


class ThreatIntelResponse(BaseModel):
    analysis_id: str
    sha256: str
    known_malware: bool = False
    detection_ratio: Optional[str] = None
    malware_names: List[str] = []
    reputation_score: Optional[int] = None
    community_votes: Optional[Dict] = None
    first_seen: Optional[datetime] = None
    last_seen: Optional[datetime] = None
    vt_link: Optional[str] = None
    skipped: bool = False
    skip_reason: Optional[str] = None

    model_config = {"from_attributes": True}
