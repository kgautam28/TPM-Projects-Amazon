# Design Doc: TPM Program Health Tracker

**Author:** Gautam Katta

---

## Problem

At Amazon scale ($40B+ revenue, 30,000+ engineers, 60+ orgs), program status exists in thousands of
documents, emails, and meetings. Leadership needs a unified, normalized health signal that can be
consumed in 30 seconds during an S-team review.

## Solution: RAGB Health Scoring Model

### Health Score (0–100)

```
health = (milestone_score × 0.40) + (risk_score × 0.35) + (budget_score × 0.25)

milestone_score = (complete_milestones / total_milestones) × 100 - (overdue_milestones × 10)
risk_score      = 100 - (critical_risks × 25) - (high_risks × 10) - (medium_risks × 5)
budget_score    = 100 - max(0, (budget_consumed_pct - 80) × 5)
```

### Thresholds
| Score | Status | Color |
|-------|--------|-------|
| ≥ 80 | ON_TRACK | Green |
| 65–79 | AT_RISK | Amber |
| < 65 | BLOCKED | Red |
| 100 | COMPLETE | Blue |

## Key Design Decisions

- **Client-side only**: No backend required — TPMs can host as a static site or GitHub Pages
- **JSON-driven**: Program data lives in version-controlled JSON files, not a database
- **Risk Matrix**: Likelihood × Impact heatmap per Google SRE and PMI PMBOK frameworks
- **Milestone burndown**: Sorted by due date with overdue detection and owner attribution

## Impact Reference

The KnightWatch platform this models:
- 800+ Tier-1 services across 60+ organizations
- CEO-level accountability reports (weekly S-team cadence)
- Replaced 400+ manual status emails with automated health scoring
- First TPM program at Amazon to achieve zero-outage on 6 consecutive peak events
