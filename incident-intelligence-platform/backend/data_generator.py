"""
Realistic Synthetic Data Generator for 23 services across 7 organizations.
Models real incident distribution patterns from large-scale microservices orgs.
"""
from __future__ import annotations
import random
from datetime import datetime, timedelta
from typing import List
from models import (
    ServiceNode, Incident, ServiceRiskScore, SLO,
    ServiceTier, Severity, RootCauseCategory, SLOType
)

random.seed(42)

SERVICES_CATALOG = [
    # (id, org, team, tier)
    ("alexa-voice-gateway",   "Alexa",          "Voice Processing",   ServiceTier.TIER1),
    ("kindle-delivery-svc",   "Kindle",          "Content Delivery",   ServiceTier.TIER1),
    ("primevideo-stream-api", "PrimeVideo",      "Streaming Platform", ServiceTier.TIER1),
    ("firetv-content-router", "FireTV",          "Content Router",     ServiceTier.TIER1),
    ("order-fulfillment-api", "Fulfillment",     "OFA",                ServiceTier.TIER1),
    ("payment-gateway",       "Fulfillment",     "Payments",           ServiceTier.TIER1),
    ("user-profile-svc",      "Alexa",           "Identity",           ServiceTier.TIER2),
    ("recommendation-engine", "PrimeVideo",      "ML Platform",        ServiceTier.TIER2),
    ("catalog-search-api",    "Kindle",          "Search",             ServiceTier.TIER2),
    ("auth-token-svc",        "Fulfillment",     "Auth",               ServiceTier.TIER2),
    ("notification-svc",      "Audible",         "Engagement",         ServiceTier.TIER2),
    ("content-metadata-svc",  "PrimeVideo",      "Metadata",           ServiceTier.TIER2),
    ("inventory-svc",         "Fulfillment",     "Inventory",          ServiceTier.TIER2),
    ("device-registry",       "FireTV",          "Device Mgmt",        ServiceTier.TIER2),
    ("subscription-mgmt-svc", "Audible",         "Subscriptions",      ServiceTier.TIER2),
    ("analytics-ingest-svc",  "Alexa",           "Data Platform",      ServiceTier.TIER2),
    ("config-store-svc",      "Fulfillment",     "Platform",           ServiceTier.TIER3),
    ("metrics-aggregator",    "Fulfillment",     "Observability",      ServiceTier.TIER3),
    ("feature-flag-svc",      "Alexa",           "Platform",           ServiceTier.TIER3),
    ("dead-letter-processor", "Fulfillment",     "Platform",           ServiceTier.TIER3),
    ("audit-log-svc",         "Fulfillment",     "Security",           ServiceTier.TIER3),
    ("transportation-routing","Transportation",  "Route Optimization", ServiceTier.TIER1),
    ("audible-playback-svc",  "Audible",         "Playback",           ServiceTier.TIER1),
]

ROOT_CAUSE_WEIGHTS = [
    (RootCauseCategory.DEPLOYMENT, 0.34),
    (RootCauseCategory.DEPENDENCY, 0.22),
    (RootCauseCategory.CAPACITY,   0.15),
    (RootCauseCategory.CONFIG,     0.13),
    (RootCauseCategory.HARDWARE,   0.07),
    (RootCauseCategory.NETWORK,    0.06),
    (RootCauseCategory.DATA_CORRUPTION, 0.02),
    (RootCauseCategory.UNKNOWN,    0.01),
]


def _weighted(dist):
    cats, weights = zip(*dist)
    return random.choices(cats, weights=weights, k=1)[0]


def _slos(tier: ServiceTier) -> List[SLO]:
    if tier == ServiceTier.TIER1:
        return [SLO(slo_type=SLOType.AVAILABILITY, target=0.9999, window_days=30),
                SLO(slo_type=SLOType.LATENCY_P99, target=0.500, window_days=30)]
    elif tier == ServiceTier.TIER2:
        return [SLO(slo_type=SLOType.AVAILABILITY, target=0.999, window_days=30)]
    return [SLO(slo_type=SLOType.AVAILABILITY, target=0.99, window_days=30)]


def generate_services() -> List[ServiceNode]:
    all_ids = [s[0] for s in SERVICES_CATALOG]
    services = []
    for svc_id, org, team, tier in SERVICES_CATALOG:
        deps = random.sample([x for x in all_ids if x != svc_id], k=random.randint(1, 4))
        services.append(ServiceNode(
            service_id=svc_id,
            service_name=svc_id.replace("-", " ").title(),
            team=team, org=org, tier=tier,
            slos=_slos(tier),
            dependencies=deps,
            deployment_frequency_per_day=random.uniform(1, 6) if tier != ServiceTier.TIER3 else 0.5,
            runbook_coverage_pct=random.uniform(65, 98),
            revenue_impact_per_minute_usd=(
                random.uniform(50000, 400000) if tier == ServiceTier.TIER1
                else random.uniform(5000, 50000) if tier == ServiceTier.TIER2
                else random.uniform(100, 5000)
            ),
        ))
    return services


def generate_incidents(services: List[ServiceNode], days: int = 90) -> List[Incident]:
    incidents = []
    counter = 1000
    severity_titles = {
        ServiceTier.TIER1: [
            "Availability drop detected in {}",
            "Deployment rollback triggered for {} — 5xx spike",
            "Traffic surge exhausted {} capacity",
            "Downstream timeout cascade from {}",
        ],
        ServiceTier.TIER2: [
            "Increased error rate in {}",
            "Latency regression detected for {}",
            "Config change caused {} degradation",
        ],
        ServiceTier.TIER3: [
            "Internal alert: {} performance degraded",
            "Non-customer-impacting issue in {}",
        ],
    }

    for svc in services:
        rate = {ServiceTier.TIER1: 2.5, ServiceTier.TIER2: 4.0, ServiceTier.TIER3: 1.0}[svc.tier]
        n = int((rate / 30) * days * random.uniform(0.6, 1.4))
        for _ in range(n):
            started = datetime.utcnow() - timedelta(days=random.uniform(0, days), hours=random.uniform(0, 24))
            mttd = random.uniform(1, 5) if svc.tier == ServiceTier.TIER1 else random.uniform(3, 20)
            mttr = random.gauss(25, 12) if svc.tier == ServiceTier.TIER1 else random.gauss(35, 15)
            mttr = max(5, mttr)

            root = _weighted(ROOT_CAUSE_WEIGHTS)
            sev_pool = ([Severity.SEV1, Severity.SEV2] if svc.tier == ServiceTier.TIER1 and mttr > 30
                        else [Severity.SEV2, Severity.SEV3] if svc.tier == ServiceTier.TIER1
                        else [Severity.SEV3, Severity.SEV4] if svc.tier == ServiceTier.TIER2
                        else [Severity.SEV4, Severity.SEV5])
            sev = random.choice(sev_pool)
            title = random.choice(severity_titles[svc.tier]).format(svc.service_name)

            incidents.append(Incident(
                incident_id=f"INC-{counter}",
                service_id=svc.service_id,
                service_name=svc.service_name,
                severity=sev, title=title,
                started_at=started,
                detected_at=started + timedelta(minutes=mttd),
                resolved_at=started + timedelta(minutes=mttd + mttr),
                mttd_minutes=round(mttd, 1),
                mttr_minutes=round(mttr, 1),
                root_cause_category=root,
                root_cause_summary=f"{root.value} failure in {svc.service_name}",
                affected_services=random.sample(svc.dependencies, k=min(len(svc.dependencies), random.randint(0, 2))),
                revenue_impacted_usd=round(svc.revenue_impact_per_minute_usd * mttr, 2),
                repeat_failure=random.random() < 0.18,
                corrective_actions_count=random.randint(2, 8),
                corrective_actions_closed_count=random.randint(0, 6),
                five_whys_completed=random.random() < 0.75,
            ))
            counter += 1

    return sorted(incidents, key=lambda i: i.started_at, reverse=True)


def generate_risk_scores(services: List[ServiceNode], incidents: List[Incident]) -> List[ServiceRiskScore]:
    from datetime import datetime, timedelta
    now = datetime.utcnow()
    cutoff = now - timedelta(days=30)
    scores = []
    for svc in services:
        inc_30d = [i for i in incidents if i.service_id == svc.service_id and i.started_at >= cutoff]
        n = len(inc_30d)
        repeats = sum(1 for i in inc_30d if i.repeat_failure)
        avg_mttr = sum(i.mttr_minutes for i in inc_30d if i.mttr_minutes) / n if n else 0
        downtime = sum(i.mttr_minutes for i in inc_30d if i.mttr_minutes)
        avail = max(0.98, 1.0 - downtime / (30 * 24 * 60))
        cfr = min(1.0, n / max(1, svc.deployment_frequency_per_day * 30))
        blast = min(100, n * 8 + (25 if svc.tier == ServiceTier.TIER1 else 10))
        risk = min(100, (1 - avail) * 4000 + n * 3 + repeats * 5 + avg_mttr * 0.5 + blast * 0.2)
        scores.append(ServiceRiskScore(
            service_id=svc.service_id,
            service_name=svc.service_name,
            tier=svc.tier,
            availability_30d=round(avail, 6),
            incident_count_30d=n,
            repeat_failure_count_30d=repeats,
            mttr_avg_minutes=round(avg_mttr, 1),
            change_failure_rate=round(cfr, 3),
            blast_radius_score=round(blast, 1),
            overall_risk_score=round(risk, 1),
            risk_label=("CRITICAL" if risk >= 70 else "HIGH" if risk >= 45 else "MEDIUM" if risk >= 20 else "LOW"),
        ))
    return sorted(scores, key=lambda s: s.overall_risk_score, reverse=True)
