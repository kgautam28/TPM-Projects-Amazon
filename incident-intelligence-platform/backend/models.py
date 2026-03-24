"""
Data models for the Incident Intelligence Platform.
"""

from pydantic import BaseModel
from typing import Optional, List
from enum import Enum
from datetime import datetime


class Severity(str, Enum):
    SEV1 = "SEV1"
    SEV2 = "SEV2"
    SEV3 = "SEV3"
    SEV4 = "SEV4"


class IncidentStatus(str, Enum):
    OPEN = "open"
    MITIGATED = "mitigated"
    RESOLVED = "resolved"


class Incident(BaseModel):
    id: str
    service: str
    team: str
    severity: Severity
    status: IncidentStatus
    title: str
    started_at: datetime
    detected_at: Optional[datetime]
    mitigated_at: Optional[datetime]
    resolved_at: Optional[datetime]
    root_cause_category: str
    affected_downstream: List[str]
    customer_impact_minutes: int
    error_rate_peak: float


class BurnRateAlert(BaseModel):
    service: str
    window: str
    burn_rate: float
    error_budget_consumed_pct: float
    alert_threshold: float
    firing: bool


class ReliabilityScore(BaseModel):
    service: str
    team: str
    score: float
    incident_frequency: float
    avg_mttr_minutes: float
    avg_mttd_minutes: float
    slo_compliance_pct: float
    risk_tier: str


class IncidentPattern(BaseModel):
    pattern_id: str
    service: str
    category: str
    recurrence_count: int
    first_seen: datetime
    last_seen: datetime
    avg_interval_days: float
    predicted_next: Optional[datetime]
    confidence: float


class MTTRStats(BaseModel):
    service: str
    team: str
    period_days: int
    avg_mttd_minutes: float
    avg_mttr_minutes: float
    avg_mttf_days: float
    p50_mttr: float
    p90_mttr: float
    p99_mttr: float
    total_incidents: int
