"""SQLAlchemy ORM models for users, cases, properties, and valuations."""

from datetime import date, datetime, timezone

from sqlalchemy import Boolean, Date, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def utc_now() -> datetime:
    """Return the current UTC timestamp."""
    return datetime.now(timezone.utc)


class User(Base):
    """Registered firm valuer account for portal authentication."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    username: Mapped[str] = mapped_column(String(80), unique=True, nullable=False, index=True)
    email: Mapped[str] = mapped_column(String(200), unique=True, nullable=False, index=True)
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)


class Case(Base):
    """A property valuation case handled by the firm."""

    __tablename__ = "cases"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    case_no: Mapped[str] = mapped_column(String(32), unique=True, nullable=False, index=True)
    client_name: Mapped[str] = mapped_column(String(200), nullable=False)
    client_type: Mapped[str] = mapped_column(String(50), nullable=False)
    bank_branch: Mapped[str | None] = mapped_column(String(200), nullable=True)
    purpose: Mapped[str] = mapped_column(String(50), nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False, default="Draft")
    assigned_to: Mapped[str] = mapped_column(String(150), nullable=False, default="")
    inspection_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    due_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    documents_inspected: Mapped[str | None] = mapped_column(Text, nullable=True)
    remarks: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )

    property: Mapped["Property"] = relationship(
        "Property",
        back_populates="case",
        uselist=False,
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    valuation: Mapped["Valuation"] = relationship(
        "Valuation",
        back_populates="case",
        uselist=False,
        cascade="all, delete-orphan",
        passive_deletes=True,
    )


class Property(Base):
    """Physical details of the property associated with a valuation case."""

    __tablename__ = "properties"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    case_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("cases.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    address: Mapped[str] = mapped_column(Text, nullable=False)
    locality: Mapped[str] = mapped_column(String(150), nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False, default="")
    property_type: Mapped[str] = mapped_column(String(50), nullable=False)
    plot_area: Mapped[float] = mapped_column(Float, nullable=False)
    built_up_area: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    floors: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    age_years: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    construction_type: Mapped[str] = mapped_column(String(50), nullable=False)
    specifications: Mapped[str | None] = mapped_column(Text, nullable=True)

    case: Mapped["Case"] = relationship("Case", back_populates="property")


class Valuation(Base):
    """Saved valuation inputs and computed outputs for a case."""

    __tablename__ = "valuations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    case_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("cases.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    land_rate: Mapped[float] = mapped_column(Float, nullable=False)
    construction_rate: Mapped[float] = mapped_column(Float, nullable=False)
    total_economic_life: Mapped[int] = mapped_column(Integer, nullable=False)
    residual_pct: Mapped[float] = mapped_column(Float, nullable=False)
    realisable_pct: Mapped[float] = mapped_column(Float, nullable=False)
    distress_pct: Mapped[float] = mapped_column(Float, nullable=False)

    depreciation_pct: Mapped[float] = mapped_column(Float, nullable=False)
    land_value: Mapped[float] = mapped_column(Float, nullable=False)
    replacement_cost: Mapped[float] = mapped_column(Float, nullable=False)
    building_value: Mapped[float] = mapped_column(Float, nullable=False)
    fmv: Mapped[float] = mapped_column(Float, nullable=False)
    realisable_value: Mapped[float] = mapped_column(Float, nullable=False)
    distress_value: Mapped[float] = mapped_column(Float, nullable=False)
    rate_per_sqft: Mapped[float] = mapped_column(Float, nullable=False)
    calculated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    case: Mapped["Case"] = relationship("Case", back_populates="valuation")
