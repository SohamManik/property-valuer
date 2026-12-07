"""Unit tests for the pure Python valuation engine (Section 7)."""

import pytest

from app.valuation import calculate_valuation


def test_worked_example() -> None:
    """Verify the exact worked example from Section 7 of the spec."""
    result = calculate_valuation(
        plot_area=2000,
        land_rate=4500,
        built_up_area=1500,
        construction_rate=2000,
        age_years=15,
        total_economic_life=60,
        residual_pct=10,
        realisable_pct=90,
        distress_pct=80,
    )
    assert result.land_value == 9_000_000.0
    assert result.replacement_cost == 3_000_000.0
    assert result.depreciation_pct == 22.5
    assert result.building_value == 2_325_000.0
    assert result.fmv == 11_325_000.0
    assert result.realisable_value == 10_192_500.0
    assert result.distress_value == 9_060_000.0
    assert result.rate_per_sqft == 7_550.0
    assert result.plot_rate_per_sqft == 5_662.5


def test_age_exceeds_economic_life_caps_depreciation() -> None:
    """When age > life, depreciation is capped at (100 - residual_pct)%."""
    result = calculate_valuation(
        plot_area=2000,
        land_rate=4500,
        built_up_area=1500,
        construction_rate=2000,
        age_years=100,
        total_economic_life=60,
        residual_pct=10,
        realisable_pct=90,
        distress_pct=80,
    )
    assert result.depreciation_pct == 90.0
    assert result.building_value == 300_000.0
    assert result.fmv == 9_300_000.0


def test_age_zero_has_zero_depreciation() -> None:
    """Brand new construction has 0% depreciation and full replacement cost."""
    result = calculate_valuation(
        plot_area=1000,
        land_rate=3000,
        built_up_area=1200,
        construction_rate=2200,
        age_years=0,
        total_economic_life=60,
        residual_pct=10,
    )
    assert result.depreciation_pct == 0.0
    assert result.replacement_cost == 2_640_000.0
    assert result.building_value == 2_640_000.0
    assert result.fmv == 5_640_000.0


def test_plain_plot_zero_built_up_area() -> None:
    """Plain plot with built_up_area=0 returns building_value=0 and rate_per_sqft=0 without crashing."""
    result = calculate_valuation(
        plot_area=2400,
        land_rate=3500,
        built_up_area=0,
        construction_rate=2000,
        age_years=0,
        total_economic_life=60,
    )
    assert result.land_value == 8_400_000.0
    assert result.replacement_cost == 0.0
    assert result.building_value == 0.0
    assert result.fmv == 8_400_000.0
    assert result.rate_per_sqft == 0.0
    assert result.plot_rate_per_sqft == 3_500.0


@pytest.mark.parametrize(
    "kwargs",
    [
        {"plot_area": 0, "land_rate": 4500, "built_up_area": 1000, "construction_rate": 2000, "age_years": 5, "total_economic_life": 60},
        {"plot_area": -100, "land_rate": 4500, "built_up_area": 1000, "construction_rate": 2000, "age_years": 5, "total_economic_life": 60},
        {"plot_area": 1000, "land_rate": -1, "built_up_area": 1000, "construction_rate": 2000, "age_years": 5, "total_economic_life": 60},
        {"plot_area": 1000, "land_rate": 4500, "built_up_area": -50, "construction_rate": 2000, "age_years": 5, "total_economic_life": 60},
        {"plot_area": 1000, "land_rate": 4500, "built_up_area": 1000, "construction_rate": -10, "age_years": 5, "total_economic_life": 60},
        {"plot_area": 1000, "land_rate": 4500, "built_up_area": 1000, "construction_rate": 2000, "age_years": -2, "total_economic_life": 60},
        {"plot_area": 1000, "land_rate": 4500, "built_up_area": 1000, "construction_rate": 2000, "age_years": 5, "total_economic_life": 0},
        {"plot_area": 1000, "land_rate": 4500, "built_up_area": 1000, "construction_rate": 2000, "age_years": 5, "total_economic_life": 60, "residual_pct": 110},
        {"plot_area": 1000, "land_rate": 4500, "built_up_area": 1000, "construction_rate": 2000, "age_years": 5, "total_economic_life": 60, "realisable_pct": -5},
        {"plot_area": 1000, "land_rate": 4500, "built_up_area": 1000, "construction_rate": 2000, "age_years": 5, "total_economic_life": 60, "distress_pct": 105},
    ],
)
def test_invalid_inputs_raise_value_error(kwargs: dict) -> None:
    """Negative or zero invalid inputs must raise ValueError."""
    with pytest.raises(ValueError):
        calculate_valuation(**kwargs)
