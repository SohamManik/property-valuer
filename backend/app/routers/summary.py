"""Dashboard summary metrics and locality benchmark endpoints."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app import crud
from app.database import get_db
from app.schemas import LocalityBenchmarkResponse, SummaryResponse

router = APIRouter(prefix="/api", tags=["Summary"])


@router.get("/summary", response_model=SummaryResponse)
def summary_endpoint(db: Session = Depends(get_db)) -> SummaryResponse:
    """Return aggregate counts, total FMV, and average rate per sq ft."""
    return crud.get_summary(db)


@router.get("/benchmarks", response_model=LocalityBenchmarkResponse)
def locality_benchmark_endpoint(
    locality: str = Query(default="", description="Locality name to look up historical rate averages"),
    db: Session = Depends(get_db),
) -> LocalityBenchmarkResponse:
    """Return historical land and construction rate averages for matching locality cases."""
    return crud.get_locality_benchmark(db, locality=locality)
