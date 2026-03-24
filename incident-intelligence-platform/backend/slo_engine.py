"""
SLO Burn Rate Calculation Engine

Implements multi-window burn rate alerting per Google SRE Workbook (Chapter 5).
Fast burn (1h > 14x) catches outages. Slow burn (6h > 2x) catches erosion.
"""
from __future__ import annotations
from datetime import datetime
from typing import Optional, List
from models import SLOStatus, SLOType


WINDOW_FRACTIONS = {
    "1h":  1 / (30 * 24),
    "6h":  6 / (30 * 24),
    "24h": 24 / (30 * 24),
    "72h": 72 / (30 * 24),
}
FAST_BURN = 14.0
SLOW_BURN = 2.0


def error_budget_minutes(target: float, window_days: int = 30) -> float:
    """Total error budget in minutes. e.g. 99.99% over 30d = 4.32 min."""
    return (1.0 - target) * window_days * 24 * 60


def burn_rate(actual_err_min: float, budget_total: float, window_fraction: float) -> float:
    budget_for_window = budget_total * window_fraction
    return actual_err_min / budget_for_window if budget_for_window > 0 else float("inf")


def alert_status(br_1h: float, br_6h: float) -> str:
    if br_1h >= FAST_BURN:
        return "PAGE"
    if br_6h >= SLOW_BURN:
        return "WARN"
    return "OK"


def days_until_exhausted(budget_remaining: float, br_1h: float, budget_total: float) -> Optional[float]:
    actual_err_per_hour = br_1h * (budget_total / (30 * 24))
    if actual_err_per_hour <= 0:
        return None
    return round((budget_remaining / actual_err_per_hour) / 24, 1)


def compute_slo_status(
    service_id: str,
    slo_type: SLOType,
    target: float,
    window_days: int,
    err_1h: float,
    err_6h: float,
    err_24h: float,
    err_72h: float,
    err_30d: float,
) -> SLOStatus:
    budget_total = error_budget_minutes(target, window_days)
    budget_remaining = max(0.0, budget_total - err_30d)
    budget_consumed_pct = min(100.0, (err_30d / budget_total) * 100) if budget_total > 0 else 0

    total_min = window_days * 24 * 60
    current_value = max(0.0, 1.0 - (err_30d / total_min)) if slo_type == SLOType.AVAILABILITY else target

    br_1h = burn_rate(err_1h, budget_total, WINDOW_FRACTIONS["1h"])
    br_6h = burn_rate(err_6h, budget_total, WINDOW_FRACTIONS["6h"])
    br_24h = burn_rate(err_24h, budget_total, WINDOW_FRACTIONS["24h"])
    br_72h = burn_rate(err_72h, budget_total, WINDOW_FRACTIONS["72h"])

    status = alert_status(br_1h, br_6h)
    exhaustion = days_until_exhausted(budget_remaining, br_1h, budget_total) if status != "OK" else None

    return SLOStatus(
        service_id=service_id,
        slo_type=slo_type,
        current_value=round(current_value, 6),
        target=target,
        error_budget_total_minutes=round(budget_total, 2),
        error_budget_remaining_minutes=round(budget_remaining, 2),
        error_budget_consumed_pct=round(budget_consumed_pct, 1),
        burn_rate_1h=round(br_1h, 2),
        burn_rate_6h=round(br_6h, 2),
        burn_rate_24h=round(br_24h, 2),
        burn_rate_72h=round(br_72h, 2),
        alert_status=status,
        days_until_budget_exhausted=exhaustion,
        as_of=datetime.utcnow(),
    )
