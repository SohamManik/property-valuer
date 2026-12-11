"""Database CRUD operations for valuation cases and dashboard summaries."""

from datetime import datetime, timezone

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.models import Case, Property, Valuation
from app.schemas import (
    CaseCreate,
    CaseListItem,
    CaseStatus,
    LocalityBenchmarkResponse,
    LocalityRateItem,
    SummaryResponse,
)
from app.valuation import calculate_valuation


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def generate_case_no(db: Session) -> str:
    """Generate the next sequential case number in PV-{year}-{4-digit} format."""
    year = datetime.now(timezone.utc).year
    prefix = f"PV-{year}-"
    existing_nos = db.scalars(
        select(Case.case_no).where(Case.case_no.like(f"{prefix}%"))
    ).all()

    max_seq = 0
    for code in existing_nos:
        suffix = code.removeprefix(prefix)
        if suffix.isdigit():
            max_seq = max(max_seq, int(suffix))
    return f"{prefix}{max_seq + 1:04d}"


def _build_valuation_fields(payload: CaseCreate) -> dict:
    prop = payload.property
    vi = payload.valuation_inputs
    result = calculate_valuation(
        plot_area=prop.plot_area,
        land_rate=vi.land_rate,
        built_up_area=prop.built_up_area,
        construction_rate=vi.construction_rate,
        age_years=prop.age_years,
        total_economic_life=vi.total_economic_life,
        residual_pct=vi.residual_pct,
        realisable_pct=vi.realisable_pct,
        distress_pct=vi.distress_pct,
    )
    return {
        "land_rate": vi.land_rate,
        "construction_rate": vi.construction_rate,
        "total_economic_life": vi.total_economic_life,
        "residual_pct": vi.residual_pct,
        "realisable_pct": vi.realisable_pct,
        "distress_pct": vi.distress_pct,
        "depreciation_pct": result.depreciation_pct,
        "land_value": result.land_value,
        "replacement_cost": result.replacement_cost,
        "building_value": result.building_value,
        "fmv": result.fmv,
        "realisable_value": result.realisable_value,
        "distress_value": result.distress_value,
        "rate_per_sqft": result.rate_per_sqft,
        "calculated_at": _utc_now(),
    }


def list_cases(
    db: Session,
    search: str | None = None,
    status: str | None = None,
) -> list[CaseListItem]:
    """List cases ordered newest first with optional search and status filter."""
    stmt = (
        select(Case)
        .options(joinedload(Case.property), joinedload(Case.valuation))
        .join(Case.property)
        .join(Case.valuation)
    )

    if status and status.strip() and status.strip().lower() != "all":
        stmt = stmt.where(Case.status == status.strip())

    if search and search.strip():
        term = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                Case.case_no.ilike(term),
                Case.client_name.ilike(term),
                Property.locality.ilike(term),
            )
        )

    stmt = stmt.order_by(Case.created_at.desc(), Case.id.desc())
    cases = db.scalars(stmt).unique().all()

    return [
        CaseListItem(
            id=c.id,
            case_no=c.case_no,
            client_name=c.client_name,
            client_type=c.client_type,  # type: ignore[arg-type]
            status=c.status,  # type: ignore[arg-type]
            assigned_to=c.assigned_to,
            due_date=c.due_date,
            created_at=c.created_at,
            locality=c.property.locality,
            city=c.property.city,
            property_type=c.property.property_type,  # type: ignore[arg-type]
            plot_area=c.property.plot_area,
            built_up_area=c.property.built_up_area,
            fmv=c.valuation.fmv,
            rate_per_sqft=c.valuation.rate_per_sqft,
        )
        for c in cases
    ]


def get_case(db: Session, case_id: int) -> Case | None:
    """Fetch a single case with its property and valuation by ID."""
    stmt = (
        select(Case)
        .options(joinedload(Case.property), joinedload(Case.valuation))
        .where(Case.id == case_id)
    )
    return db.scalars(stmt).unique().first()


def create_case(db: Session, payload: CaseCreate) -> Case:
    """Create a case, its property, and its computed valuation in one transaction."""
    case = Case(
        case_no=generate_case_no(db),
        client_name=payload.client_name.strip(),
        client_type=payload.client_type,
        bank_branch=payload.bank_branch.strip() if payload.bank_branch else None,
        purpose=payload.purpose,
        status=payload.status,
        assigned_to=payload.assigned_to.strip(),
        inspection_date=payload.inspection_date,
        due_date=payload.due_date,
        documents_inspected=payload.documents_inspected.strip()
        if payload.documents_inspected
        else None,
        remarks=payload.remarks.strip() if payload.remarks else None,
    )
    case.property = Property(**payload.property.model_dump())
    case.valuation = Valuation(**_build_valuation_fields(payload))

    db.add(case)
    db.commit()
    db.refresh(case)
    return get_case(db, case.id)  # type: ignore[return-value]


def update_case(db: Session, case: Case, payload: CaseCreate) -> Case:
    """Update case, property, and valuation inputs, then recalculate valuation."""
    case.client_name = payload.client_name.strip()
    case.client_type = payload.client_type
    case.bank_branch = payload.bank_branch.strip() if payload.bank_branch else None
    case.purpose = payload.purpose
    case.status = payload.status
    case.assigned_to = payload.assigned_to.strip()
    case.inspection_date = payload.inspection_date
    case.due_date = payload.due_date
    case.documents_inspected = (
        payload.documents_inspected.strip() if payload.documents_inspected else None
    )
    case.remarks = payload.remarks.strip() if payload.remarks else None
    case.updated_at = _utc_now()

    for field, value in payload.property.model_dump().items():
        setattr(case.property, field, value)

    for field, value in _build_valuation_fields(payload).items():
        setattr(case.valuation, field, value)

    db.commit()
    return get_case(db, case.id)  # type: ignore[return-value]


def update_case_status(db: Session, case: Case, status: CaseStatus) -> Case:
    """Update only the status of an existing case."""
    case.status = status
    case.updated_at = _utc_now()
    db.commit()
    return get_case(db, case.id)  # type: ignore[return-value]


def delete_case(db: Session, case: Case) -> None:
    """Delete a case and cascade-delete its property and valuation."""
    db.delete(case)
    db.commit()


def get_summary(db: Session) -> SummaryResponse:
    """Compute aggregate dashboard metrics across all stored cases."""
    cases = db.scalars(
        select(Case).options(joinedload(Case.valuation))
    ).unique().all()

    by_status: dict[str, int] = {
        "Inspection Pending": 0,
        "Draft": 0,
        "Final": 0,
        "Submitted": 0,
    }
    total_fmv = 0.0
    built_rates: list[float] = []

    for c in cases:
        by_status[c.status] = by_status.get(c.status, 0) + 1
        if c.valuation:
            total_fmv += c.valuation.fmv
            if c.valuation.rate_per_sqft > 0:
                built_rates.append(c.valuation.rate_per_sqft)

    pending_count = by_status["Inspection Pending"] + by_status["Draft"]
    avg_rate_per_sqft = (
        round(sum(built_rates) / len(built_rates), 2) if built_rates else 0.0
    )

    return SummaryResponse(
        total_cases=len(cases),
        total_fmv=round(total_fmv, 2),
        avg_rate_per_sqft=avg_rate_per_sqft,
        pending_count=pending_count,
        by_status=by_status,
    )


def count_cases(db: Session) -> int:
    """Return total number of cases in the database."""
    return db.scalar(select(func.count(Case.id))) or 0


def get_locality_benchmark(db: Session, locality: str) -> LocalityBenchmarkResponse:
    """Return historical land/construction rate averages for matching locality records."""
    cleaned = locality.strip()
    if len(cleaned) < 2:
        return LocalityBenchmarkResponse(
            locality=cleaned,
            match_count=0,
            avg_land_rate=0.0,
            min_land_rate=0.0,
            max_land_rate=0.0,
            avg_construction_rate=0.0,
            avg_rate_per_sqft=0.0,
        )

    stmt = (
        select(Case)
        .options(joinedload(Case.property), joinedload(Case.valuation))
        .join(Case.property)
        .join(Case.valuation)
        .where(Property.locality.ilike(f"%{cleaned}%"))
    )
    matches = db.scalars(stmt).unique().all()

    land_rates = [c.valuation.land_rate for c in matches if c.valuation and c.valuation.land_rate > 0]
    constr_rates = [
        c.valuation.construction_rate
        for c in matches
        if c.valuation and c.valuation.construction_rate > 0
    ]
    built_rates = [
        c.valuation.rate_per_sqft
        for c in matches
        if c.valuation and c.valuation.rate_per_sqft > 0
    ]

    return LocalityBenchmarkResponse(
        locality=cleaned,
        match_count=len(matches),
        avg_land_rate=round(sum(land_rates) / len(land_rates), 2) if land_rates else 0.0,
        min_land_rate=round(min(land_rates), 2) if land_rates else 0.0,
        max_land_rate=round(max(land_rates), 2) if land_rates else 0.0,
        avg_construction_rate=round(sum(constr_rates) / len(constr_rates), 2)
        if constr_rates
        else 0.0,
        avg_rate_per_sqft=round(sum(built_rates) / len(built_rates), 2) if built_rates else 0.0,
    )


def list_locality_rates(
    db: Session,
    search: str | None = None,
) -> list[LocalityRateItem]:
    """Aggregate land and construction rate benchmarks grouped by (locality, city)."""
    stmt = (
        select(Case)
        .options(joinedload(Case.property), joinedload(Case.valuation))
        .join(Case.property)
        .join(Case.valuation)
    )
    if search and search.strip():
        term = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                Property.locality.ilike(term),
                Property.city.ilike(term),
            )
        )

    cases = db.scalars(stmt).unique().all()
    buckets: dict[tuple[str, str], list[Case]] = {}
    for c in cases:
        key = (c.property.locality.strip(), (c.property.city or "").strip())
        buckets.setdefault(key, []).append(c)

    items: list[LocalityRateItem] = []
    for (locality, city), group in buckets.items():
        land_rates = [c.valuation.land_rate for c in group if c.valuation.land_rate > 0]
        constr_rates = [
            c.valuation.construction_rate for c in group if c.valuation.construction_rate > 0
        ]
        built_rates = [c.valuation.rate_per_sqft for c in group if c.valuation.rate_per_sqft > 0]
        latest = max(c.updated_at for c in group)
        items.append(
            LocalityRateItem(
                locality=locality,
                city=city,
                case_count=len(group),
                avg_land_rate=round(sum(land_rates) / len(land_rates), 2) if land_rates else 0.0,
                min_land_rate=round(min(land_rates), 2) if land_rates else 0.0,
                max_land_rate=round(max(land_rates), 2) if land_rates else 0.0,
                avg_construction_rate=round(sum(constr_rates) / len(constr_rates), 2)
                if constr_rates
                else 0.0,
                avg_rate_per_sqft=round(sum(built_rates) / len(built_rates), 2)
                if built_rates
                else 0.0,
                latest_updated=latest,
            )
        )

    items.sort(key=lambda item: (-item.case_count, item.city.lower(), item.locality.lower()))
    return items
