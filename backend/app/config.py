"""
APKShield AI — Application Configuration
Pydantic Settings with environment variable support
"""
from functools import lru_cache
from typing import Optional
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Application
    app_name: str = "APKShield AI"
    version: str = "1.0.0"
    environment: str = "development"
    secret_key: str = "change_me_in_production"

    # Database
    database_url: str = "postgresql+asyncpg://apkshield:apkshield_secret@localhost:5432/apkshield"

    # Redis
    redis_url: str = "redis://localhost:6379/0"
    celery_broker_url: str = "redis://localhost:6379/1"
    celery_result_backend: str = "redis://localhost:6379/2"

    # MobSF
    mobsf_url: str = "http://localhost:8008"
    mobsf_api_key: str = "apkshield_mobsf_key_change_me"

    # AI
    google_api_key: str = ""
    gemini_model: str = "gemini-2.5-pro"

    # Threat Intelligence
    virustotal_api_key: Optional[str] = None
    virustotal_base_url: str = "https://www.virustotal.com/api/v3"
    vt_cache_ttl_seconds: int = 86400  # 24 hours

    # File handling
    max_upload_size_mb: int = 150
    upload_dir: str = "/app/uploads"
    analysis_dir: str = "/app/analysis"
    allowed_extensions: list[str] = [".apk"]

    # Risk scoring weights (must sum to 1.0)
    weight_permissions: float = 0.13
    weight_static: float = 0.22
    weight_owasp: float = 0.18
    weight_mobsf: float = 0.09
    weight_quark: float = 0.13
    weight_apkid: float = 0.05
    weight_ai: float = 0.10
    weight_virustotal: float = 0.10

    @property
    def max_upload_size_bytes(self) -> int:
        return self.max_upload_size_mb * 1024 * 1024

    @property
    def is_virustotal_enabled(self) -> bool:
        return bool(self.virustotal_api_key)

    @property
    def is_ai_enabled(self) -> bool:
        return bool(self.google_api_key)


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
