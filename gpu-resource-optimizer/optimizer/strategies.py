"""
GPU Sharing Strategy Implementations.

Supports: Time-Slicing, MIG (Multi-Instance GPU), MPS (Multi-Process Service), vGPU.
Each strategy has different isolation, overhead, and workload compatibility profiles.
"""

from dataclasses import dataclass, field
from enum import Enum
from typing import List, Dict, Optional, Tuple
import math


class GPUStrategy(str, Enum):
    TIME_SLICE = "time-slicing"
    MIG = "mig"
    MPS = "mps"
    VGPU = "vgpu"
    DEDICATED = "dedicated"


class WorkloadType(str, Enum):
    TRAINING_LARGE = "training-large"    # >40GB VRAM, long-running
    TRAINING_SMALL = "training-small"   # <20GB VRAM, medium duration
    INFERENCE_BATCH = "inference-batch"  # Batch inference, throughput-optimized
    INFERENCE_RT = "inference-rt"        # Real-time inference, latency-sensitive
    EXPERIMENT = "experiment"            # Dev/experiment, bursty
    FINE_TUNING = "fine-tuning"         # Mid-size, periodic


@dataclass
class GPUSpec:
    gpu_id: str
    model: str                           # e.g. "A100-80GB", "H100-80GB"
    vram_gb: int
    compute_units: int                   # SM count
    nvlink: bool
    mig_capable: bool
    current_strategy: GPUStrategy
    allocated_pct: float = 0.0          # 0.0–1.0


@dataclass
class WorkloadRequest:
    job_id: str
    team: str
    workload_type: WorkloadType
    vram_required_gb: int
    gpu_count: int
    priority: int                        # 1 (highest) – 5 (lowest)
    duration_hours: float
    preemptible: bool = True
    gang_size: int = 1                  # For distributed training


@dataclass
class AllocationResult:
    job_id: str
    strategy: GPUStrategy
    gpu_ids: List[str]
    vram_per_gpu_gb: int
    estimated_utilization: float
    isolation_score: float              # 0–1 (1 = full isolation)
    cost_per_hour: float
    recommended: bool = True
    reason: str = ""


# Strategy compatibility matrix: workload_type -> preferred strategies (ordered)
STRATEGY_COMPATIBILITY: Dict[WorkloadType, List[GPUStrategy]] = {
    WorkloadType.TRAINING_LARGE:   [GPUStrategy.DEDICATED, GPUStrategy.MIG],
    WorkloadType.TRAINING_SMALL:   [GPUStrategy.MIG, GPUStrategy.MPS, GPUStrategy.TIME_SLICE],
    WorkloadType.INFERENCE_BATCH:  [GPUStrategy.MPS, GPUStrategy.MIG, GPUStrategy.TIME_SLICE],
    WorkloadType.INFERENCE_RT:     [GPUStrategy.MIG, GPUStrategy.VGPU, GPUStrategy.DEDICATED],
    WorkloadType.EXPERIMENT:       [GPUStrategy.TIME_SLICE, GPUStrategy.MPS],
    WorkloadType.FINE_TUNING:      [GPUStrategy.MIG, GPUStrategy.DEDICATED],
}

# MIG partition configs per GPU VRAM: {profile_name: vram_gb}
MIG_PROFILES_A100 = {
    "1g.10gb": 10, "2g.20gb": 20, "3g.40gb": 40, "4g.40gb": 40, "7g.80gb": 80
}
MIG_PROFILES_H100 = {
    "1g.10gb": 10, "2g.20gb": 20, "3g.40gb": 40, "4g.40gb": 40, "7g.80gb": 80
}

COST_PER_GPU_HOUR = 2.50   # Baseline A100 cost


class StrategyOptimizer:
    """
    Recommends the optimal GPU sharing strategy for a workload
    and computes allocation parameters.
    """

    def __init__(self, gpus: List[GPUSpec]):
        self.gpus = {g.gpu_id: g for g in gpus}

    def recommend(self, request: WorkloadRequest) -> List[AllocationResult]:
        """Return ranked allocation options for a workload request."""
        strategies = STRATEGY_COMPATIBILITY.get(request.workload_type, list(GPUStrategy))
        results = []

        for strategy in strategies:
            result = self._evaluate(request, strategy)
            if result:
                results.append(result)

        # Mark top recommendation
        if results:
            results[0].recommended = True

        return results

    def _evaluate(self, req: WorkloadRequest, strategy: GPUStrategy) -> Optional[AllocationResult]:
        """Evaluate feasibility and metrics for a given strategy."""
        available = [g for g in self.gpus.values()
                     if g.vram_gb >= req.vram_required_gb and g.allocated_pct < 0.9]

        if not available:
            return None

        if strategy == GPUStrategy.DEDICATED:
            return self._dedicated(req, available)
        elif strategy == GPUStrategy.MIG:
            return self._mig(req, available)
        elif strategy == GPUStrategy.MPS:
            return self._mps(req, available)
        elif strategy == GPUStrategy.TIME_SLICE:
            return self._time_slice(req, available)
        elif strategy == GPUStrategy.VGPU:
            return self._vgpu(req, available)
        return None

    def _dedicated(self, req: WorkloadRequest, available: List[GPUSpec]) -> AllocationResult:
        selected = available[:req.gpu_count]
        return AllocationResult(
            job_id=req.job_id, strategy=GPUStrategy.DEDICATED,
            gpu_ids=[g.gpu_id for g in selected],
            vram_per_gpu_gb=selected[0].vram_gb,
            estimated_utilization=0.65,
            isolation_score=1.0,
            cost_per_hour=COST_PER_GPU_HOUR * len(selected),
            reason="Full GPU isolation. Best for large training jobs requiring max VRAM."
        )

    def _mig(self, req: WorkloadRequest, available: List[GPUSpec]) -> Optional[AllocationResult]:
        mig_gpus = [g for g in available if g.mig_capable]
        if not mig_gpus:
            return None

        # Find smallest MIG profile that fits
        profiles = MIG_PROFILES_A100
        fit = {k: v for k, v in profiles.items() if v >= req.vram_required_gb}
        if not fit:
            return None
        profile = min(fit, key=fit.get)
        partitions_per_gpu = max(1, mig_gpus[0].vram_gb // fit[profile])

        return AllocationResult(
            job_id=req.job_id, strategy=GPUStrategy.MIG,
            gpu_ids=[mig_gpus[0].gpu_id],
            vram_per_gpu_gb=fit[profile],
            estimated_utilization=0.82,
            isolation_score=0.95,
            cost_per_hour=COST_PER_GPU_HOUR / partitions_per_gpu,
            reason=f"MIG profile {profile}: {partitions_per_gpu}x partitions/GPU. High isolation, high efficiency."
        )

    def _mps(self, req: WorkloadRequest, available: List[GPUSpec]) -> AllocationResult:
        gpu = available[0]
        concurrent = max(1, gpu.vram_gb // req.vram_required_gb)
        return AllocationResult(
            job_id=req.job_id, strategy=GPUStrategy.MPS,
            gpu_ids=[gpu.gpu_id],
            vram_per_gpu_gb=req.vram_required_gb,
            estimated_utilization=0.88,
            isolation_score=0.6,
            cost_per_hour=COST_PER_GPU_HOUR / concurrent,
            reason=f"MPS: up to {concurrent} concurrent processes. Best for inference farms."
        )

    def _time_slice(self, req: WorkloadRequest, available: List[GPUSpec]) -> AllocationResult:
        gpu = available[0]
        tenants = max(1, int(1 / max(0.1, 1 - gpu.allocated_pct)))
        return AllocationResult(
            job_id=req.job_id, strategy=GPUStrategy.TIME_SLICE,
            gpu_ids=[gpu.gpu_id],
            vram_per_gpu_gb=req.vram_required_gb,
            estimated_utilization=0.75,
            isolation_score=0.3,
            cost_per_hour=COST_PER_GPU_HOUR / max(2, tenants),
            reason="Time-slicing: lowest cost, no memory isolation. Best for experimentation."
        )

    def _vgpu(self, req: WorkloadRequest, available: List[GPUSpec]) -> AllocationResult:
        gpu = available[0]
        slices = max(1, gpu.vram_gb // req.vram_required_gb)
        return AllocationResult(
            job_id=req.job_id, strategy=GPUStrategy.VGPU,
            gpu_ids=[gpu.gpu_id],
            vram_per_gpu_gb=req.vram_required_gb,
            estimated_utilization=0.78,
            isolation_score=0.9,
            cost_per_hour=(COST_PER_GPU_HOUR * 1.15) / slices,  # vGPU license overhead
            reason="vGPU: strong isolation with live migration. Best for multi-tenant cloud."
        )
