"""FastAPI application entry point for Property Valuer."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import APP_NAME, FIRM_NAME
from app.database import Base, engine
from app.routers import cases, dev, summary, valuation


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Create database tables on startup."""
    Base.metadata.create_all(bind=engine)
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
