# Design Doc: GPU Resource Optimizer

**Author:** Gautam Katta  
**Status:** Production Reference Implementation

---

## Problem

Amazon's ML infrastructure runs ~$500M/year in GPU compute. At 25% average utilization,
$375M is effectively wasted. The challenge: 50+ teams with wildly different workload profiles
(large training jobs, real-time inference, experiments) compete for a shared pool.

## Solution: Multi-Strategy Allocation + Fairshare Scheduling

### Strategy Selection Algorithm

Workloads are classified on two axes: VRAM requirement and isolation need.

| VRAM > 40GB | Needs Isolation | Recommendation |
|-------------|----------------|----------------|
| ✓ | ✓ | Dedicated / MIG 7g.80gb |
| ✓ | ✗ | MIG 4g.40gb |
| ✗ | ✓ | MIG 2g.20gb or vGPU |
| ✗ | ✗ | MPS or Time-Slicing |

### Fairshare Scheduling

Hierarchical Fair Share (HFS) with two key extensions:

**1. Burst Borrowing:** When pool utilization < 70%, teams can exceed their soft quota
by up to `burst_allowance` (typically 5% of pool). Borrowed capacity is returned within
5 minutes when the owning team submits new jobs.

**2. Preemption Policy:** Only preemptible jobs (marked by submitter) are candidates.
Preemption requires priority delta >= 2 to prevent thrashing.

### Idle Reclamation

5-minute polling cycle: any team with >20% above entitled allocation gets excess reclaimed.
This is the primary mechanism that achieved 80% idle GPU reduction in production.

## Results

- ~80% reduction in idle GPU time (25% → <5% idle)
- ~3× utilization improvement (25% → 75%+)  
- ~$12M annual savings at $2.50/GPU-hour
- Sub-5-minute idle detection and reallocation
