"""API routes for managing valuation cases."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app import crud
from app.auth import get_current_user
from app.database import get_db
from app.schemas import CaseCreate, CaseListItem, CaseOut, CaseStatusUpdate

router = APIRouter(
    prefix="/api/cases",
    tags=["Cases"],
    dependencies=[Depends(get_current_user)],
)


@router.get("", response_model=list[CaseListItem])
def list_cases_endpoint(
    search: str | None = Query(default=None, description="Search by case no, client name, or locality"),
    status_filter: str | None = Query(default=None, alias="status", description="Filter by case status"),
    db: Session = Depends(get_db),
) -> list[CaseListItem]:
    """Return all valuation cases ordered newest first."""
    return crud.list_cases(db, search=search, status=status_filter)


@router.post("", response_model=CaseOut, status_code=status.HTTP_201_CREATED)
def create_case_endpoint(
    payload: CaseCreate,
    db: Session = Depends(get_db),
) -> CaseOut:
    """Create a new valuation case with property details and calculated valuation."""
    try:
        case = crud.create_case(db, payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc
    return CaseOut.model_validate(case)


@router.get("/{case_id}", response_model=CaseOut)
def get_case_endpoint(case_id: int, db: Session = Depends(get_db)) -> CaseOut:
    """Return full details for a single valuation case."""
    case = crud.get_case(db, case_id)
    if not case:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")
    return CaseOut.model_validate(case)


@router.put("/{case_id}", response_model=CaseOut)
def update_case_endpoint(
    case_id: int,
    payload: CaseCreate,
    db: Session = Depends(get_db),
) -> CaseOut:
    """Update a case, its property, and its valuation inputs, recalculating all outputs."""
    case = crud.get_case(db, case_id)
    if not case:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")
    try:
        updated = crud.update_case(db, case, payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc
    return CaseOut.model_validate(updated)


@router.patch("/{case_id}/status", response_model=CaseOut)
def update_case_status_endpoint(
    case_id: int,
    payload: CaseStatusUpdate,
    db: Session = Depends(get_db),
) -> CaseOut:
    """Update only the workflow status of a case."""
    case = crud.get_case(db, case_id)
    if not case:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")
    updated = crud.update_case_status(db, case, payload.status)
    return CaseOut.model_validate(updated)


@router.delete("/{case_id}")
def delete_case_endpoint(case_id: int, db: Session = Depends(get_db)) -> dict[str, int | bool]:
    """Delete a case along with its property and valuation records."""
    case = crud.get_case(db, case_id)
    if not case:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")
    crud.delete_case(db, case)
    return {"deleted": True, "id": case_id}
