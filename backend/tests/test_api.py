"""Integration tests for Property Valuer FastAPI endpoints, JWT auth, and database persistence."""

from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event, func, select
from sqlalchemy.orm import Session, sessionmaker

from app.auth import ensure_default_user
from app.config import DEFAULT_VALUER_EMAIL, DEFAULT_VALUER_PASSWORD, DEFAULT_VALUER_USERNAME
from app.database import Base, get_db, normalize_database_url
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
    with TestingSessionLocal() as db:
        ensure_default_user(db)

    try:
        yield TestingSessionLocal
    finally:
        engine.dispose()


@pytest.fixture()
def client(db_session_factory) -> Generator[TestClient, None, None]:
    """Provide an unauthenticated TestClient wired to the isolated database."""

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


@pytest.fixture()
def auth_headers(client: TestClient) -> dict[str, str]:
    """Authenticate as the default firm valuer and return Bearer auth headers."""
    res = client.post(
        "/api/auth/login",
        json={"username": DEFAULT_VALUER_USERNAME, "password": DEFAULT_VALUER_PASSWORD},
    )
    assert res.status_code == 200
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_normalize_postgres_url() -> None:
    assert (
        normalize_database_url("postgres://u:p@host:5432/db")
        == "postgresql+psycopg://u:p@host:5432/db"
    )
    assert (
        normalize_database_url("postgresql://u:p@host:5432/db?sslmode=require")
        == "postgresql+psycopg://u:p@host:5432/db?sslmode=require"
    )


def test_health_and_auth_protection(client: TestClient) -> None:
    assert client.get("/api/health").json() == {"status": "ok"}

    # Protected routes reject unauthenticated requests
    assert client.get("/api/cases").status_code == 401
    assert client.get("/api/summary").status_code == 401
    assert client.get("/api/rates").status_code == 401

    # Wrong password rejected
    bad_login = client.post(
        "/api/auth/login",
        json={"username": DEFAULT_VALUER_USERNAME, "password": "wrong-password"},
    )
    assert bad_login.status_code == 401

    # Login by email succeeds
    ok_login = client.post(
        "/api/auth/login",
        json={"username": DEFAULT_VALUER_EMAIL, "password": DEFAULT_VALUER_PASSWORD},
    )
    assert ok_login.status_code == 200
    token = ok_login.json()["access_token"]
    me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["username"] == DEFAULT_VALUER_USERNAME


def test_seed_reset_rates_and_summary(
    client: TestClient,
    auth_headers: dict[str, str],
) -> None:
    seed_res = client.post("/api/seed", headers=auth_headers)
    assert seed_res.status_code == 200
    assert seed_res.json()["seeded"] == 42

    # Second seed without reset is a no-op
    second_res = client.post("/api/seed", headers=auth_headers)
    assert second_res.status_code == 200
    assert second_res.json()["seeded"] == 0

    # Reset reloads cleanly
    reset_res = client.post("/api/seed?reset=true", headers=auth_headers)
    assert reset_res.status_code == 200
    assert reset_res.json()["seeded"] == 42

    cases = client.get("/api/cases", headers=auth_headers).json()
    assert len(cases) == 42
    assert all(c["case_no"].startswith("PV-") for c in cases)

    summary = client.get("/api/summary", headers=auth_headers)
    assert summary.status_code == 200
    data = summary.json()
    assert data["total_cases"] == 42
    assert data["pending_count"] > 0
    assert data["total_fmv"] > 0

    # Locality benchmark lookup across the 3 Vaishali Nagar Jaipur cases
    bench = client.get(
        "/api/benchmarks",
        params={"locality": "Vaishali Nagar"},
        headers=auth_headers,
    ).json()
    assert bench["match_count"] == 3
    assert bench["min_land_rate"] == 4500.0
    assert bench["max_land_rate"] == 5400.0

    # Locality rates directory (Jaipur & Kota rich coverage)
    jaipur_rates = client.get("/api/rates", params={"search": "Jaipur"}, headers=auth_headers).json()
    assert len(jaipur_rates) >= 15
    assert any(r["locality"] == "Vaishali Nagar" and r["case_count"] == 3 for r in jaipur_rates)
    kota_rates = client.get("/api/rates", params={"search": "Kota"}, headers=auth_headers).json()
    assert len(kota_rates) >= 6


def test_case_crud_flow_search_and_cascade_delete(
    client: TestClient,
    auth_headers: dict[str, str],
    db_session_factory,
) -> None:
    payload = {
        "client_name": "State Bank of India",
        "client_type": "Bank",
        "bank_branch": "Civil Lines Branch, Jaipur",
        "purpose": "Loan",
        "status": "Draft",
        "assigned_to": "Er. Anirudh Sharma",
        "inspection_date": "2026-01-10",
        "due_date": "2026-01-15",
        "documents_inspected": "Registered Sale Deed, JDA Patta",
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

    create_res = client.post("/api/cases", json=payload, headers=auth_headers)
    assert create_res.status_code == 201
    created = create_res.json()
    case_id = created["id"]
    assert created["case_no"].startswith("PV-")
    assert created["case_no"].endswith("-0001")
    assert created["documents_inspected"] == "Registered Sale Deed, JDA Patta"
    assert created["valuation"]["fmv"] == 11_325_000.0
    assert created["valuation"]["depreciation_pct"] == 22.5

    # Search by locality, client_name, and case_no
    assert (
        len(
            client.get(
                "/api/cases",
                params={"search": "Shastri", "status": "Draft"},
                headers=auth_headers,
            ).json()
        )
        == 1
    )
    assert (
        len(
            client.get(
                "/api/cases",
                params={"search": "State Bank"},
                headers=auth_headers,
            ).json()
        )
        == 1
    )
    assert (
        len(
            client.get(
                "/api/cases",
                params={"search": created["case_no"]},
                headers=auth_headers,
            ).json()
        )
        == 1
    )

    # Get single case
    get_res = client.get(f"/api/cases/{case_id}", headers=auth_headers)
    assert get_res.status_code == 200
    assert get_res.json()["property"]["locality"] == "Shastri Nagar"

    # Patch status
    patch_res = client.patch(
        f"/api/cases/{case_id}/status",
        json={"status": "Final"},
        headers=auth_headers,
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["status"] == "Final"

    # Full update recalculates valuation
    payload["valuation_inputs"]["land_rate"] = 5000
    put_res = client.put(f"/api/cases/{case_id}", json=payload, headers=auth_headers)
    assert put_res.status_code == 200
    assert put_res.json()["valuation"]["land_value"] == 10_000_000.0
    assert put_res.json()["valuation"]["fmv"] == 12_325_000.0

    # Delete and verify cascade removes Property & Valuation rows too
    del_res = client.delete(f"/api/cases/{case_id}", headers=auth_headers)
    assert del_res.status_code == 200
    assert client.get(f"/api/cases/{case_id}", headers=auth_headers).status_code == 404

    with db_session_factory() as db:
        assert db.scalar(select(func.count(Case.id))) == 0
        assert db.scalar(select(func.count(Property.id))) == 0
        assert db.scalar(select(func.count(Valuation.id))) == 0


def test_calculate_and_validation_errors(
    client: TestClient,
    auth_headers: dict[str, str],
) -> None:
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
        headers=auth_headers,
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
        headers=auth_headers,
    )
    assert bad_res.status_code == 422
    assert client.get("/api/cases/99999", headers=auth_headers).status_code == 404
    assert client.delete("/api/cases/99999", headers=auth_headers).status_code == 404
