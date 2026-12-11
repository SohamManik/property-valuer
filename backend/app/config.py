"""Firm configuration, security settings, and default valuation parameters."""

import os

FIRM_NAME = "Anirudh Const. and Consultants"
APP_NAME = "Property Valuer"

ECONOMIC_LIFE_BY_CONSTRUCTION: dict[str, int] = {
    "RCC Framed": 60,
    "Load Bearing": 50,
    "Semi-Pucca": 30,
    "Kachha": 15,
}

DEFAULT_RESIDUAL_PCT: float = 10.0
DEFAULT_REALISABLE_PCT: float = 90.0
DEFAULT_DISTRESS_PCT: float = 80.0

DEFAULT_LAND_RATE: float = 4500.0
DEFAULT_CONSTRUCTION_RATE: float = 2000.0

# Authentication & deployment settings (override via environment variables in production)
SECRET_KEY: str = os.getenv(
    "SECRET_KEY",
    "dev-only-change-this-secret-key-in-production-render-env",
)
JWT_ALGORITHM: str = "HS256"
JWT_EXPIRE_MINUTES: int = int(os.getenv("JWT_EXPIRE_MINUTES", "720"))

DEFAULT_VALUER_USERNAME: str = os.getenv("DEFAULT_VALUER_USERNAME", "valuer")
DEFAULT_VALUER_EMAIL: str = os.getenv(
    "DEFAULT_VALUER_EMAIL",
    "valuer@anirudhconsultants.in",
)
DEFAULT_VALUER_NAME: str = os.getenv("DEFAULT_VALUER_NAME", "Er. Anirudh Sharma")
DEFAULT_VALUER_PASSWORD: str = os.getenv("DEFAULT_VALUER_PASSWORD", "Anirudh@2026")


def get_cors_origins() -> list[str]:
    """Parse allowed CORS origins from CORS_ORIGINS env var."""
    raw = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    )
    return [origin.strip().rstrip("/") for origin in raw.split(",") if origin.strip()]
