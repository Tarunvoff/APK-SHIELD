"""
APKShield AI — VirusTotal API v3 Client
SHA256 hash lookup only — APK binary never leaves infrastructure.
Results cached in Redis for 24h per hash.
"""
import json
import logging
from typing import Optional
from datetime import datetime

import httpx
import redis.asyncio as aioredis

from app.config import settings

logger = logging.getLogger(__name__)


class VirusTotalClient:
    def __init__(self):
        self.api_key = settings.virustotal_api_key
        self.base_url = settings.virustotal_base_url
        self.cache_ttl = settings.vt_cache_ttl_seconds
        self._redis: Optional[aioredis.Redis] = None

    async def _get_redis(self) -> aioredis.Redis:
        if not self._redis:
            self._redis = aioredis.from_url(settings.redis_url, decode_responses=True)
        return self._redis

    async def check_hash(self, sha256: str) -> dict:
        """
        Check SHA256 hash against VirusTotal.
        Returns normalized TI result dict.
        Only the hash is sent — APK binary stays on-premises.
        """
        if not settings.is_virustotal_enabled:
            return {
                "sha256": sha256, "known_malware": False,
                "skipped": True, "skip_reason": "VirusTotal API key not configured",
            }

        # Check Redis cache first
        cached = await self._get_cached(sha256)
        if cached:
            logger.info(f"[VT] Cache hit for {sha256[:16]}...")
            return cached

        try:
            result = await self._query_vt(sha256)
            await self._cache_result(sha256, result)
            return result
        except httpx.TimeoutException:
            return {"sha256": sha256, "known_malware": False, "skipped": True, "skip_reason": "VT timeout"}
        except Exception as e:
            logger.error(f"[VT] Error: {e}")
            return {"sha256": sha256, "known_malware": False, "skipped": True, "skip_reason": str(e)}

    async def _query_vt(self, sha256: str) -> dict:
        """Query VirusTotal API v3 files endpoint."""
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.get(
                f"{self.base_url}/files/{sha256}",
                headers={"x-apikey": self.api_key},
            )

            if resp.status_code == 404:
                logger.info(f"[VT] Hash not found: {sha256[:16]}...")
                return {
                    "sha256": sha256, "known_malware": False,
                    "detection_ratio": "0/0", "malware_names": [],
                    "reputation_score": 0, "skipped": False,
                    "vt_link": f"https://www.virustotal.com/gui/file/{sha256}",
                }

            if resp.status_code == 429:
                return {"sha256": sha256, "known_malware": False, "skipped": True, "skip_reason": "VT rate limit exceeded"}

            resp.raise_for_status()
            data = resp.json().get("data", {}).get("attributes", {})

            stats = data.get("last_analysis_stats", {})
            malicious = stats.get("malicious", 0)
            total = sum(stats.values())
            known_malware = malicious >= 3

            # Collect malware names from AV engines
            malware_names = []
            for engine, result in data.get("last_analysis_results", {}).items():
                if result.get("category") == "malicious" and result.get("result"):
                    malware_names.append(result["result"])
            malware_names = list(set(malware_names))[:10]

            # Parse timestamps
            first_seen = None
            last_seen = None
            try:
                fs = data.get("first_submission_date")
                if fs:
                    first_seen = datetime.utcfromtimestamp(fs).isoformat()
                ls = data.get("last_modification_date")
                if ls:
                    last_seen = datetime.utcfromtimestamp(ls).isoformat()
            except Exception:
                pass

            return {
                "sha256": sha256,
                "known_malware": known_malware,
                "detection_ratio": f"{malicious}/{total}",
                "malware_names": malware_names,
                "reputation_score": data.get("reputation", 0),
                "community_votes": {
                    "harmless": data.get("total_votes", {}).get("harmless", 0),
                    "malicious": data.get("total_votes", {}).get("malicious", 0),
                },
                "first_seen": first_seen,
                "last_seen": last_seen,
                "vt_link": f"https://www.virustotal.com/gui/file/{sha256}",
                "skipped": False,
            }

    async def _get_cached(self, sha256: str) -> Optional[dict]:
        try:
            r = await self._get_redis()
            data = await r.get(f"vt:{sha256}")
            return json.loads(data) if data else None
        except Exception:
            return None

    async def _cache_result(self, sha256: str, result: dict):
        try:
            r = await self._get_redis()
            await r.setex(f"vt:{sha256}", self.cache_ttl, json.dumps(result))
        except Exception as e:
            logger.debug(f"[VT] Cache write error: {e}")
