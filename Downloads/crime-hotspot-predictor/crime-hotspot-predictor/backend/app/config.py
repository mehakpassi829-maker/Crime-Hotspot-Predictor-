"""
config.py — Application configuration loaded from environment variables.
Uses pydantic-settings for validation and type safety.
"""

from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # ── App ──────────────────────────────────────
    APP_ENV: str = "development"
    DEBUG: bool = True
    SECRET_KEY: str = "dev-secret-key"

    # ── Database ─────────────────────────────────
    DATABASE_URL: str = "postgresql://postgres:password@localhost:5432/crime_hotspot_db"

    # ── CORS ─────────────────────────────────────
    FRONTEND_URL: str = "http://localhost:3000"

    # ── ML ───────────────────────────────────────
    MODELS_DIR: str = "data/models"

    # ── Geocoding ────────────────────────────────
    GEOCODING_API_URL: str = "https://nominatim.openstreetmap.org"

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    """Cache settings so they're only loaded once."""
    return Settings()


settings = get_settings()
