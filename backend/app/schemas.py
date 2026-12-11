"""Pydantic v2 schemas for request validation and API responses."""

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.config import (
    DEFAULT_DISTRESS_PCT,
    DEFAULT_REALISABLE_PCT,
    DEFAULT_RESIDUAL_PCT,
)

ClientType = Literal["Bank", "Individual", "Company", "Other"]
CasePurpose = Literal[
    "Loan",
    "Sale/Purchase",
    "Insurance",
    "Partition",
    "Legal",
    "Tax",
    "Other",
]
CaseStatus = Literal["Inspection Pending", "Draft", "Final", "Submitted"]
PropertyType = Literal[
    "Residential House",
    "Flat/Apartment",
    "Plot",
    "Commercial",
    "Industrial",
]
ConstructionType = Literal["RCC Framed", "Load Bearing", "Semi-Pucca", "Kachha"]


class PropertyCreate(BaseModel):
    """Input schema for property details."""

    address: str = Field(..., min_length=1, max_length=500)
    locality: str = Field(..., min_length=1, max_length=150)
    city: str = Field(default="", max_length=100)
    property_type: PropertyType
    plot_area: float = Field(..., gt=0)
    built_up_area: float = Field(..., ge=0)
    floors: int = Field(default=1, ge=1)
    age_years: float = Field(default=0.0, ge=0)
    construction_type: ConstructionType
    specifications: str | None = None


class PropertyOut(PropertyCreate):
    """Response schema for a saved property."""

    id: int
    case_id: int

    model_config = ConfigDict(from_attributes=True)


class ValuationInputs(BaseModel):
    """Input schema for valuation rate and depreciation parameters."""

    land_rate: float = Field(..., ge=0)
    construction_rate: float = Field(..., ge=0)
    total_economic_life: int = Field(..., gt=0, le=200)
    residual_pct: float = Field(default=DEFAULT_RESIDUAL_PCT, ge=0, le=100)
    realisable_pct: float = Field(default=DEFAULT_REALISABLE_PCT, ge=0, le=100)
    distress_pct: float = Field(default=DEFAULT_DISTRESS_PCT, ge=0, le=100)


class ValuationOut(ValuationInputs):
    """Response schema for a saved valuation."""

    id: int
    case_id: int
    depreciation_pct: float
    land_value: float
    replacement_cost: float
    building_value: float
    fmv: float
    realisable_value: float
    distress_value: float
    rate_per_sqft: float
    calculated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CalculateRequest(ValuationInputs):
    """Stateless calculation request combining property dimensions and valuation rates."""

    plot_area: float = Field(..., gt=0)
    built_up_area: float = Field(..., ge=0)
    age_years: float = Field(..., ge=0)


class CalculateResponse(BaseModel):
    """Stateless calculation response returned by POST /api/calculate."""

    land_value: float
    replacement_cost: float
    depreciation_pct: float
    building_value: float
    fmv: float
    realisable_value: float
    distress_value: float
    rate_per_sqft: float
    plot_rate_per_sqft: float


class CaseBase(BaseModel):
    """Shared fields for creating or updating a valuation case."""

    client_name: str = Field(..., min_length=1, max_length=200)
    client_type: ClientType
    bank_branch: str | None = Field(default=None, max_length=200)
    purpose: CasePurpose
    status: CaseStatus = "Draft"
    assigned_to: str = Field(default="", max_length=150)
    inspection_date: date | None = None
    due_date: date | None = None
    documents_inspected: str | None = None
    remarks: str | None = None


class CaseCreate(CaseBase):
    """Full payload to create or update a case along with property and valuation."""

    property: PropertyCreate
    valuation_inputs: ValuationInputs


class CaseStatusUpdate(BaseModel):
    """Partial payload for updating only a case's workflow status."""

    status: CaseStatus


class CaseOut(CaseBase):
    """Full case representation including property and computed valuation."""

    id: int
    case_no: str
    created_at: datetime
    updated_at: datetime
    property: PropertyOut
    valuation: ValuationOut

    model_config = ConfigDict(from_attributes=True)


class CaseListItem(BaseModel):
    """Compact case summary row for the case list table."""

    id: int
    case_no: str
    client_name: str
    client_type: ClientType
    status: CaseStatus
    assigned_to: str
    due_date: date | None
    created_at: datetime
    locality: str
    city: str
    property_type: PropertyType
    plot_area: float
    built_up_area: float
    fmv: float
    rate_per_sqft: float


class SummaryResponse(BaseModel):
    """Dashboard summary metrics across all cases."""

    total_cases: int
    total_fmv: float
    avg_rate_per_sqft: float
    pending_count: int
    by_status: dict[str, int]


class LocalityBenchmarkResponse(BaseModel):
    """Historical rate benchmarks computed from stored cases in a locality."""

    locality: str
    match_count: int
    avg_land_rate: float
    min_land_rate: float
    max_land_rate: float
    avg_construction_rate: float
    avg_rate_per_sqft: float


class LocalityRateItem(BaseModel):
    """Aggregated locality rate summary row for the Locality Rate Directory."""

    locality: str
    city: str
    case_count: int
    avg_land_rate: float
    min_land_rate: float
    max_land_rate: float
    avg_construction_rate: float
    avg_rate_per_sqft: float
    latest_updated: datetime


class LoginRequest(BaseModel):
    """Login credentials payload (username or email + password)."""

    username: str = Field(..., min_length=1, max_length=200)
    password: str = Field(..., min_length=1, max_length=200)


class UserOut(BaseModel):
    """Public profile of an authenticated valuer user."""

    id: int
    username: str
    email: str
    full_name: str
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    """Access token and user profile returned on successful login."""

    access_token: str
    token_type: str = "bearer"
    user: UserOut
