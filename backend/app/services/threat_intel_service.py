"""
APKShield AI — Threat Intelligence Service
Wraps external client feeds, caching, and database saving.
"""
import logging
from typing import Optional
from app.integrations.virustotal_client import VirusTotalClient

logger = logging.getLogger(__name__)


class ThreatIntelService:
    def __init__(self):
        self.client = VirusTotalClient()

    async def get_reputation(self, sha256: str) -> dict:
        """Fetch reputation from VirusTotal client."""
        logger.info(f"[ThreatIntelService] Looking up reputation for: {sha256}")
        return await self.client.check_hash(sha256)
