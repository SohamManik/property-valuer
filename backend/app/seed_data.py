"""Realistic starter valuation records covering varied statuses, client types, and property types."""

from datetime import date, timedelta

from sqlalchemy import delete
from sqlalchemy.orm import Session

from app import crud
from app.models import Case
from app.schemas import CaseCreate, PropertyCreate, ValuationInputs


def get_starter_cases() -> list[CaseCreate]:
    """Return 6 realistic valuation cases across residential, flat, plot, and commercial assets."""
    today = date.today()
    return [
        CaseCreate(
            client_name="Deccan Mercantile Bank",
            client_type="Bank",
            bank_branch="M.I. Road Branch",
            purpose="Loan",
            status="Final",
            assigned_to="Er. R. K. Sharma",
            inspection_date=today - timedelta(days=5),
            due_date=today + timedelta(days=3),
            documents_inspected="Registered Sale Deed, Approved Building Plan, Municipal Tax Receipt",
            remarks="Two-storey RCC residence in an established residential colony. Physical inspection completed; title chain and approved plan verified.",
            property=PropertyCreate(
                address="Plot 42, Lane 3, Vaishali Nagar",
                locality="Vaishali Nagar",
                city="Jaipur",
                property_type="Residential House",
                plot_area=2000,
                built_up_area=1500,
                floors=2,
                age_years=15,
                construction_type="RCC Framed",
                specifications="Vitrified tile flooring, teakwood main door, modular kitchen, well-maintained exterior.",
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
            client_name="Rajeshwar Prasad Gupta",
            client_type="Individual",
            bank_branch=None,
            purpose="Sale/Purchase",
            status="Draft",
            assigned_to="Er. A. Kulkarni",
            inspection_date=today - timedelta(days=2),
            due_date=today + timedelta(days=5),
            documents_inspected="Agreement to Sell, Occupancy Certificate, Society NOC",
            remarks="Newly constructed 3 BHK apartment unit with lift and covered parking. Occupancy certificate inspected on site.",
            property=PropertyCreate(
                address="Flat 402, Emerald Residency, Lake View Enclave",
                locality="Lake View Enclave",
                city="Bhopal",
                property_type="Flat/Apartment",
                plot_area=420,
                built_up_area=1350,
                floors=1,
                age_years=0,
                construction_type="RCC Framed",
                specifications="Granite kitchen platform, UPVC windows, vitrified flooring, passenger lift.",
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
            client_name="Kaveri Housing Finance Ltd.",
            client_type="Bank",
            bank_branch="Regional Credit Hub",
            purpose="Loan",
            status="Submitted",
            assigned_to="Er. R. K. Sharma",
            inspection_date=today - timedelta(days=10),
            due_date=today - timedelta(days=1),
            documents_inspected="Registered Sale Deed, Lease Allotment Letter, Encumbrance Certificate",
            remarks="Vacant residential corner plot with boundary wall demarcation on all four sides and 30 ft paved approach road.",
            property=PropertyCreate(
                address="Plot 88, Block C, Sector 14",
                locality="Sector 14",
                city="Udaipur",
                property_type="Plot",
                plot_area=2400,
                built_up_area=0,
                floors=1,
                age_years=0,
                construction_type="RCC Framed",
                specifications="Levelled vacant residential plot with stone masonry boundary wall and MS gate.",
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
            client_name="Meenakshi Deshmukh",
            client_type="Individual",
            bank_branch=None,
            purpose="Partition",
            status="Inspection Pending",
            assigned_to="Er. S. Verma",
            inspection_date=None,
            due_date=today + timedelta(days=7),
            documents_inspected="7/12 Extract, Property Tax Receipt, Mutation Entry",
            remarks="Older semi-pucca residential unit exceeding standard economic life; depreciation capped with 10% residual value floor.",
            property=PropertyCreate(
                address="House 29, Old Station Lane, Civil Lines",
                locality="Civil Lines",
                city="Nagpur",
                property_type="Residential House",
                plot_area=1800,
                built_up_area=1100,
                floors=1,
                age_years=40,
                construction_type="Semi-Pucca",
                specifications="Brick masonry walls, AC sheet roofing, and IPS cement flooring.",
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
            client_name="Vardhman Logistics Pvt. Ltd.",
            client_type="Company",
            bank_branch="Deccan Mercantile Bank — Corporate Branch",
            purpose="Insurance",
            status="Final",
            assigned_to="Er. A. Kulkarni",
            inspection_date=today - timedelta(days=6),
            due_date=today + timedelta(days=2),
            documents_inspected="Industrial Lease Deed, Approved Factory/Commercial Plan, Fire NOC",
            remarks="Three-storey commercial showroom and office complex situated on main industrial arterial road.",
            property=PropertyCreate(
                address="SCO 19, Industrial Area Phase II",
                locality="Industrial Area Phase II",
                city="Indore",
                property_type="Commercial",
                plot_area=3000,
                built_up_area=4200,
                floors=3,
                age_years=10,
                construction_type="RCC Framed",
                specifications="Toughened glass facade, central HVAC ducting, heavy-duty vitrified flooring.",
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
            client_name="Sahyadri Co-op Credit Society",
            client_type="Other",
            bank_branch="Station Road Desk",
            purpose="Legal",
            status="Draft",
            assigned_to="Er. S. Verma",
            inspection_date=today - timedelta(days=3),
            due_date=today + timedelta(days=4),
            documents_inspected="Registered Sale Deed, Municipal Assessment Extract",
            remarks="Two-storey load-bearing residential building near transit corridor; structural condition satisfactory.",
            property=PropertyCreate(
                address="House 105, Station Road",
                locality="Station Road",
                city="Pune",
                property_type="Residential House",
                plot_area=1500,
                built_up_area=1800,
                floors=2,
                age_years=25,
                construction_type="Load Bearing",
                specifications="Burnt clay brick walls, mosaic tile flooring, seasoned timber joinery.",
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
    """Load the 6 starter cases into the database if empty, or reset first when requested."""
    existing = crud.count_cases(db)
    if existing > 0 and not reset:
        return 0, f"Database already contains {existing} cases. Pass reset=true to reload."

    if reset and existing > 0:
        db.execute(delete(Case))
        db.commit()

    cases = get_starter_cases()
    for payload in cases:
        crud.create_case(db, payload)

    return len(cases), f"Loaded {len(cases)} valuation cases."
