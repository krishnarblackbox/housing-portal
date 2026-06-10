# 🏠 Housing Portal — Multi-Application Next.js Portal

A unified portal hosting two independent applications, both backed by the ML regression model from Task 1.

---

## Screenshots

### Home — Portal Landing Page
![Home](docs/screenshots/home.png)

### App 1 — Property Value Estimator
![Estimator](docs/screenshots/estimator.png)

### App 2 — Property Market Analysis
![Market](docs/screenshots/market.png)

---

## Architecture

```
housing-portal/
├── portal/                   # Next.js 14 (App Router) — unified frontend
├── property-estimator-api/   # Python 3.12 + FastAPI — App 1 backend
├── market-analysis-api/      # Java 21 + Spring Boot 3.4.4 — App 2 backend
├── docker-compose.yml        # Full-stack orchestration
└── README.md
```

### Service Ports

| Service | Port | Description |
|---|---|---|
| Next.js Portal | 3000 | Unified frontend |
| ML Model API | 8000 | Task 1 — scikit-learn regression |
| Property Estimator API | 8001 | Python/FastAPI — App 1 backend |
| Market Analysis API | 8080 | Java/Spring Boot — App 2 backend |

---

## Quick Start (Docker Compose)

> Requires Docker Desktop. The ML model API repo (`housing-price-api`) must be in the parent directory.

```bash
# From the housing-portal directory
docker compose up --build
```

Open **http://localhost:3000**

---

## App 1 — Property Value Estimator

**Frontend:** `/estimator`
**Backend:** Python 3.12 + FastAPI (port 8001)

Features:
- Form with all 7 property features + client-side validation
- Single prediction with result card + bar chart
- Prediction history (persisted in localStorage)
- Side-by-side comparison of up to 4 properties

---

## App 2 — Property Market Analysis

**Frontend:** `/market`
**Backend:** Java 21 + Spring Boot 3.4.4 (port 8080)

Features:
- KPI summary cards (avg, median, min/max price)
- Price distribution histogram
- Average price by year built (line chart)
- Feature correlation with price (bar chart)
- Interactive data table with sort, filter, pagination
- What-if analysis tool (calls ML model)
- CSV export with active filters

---

## Local Development (without Docker)

### 1. Start ML Model API (Task 1)
```bash
cd ../housing-price-api
docker build -t housing-price-api . && docker run -p 8000:8000 housing-price-api
```

### 2. Start Python Estimator API
```bash
cd property-estimator-api
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
ML_API_URL=http://localhost:8000 uvicorn app.main:app --port 8001
```

### 3. Start Java Market API
```bash
cd market-analysis-api
docker build -t market-analysis-api . && docker run -p 8080:8080 -e ML_API_URL=http://host.docker.internal:8000 market-analysis-api
```

### 4. Start Next.js Portal
```bash
cd portal
npm install && npm run dev
# Open http://localhost:3000
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, Recharts, SWR, Zustand |
| App 1 API | Python 3.12, FastAPI, httpx |
| App 2 API | Java 21, Spring Boot 3.4.4, Caffeine cache, WebFlux |
| ML Model | scikit-learn Linear Regression (Task 1) |
| Container | Docker, Docker Compose |
