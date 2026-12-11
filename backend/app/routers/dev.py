"""Health check and database initialization endpoints."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import User
from app.seed_data import seed_database

router = APIRouter(prefix="/api", tags=["System"])


@router.get("/health")
def health_check() -> dict[str, str]:
    """Public liveness probe for Render and uptime monitors."""
    return {"status": "ok"}


@router.post("/seed")
def seed_endpoint(
    reset: bool = Query(default=False, description="Clear existing cases and reload starter records"),
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
) -> dict[str, int | str]:
    """Populate starter valuation cases (authenticated)."""
    seeded, message = seed_database(db, reset=reset)
    return {"seeded": seeded, "message": message}
