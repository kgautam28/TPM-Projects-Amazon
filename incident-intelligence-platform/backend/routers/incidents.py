from fastapi import APIRouter, Query
from typing import List, Optional
from engine import load_incidents, detect_patterns, compute_mttr_stats

router = APIRouter()

@router.get("/")
def list_incidents(service: Optional[str] = None, severity: Optional[str] = None, limit: int = Query(100, le=500)):
    incidents = load_incidents()
    if service:
        incidents = [i for i in incidents if i.service == service]
    if severity:
        incidents = [i for i in incidents if i.severity == severity]
    incidents = sorted(incidents, key=lambda x: x.started_at, reverse=True)[:limit]
    return [i.dict() for i in incidents]

@router.get("/patterns/{service}")
def get_patterns(service: str):
    incidents = load_incidents()
    patterns = detect_patterns(incidents, service)
    return [p.dict() for p in patterns]

@router.get("/mttr/{service}")
def get_mttr(service: str, period_days: int = 30):
    incidents = load_incidents()
    svc_incidents = [i for i in incidents if i.service == service]
    team = svc_incidents[0].team if svc_incidents else "unknown"
    stats = compute_mttr_stats(incidents, service, team, period_days)
    return stats.dict()

@router.get("/summary")
def get_summary():
    incidents = load_incidents()
    by_sev = {}
    for i in incidents:
        by_sev[i.severity] = by_sev.get(i.severity, 0) + 1
    services = list(set(i.service for i in incidents))
    return {"total_incidents": len(incidents), "by_severity": by_sev, "unique_services": len(services), "services": sorted(services)}
