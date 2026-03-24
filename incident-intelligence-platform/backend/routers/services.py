from fastapi import APIRouter
from engine import load_incidents, compute_reliability_score

router = APIRouter()

@router.get("/reliability-scores")
def get_all_scores(period_days: int = 30):
    incidents = load_incidents()
    service_team = {i.service: i.team for i in incidents}
    scores = [compute_reliability_score(incidents, svc, team, period_days).dict() for svc, team in service_team.items()]
    return sorted(scores, key=lambda x: x["score"])

@router.get("/reliability-scores/{service}")
def get_service_score(service: str, period_days: int = 30):
    incidents = load_incidents()
    team = next((i.team for i in incidents if i.service == service), "unknown")
    return compute_reliability_score(incidents, service, team, period_days).dict()
