"""
Core analytics engine: SLO burn rate calculation and incident pattern detection.
Implements the multi-window burn rate algorithm used in Google SRE practices,
adapted for the Amazon ORR program scale (5,000+ services).
"""

import json
import math
from datetime import datetime, timedelta
from typing import List, Dict, Tuple, Optional
from pathlib import Path
from models import Incident, BurnRateAlert, ReliabilityScore, IncidentPattern, MTTRStats


DATA_PATH = Path(__file__).parent / "data" / "incidents.json"

_incidents_cache: Optional[List[Incident]] = None


def load_incidents() -> List[Incident]:
    global _incidents_cache
    if _incidents_cache is None:
        with open(DATA_PATH) as f:
            raw = json.load(f)
        _incidents_cache = [Incident(**i) for i in raw]
    return _incidents_cache


def compute_burn_rate(
    incidents: List[Incident],
    service: str,
    slo_target: float = 0.9997,
    window_hours: int = 1,
) -> BurnRateAlert:
    """
    Compute SLO burn rate for a service over a sliding window.

    Burn rate = (actual error rate) / (1 - SLO target)
    A burn rate of 1 means the service is consuming error budget exactly on pace.
    A burn rate > 14.4 on a 1h window triggers a page (consumes 2% budget in 1h).
    """
    now = datetime.utcnow()
    window_start = now - timedelta(hours=window_hours)

    service_incidents = [
        i for i in incidents
        if i.service == service and i.started_at >= window_start
    ]

    total_minutes = window_hours * 60
    downtime_minutes = sum(
        min(i.customer_impact_minutes, total_minutes) for i in service_incidents
    )

    error_rate = downtime_minutes / total_minutes if total_minutes > 0 else 0
    allowed_error_rate = 1 - slo_target
    burn_rate = error_rate / allowed_error_rate if allowed_error_rate > 0 else 0

    # Error budget: 0.03% of 30-day window = 12.96 minutes
    budget_minutes_30d = (1 - slo_target) * 30 * 24 * 60
    budget_consumed_pct = (downtime_minutes / budget_minutes_30d * 100) if budget_minutes_30d > 0 else 0

    # Alert thresholds per Google SRE multi-window model
    threshold = 14.4 if window_hours == 1 else 6.0 if window_hours == 6 else 3.0

    return BurnRateAlert(
        service=service,
        window=f"{window_hours}h",
        burn_rate=round(burn_rate, 4),
        error_budget_consumed_pct=round(budget_consumed_pct, 2),
        alert_threshold=threshold,
        firing=burn_rate >= threshold,
    )


def compute_reliability_score(
    incidents: List[Incident], service: str, team: str, period_days: int = 30
) -> ReliabilityScore:
    """
    Composite reliability score (0–100). Higher is better.
    Formula: (slo_compliance * 0.4) + (mttr_score * 0.3) + (frequency_score * 0.3)
    """
    cutoff = datetime.utcnow() - timedelta(days=period_days)
    svc_incidents = [i for i in incidents if i.service == service and i.started_at >= cutoff]

    # MTTR
    resolved = [i for i in svc_incidents if i.resolved_at and i.started_at]
    mttrs = [(i.resolved_at - i.started_at).total_seconds() / 60 for i in resolved]
    avg_mttr = sum(mttrs) / len(mttrs) if mttrs else 0

    # MTTD
    detected = [i for i in svc_incidents if i.detected_at and i.started_at]
    mttds = [(i.detected_at - i.started_at).total_seconds() / 60 for i in detected]
    avg_mttd = sum(mttds) / len(mttds) if mttds else 0

    # Frequency per 30d
    freq = len(svc_incidents)

    # Downtime minutes
    downtime = sum(i.customer_impact_minutes for i in svc_incidents)
    total_minutes = period_days * 24 * 60
    availability = 1 - (downtime / total_minutes)
    slo_compliance = min(availability * 100, 100)

    # Score components (normalized 0-100)
    mttr_score = max(0, 100 - (avg_mttr / 5))          # 500 min MTTR = 0 score
    frequency_score = max(0, 100 - (freq * 10))          # 10+ incidents = 0 score
    slo_score = (slo_compliance - 90) / 10 * 100 if slo_compliance >= 90 else 0

    score = (slo_score * 0.4) + (mttr_score * 0.3) + (frequency_score * 0.3)
    score = max(0, min(100, score))

    risk_tier = (
        "CRITICAL" if score < 25 else
        "HIGH" if score < 50 else
        "MEDIUM" if score < 75 else
        "LOW"
    )

    return ReliabilityScore(
        service=service,
        team=team,
        score=round(score, 1),
        incident_frequency=freq,
        avg_mttr_minutes=round(avg_mttr, 1),
        avg_mttd_minutes=round(avg_mttd, 1),
        slo_compliance_pct=round(slo_compliance, 4),
        risk_tier=risk_tier,
    )


def detect_patterns(incidents: List[Incident], service: str) -> List[IncidentPattern]:
    """
    Detect recurring incident patterns by grouping on root_cause_category
    and computing recurrence intervals using coefficient of variation.
    """
    svc_incidents = sorted(
        [i for i in incidents if i.service == service],
        key=lambda x: x.started_at
    )

    category_groups: Dict[str, List[Incident]] = {}
    for inc in svc_incidents:
        category_groups.setdefault(inc.root_cause_category, []).append(inc)

    patterns = []
    for category, group in category_groups.items():
        if len(group) < 2:
            continue

        timestamps = [i.started_at for i in group]
        intervals = [
            (timestamps[i + 1] - timestamps[i]).total_seconds() / 86400
            for i in range(len(timestamps) - 1)
        ]
        avg_interval = sum(intervals) / len(intervals)

        # Coefficient of variation to assess regularity
        if len(intervals) > 1:
            std = math.sqrt(sum((x - avg_interval) ** 2 for x in intervals) / len(intervals))
            cv = std / avg_interval if avg_interval > 0 else 1
        else:
            cv = 0.5

        confidence = max(0, min(1, 1 - cv))

        predicted_next = None
        if confidence > 0.4:
            predicted_next = group[-1].started_at + timedelta(days=avg_interval)

        patterns.append(IncidentPattern(
            pattern_id=f"{service}::{category}",
            service=service,
            category=category,
            recurrence_count=len(group),
            first_seen=group[0].started_at,
            last_seen=group[-1].started_at,
            avg_interval_days=round(avg_interval, 1),
            predicted_next=predicted_next,
            confidence=round(confidence, 3),
        ))

    return sorted(patterns, key=lambda p: p.recurrence_count, reverse=True)


def compute_mttr_stats(
    incidents: List[Incident], service: str, team: str, period_days: int = 30
) -> MTTRStats:
    cutoff = datetime.utcnow() - timedelta(days=period_days)
    resolved = [
        i for i in incidents
        if i.service == service and i.resolved_at and i.started_at >= cutoff
    ]

    mttrs = sorted([(i.resolved_at - i.started_at).total_seconds() / 60 for i in resolved])

    def percentile(data, pct):
        if not data:
            return 0
        idx = int(len(data) * pct / 100)
        return data[min(idx, len(data) - 1)]

    detected = [i for i in resolved if i.detected_at]
    mttds = [(i.detected_at - i.started_at).total_seconds() / 60 for i in detected]

    # MTTF: average time between failures
    timestamps = sorted([i.started_at for i in resolved])
    intervals = [
        (timestamps[i + 1] - timestamps[i]).total_seconds() / 86400
        for i in range(len(timestamps) - 1)
    ]
    mttf = sum(intervals) / len(intervals) if intervals else 0

    return MTTRStats(
        service=service,
        team=team,
        period_days=period_days,
        avg_mttd_minutes=round(sum(mttds) / len(mttds), 1) if mttds else 0,
        avg_mttr_minutes=round(sum(mttrs) / len(mttrs), 1) if mttrs else 0,
        avg_mttf_days=round(mttf, 2),
        p50_mttr=round(percentile(mttrs, 50), 1),
        p90_mttr=round(percentile(mttrs, 90), 1),
        p99_mttr=round(percentile(mttrs, 99), 1),
        total_incidents=len(resolved),
    )
