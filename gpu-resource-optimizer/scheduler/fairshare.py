"""
Fairshare Scheduler for GPU Workloads.

Implements Hierarchical Fair Share (HFS) scheduling:
- Teams get weighted shares of total GPU pool
- Within a team, jobs are FIFO with priority preemption
- Idle reclamation: unused quota borrowed by other teams (returned on demand)
- Gang scheduling: all-or-nothing allocation for distributed jobs
"""

from dataclasses import dataclass, field
from typing import List, Dict, Optional
from datetime import datetime, timedelta
import heapq


@dataclass
class TeamQuota:
    team: str
    gpu_share: float          # Fraction of pool (e.g. 0.15 = 15%)
    priority_weight: int      # Higher = more share during contention (1-10)
    burst_allowance: float    # Extra fraction allowed when pool is idle
    hard_limit_gpus: int      # Absolute max even during burst
    soft_limit_gpus: int      # Normal max (enforced when pool is contested)


@dataclass
class QueuedJob:
    job_id: str
    team: str
    gpu_count: int
    priority: int             # 1 = highest
    submitted_at: datetime
    preemptible: bool
    gang_size: int = 1        # Must acquire all gang GPUs atomically
    estimated_hours: float = 1.0

    def __lt__(self, other):
        # Lower priority number = higher urgency; break ties by submission time
        if self.priority != other.priority:
            return self.priority < other.priority
        return self.submitted_at < other.submitted_at


@dataclass
class SchedulerState:
    total_gpus: int
    allocated_gpus: int
    queue_depth: int
    team_utilization: Dict[str, float]
    idle_reclamation_events: int
    preemptions_30d: int


class FairshareScheduler:
    """Weighted fairshare GPU scheduler with idle reclamation."""

    def __init__(self, total_gpus: int, quotas: List[TeamQuota]):
        self.total_gpus = total_gpus
        self.quotas = {q.team: q for q in quotas}
        self.allocated: Dict[str, int] = {q.team: 0 for q in quotas}
        self.queue: List[QueuedJob] = []
        self.running: List[QueuedJob] = []
        self.reclamation_events = 0
        self.preemptions = 0

    @property
    def available_gpus(self) -> int:
        return self.total_gpus - sum(self.allocated.values())

    def enqueue(self, job: QueuedJob):
        heapq.heappush(self.queue, job)

    def schedule_cycle(self) -> List[str]:
        """
        One scheduling cycle. Returns list of scheduled job IDs.
        Implements: check quota → gang feasibility → preemption if needed.
        """
        scheduled = []

        for _ in range(len(self.queue)):
            if not self.queue:
                break

            job = heapq.heappop(self.queue)
            quota = self.quotas.get(job.team)
            if not quota:
                continue

            team_alloc = self.allocated.get(job.team, 0)
            effective_limit = self._effective_limit(job.team)

            # Check team quota headroom
            if team_alloc + job.gpu_count > effective_limit:
                heapq.heappush(self.queue, job)
                continue

            # Gang scheduling: check total pool availability
            if job.gang_size > 1 and self.available_gpus < job.gpu_count:
                # Attempt preemption of lower-priority preemptible jobs
                freed = self._attempt_preemption(job)
                if freed < job.gpu_count:
                    heapq.heappush(self.queue, job)
                    continue

            if self.available_gpus >= job.gpu_count:
                self.allocated[job.team] = team_alloc + job.gpu_count
                self.running.append(job)
                scheduled.append(job.job_id)
            else:
                heapq.heappush(self.queue, job)

        return scheduled

    def _effective_limit(self, team: str) -> int:
        """
        Returns effective GPU limit for a team.
        During low pool utilization, teams can borrow up to burst_allowance.
        """
        quota = self.quotas[team]
        base = int(self.total_gpus * quota.gpu_share)
        pool_utilization = 1 - (self.available_gpus / self.total_gpus)

        if pool_utilization < 0.7:
            # Pool is underutilized — allow burst
            burst = int(self.total_gpus * (quota.gpu_share + quota.burst_allowance))
            self.reclamation_events += 1
            return min(burst, quota.hard_limit_gpus)

        return min(base, quota.soft_limit_gpus)

    def _attempt_preemption(self, high_prio_job: QueuedJob) -> int:
        """Preempt lower-priority preemptible jobs to free GPUs."""
        freed = 0
        still_running = []
        preempted = []

        for running_job in sorted(self.running, key=lambda j: -j.priority):
            if running_job.preemptible and running_job.priority > high_prio_job.priority:
                freed += running_job.gpu_count
                self.allocated[running_job.team] -= running_job.gpu_count
                preempted.append(running_job)
                self.preemptions += 1
                if freed >= high_prio_job.gpu_count:
                    break
            else:
                still_running.append(running_job)

        self.running = still_running + [j for j in self.running if j not in preempted]
        for j in preempted:
            heapq.heappush(self.queue, j)

        return freed

    def idle_reclaim(self) -> Dict[str, int]:
        """
        Detect teams with >20% idle allocation and redistribute to queue.
        Returns map of team -> GPUs reclaimed.
        """
        reclaimed = {}
        for team, alloc in list(self.allocated.items()):
            quota = self.quotas[team]
            entitled = int(self.total_gpus * quota.gpu_share)
            if alloc > entitled * 1.2:
                excess = alloc - entitled
                self.allocated[team] -= excess
                reclaimed[team] = excess
                self.reclamation_events += 1
        return reclaimed

    def state(self) -> SchedulerState:
        util = {
            team: alloc / max(1, int(self.total_gpus * self.quotas[team].gpu_share))
            for team, alloc in self.allocated.items()
        }
        return SchedulerState(
            total_gpus=self.total_gpus,
            allocated_gpus=sum(self.allocated.values()),
            queue_depth=len(self.queue),
            team_utilization=util,
            idle_reclamation_events=self.reclamation_events,
            preemptions_30d=self.preemptions,
        )
