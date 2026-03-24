"""
Incident Intelligence Platform - FastAPI Backend

Provides REST endpoints for:
  - /api/dashboard   : Summary stats
  - /api/services    : Service registry with SLO status
  - /api/incidents   : Filtered incident feed
  - /api/risk        : Service risk scores and heatmap
  - /api/burn-rates  : Per-service SLO burn rates
"""
from __future__ import annotations
from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from models import (
    ServiceNode, Incident, ServiceRiskScore, DashboardSummary,
    Severity, ServiceTier, SLOType
)
from data_generator import generate_services, generate_incidents, generate_risk_scores
from slo_engine import compute_slo_status, error_budget_minutes
import random

random.seed(42)
app = FastAPI(
    title="Incident Intelligence Platform",
    description="SLO burn rate monitoring and incident analytics at Amazon scale",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Bootstrap data (in prod: replace with DB/metrics store) ──────────────────
print("Generating synthetic service + incident data...")
SERVICES = generate_services()
INCIDENTS = generate_incidents(SERVICES, days=90)
RISK_SCORES = generate_risk_scores(SERVICES, INCIDENTS)
print(f"Loaded {len(SERVICES)} services, {len(INCIDENTS)} incidents")


# ── Helper ────────────────────────────────────────────────────────────────────
def _incidents_last_n_days(n: int) -> List[Incident]:
    cutoff = datetime.utcnow() - timedelta(days=n)
    return [i for i in INCIDENTS if i.started_at >= cutoff]


# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/api/dashboard", response_model=DashboardSummary, tags=["Dashboard"])
def get_dashboard():
    """High-level summary for the executive reliability dashboard."""
    inc_30d = _incidents_last_n_days(30)
    tier1_svcs = [s for s in SERVICES if s.tier == ServiceTier.TIER1]

    # Estimate avg availability from risk scores
    tier1_risk = [r for r in RISK_SCORES if r.tier == ServiceTier.TIER1]
    avg_avail = sum(r.availability_30d for r in tier1_risk) / len(tier1_risk) if tier1_risk else 0.9997

    avg_mttr = sum(i.mttr_minutes for i in inc_30d if i.mttr_minutes) / len(inc_30d) if inc_30d else 0

    burning = sum(1 for r in RISK_SCORES if r.overall_risk_score > 60)

    return DashboardSummary(
        as_of=datetime.utcnow(),
        total_services=len(SERVICES),
        services_with_active_burn=burning,
        open_incidents=sum(1 for i in INCIDENTS if i.resolved_at is None),
        sev1_count_30d=sum(1 for i in inc_30d if i.severity == Severity.SEV1),
        sev2_count_30d=sum(1 for i in inc_30d if i.severity == Severity.SEV2),
        avg_availability_tier1=round(avg_avail, 6),
        avg_mttr_minutes_30d=round(avg_mttr, 1),
        top_risk_services=RISK_SCORES[:5],
    )


@app.get("/api/services", response_model=List[ServiceNode], tags=["Services"])
def get_services(tier: Optional[ServiceTier] = None, org: Optional[str] = None):
    """Return service registry, optionally filtered by tier or org."""
    svcs = SERVICES
    if tier:
        svcs = [s for s in svcs if s.tier == tier]
    if org:
        svcs = [s for s in svcs if s.org.lower() == org.lower()]
    return svcs


@app.get("/api/incidents", response_model=List[Incident], tags=["Incidents"])
def get_incidents(
    days: int = Query(30, ge=1, le=90),
    severity: Optional[Severity] = None,
    service_id: Optional[str] = None,
    repeat_only: bool = False,
    limit: int = Query(100, le=500),
):
    """Return incident feed with filtering. Default: last 30 days."""
    inc = _incidents_last_n_days(days)
    if severity:
        inc = [i for i in inc if i.severity == severity]
    if service_id:
        inc = [i for i in inc if i.service_id == service_id]
    if repeat_only:
        inc = [i for i in inc if i.repeat_failure]
    return inc[:limit]


@app.get("/api/risk", response_model=List[ServiceRiskScore], tags=["Risk"])
def get_risk_scores(tier: Optional[ServiceTier] = None, min_score: float = 0):
    """Service risk heatmap sorted by composite risk score."""
    scores = RISK_SCORES
    if tier:
        scores = [s for s in scores if s.tier == tier]
    return [s for s in scores if s.overall_risk_score >= min_score]


@app.get("/api/burn-rates", tags=["SLO"])
def get_burn_rates():
    """Compute SLO burn rates for all services (availability SLO only for demo)."""
    results = []
    for svc in SERVICES:
        avail_slo = next((s for s in svc.slos if s.slo_type == SLOType.AVAILABILITY), None)
        if not avail_slo:
            continue
        # Simulate error minutes using risk score for that service
        risk = next((r for r in RISK_SCORES if r.service_id == svc.service_id), None)
        base_err = (1 - (risk.availability_30d if risk else 0.9997)) * 30 * 24 * 60
        jitter = random.uniform(0.8, 1.2)
        status = compute_slo_status(
            service_id=svc.service_id,
            slo_type=SLOType.AVAILABILITY,
            target=avail_slo.target,
            window_days=avail_slo.window_days,
            err_1h=base_err * WINDOW_FRAC["1h"] * jitter,
            err_6h=base_err * WINDOW_FRAC["6h"] * jitter,
            err_24h=base_err * WINDOW_FRAC["24h"] * jitter,
            err_72h=base_err * WINDOW_FRAC["72h"] * jitter,
            err_30d=base_err,
        )
        results.append({"service": svc.service_name, "tier": svc.tier, **status.model_dump()})
    return results


WINDOW_FRAC = {"1h": 1/(30*24), "6h": 6/(30*24), "24h": 24/(30*24), "72h": 72/(30*24)}


@app.get("/health")
def health():
    return {"status": "healthy", "services": len(SERVICES), "incidents": len(INCIDENTS)}
