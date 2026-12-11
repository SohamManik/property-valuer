"""Dashboard summary metrics, locality benchmarks, and rate directory endpoints."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app import crud
from app.auth import get_current_user
from app.database import get_db
from app.schemas import LocalityBenchmarkResponse, LocalityRateItem, SummaryResponse

router = APIRouter(
    prefix="/api",
    tags=["Summary"],
    dependencies=[Depends(get_current_user)],
)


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


@router.get("/rates", response_model=list[LocalityRateItem])
def locality_rates_endpoint(
    search: str | None = Query(default=None, description="Filter by locality or city"),
    db: Session = Depends(get_db),
) -> list[LocalityRateItem]:
    """Return aggregated prevailing land and construction rates grouped by locality and city."""
    return crud.list_locality_rates(db, search=search)
