"""Integration tests for ValuDesk FastAPI endpoints."""

from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session, sessionmaker

from app.database import Base, get_db
from app.main import app


@pytest.fixture()
def client(tmp_path: Path) -> Generator[TestClient, None, None]:
    """Provide a TestClient backed by an isolated temporary SQLite database."""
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

    def override_get_db() -> Generator[Session, None, None]:
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    engine.dispose()


def test_health_check(client: TestClient) -> None:
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_seed_and_summary(client: TestClient) -> None:
    seed_res = client.post("/api/seed")
    assert seed_res.status_code == 200
    assert seed_res.json()["seeded"] == 6

    # Second seed without reset is a no-op
    second_res = client.post("/api/seed")
    assert second_res.status_code == 200
    assert second_res.json()["seeded"] == 0

    summary = client.get("/api/summary")
    assert summary.status_code == 200
    data = summary.json()
    assert data["total_cases"] == 6
    assert data["pending_count"] == 3
    assert data["total_fmv"] > 0


def test_case_crud_flow_and_filters(client: TestClient) -> None:
    payload = {
        "client_name": "Demo Bank Branch Z",
        "client_type": "Bank",
        "bank_branch": "Test Branch",
        "purpose": "Loan",
        "status": "Draft",
        "assigned_to": "Valuer X",
        "inspection_date": "2026-01-10",
        "due_date": "2026-01-15",
        "remarks": "Worked example test case",
        "property": {
            "address": "Plot 1, Demo Colony",
            "locality": "Demo Colony",
            "city": "Sample City",
            "property_type": "Residential House",
            "plot_area": 2000,
            "built_up_area": 1500,
            "floors": 2,
            "age_years": 15,
            "construction_type": "RCC Framed",
            "specifications": "RCC framed structure",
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
    assert created["case_no"].endswith("-0001")
    assert created["valuation"]["fmv"] == 11_325_000.0
    assert created["valuation"]["depreciation_pct"] == 22.5

    # Search & status filter
    list_res = client.get("/api/cases", params={"search": "Demo Colony", "status": "Draft"})
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1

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

    # Delete
    del_res = client.delete(f"/api/cases/{case_id}")
    assert del_res.status_code == 200
    assert client.get(f"/api/cases/{case_id}").status_code == 404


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
