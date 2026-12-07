# Property Valuer — Complete Technical Documentation & Project Report Guide

**Organisation:** Anirudh Const. and Consultants (Property Valuation & Technical Advisory)  
**Application Name:** Property Valuer  
**Architecture:** Client–Server Web Application (React + TypeScript SPA → FastAPI REST API → SQLAlchemy ORM → SQLite)

---

## 1. Executive Summary & Problem Statement

### 1.1 Background
Property valuation firms routinely manage valuation assignments for banks, housing finance companies, corporate entities, and private individuals (for home loans, property sale/purchase, insurance, legal partition, and taxation). Traditionally, this workflow relies on scattered spreadsheets for calculations, manual copy-pasting into word processors to draft valuation reports, and ad-hoc folders for tracking pending vs. submitted cases.

### 1.2 Solution
**Property Valuer** unifies the firm's core daily workflow into a single local web application:
1. **Case Tracking & Portfolio Dashboard:** Tracks every case from `Inspection Pending` → `Draft` → `Final` → `Submitted`, with live search, status filtering, and summary KPIs (Total Cases, Portfolio FMV in ₹, Mean Rate per sq ft, Pending Count, and a workflow status distribution chart).
2. **Pure Backend Valuation Engine:** Computes Land Value, Replacement Cost, Straight-Line Depreciation (capped at residual value), Depreciated Building Value, Fair Market Value (FMV), Realisable Value, Distress Value, and Composite Rate per sq ft in Python (`valuation.py`), with zero financial math duplicated in the frontend.
3. **Interactive Case Form with Live Preview & Benchmarks:** Validates inputs client-side (Zod) and server-side (Pydantic v2), computes live debounced valuation previews via `POST /api/calculate`, provides an inline Area Unit Converter (`sq yd` / `sq m` → default `sq ft`), and surfaces historical locality rate benchmarks from stored cases.
4. **Printable A4 Valuation Report:** Generates a formatted, firm-branded report containing case/client metadata, documents inspected, property specifications, step-by-step calculation schedule, an Asset Value Composition bar (Land vs. Building share %), FMV/Realisable/Distress values in Indian Rupees (`₹`) and Indian-system words (*Crore / Lakh / Thousand*), valuer remarks, signature block, and A4 `@media print` CSS for direct **Print / Save as PDF**.

---

## 2. Technology Stack & Rationale

### 2.1 Backend Stack (`backend/requirements.txt`)
| Technology | Version | Purpose & Why It Was Chosen |
|---|---|---|
| **Python** | 3.11+ (tested on 3.14.7) | Clean readability for engineering/financial formulas and rapid API development. |
| **FastAPI** | 0.165.2 | High-performance ASGI web framework with automatic OpenAPI/Swagger documentation at `/docs` and tight Pydantic integration. |
| **Uvicorn** | 0.55.0 (`uvicorn[standard]`) | Fast ASGI server running the FastAPI application on port `8000` with hot-reload during development. |
| **SQLAlchemy** | 2.1.10 | Modern Python ORM (`Mapped`, `mapped_column`, `DeclarativeBase`) enabling clean relational modeling and database portability. |
| **SQLite** | Built-in (`backend/valudesk.db`) | Zero-configuration, single-file relational database ideal for local deployment and portable demos; easily swappable for PostgreSQL via `DATABASE_URL`. |
| **Pydantic** | 2.14.4 (v2) | Strict request/response validation, type coercion, and clear HTTP `422` error payloads. |
| **Pytest + HTTPX** | 9.2.0 / 0.29.0 | Automated unit testing of the valuation engine and integration testing via FastAPI `TestClient`. |

### 2.2 Frontend Stack (`frontend/package.json`)
| Technology | Version | Purpose & Why It Was Chosen |
|---|---|---|
| **React + TypeScript** | 19.3.1 / ~7.0.2 | Component-based UI with strict static typing (`tsc -b`) to prevent API payload mismatches. |
| **Vite** | 8.4.0 | Fast dev server (port `5173`), instant HMR, and built-in `/api` reverse proxy to `http://localhost:8000`. |
| **Tailwind CSS** | 4.3.5 (`@tailwindcss/vite`) | Utility-first styling with custom `@media print` A4 rules for PDF generation without external PDF libraries. |
| **Radix UI + shadcn-style primitives** | Dialog 1.3.3, Select 2.4.3, Tabs 1.2.3, Slot 1.5.2 | Accessible, keyboard-navigable modals, dropdowns, cards, tables, badges, and skeletons. |
| **React Router DOM** | 7.18.7 | Client-side routing (`/`, `/cases/new`, `/cases/:id/edit`, `/cases/:id/report`, `*`). |
| **TanStack React Query** | 5.108.6 | Server-state caching, automatic query invalidation after mutations, and clean loading/error states. |
| **React Hook Form + Zod** | 7.93.0 / 4.6.7 (`@hookform/resolvers` 7.0.12) | Performant form state management with schema-driven inline validation. |
| **Recharts** | 3.11.3 | Responsive workflow status bar chart on the dashboard. |
| **Lucide React & Sonner** | 1.88.0 / 2.0.8 | Crisp vector iconography and non-intrusive toast notifications. |

---

## 3. System Architecture & Data Flow

### 3.1 High-Level Architecture
```text
+-----------------------------------+        /api/* (Vite Proxy)        +-----------------------------------+
|      React + TypeScript SPA       |  ------------------------------>  |       FastAPI + Uvicorn API       |
|       (http://localhost:5173)     |  <------------------------------  |       (http://localhost:8000)     |
+-----------------------------------+             JSON HTTP             +-----------------------------------+
  - CasesPage (List, KPIs, Chart)                                         - Routers (cases, valuation,
  - CaseFormPage (RHF + Zod)                                                summary, dev)
  - ReportPage (Print / Save as PDF)                                      - Pure Valuation Engine (valuation.py)
                                                                          - SQLAlchemy 2.x ORM (crud.py)
                                                                                          |
                                                                                          v
                                                                        +-----------------------------------+
                                                                        |     SQLite (backend/valudesk.db)  |
                                                                        |  cases <-> properties, valuations |
                                                                        +-----------------------------------+
```

### 3.2 Key Architectural Decisions
1. **Single Source of Truth for Financial Logic:** All valuation calculations execute solely inside `backend/app/valuation.py`. Even the live preview on the frontend form sends current numeric inputs to `POST /api/calculate` (debounced at `400 ms` in `useCalculate.ts`) rather than duplicating formulas in TypeScript.
2. **Snapshot Persistence of Inputs & Outputs:** Every `Valuation` record stores both the inputs used at the time of calculation (`land_rate`, `construction_rate`, `total_economic_life`, `residual_pct`, `realisable_pct`, `distress_pct`) and the computed outputs (`depreciation_pct`, `land_value`, `replacement_cost`, `building_value`, `fmv`, `realisable_value`, `distress_value`, `rate_per_sqft`). Consequently, modifying firm defaults in `config.py` later never alters historical reports.
3. **Vite Proxy + CORS Backup:** `frontend/vite.config.ts` proxies `/api` to `http://localhost:8000`, keeping browser API requests same-origin in development. FastAPI also configures `CORSMiddleware` for `http://localhost:5173` and `http://127.0.0.1:5173`.
4. **Database Portability:** `backend/app/database.py` reads `DATABASE_URL` from the environment and defaults to `sqlite:///.../backend/valudesk.db`. Migrating to PostgreSQL requires only setting `DATABASE_URL` (e.g., `postgresql+psycopg://user:pass@localhost/valudesk`).
5. **Automatic Startup Schema Check:** On startup, `main.py`'s `lifespan` runs `Base.metadata.create_all(bind=engine)` and `_ensure_schema_columns()`, which inspects `cases` columns and safely adds `documents_inspected` if upgrading an older SQLite file.

---

## 4. Database Design (ER Schema)

Three normalized tables with strict **one-to-one** relationships and **cascade deletion** (`ON DELETE CASCADE` + SQLAlchemy `cascade="all, delete-orphan"`, enforced in SQLite via `PRAGMA foreign_keys=ON` on every connection):

### 4.1 `cases`
- `id` (Integer, Primary Key)
- `case_no` (String(32), Unique, Indexed, server-generated as `PV-{YEAR}-{4-digit}`, e.g., `PV-2026-0001`)
- `client_name` (String(200), Not Null)
- `client_type` (String(50): `Bank` | `Individual` | `Company` | `Other`)
- `bank_branch` (String(200), Nullable)
- `purpose` (String(50): `Loan` | `Sale/Purchase` | `Insurance` | `Partition` | `Legal` | `Tax` | `Other`)
- `status` (String(50): `Inspection Pending` | `Draft` | `Final` | `Submitted`)
- `assigned_to` (String(150), Default `""`)
- `inspection_date` (Date, Nullable)
- `due_date` (Date, Nullable)
- `documents_inspected` (Text, Nullable)
- `remarks` (Text, Nullable)
- `created_at`, `updated_at` (DateTime with timezone, UTC)

### 4.2 `properties` (1:1 with `cases`)
- `id` (Integer, Primary Key)
- `case_id` (Integer, Foreign Key → `cases.id`, Unique, `ON DELETE CASCADE`)
- `address` (Text, Not Null)
- `locality` (String(150), Not Null)
- `city` (String(100), Default `""`)
- `property_type` (String(50): `Residential House` | `Flat/Apartment` | `Plot` | `Commercial` | `Industrial`)
- `plot_area` (Float, sq ft, `> 0`)
- `built_up_area` (Float, sq ft, `>= 0`)
- `floors` (Integer, `>= 1`)
- `age_years` (Float, `>= 0`)
- `construction_type` (String(50): `RCC Framed` | `Load Bearing` | `Semi-Pucca` | `Kachha`)
- `specifications` (Text, Nullable)

### 4.3 `valuations` (1:1 with `cases`)
- `id` (Integer, Primary Key)
- `case_id` (Integer, Foreign Key → `cases.id`, Unique, `ON DELETE CASCADE`)
- **Inputs:** `land_rate`, `construction_rate`, `total_economic_life`, `residual_pct`, `realisable_pct`, `distress_pct`
- **Computed Outputs:** `depreciation_pct`, `land_value`, `replacement_cost`, `building_value`, `fmv`, `realisable_value`, `distress_value`, `rate_per_sqft`
- `calculated_at` (DateTime with timezone, UTC)

---

## 5. Valuation Engine & Mathematical Formulas

Implemented in `backend/app/valuation.py` using `calculate_valuation(...) -> ValuationResult` with defaults from `backend/app/config.py`:

- **Default Economic Life Table (`ECONOMIC_LIFE_BY_CONSTRUCTION`):**
  - `RCC Framed`: **60 years**
  - `Load Bearing`: **50 years**
  - `Semi-Pucca`: **30 years**
  - `Kachha`: **15 years**
- **Default Policy Percentages:** Residual = `10%`, Realisable = `90%`, Distress = `80%`.

### 5.1 Step-by-Step Equations
1. **Land Value:**
   `land_value = plot_area * land_rate`
2. **Replacement Cost (New):**
   `replacement_cost = built_up_area * construction_rate`
3. **Depreciation Percentage (Straight-Line, Capped at Residual Floor):**
   `depreciation_ratio = min(age_years / total_economic_life, 1.0)`  
   `depreciation_pct = depreciation_ratio * (1.0 - residual_pct / 100.0) * 100.0`  
   *(Capping the ratio at `1.0` ensures a building never depreciates below its residual salvage value, e.g., `10%` residual caps maximum depreciation at `90%`.)*
4. **Depreciated Building Value:**
   `building_value = replacement_cost * (1.0 - depreciation_pct / 100.0)`
5. **Fair Market Value (FMV):**
   `fmv = land_value + building_value`
6. **Realisable Value:**
   `realisable_value = fmv * (realisable_pct / 100.0)`
7. **Distress / Forced Sale Value:**
   `distress_value = fmv * (distress_pct / 100.0)`
8. **Composite Rate per sq ft:**
   `rate_per_sqft = (fmv / built_up_area)` if `built_up_area > 0` else `0.0`  
   `plot_rate_per_sqft = fmv / plot_area` (used for vacant plots where `built_up_area = 0`).
9. **Rounding & Guardrails:** All money/rate outputs are rounded to 2 decimal places (`round(..., 2)`). Invalid inputs (`plot_area <= 0`, `total_economic_life <= 0`, negative areas/rates/age, percentages outside `0–100`) raise `ValueError` (HTTP `422` at the API).

### 5.2 Worked Verification Example (`test_worked_example`)
- **Inputs:** `plot_area = 2000 sq ft`, `land_rate = ₹4,500/sq ft`, `built_up_area = 1500 sq ft`, `construction_rate = ₹2,000/sq ft`, `age_years = 15`, `total_economic_life = 60`, `residual_pct = 10%`, `realisable_pct = 90%`, `distress_pct = 80%`.
- **Outputs:**
  - `land_value` = `2000 × 4500` = **₹90,00,000**
  - `replacement_cost` = `1500 × 2000` = **₹30,00,000**
  - `depreciation_pct` = `(15 / 60) × (1 - 0.10) × 100` = **22.5%**
  - `building_value` = `30,00,000 × (1 - 0.225)` = **₹23,25,000**
  - `fmv` = `90,00,000 + 23,25,000` = **₹1,13,25,000** (*Rupees One Crore Thirteen Lakh Twenty Five Thousand Only*)
  - `realisable_value` = `1,13,25,000 × 0.90` = **₹1,01,92,500**
  - `distress_value` = `1,13,25,000 × 0.80` = **₹90,60,000**
  - `rate_per_sqft` = `1,13,25,000 / 1500` = **₹7,550 / sq ft**

---

## 6. REST API Specification

All endpoints are mounted under `/api` (Swagger UI available at `/docs`):

| Method | Endpoint | Purpose | Status Codes |
|---|---|---|---|
| `GET` | `/api/health` | Service liveness check (`{"status": "ok"}`) | `200` |
| `GET` | `/api/cases?search=&status=` | List cases newest-first with search (`case_no`, `client_name`, `locality`) & status filter | `200` |
| `POST` | `/api/cases` | Create case + property + computed valuation in a single transaction (`PV-{year}-xxxx`) | `201`, `422` |
| `GET` | `/api/cases/{id}` | Retrieve full case, property, and valuation record | `200`, `404` |
| `PUT` | `/api/cases/{id}` | Update case, property, and inputs; server recalculates all valuation outputs | `200`, `404`, `422` |
| `PATCH` | `/api/cases/{id}/status` | Quick workflow status update from the cases table | `200`, `404`, `422` |
| `DELETE` | `/api/cases/{id}` | Delete case with cascade deletion of property and valuation | `200`, `404` |
| `POST` | `/api/calculate` | Stateless valuation preview used by the form (does not write to DB) | `200`, `422` |
| `GET` | `/api/summary` | Returns `{total_cases, total_fmv, avg_rate_per_sqft, pending_count, by_status}` | `200` |
| `GET` | `/api/benchmarks?locality=` | Returns historical average/min/max land & non-zero construction rates for a locality | `200` |
| `POST` | `/api/seed?reset=false` | Loads 6 starter cases when DB is empty (or resets and reloads if `reset=true`) | `200` |

---

## 7. Frontend Features & Implementation Details

1. **Default Unit (`sq ft`) & Area Unit Converter (`AreaConverterControl.tsx`):**
   - All stored areas and rates operate in **sq ft** by default.
   - Beside **Plot Area** and **Built-Up Area**, a `"Convert to sq ft"` modal converts measurements from **Square Yards / Gaj (`× 9`)** or **Square Metres (`× 10.7639`)** and writes the converted `sq ft` value into the form.
2. **Locality Rate Benchmarks (`useBenchmark.ts` & `CaseFormPage.tsx`):**
   - Debounced (`350 ms`) lookup via `GET /api/benchmarks?locality=...` with a sequence counter (`seqRef`) to discard out-of-order responses.
   - Displays matching case count and average `₹ / sq ft` rates with one-click **Use Land Rate** / **Use Constr. Rate** fill buttons.
3. **Debounced Live Preview (`useCalculate.ts` & `ValuationPreviewCard.tsx`):**
   - Calls `POST /api/calculate` after `400 ms` of inactivity once required numeric fields are valid (`plot_area > 0`, `total_economic_life > 0`, non-negative rates/areas/age).
4. **Indian Rupee Formatting & Amount in Words (`lib/format.ts`):**
   - `formatINR()` uses `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })` for Lakh/Crore comma grouping (`₹1,13,25,000`).
   - `formatShortINR()` formats large portfolio KPIs as `₹6.94 Cr` / `₹54.24 L`.
   - `amountInWords()` converts Rupee figures into Indian English words (*Crore, Lakh, Thousand, Hundred*).
   - `formatDate()` parses `YYYY-MM-DD` strings safely without UTC timezone day-shift bugs and renders `DD MMM YYYY`.
5. **Date Picker Control (`components/ui/date-input.tsx`):**
   - Custom `DateInput` wraps `<input type="date">` with `block` layout, a clickable Calendar button invoking `showPicker()`, and an inline Clear (`X`) button.
6. **Printable A4 Valuation Report (`ReportView.tsx` & `index.css`):**
   - Uses `@media print` (`@page { size: A4 portrait; margin: 12mm 14mm; }`, `.no-print` hiding sidebar/toolbar, `.print-avoid-break`, and `print-color-adjust: exact`).
   - Includes Firm Letterhead, Case/Client Details + Documents Inspected chips, Technical Property Details, Step-by-Step Valuation Schedule, Asset Value Composition Bar (Land % vs. Building %), Valuation Summary Certificate, Remarks, Valuer Signature block, and Disclaimer.

---

## 8. Testing & Quality Assurance

### 8.1 Automated Tests (`18 passed`)
- **`backend/tests/test_valuation.py` (14 unit tests):**
  - Exact worked example (`FMV = 11,325,000.0`, `depreciation_pct = 22.5%`, `rate_per_sqft = 7,550.0`).
  - Depreciation capping when `age_years > total_economic_life` (`age = 100, life = 60` → `90%` cap, `building_value = 300,000`).
  - Zero-age structure (`depreciation_pct = 0%`).
  - Vacant plot (`built_up_area = 0` → `building_value = 0`, `rate_per_sqft = 0`, `plot_rate_per_sqft = 3,500`, zero crashes).
  - 10 parameterized invalid-input boundary tests verifying `ValueError` for `<= 0` plot area/life, negative values, and out-of-range percentages.
- **`backend/tests/test_api.py` (4 integration tests on isolated temporary SQLite DB):**
  - Health probe (`/api/health`).
  - Seeding, idempotency, `?reset=true`, summary totals (`₹6,94,15,500`, `pending_count = 3`), and `/api/benchmarks`.
  - Full CRUD lifecycle (`POST` 201 → search by locality/client/case_no → `GET` → `PATCH /status` → `PUT` recalculation → `DELETE` + verifying `Case`, `Property`, and `Valuation` row counts drop to `0` via SQLite foreign-key cascade).
  - Stateless `/api/calculate` and `422` / `404` validation errors.

### 8.2 Frontend Static Checks
- `npm run build` (`tsc -b && vite build`): Zero TypeScript or bundler errors.
- `npm run lint` (`oxlint`): 0 errors across 37 files.

---

## 9. Running on Another Machine (Presentation Setup)

Prerequisites on the target laptop: **Python 3.11+** and **Node.js 18+ (with npm)**.

### First-Time Setup (Run Once After Extracting the Zip)
1. **Backend dependencies:**
   ```powershell
   cd valudesk\backend
   python -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   ```
2. **Frontend dependencies:**
   ```powershell
   cd valudesk\frontend
   npm install
   ```

### Starting Both Servers (Two Separate PowerShell Terminals)
- **Terminal 1 — Backend (port `8000`):**
  ```powershell
  cd valudesk\backend
  .\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
  ```
- **Terminal 2 — Frontend (port `5173`):**
  ```powershell
  cd valudesk\frontend
  npm run dev
  ```
- Open **http://localhost:5173** in Chrome/Edge (and **http://localhost:8000/docs** to demo the FastAPI Swagger UI).

---

## 10. Viva / Presentation Talking Points

1. **Why FastAPI over Flask/Django?** Native Pydantic v2 validation, async ASGI performance, automatic OpenAPI `/docs` generation for live API demos, and minimal boilerplate.
2. **Why SQLite now and how to migrate to PostgreSQL?** Zero-setup single-file persistence (`valudesk.db`) ideal for single-office local usage; switching to PostgreSQL only requires setting `DATABASE_URL` and installing `psycopg` because all queries use SQLAlchemy 2.x ORM without raw SQLite-specific syntax.
3. **Why keep `valuation.py` pure with zero DB/FastAPI imports?** Separation of concerns: business/financial rules can be unit-tested in milliseconds (`pytest`) and reused in CLI scripts or batch jobs without spinning up a web server or database.
4. **How does straight-line depreciation prevent a building's value from reaching zero?** `min(age / life, 1.0) * (1 - residual_pct / 100)` caps total depreciation at `(100 - residual_pct)%` (default `90%`), preserving the `10%` salvage/residual value even for very old structures.
5. **Why store both inputs and computed values in `valuations`?** Immutable historical accuracy: changing firm defaults in `config.py` never retroactively alters signed/submitted valuation reports.
6. **Future Scope:** JWT authentication & RBAC (Admin/Valuer), PostgreSQL + Alembic migrations, Docker Compose, site photo uploads embedded in reports, locality rate master table, Excel export (`openpyxl`), and server-side PDF generation (WeasyPrint).
