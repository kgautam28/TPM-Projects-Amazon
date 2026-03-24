# Incident Intelligence Platform

> Operational Reliability & Resilience (ORR) analytics engine — real-time SLO burn rates, MTTR heatmaps, and incident pattern detection at hyperscale.

**Inspired by:** Amazon ORR Program (65% incident reduction · 99.97% availability · $4B+ annual savings · 5,000+ services)

---

## Overview

This platform replicates the core analytics and observability layer of a large-scale Site Reliability program. It gives TPMs, SREs, and engineering leaders a single pane of glass to:

- Track **SLO burn rates** and error budget exhaustion across services
- Identify **MTTR / MTTD / MTTF** trends and outliers
- Surface **incident patterns** — recurrence, blast radius, and cascade propagation
- Score services by **reliability risk** to prioritize remediation

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        React Frontend                           │
│   SLO Burn Dashboard · MTTR Analytics · Pattern Detector        │
└────────────────────────────┬────────────────────────────────────┘
                             │ REST API
┌────────────────────────────▼────────────────────────────────────┐
│                     FastAPI Backend                              │
│  /incidents  /slo  /patterns  /services  /reliability-score     │
└────────────────────────────┬────────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────────┐
│              Synthetic Incident Dataset (JSON)                   │
│     1,200+ incidents · 48 services · 12-month window            │
└─────────────────────────────────────────────────────────────────┘
```

---

## Key Features

| Feature | Description |
|---|---|
| **SLO Burn Rate Engine** | Calculates short-window (1h) and long-window (24h) burn rates against defined error budgets |
| **Error Budget Tracker** | Remaining budget per service, exhaustion forecast, alert thresholds |
| **MTTR / MTTD Heatmap** | Per-service and per-team breakdown with rolling 30/60/90-day windows |
| **Incident Pattern Detector** | Identifies recurring incidents using time-series clustering and recurrence scoring |
| **Blast Radius Estimator** | Downstream service impact modeling based on dependency graph |
| **Reliability Risk Score** | Composite 0–100 score per service: frequency × severity × MTTR |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Recharts, Tailwind CSS |
| Backend | Python 3.11, FastAPI, Pydantic |
| Data | Synthetic JSON (1,200+ incidents, 48 services) |
| CI/CD | GitHub Actions |

---

## Getting Started

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
# API docs: http://localhost:8000/docs
```

### Frontend
```bash
cd frontend
npm install
npm start
# App: http://localhost:3000
```

---

## Results Modeled

This platform simulates the analytics infrastructure behind:

- **65% YoY incident reduction** across 5,000+ services
- **99.97% availability** across 6 consecutive peak traffic events (Prime Day, Black Friday)
- **$4B+ in annual savings** from proactive failure prevention
- **Sub-30-second rollback detection** vs. 15-minute industry average

---

## Project Structure

```
incident-intelligence-platform/
├── backend/
│   ├── main.py              # FastAPI app entry point
│   ├── models.py            # Pydantic data models
│   ├── engine.py            # SLO burn rate + pattern detection logic
│   ├── routers/
│   │   ├── incidents.py     # Incident CRUD + analytics endpoints
│   │   ├── slo.py           # SLO burn rate + error budget endpoints
│   │   └── services.py      # Service reliability score endpoints
│   ├── data/
│   │   └── incidents.json   # Synthetic incident dataset
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── SLOBurnDashboard.tsx
│   │   │   ├── MTTRHeatmap.tsx
│   │   │   ├── IncidentTimeline.tsx
│   │   │   ├── PatternDetector.tsx
│   │   │   └── ReliabilityScorecard.tsx
│   │   ├── hooks/
│   │   │   └── useIncidentData.ts
│   │   └── types/
│   │       └── index.ts
│   └── package.json
├── docs/
│   └── design-doc.md
└── .github/
    └── workflows/
        └── ci.yml
```
