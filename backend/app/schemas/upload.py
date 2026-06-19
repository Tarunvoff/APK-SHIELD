"""
APKShield AI — Upload Schemas
"""
from pydantic import BaseModel
from typing import Optional


class UploadResponse(BaseModel):
    analysis_id: str
    filename: str
    original_filename: str
    file_size: int
    sha256: str
    md5: str
    sha1: str
    status: str
    threat_intel_triggered: bool = False
    message: str = "APK uploaded successfully"
