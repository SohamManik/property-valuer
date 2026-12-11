# Property Valuer — Case Management & Valuation Report Tool

**Built for Anirudh Const. and Consultants**

Property Valuer is a full-stack local web application for managing property valuation cases, computing Fair Market Value (FMV), Realisable Value, and Distress Value in Indian Rupees (`₹`), and generating print-ready A4 valuation reports.

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Prerequisites (First-Time Setup on Any Computer)](#prerequisites-first-time-setup-on-any-computer)
- [Step-by-Step Installation & Setup](#step-by-step-installation--setup)
- [Starting the Application](#starting-the-application)
- [Loading Starter Cases](#loading-starter-cases)
- [Running Tests & Checks](#running-tests--checks)
- [API Endpoints](#api-endpoints)
- [Valuation Formula Summary](#valuation-formula-summary)
- [Project Structure](#project-structure)
- [Troubleshooting](#troubleshooting)
- [Future Scope](#future-scope)

---

## Key Features

- **Case Management Dashboard:** Create, view, edit, search (by case number, client, or locality), filter by status, paginate (10/page), and delete valuation cases with cascading database cleanup.
- **Valuer Portal Sign-In (JWT):** Protected API routes and `/login` portal using `bcrypt` password hashing and `PyJWT` access tokens.
- **Locality Rate Directory (`/rates`):** Aggregates average, min, and max Land Rate (`₹ / sq ft`), Construction Rate (`₹ / sq ft`), and Composite Rate grouped by locality and city.
- **Portfolio Summary:** Live KPI cards showing Total Cases, Portfolio FMV (`₹`), Mean Rate per sq ft, and Active Pipeline counts, paired with one-click status filter pills.
- **Pure Python Valuation Engine:** All financial calculations run on the backend (`backend/app/valuation.py`), separated from database and HTTP code and covered by unit tests.
- **Live Debounced Valuation Preview:** Form updates compute Land Value, Replacement Cost, Straight-Line Depreciation (capped at residual floor), Building Value, FMV, Realisable Value, and Distress Value as you type.
- **Area Unit Converter (`sq ft` Default):** All inputs and calculations default to `sq ft`, with an inline converter modal to convert from Square Yards (`sq yd` / gaj) or Square Metres (`sq m`) directly into `sq ft`.
- **Locality Rate Benchmarks:** Typing a locality automatically surfaces average Land and Construction rates (`₹ / sq ft`) from past records in that locality with one-click fill buttons.
- **Printable A4 Valuation Report:** Includes firm letterhead, client/case details, Documents Inspected chips, calculation schedule, Asset Value Composition bar (Land vs. Building share %), Indian-system Rupee words (*Crore / Lakh / Thousand*), valuer remarks, signature block, and browser **Print / Save as PDF**.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Python 3.11+, FastAPI, Uvicorn, SQLAlchemy 2.x, SQLite / PostgreSQL (`psycopg[binary]`), Pydantic v2, PyJWT, bcrypt, Pytest, HTTPX |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Radix UI, React Router, TanStack Query, React Hook Form + Zod, Recharts, Lucide Icons, Sonner |

---

## Prerequisites (First-Time Setup on Any Computer)

If your computer does not already have **Git**, **Python**, and **Node.js** installed, install them first:

### Windows 10 / 11
1. **Git:** Download from [git-scm.com/download/win](https://git-scm.com/download/win) (or run `winget install Git.Git`).
2. **Python 3.11+:** Download from [python.org/downloads](https://www.python.org/downloads/) — **check "Add python.exe to PATH"** during installation (or run `winget install Python.Python.3.12`).
3. **Node.js 18+ (LTS):** Download from [nodejs.org](https://nodejs.org/) (includes `npm`, or run `winget install OpenJS.NodeJS.LTS`).

### macOS (with Homebrew)
```bash
brew install git python node
```

### Ubuntu / Debian Linux
```bash
sudo apt update && sudo apt install -y git python3 python3-venv python3-pip nodejs npm
```

### Verify Installations
Open a new terminal and confirm all four commands return version numbers:
```bash
git --version
python --version   # (use python3 --version on macOS/Linux if needed)
node --version
npm --version
```

---

## Step-by-Step Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/SohamManik/property-valuer.git
cd property-valuer
```

### 2. Set Up the Backend (Python Virtual Environment)

**Windows (PowerShell):**
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
cd ..
```

**macOS / Linux:**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
cd ..
```

### 3. Set Up the Frontend (Node Modules)
```bash
cd frontend
npm install
cd ..
```

---

## Starting the Application

You need **two terminals running at the same time** — one for the backend API and one for the frontend UI.

### Terminal 1 — Start Backend API (Port `8000`)

**Windows (PowerShell):**
```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

**macOS / Linux:**
```bash
cd backend
./.venv/bin/uvicorn app.main:app --reload --port 8000
```

- Backend health check: http://localhost:8000/api/health
- Interactive Swagger API Docs: http://localhost:8000/docs

### Terminal 2 — Start Frontend App (Port `5173`)

**Windows / macOS / Linux:**
```bash
cd frontend
npm run dev
```

- Open the app in your browser at: **http://localhost:5173**
- Vite automatically proxies all `/api/*` requests to `http://localhost:8000`.

### Default Portal Login Credentials (Override via Environment Variables)
- **Username or Email:** `valuer` or `valuer@anirudhconsultants.in`
- **Password:** `Anirudh@2026`

*(Set `DEFAULT_VALUER_USERNAME`, `DEFAULT_VALUER_EMAIL`, `DEFAULT_VALUER_PASSWORD`, and `SECRET_KEY` in `backend/.env` or Render Environment Variables for production.)*

---

## Loading Starter Cases

Sign in first, then click **"Load Starter Cases"** on the empty Cases page, or call `POST /api/seed` with your Bearer token to load the 42 realistic Rajasthan valuation cases (including extensive Jaipur and Kota locality coverage alongside Jodhpur, Udaipur, Ajmer, Bikaner, Alwar, and Sikar).

---

## Running Tests & Checks

### Backend Unit & Integration Tests (`pytest`)
**Windows (PowerShell):**
```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
```

**macOS / Linux:**
```bash
cd backend
./.venv/bin/pytest -v
```

### Frontend TypeScript Check, Build & Lint
```bash
cd frontend
npm run build
npm run lint
```

---

## API Endpoints

All endpoints are served under `/api` (interactive docs at `http://localhost:8000/docs`):

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Public health check (`{"status": "ok"}`) |
| `POST` | `/api/auth/login` | Sign in with username/email + password and receive JWT token |
| `GET` | `/api/auth/me` | Return authenticated valuer profile |
| `GET` | `/api/cases?search=&status=` | List cases newest-first with optional search & status filter |
| `POST` | `/api/cases` | Create case + property + computed valuation (`201 Created`) |
| `GET` | `/api/cases/{id}` | Retrieve full case details |
| `PUT` | `/api/cases/{id}` | Update case/property/inputs and recalculate valuation |
| `PATCH` | `/api/cases/{id}/status` | Update case workflow status |
| `DELETE` | `/api/cases/{id}` | Delete case (cascades to property & valuation) |
| `POST` | `/api/calculate` | Stateless valuation preview (does not save to DB) |
| `GET` | `/api/summary` | Dashboard KPIs and counts by status |
| `GET` | `/api/benchmarks?locality=` | Historical average land & construction rates by locality |
| `GET` | `/api/rates?search=` | Aggregated prevailing rates grouped by locality and city |
| `POST` | `/api/seed?reset=false` | Populate 42 realistic Rajasthan valuation cases |

---

## Valuation Formula Summary (`backend/app/valuation.py`)

Default economic life by construction type (`backend/app/config.py`): `RCC Framed = 60 yrs`, `Load Bearing = 50 yrs`, `Semi-Pucca = 30 yrs`, `Kachha = 15 yrs`.

1. `land_value = plot_area × land_rate`
2. `replacement_cost = built_up_area × construction_rate`
3. `depreciation_pct = min(age_years / total_economic_life, 1) × (1 - residual_pct / 100) × 100`
4. `building_value = replacement_cost × (1 - depreciation_pct / 100)`
5. `fmv = land_value + building_value`
6. `realisable_value = fmv × realisable_pct / 100`
7. `distress_value = fmv × distress_pct / 100`
8. `rate_per_sqft = fmv / built_up_area` (`0` when `built_up_area == 0`)

---

## Project Structure

```text
property-valuer/
  README.md
  PROJECT_REPORT_GUIDE.md
  backend/
    requirements.txt
    pyproject.toml
    app/
      main.py            # FastAPI app, CORS, startup table & column checks
      database.py        # SQLAlchemy engine & session (DATABASE_URL env var, SQLite default)
      models.py          # Case, Property, Valuation ORM models
      schemas.py         # Pydantic v2 validation schemas
      valuation.py       # Pure Python valuation engine (zero DB/FastAPI imports)
      config.py          # Firm config, economic life table, default percentages
      crud.py            # DB CRUD operations, summary & locality benchmark queries
      seed_data.py       # 6 starter valuation cases
      routers/           # cases, valuation, summary, dev
    tests/
      test_valuation.py  # Pure engine unit tests (worked example + edge cases)
      test_api.py        # FastAPI & SQLite integration tests
  frontend/
    package.json
    vite.config.ts       # Vite dev server & /api proxy to localhost:8000
    src/
      lib/               # api.ts, format.ts (₹ INR & Indian words), types.ts
      hooks/             # useCases, useCase, useSummary, useCalculate, useBenchmark
      components/        # Layout, SummaryStrip, CaseTable, AreaConverterControl, ReportView, etc.
      pages/             # CasesPage, CaseFormPage, ReportPage, NotFoundPage
```

---

## Troubleshooting

### 1. PowerShell error: `Activate.ps1 cannot be loaded because running scripts is disabled`
You do **not** need to run `Activate.ps1` if you invoke the virtual environment executables directly as shown above:
```powershell
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```
If you still prefer activating the venv, run this once in PowerShell:
```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

### 2. `python` is not recognized on Windows (or opens the Microsoft Store)
- Try `py -3 --version` instead of `python --version`, and use `py -3 -m venv .venv`.
- Or open **Windows Settings → Apps → Advanced app settings → App execution aliases** and turn off the `python.exe` / `python3.exe` Microsoft Store aliases, then reinstall Python with **Add python.exe to PATH** checked.

### 3. Frontend shows *"Unable to load valuation cases"*
- Check Terminal 1 to make sure the FastAPI backend is running on `http://localhost:8000`.
- Visit http://localhost:8000/api/health in your browser — it should return `{"status":"ok"}`.

### 4. Port `8000` or `5173` is already in use
Find and stop the process using that port on Windows PowerShell:
```powershell
netstat -ano | findstr :8000
taskkill /PID <PID_NUMBER> /F
```
*(Or run Vite on a different port with `npm run dev -- --port 5174`.)*

### 5. `pip install` or `npm install` fails
- Verify internet connectivity and run `.\.venv\Scripts\python.exe -m pip install --upgrade pip` before `pip install -r requirements.txt`.
- For Node issues, ensure Node.js **18 or newer** is installed (`node --version`), delete `frontend/node_modules`, and run `npm install` again.

### 6. Database reset / schema mismatch
If you ever want to start with a clean SQLite database:
1. Stop the backend server (`Ctrl + C`).
2. Delete `backend/valudesk.db`.
3. Restart the backend (`uvicorn`) — tables are recreated automatically on startup.
4. Click **"Load Starter Cases"** in the UI (or POST to `/api/seed`).

### 7. Colors or bars missing when printing to PDF
In the browser Print dialog (**Ctrl + P** / **Print / Save as PDF**), expand **More settings** and enable **Background graphics** so table highlights and the Land vs. Building composition bar render clearly.

### Switching to PostgreSQL / Deploying on Render + Vercel

#### 1. Backend + PostgreSQL on Render (`render.yaml`)
- Create a **PostgreSQL** database on Render (or deploy directly via `render.yaml` Blueprint).
- Create a **Web Service** on Render pointing to this repository:
  - **Root Directory:** `backend`
  - **Build Command:** `pip install -r requirements.txt`
  - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
  - **Health Check Path:** `/api/health`
  - **Environment Variables:** `PYTHON_VERSION=3.12.8`, `DATABASE_URL` (Render's Postgres URL — `postgres://` is normalized automatically to `postgresql+psycopg://`), `SECRET_KEY`, `CORS_ORIGINS` (set to your Vercel URL, e.g. `https://property-valuer.vercel.app`), `AUTO_SEED_ON_EMPTY=true`.

#### 2. Frontend on Vercel (`frontend/vercel.json`)
- Import the repository on Vercel with:
  - **Root Directory:** `frontend`
  - **Build Command:** `npm run build`
  - **Output Directory:** `dist`
  - **Environment Variable:** `VITE_API_URL=https://<your-render-service>.onrender.com` (no trailing slash).
- `frontend/vercel.json` automatically handles SPA route refreshes (`/login`, `/rates`, `/cases/new`, `/cases/:id/report`).
- After Vercel gives you the live URL, add it to `CORS_ORIGINS` on Render and redeploy.

---

## Future Scope

- User authentication & role-based access (Admin, Valuer) via JWT
- PostgreSQL + Alembic migrations and Docker Compose setup
- Site photo & document uploads embedded into printed reports
- Locality rate master table & comparable sales tracker
- Excel export (`openpyxl`) and server-side PDF generation (WeasyPrint / ReportLab)
- Audit trail, multi-floor area breakdown, and AI-assisted report remarks
