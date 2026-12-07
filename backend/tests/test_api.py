"""Integration tests for Property Valuer FastAPI endpoints and SQLite database persistence."""

from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event, func, select
from sqlalchemy.orm import Session, sessionmaker

from app.database import Base, get_db
from app.main import app
from app.models import Case, Property, Valuation


@pytest.fixture()
def db_session_factory(tmp_path: Path):
    """Create an isolated SQLite database engine and sessionmaker."""
    db_path = tmp_path / "test_valudesk.db"
    engine = create_engine(
        f"sqlite:///{db_path.as_posix()}",
        connect_args={"check_same_thread": False},
        future=True,
    )

    @event.listens_for(engine, "connect")
    def _enable_fk(dbapi_connection, _connection_record) -> None:
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)
    Base.metadata.create_all(bind=engine)
    try:
        yield TestingSessionLocal
    finally:
        engine.dispose()


@pytest.fixture()
def client(db_session_factory) -> Generator[TestClient, None, None]:
    """Provide a TestClient wired to the isolated SQLite database."""

    def override_get_db() -> Generator[Session, None, None]:
        db = db_session_factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def test_health_check(client: TestClient) -> None:
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_seed_reset_and_summary(client: TestClient) -> None:
    seed_res = client.post("/api/seed")
    assert seed_res.status_code == 200
    assert seed_res.json()["seeded"] == 6

    # Second seed without reset is a no-op
    second_res = client.post("/api/seed")
    assert second_res.status_code == 200
    assert second_res.json()["seeded"] == 0

    # Reset reloads cleanly
    reset_res = client.post("/api/seed?reset=true")
    assert reset_res.status_code == 200
    assert reset_res.json()["seeded"] == 6

    cases = client.get("/api/cases").json()
    assert len(cases) == 6
    assert all(c["case_no"].startswith("PV-") for c in cases)

    summary = client.get("/api/summary")
    assert summary.status_code == 200
    data = summary.json()
    assert data["total_cases"] == 6
    assert data["pending_count"] == 3
    assert data["total_fmv"] == 69_415_500.0

    # Locality benchmark lookup against seeded cases
    bench = client.get("/api/benchmarks", params={"locality": "Vaishali"}).json()
    assert bench["match_count"] == 1
    assert bench["avg_land_rate"] == 4500.0
    assert bench["avg_construction_rate"] == 2000.0

    # Plot case has construction_rate=0 and shouldn't distort non-zero construction avg
    plot_bench = client.get("/api/benchmarks", params={"locality": "Sector 14"}).json()
    assert plot_bench["match_count"] == 1
    assert plot_bench["avg_land_rate"] == 3800.0
    assert plot_bench["avg_construction_rate"] == 0.0


def test_case_crud_flow_search_and_cascade_delete(
    client: TestClient,
    db_session_factory,
) -> None:
    payload = {
        "client_name": "Meridian Commercial Bank",
        "client_type": "Bank",
        "bank_branch": "Civil Lines Branch",
        "purpose": "Loan",
        "status": "Draft",
        "assigned_to": "Er. R. K. Sharma",
        "inspection_date": "2026-01-10",
        "due_date": "2026-01-15",
        "documents_inspected": "Registered Sale Deed, Approved Building Plan",
        "remarks": "RCC residential unit with clear title",
        "property": {
            "address": "Plot 12, Shastri Nagar",
            "locality": "Shastri Nagar",
            "city": "Jaipur",
            "property_type": "Residential House",
            "plot_area": 2000,
            "built_up_area": 1500,
            "floors": 2,
            "age_years": 15,
            "construction_type": "RCC Framed",
            "specifications": "RCC framed structure with vitrified flooring",
        },
        "valuation_inputs": {
            "land_rate": 4500,
            "construction_rate": 2000,
            "total_economic_life": 60,
            "residual_pct": 10,
            "realisable_pct": 90,
            "distress_pct": 80,
        },
    }

    create_res = client.post("/api/cases", json=payload)
    assert create_res.status_code == 201
    created = create_res.json()
    case_id = created["id"]
    assert created["case_no"].startswith("PV-")
    assert created["case_no"].endswith("-0001")
    assert created["documents_inspected"] == "Registered Sale Deed, Approved Building Plan"
    assert created["valuation"]["fmv"] == 11_325_000.0
    assert created["valuation"]["depreciation_pct"] == 22.5

    # Search by locality, client_name, and case_no
    assert len(client.get("/api/cases", params={"search": "Shastri", "status": "Draft"}).json()) == 1
    assert len(client.get("/api/cases", params={"search": "Meridian"}).json()) == 1
    assert len(client.get("/api/cases", params={"search": created["case_no"]}).json()) == 1
    assert len(client.get("/api/cases", params={"status": "Final"}).json()) == 0

    # Get single case
    get_res = client.get(f"/api/cases/{case_id}")
    assert get_res.status_code == 200
    assert get_res.json()["property"]["locality"] == "Shastri Nagar"

    # Patch status
    patch_res = client.patch(f"/api/cases/{case_id}/status", json={"status": "Final"})
    assert patch_res.status_code == 200
    assert patch_res.json()["status"] == "Final"

    # Full update recalculates valuation
    payload["valuation_inputs"]["land_rate"] = 5000
    put_res = client.put(f"/api/cases/{case_id}", json=payload)
    assert put_res.status_code == 200
    assert put_res.json()["valuation"]["land_value"] == 10_000_000.0
    assert put_res.json()["valuation"]["fmv"] == 12_325_000.0

    # Delete and verify cascade removes Property & Valuation rows too
    del_res = client.delete(f"/api/cases/{case_id}")
    assert del_res.status_code == 200
    assert client.get(f"/api/cases/{case_id}").status_code == 404

    with db_session_factory() as db:
        assert db.scalar(select(func.count(Case.id))) == 0
        assert db.scalar(select(func.count(Property.id))) == 0
        assert db.scalar(select(func.count(Valuation.id))) == 0


def test_calculate_and_validation_errors(client: TestClient) -> None:
    calc_res = client.post(
        "/api/calculate",
        json={
            "plot_area": 2000,
            "land_rate": 4500,
            "built_up_area": 1500,
            "construction_rate": 2000,
            "age_years": 15,
            "total_economic_life": 60,
            "residual_pct": 10,
            "realisable_pct": 90,
            "distress_pct": 80,
        },
    )
    assert calc_res.status_code == 200
    assert calc_res.json()["fmv"] == 11_325_000.0

    bad_res = client.post(
        "/api/calculate",
        json={
            "plot_area": 0,
            "land_rate": 4500,
            "built_up_area": 1500,
            "construction_rate": 2000,
            "age_years": 15,
            "total_economic_life": 60,
        },
    )
    assert bad_res.status_code == 422
    assert client.get("/api/cases/99999").status_code == 404
    assert client.delete("/api/cases/99999").status_code == 404
