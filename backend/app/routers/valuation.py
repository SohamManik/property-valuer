"""Stateless valuation calculation endpoint for live form previews."""

from fastapi import APIRouter, Depends, HTTPException, status

from app.auth import get_current_user
from app.schemas import CalculateRequest, CalculateResponse
from app.valuation import calculate_valuation

router = APIRouter(
    prefix="/api",
    tags=["Valuation"],
    dependencies=[Depends(get_current_user)],
)


@router.post("/calculate", response_model=CalculateResponse)
def calculate_endpoint(payload: CalculateRequest) -> CalculateResponse:
    """Calculate valuation breakdown without persisting to the database."""
    try:
        result = calculate_valuation(
            plot_area=payload.plot_area,
            land_rate=payload.land_rate,
            built_up_area=payload.built_up_area,
            construction_rate=payload.construction_rate,
            age_years=payload.age_years,
            total_economic_life=payload.total_economic_life,
            residual_pct=payload.residual_pct,
            realisable_pct=payload.realisable_pct,
            distress_pct=payload.distress_pct,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc

    return CalculateResponse(
        land_value=result.land_value,
        replacement_cost=result.replacement_cost,
        depreciation_pct=result.depreciation_pct,
        building_value=result.building_value,
        fmv=result.fmv,
        realisable_value=result.realisable_value,
        distress_value=result.distress_value,
        rate_per_sqft=result.rate_per_sqft,
        plot_rate_per_sqft=result.plot_rate_per_sqft,
    )
