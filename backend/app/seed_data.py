"""Six anonymised dummy cases covering varied statuses, client types, and property types."""

from datetime import date, timedelta

from sqlalchemy import delete
from sqlalchemy.orm import Session

from app import crud
from app.models import Case
from app.schemas import CaseCreate, PropertyCreate, ValuationInputs


def get_dummy_cases() -> list[CaseCreate]:
    """Return 6 fictional valuation cases for demo and testing."""
    today = date.today()
    return [
        CaseCreate(
            client_name="Demo Bank Branch A",
            client_type="Bank",
            bank_branch="Main Market Branch",
            purpose="Loan",
            status="Final",
            assigned_to="Valuer A",
            inspection_date=today - timedelta(days=5),
            due_date=today + timedelta(days=3),
            remarks="Standard residential mortgage valuation; clear title documents inspected.",
            property=PropertyCreate(
                address="Plot 14, Lane 3, Green Park Colony",
                locality="Green Park Colony",
                city="Sample City",
                property_type="Residential House",
                plot_area=2000,
                built_up_area=1500,
                floors=2,
                age_years=15,
                construction_type="RCC Framed",
                specifications="Vitrified tile flooring, teakwood main door, modular kitchen, good maintenance.",
            ),
            valuation_inputs=ValuationInputs(
                land_rate=4500,
                construction_rate=2000,
                total_economic_life=60,
                residual_pct=10,
                realisable_pct=90,
                distress_pct=80,
            ),
        ),
        CaseCreate(
            client_name="Sample Client 1",
            client_type="Individual",
            bank_branch=None,
            purpose="Sale/Purchase",
            status="Draft",
            assigned_to="Valuer B",
            inspection_date=today - timedelta(days=2),
            due_date=today + timedelta(days=5),
            remarks="Newly completed residential unit; occupancy certificate verified.",
            property=PropertyCreate(
                address="Apartment 402, Block B, Lake View Enclave",
                locality="Lake View Enclave",
                city="Sample City",
                property_type="Flat/Apartment",
                plot_area=420,
                built_up_area=1350,
                floors=1,
                age_years=0,
                construction_type="RCC Framed",
                specifications="Granite countertops, UPVC windows, vitrified flooring, lift access.",
            ),
            valuation_inputs=ValuationInputs(
                land_rate=5200,
                construction_rate=2400,
                total_economic_life=60,
                residual_pct=10,
                realisable_pct=90,
                distress_pct=80,
            ),
        ),
        CaseCreate(
            client_name="Demo Housing Finance Ltd",
            client_type="Bank",
            bank_branch="Regional Credit Hub",
            purpose="Loan",
            status="Submitted",
            assigned_to="Valuer A",
            inspection_date=today - timedelta(days=10),
            due_date=today - timedelta(days=1),
            remarks="Open residential plot; boundary walls demarcated on all four sides.",
            property=PropertyCreate(
                address="Plot 88, Sector 12",
                locality="Sector 12",
                city="Sample City",
                property_type="Plot",
                plot_area=2400,
                built_up_area=0,
                floors=1,
                age_years=0,
                construction_type="RCC Framed",
                specifications="Levelled vacant residential plot with 30 ft paved road frontage.",
            ),
            valuation_inputs=ValuationInputs(
                land_rate=3800,
                construction_rate=0,
                total_economic_life=60,
                residual_pct=10,
                realisable_pct=90,
                distress_pct=80,
            ),
        ),
        CaseCreate(
            client_name="Sample Client 2",
            client_type="Individual",
            bank_branch=None,
            purpose="Partition",
            status="Inspection Pending",
            assigned_to="Valuer C",
            inspection_date=None,
            due_date=today + timedelta(days=7),
            remarks="Older semi-pucca house exceeding economic life; depreciation capped at 90%.",
            property=PropertyCreate(
                address="House 29, Old Lane, Model Town",
                locality="Model Town",
                city="Sample City",
                property_type="Residential House",
                plot_area=1800,
                built_up_area=1100,
                floors=1,
                age_years=40,
                construction_type="Semi-Pucca",
                specifications="Brick masonry with cement sheet roofing and plain cement flooring.",
            ),
            valuation_inputs=ValuationInputs(
                land_rate=4000,
                construction_rate=1200,
                total_economic_life=30,
                residual_pct=10,
                realisable_pct=90,
                distress_pct=80,
            ),
        ),
        CaseCreate(
            client_name="Sample Logistics Co",
            client_type="Company",
            bank_branch="Demo Bank Corporate Branch",
            purpose="Insurance",
            status="Final",
            assigned_to="Valuer B",
            inspection_date=today - timedelta(days=6),
            due_date=today + timedelta(days=2),
            remarks="Commercial showroom & office complex on arterial road.",
            property=PropertyCreate(
                address="SCO 19, Industrial Area Phase 1",
                locality="Industrial Area Phase 1",
                city="Sample City",
                property_type="Commercial",
                plot_area=3000,
                built_up_area=4200,
                floors=3,
                age_years=10,
                construction_type="RCC Framed",
                specifications="Glass facade, central HVAC ducting, heavy-duty tiled flooring.",
            ),
            valuation_inputs=ValuationInputs(
                land_rate=6000,
                construction_rate=2600,
                total_economic_life=60,
                residual_pct=10,
                realisable_pct=90,
                distress_pct=80,
            ),
        ),
        CaseCreate(
            client_name="Demo Co-op Credit Society",
            client_type="Other",
            bank_branch="Station Road Desk",
            purpose="Legal",
            status="Draft",
            assigned_to="Valuer C",
            inspection_date=today - timedelta(days=3),
            due_date=today + timedelta(days=4),
            remarks="Load-bearing two-storey residence near transit corridor.",
            property=PropertyCreate(
                address="House 105, Station Road",
                locality="Station Road",
                city="Sample City",
                property_type="Residential House",
                plot_area=1500,
                built_up_area=1800,
                floors=2,
                age_years=25,
                construction_type="Load Bearing",
                specifications="Burnt clay brick walls, mosaic flooring, timber joinery.",
            ),
            valuation_inputs=ValuationInputs(
                land_rate=4800,
                construction_rate=1750,
                total_economic_life=50,
                residual_pct=10,
                realisable_pct=90,
                distress_pct=80,
            ),
        ),
    ]


def seed_database(db: Session, reset: bool = False) -> tuple[int, str]:
    """Load the 6 dummy cases into the database if empty, or reset first when requested."""
    existing = crud.count_cases(db)
    if existing > 0 and not reset:
        return 0, f"Database already contains {existing} cases. Pass reset=true to reload."

    if reset and existing > 0:
        db.execute(delete(Case))
        db.commit()

    cases = get_dummy_cases()
    for payload in cases:
        crud.create_case(db, payload)

    return len(cases), f"Seeded {len(cases)} dummy valuation cases."
