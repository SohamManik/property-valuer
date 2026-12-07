"""FastAPI application entry point for Property Valuer."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text

from app.config import APP_NAME, FIRM_NAME
from app.database import Base, engine
from app.routers import cases, dev, summary, valuation


def _ensure_schema_columns() -> None:
    """Safely add newly introduced columns on existing SQLite databases."""
    inspector = inspect(engine)
    if "cases" in inspector.get_table_names():
        existing_cols = {col["name"] for col in inspector.get_columns("cases")}
        if "documents_inspected" not in existing_cols:
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE cases ADD COLUMN documents_inspected TEXT"))


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Create database tables and ensure columns on startup."""
    Base.metadata.create_all(bind=engine)
    _ensure_schema_columns()
    yield


app = FastAPI(
    title=f"{APP_NAME} API",
    description=f"Case Management & Property Valuation API for {FIRM_NAME}",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dev.router)
app.include_router(cases.router)
app.include_router(valuation.router)
app.include_router(summary.router)
