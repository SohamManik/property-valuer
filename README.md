# ValuDesk — Case Management & Valuation Report Tool

**Internship Project for Anirudh Constructions and Consultants**

ValuDesk is a local full-stack web application for managing property valuation cases, calculating Fair Market Value (FMV), Realisable Value, and Distress Value using a pure Python valuation engine, and generating clean printable A4 valuation reports.

> **Note:** This MVP runs locally in single-user mode using dummy/anonymised sample data. No real client names, addresses, or financial details are included.

---

## Tech Stack

- **Backend:** Python 3.11+, FastAPI, SQLAlchemy 2.x, SQLite (`backend/valudesk.db`), Pydantic v2, Uvicorn, Pytest
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Radix/shadcn-style UI components, React Router, TanStack Query, React Hook Form + Zod, Recharts, Sonner, Lucide Icons

---

## Project Structure

```text
valudesk/
  backend/
    app/
      main.py            # FastAPI app, CORS, startup table creation
      database.py        # SQLAlchemy engine & session (DATABASE_URL env var, SQLite default)
      models.py          # Case, Property, Valuation ORM models
      schemas.py         # Pydantic v2 validation schemas
      valuation.py       # Pure valuation engine (no DB/FastAPI imports)
      config.py          # Firm defaults & economic life table
      crud.py            # DB CRUD operations & summary aggregation
      seed_data.py       # 6 anonymised demo cases
      routers/           # cases, valuation (/api/calculate), summary, dev (/api/seed, /api/health)
    tests/
      test_valuation.py  # Pure engine unit tests (worked example + edge cases)
      test_api.py        # FastAPI integration tests
  frontend/
    src/
      lib/               # api.ts, format.ts (INR & Indian words), types.ts
      hooks/             # useCases, useCase, useSummary, useCalculate
      components/        # Layout, SummaryStrip, CaseTable, ValuationPreviewCard, ReportView, etc.
      pages/             # CasesPage, CaseFormPage, ReportPage, NotFoundPage
```

---

## Setup & Running Locally

### 1. Backend (FastAPI on port 8000)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

- Interactive API docs: http://localhost:8000/docs
- Switching to PostgreSQL later only requires setting the `DATABASE_URL` environment variable (e.g. `postgresql+psycopg://user:pass@localhost/valudesk`).

### 2. Frontend (Vite dev server on port 5173)

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

- App URL: http://localhost:5173
- All `/api/*` calls are proxied by Vite to `http://localhost:8000`.

### 3. Load Demo Data

Click **"Load demo data"** on the empty Cases page, or call:

```powershell
Invoke-RestMethod -Method Post http://localhost:8000/api/seed
```

---

## Running Tests

### Backend (`pytest`)

```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
```

### Frontend Typecheck & Production Build

```powershell
cd frontend
npm run build
npm run lint
```

---

## Valuation Formula Summary (`backend/app/valuation.py`)

1. `land_value = plot_area × land_rate`
2. `replacement_cost = built_up_area × construction_rate`
3. `depreciation_pct = min(age_years / total_economic_life, 1) × (1 - residual_pct / 100) × 100`
4. `building_value = replacement_cost × (1 - depreciation_pct / 100)`
5. `fmv = land_value + building_value`
6. `realisable_value = fmv × realisable_pct / 100`
7. `distress_value = fmv × distress_pct / 100`
8. `rate_per_sqft = fmv / built_up_area` (`0` when `built_up_area == 0`)

---

## Future Scope

- User authentication & roles (Admin, Valuer) via JWT
- PostgreSQL + Alembic migrations and Docker Compose setup
- Site photo & document uploads embedded into reports
- Locality rate master & comparable sales tracker
- Excel import/export (`openpyxl`) and server-side PDF generation (WeasyPrint / ReportLab)
- Audit trail, multi-floor area breakdown, and AI-assisted report remarks
