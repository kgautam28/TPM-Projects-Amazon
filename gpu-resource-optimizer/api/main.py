"""GPU Resource Optimizer API"""
import sys, os, random
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from optimizer.strategies import StrategyOptimizer, GPUSpec, WorkloadRequest, GPUStrategy, WorkloadType
from optimizer.chargeback import generate_chargeback_reports
from scheduler.fairshare import FairshareScheduler, TeamQuota, QueuedJob, SchedulerState
from datetime import datetime, timedelta
from typing import List

app = FastAPI(title="GPU Resource Optimizer API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

TEAMS = ["alexa-ml","rekognition","transcribe","sagemaker-core","bedrock-infra",
         "recommendation","fraud-detection","demand-forecast","ads-targeting","nlp-platform"]

random.seed(42)
GPUS = [
    GPUSpec(f"gpu-{i:03d}", "A100-80GB" if i < 150 else "H100-80GB",
            80, 108, True, True,
            random.choice(list(GPUStrategy)),
            round(random.uniform(0.3, 0.95), 2))
    for i in range(200)
]

QUOTAS = [
    TeamQuota(t, gpu_share=round(random.uniform(0.05, 0.15), 2),
              priority_weight=random.randint(1, 10),
              burst_allowance=0.05, hard_limit_gpus=50, soft_limit_gpus=35)
    for t in TEAMS
]

optimizer = StrategyOptimizer(GPUS)

@app.get("/health")
def health(): return {"status": "healthy"}

@app.get("/fleet/summary")
def fleet_summary():
    allocated = sum(1 for g in GPUS if g.allocated_pct > 0.1)
    idle = sum(1 for g in GPUS if g.allocated_pct < 0.05)
    by_strategy = {}
    for g in GPUS:
        key = g.current_strategy.value
        by_strategy[key] = by_strategy.get(key, 0) + 1
    return {
        "total_gpus": len(GPUS),
        "allocated": allocated,
        "idle": idle,
        "utilization_pct": round(sum(g.allocated_pct for g in GPUS) / len(GPUS) * 100, 1),
        "by_strategy": by_strategy,
        "gpu_models": {"A100-80GB": 150, "H100-80GB": 50},
    }

@app.get("/fleet/gpus")
def list_gpus(limit: int = 50):
    return [
        {"gpu_id": g.gpu_id, "model": g.model, "vram_gb": g.vram_gb,
         "strategy": g.current_strategy.value, "allocated_pct": g.allocated_pct,
         "mig_capable": g.mig_capable}
        for g in GPUS[:limit]
    ]

@app.get("/fleet/utilization-history")
def utilization_history():
    random.seed(7)
    days = []
    for i in range(30):
        date = (datetime.utcnow() - timedelta(days=29-i)).strftime("%b %d")
        before_util = random.uniform(0.18, 0.28)
        after_util = random.uniform(0.68, 0.82)
        days.append({
            "date": date,
            "before_program": round(before_util * 100, 1),
            "after_program": round(after_util * 100, 1),
            "idle_reclaimed_gpus": random.randint(10, 45),
        })
    return days

@app.get("/chargeback/reports")
def chargeback_reports():
    reports = generate_chargeback_reports(TEAMS, days=30, total_gpus=200)
    return [
        {"team": r.team, "period": r.period,
         "gpu_hours_allocated": r.gpu_hours_allocated,
         "gpu_hours_utilized": r.gpu_hours_utilized,
         "utilization_pct": r.utilization_pct,
         "net_cost": r.net_cost, "idle_penalty": r.idle_penalty,
         "strategy_breakdown": r.strategy_breakdown}
        for r in reports
    ]

@app.get("/chargeback/fleet-total")
def fleet_total():
    reports = generate_chargeback_reports(TEAMS, days=30, total_gpus=200)
    return {
        "total_gpu_hours": round(sum(r.gpu_hours_allocated for r in reports), 1),
        "total_cost": round(sum(r.net_cost for r in reports), 2),
        "total_idle_penalty": round(sum(r.idle_penalty for r in reports), 2),
        "avg_utilization_pct": round(sum(r.utilization_pct for r in reports) / len(reports), 1),
        "savings_vs_dedicated": round(sum(r.gpu_hours_idle for r in reports) * 2.50 * 0.7, 2),
    }

@app.get("/scheduler/state")
def scheduler_state():
    sched = FairshareScheduler(200, QUOTAS)
    random.seed(55)
    for i, team in enumerate(TEAMS):
        sched.allocated[team] = random.randint(5, 35)
    return {
        "total_gpus": sched.total_gpus,
        "allocated_gpus": sum(sched.allocated.values()),
        "available_gpus": sched.available_gpus,
        "queue_depth": random.randint(2, 18),
        "team_allocations": dict(sched.allocated),
        "quotas": {q.team: {"share_pct": q.gpu_share*100, "soft_limit": q.soft_limit_gpus} for q in QUOTAS},
    }
