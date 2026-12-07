"""Health check and database initialization endpoints."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.seed_data import seed_database

router = APIRouter(prefix="/api", tags=["System"])


@router.get("/health")
def health_check() -> dict[str, str]:
    """Simple liveness probe."""
    return {"status": "ok"}


@router.post("/seed")
def seed_endpoint(
    reset: bool = Query(default=False, description="Clear existing cases and reload starter records"),
    db: Session = Depends(get_db),
) -> dict[str, int | str]:
    """Populate starter valuation cases."""
    seeded, message = seed_database(db, reset=reset)
    return {"seeded": seeded, "message": message}
