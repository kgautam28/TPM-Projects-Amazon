from fastapi import APIRouter
from engine import load_incidents, compute_burn_rate
from datetime import datetime, timedelta

router = APIRouter()

SLO_CONFIGS = {
    "checkout-service": 0.9999, "payment-gateway": 0.9999,
    "auth-service": 0.9997, "recommendation-engine": 0.999,
    "search-service": 0.999, "catalog-service": 0.9995,
    "notification-service": 0.995, "analytics-pipeline": 0.99,
}

@router.get("/burn-rate/{service}")
def get_burn_rate(service: str, window_hours: int = 1):
    incidents = load_incidents()
    slo = SLO_CONFIGS.get(service, 0.999)
    alert = compute_burn_rate(incidents, service, slo, window_hours)
    return {**alert.dict(), "slo_target": slo}

@router.get("/burn-rate-all")
def get_all_burn_rates():
    incidents = load_incidents()
    results = []
    services = list(set(i.service for i in incidents))
    for svc in services:
        slo = SLO_CONFIGS.get(svc, 0.999)
        for window in [1, 6]:
            alert = compute_burn_rate(incidents, svc, slo, window)
            results.append({**alert.dict(), "slo_target": slo})
    return results

@router.get("/error-budget/{service}")
def get_error_budget(service: str):
    incidents = load_incidents()
    slo = SLO_CONFIGS.get(service, 0.999)
    total_budget_minutes = (1 - slo) * 30 * 24 * 60
    cutoff = datetime.utcnow() - timedelta(days=30)
    svc_incidents = [i for i in incidents if i.service == service and i.started_at >= cutoff]
    consumed = sum(i.customer_impact_minutes for i in svc_incidents)
    return {
        "service": service, "slo_target": slo,
        "budget_minutes_30d": round(total_budget_minutes, 1),
        "consumed_minutes": round(consumed, 1),
        "remaining_minutes": round(max(0, total_budget_minutes - consumed), 1),
        "consumed_pct": round(consumed / total_budget_minutes * 100, 2) if total_budget_minutes else 0,
        "exhausted": consumed >= total_budget_minutes,
    }
