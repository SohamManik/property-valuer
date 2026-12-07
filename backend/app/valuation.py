"""Pure Python valuation engine with zero database or web framework dependencies."""

from dataclasses import dataclass

from app.config import (
    DEFAULT_DISTRESS_PCT,
    DEFAULT_REALISABLE_PCT,
    DEFAULT_RESIDUAL_PCT,
)


@dataclass(frozen=True)
class ValuationResult:
    """Computed valuation breakdown rounded to 2 decimal places."""

    land_value: float
    replacement_cost: float
    depreciation_pct: float
    building_value: float
    fmv: float
    realisable_value: float
    distress_value: float
    rate_per_sqft: float
    plot_rate_per_sqft: float


def _validate_inputs(
    plot_area: float,
    land_rate: float,
    built_up_area: float,
    construction_rate: float,
    age_years: float,
    total_economic_life: int,
    residual_pct: float,
    realisable_pct: float,
    distress_pct: float,
) -> None:
    if plot_area <= 0:
        raise ValueError("plot_area must be greater than 0")
    if built_up_area < 0:
        raise ValueError("built_up_area cannot be negative")
    if land_rate < 0:
        raise ValueError("land_rate cannot be negative")
    if construction_rate < 0:
        raise ValueError("construction_rate cannot be negative")
    if age_years < 0:
        raise ValueError("age_years cannot be negative")
    if total_economic_life <= 0:
        raise ValueError("total_economic_life must be greater than 0")
    if not (0 <= residual_pct <= 100):
        raise ValueError("residual_pct must be between 0 and 100")
    if not (0 <= realisable_pct <= 100):
        raise ValueError("realisable_pct must be between 0 and 100")
    if not (0 <= distress_pct <= 100):
        raise ValueError("distress_pct must be between 0 and 100")


def calculate_valuation(
    *,
    plot_area: float,
    land_rate: float,
    built_up_area: float,
    construction_rate: float,
    age_years: float,
    total_economic_life: int,
    residual_pct: float = DEFAULT_RESIDUAL_PCT,
    realisable_pct: float = DEFAULT_REALISABLE_PCT,
    distress_pct: float = DEFAULT_DISTRESS_PCT,
) -> ValuationResult:
    """Compute property valuation using land + depreciated replacement cost method."""
    _validate_inputs(
        plot_area=plot_area,
        land_rate=land_rate,
        built_up_area=built_up_area,
        construction_rate=construction_rate,
        age_years=age_years,
        total_economic_life=total_economic_life,
        residual_pct=residual_pct,
        realisable_pct=realisable_pct,
        distress_pct=distress_pct,
    )

    land_value = plot_area * land_rate
    replacement_cost = built_up_area * construction_rate

    # Cap age/life ratio at 1.0 so building value never drops below residual_pct
    depreciation_ratio = min(age_years / total_economic_life, 1.0)
    depreciation_pct = depreciation_ratio * (1.0 - residual_pct / 100.0) * 100.0
    building_value = replacement_cost * (1.0 - depreciation_pct / 100.0)

    fmv = land_value + building_value
    realisable_value = fmv * (realisable_pct / 100.0)
    distress_value = fmv * (distress_pct / 100.0)
    rate_per_sqft = (fmv / built_up_area) if built_up_area > 0 else 0.0
    plot_rate_per_sqft = fmv / plot_area

    return ValuationResult(
        land_value=round(land_value, 2),
        replacement_cost=round(replacement_cost, 2),
        depreciation_pct=round(depreciation_pct, 2),
        building_value=round(building_value, 2),
        fmv=round(fmv, 2),
        realisable_value=round(realisable_value, 2),
        distress_value=round(distress_value, 2),
        rate_per_sqft=round(rate_per_sqft, 2),
        plot_rate_per_sqft=round(plot_rate_per_sqft, 2),
    )
