"""FastAPI application entry point for Property Valuer."""

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text

from app.auth import ensure_default_user
from app.config import APP_NAME, FIRM_NAME, get_cors_origin_regex, get_cors_origins
from app.database import Base, SessionLocal, engine
from app.routers import auth, cases, dev, summary, valuation
from app.seed_data import seed_database


def _ensure_schema_columns() -> None:
    """Safely add newly introduced columns on existing databases."""
    inspector = inspect(engine)
    if "cases" in inspector.get_table_names():
        existing_cols = {col["name"] for col in inspector.get_columns("cases")}
        if "documents_inspected" not in existing_cols:
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE cases ADD COLUMN documents_inspected TEXT"))


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Create tables, verify columns, seed default firm login, and optionally auto-seed."""
    Base.metadata.create_all(bind=engine)
    _ensure_schema_columns()
    with SessionLocal() as db:
        ensure_default_user(db)
        if os.getenv("AUTO_SEED_ON_EMPTY", "false").lower() in {"1", "true", "yes"}:
            seed_database(db, reset=False)
    yield


app = FastAPI(
    title=f"{APP_NAME} API",
    description=f"Case Management & Property Valuation API for {FIRM_NAME}",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_origin_regex=get_cors_origin_regex(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dev.router)
app.include_router(auth.router)
app.include_router(cases.router)
app.include_router(valuation.router)
app.include_router(summary.router)
