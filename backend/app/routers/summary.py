"""Dashboard summary metrics endpoint."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import crud
from app.database import get_db
from app.schemas import SummaryResponse

router = APIRouter(prefix="/api", tags=["Summary"])


@router.get("/summary", response_model=SummaryResponse)
def summary_endpoint(db: Session = Depends(get_db)) -> SummaryResponse:
    """Return aggregate counts, total FMV, and average rate per sq ft."""
    return crud.get_summary(db)
