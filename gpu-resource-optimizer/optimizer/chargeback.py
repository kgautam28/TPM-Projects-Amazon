"""
GPU Chargeback & Showback Engine.

Computes per-team GPU cost attribution using actual allocation time,
strategy overhead, and idle penalty. Generates monthly showback reports.
"""

from dataclasses import dataclass
from typing import List, Dict
from datetime import datetime, timedelta
import random

COST_PER_GPU_HOUR = 2.50
STRATEGY_OVERHEAD = {
    "dedicated": 1.0,
    "mig": 0.95,
    "mps": 0.90,
    "vgpu": 1.15,
    "time-slicing": 0.85,
}
IDLE_PENALTY_RATE = 0.3  # 30% of full cost for idle allocation


@dataclass
class TeamChargebackReport:
    team: str
    period: str
    gpu_hours_allocated: float
    gpu_hours_utilized: float
    gpu_hours_idle: float
    utilization_pct: float
    gross_cost: float
    idle_penalty: float
    net_cost: float
    strategy_breakdown: Dict[str, float]  # strategy -> gpu_hours


def generate_chargeback_reports(
    teams: List[str],
    days: int = 30,
    total_gpus: int = 200,
) -> List[TeamChargebackReport]:
    """Generate synthetic chargeback reports for a fleet of teams."""
    random.seed(99)
    reports = []
    period = f"{(datetime.utcnow() - timedelta(days=days)).strftime('%b %d')} – {datetime.utcnow().strftime('%b %d, %Y')}"

    for team in teams:
        alloc_hours = random.uniform(50, total_gpus * days * 24 / len(teams) * 1.2)
        util_pct = random.uniform(0.55, 0.95)
        utilized = alloc_hours * util_pct
        idle = alloc_hours - utilized

        strategies = ["mig", "mps", "time-slicing", "dedicated"]
        strategy_split = {s: alloc_hours * random.uniform(0.05, 0.6) for s in strategies}
        total_split = sum(strategy_split.values())
        strategy_split = {k: v / total_split * alloc_hours for k, v in strategy_split.items()}

        weighted_overhead = sum(
            STRATEGY_OVERHEAD[s] * (h / alloc_hours)
            for s, h in strategy_split.items()
        )

        gross = alloc_hours * COST_PER_GPU_HOUR * weighted_overhead
        idle_penalty = idle * COST_PER_GPU_HOUR * IDLE_PENALTY_RATE
        net = gross + idle_penalty

        reports.append(TeamChargebackReport(
            team=team, period=period,
            gpu_hours_allocated=round(alloc_hours, 1),
            gpu_hours_utilized=round(utilized, 1),
            gpu_hours_idle=round(idle, 1),
            utilization_pct=round(util_pct * 100, 1),
            gross_cost=round(gross, 2),
            idle_penalty=round(idle_penalty, 2),
            net_cost=round(net, 2),
            strategy_breakdown={k: round(v, 1) for k, v in strategy_split.items()},
        ))

    return sorted(reports, key=lambda r: r.net_cost, reverse=True)
