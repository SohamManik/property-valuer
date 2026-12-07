"""Firm configuration and default valuation parameters for ValuDesk."""

FIRM_NAME = "Anirudh Constructions and Consultants"
APP_NAME = "ValuDesk"

ECONOMIC_LIFE_BY_CONSTRUCTION: dict[str, int] = {
    "RCC Framed": 60,
    "Load Bearing": 50,
    "Semi-Pucca": 30,
    "Kachha": 15,
}

DEFAULT_RESIDUAL_PCT: float = 10.0
DEFAULT_REALISABLE_PCT: float = 90.0
DEFAULT_DISTRESS_PCT: float = 80.0

DEFAULT_LAND_RATE: float = 4500.0
DEFAULT_CONSTRUCTION_RATE: float = 2000.0
