# Project Continuum

> **Autonomous Multi-Agent Incident War Room** — 12 specialized AI agents that respond to production outages in parallel: coordinating the call, hunting the root cause, drafting the fix, writing the postmortem, and updating the runbook database — all simultaneously.

---

## What It Does

When a SEV1 fires, Continuum deploys a full agent team in seconds:

| Agent | Role |
|-------|------|
| 🎯 War Room Commander | Runs the call, owns the timeline, makes go/no-go decisions |
| 💥 Blast Radius Estimator | Real-time customer impact: regions, features, revenue/min |
| 🔍 Context Collector | All recent changes: deploys, configs, flags, infra, schemas |
| 📊 Metrics Monitor | Anomaly timeline, cross-service correlation, simulation spec |
| 🚨 Escalation Advisor | Who to page, when — VP/Director/CEO/Vendor thresholds |
| 🔧 Remediation Orchestrator | Rollback, feature flags, traffic shifting, circuit breakers |
| 🔬 Code Analyst | Root cause in the diff, fix proposal, code review package |
| 🧪 Test Runner | Validates the fix: unit, integration, load test, canary criteria |
| 📢 Comms Agent | Status page, leadership Slack, customer email, support brief |
| 📚 Runbook Guardian | Matches existing runbooks + writes new ones, pushes rules DB |
| ✍️ Postmortem Scribe | Live-drafts the postmortem as the incident unfolds |
| 📋 Change Tracker | Audit log, effort saved, actions taken by AI vs human |

## Architecture

```
┌─────────────────────────────────────────────────────┐
│              Incident Context (shared state)         │
│   service · changes · metrics · symptoms · impact    │
└──────────────────────┬──────────────────────────────┘
                       │  fed to all agents
        ┌──────────────┼──────────────┐
        │              │              │
  Wave 1: Commander + Blast Radius (sequential anchor)
  Wave 2: Context · Metrics · Escalation (parallel)
  Wave 3: Code · Remediation · Comms   (parallel)
  Wave 4: Test · Runbook · Postmortem · Tracker (parallel)
        │              │              │
        └──────────────┴──────────────┘
                       │
              Anthropic Claude API
          (each agent has its own system prompt)
```

## Getting Started

```bash
cd continuum
npm install
npm start
# Open http://localhost:3000
# Click "Launch All Agents" or run agents individually
```

Each agent calls the Anthropic API with its own specialized system prompt.
The app is pre-loaded with 2 realistic incident scenarios.

## Key Differentiators vs Existing Tools

| Capability | Komodor | AWS DevOps Agent | Rootly | **Continuum** |
|-----------|---------|-----------------|--------|---------------|
| Conference call participation | ✗ | ✗ | ✗ | **✓** |
| Parallel specialized agents | Partial | Partial | ✗ | **✓ (12 agents)** |
| Live postmortem drafting | ✗ | ✗ | Post-incident | **✓ real-time** |
| Code-level root cause + fix | ✗ | Partial | ✗ | **✓** |
| Simulation spec generation | ✗ | ✗ | ✗ | **✓** |
| Rule DB + runbook mutation | ✗ | Partial | ✗ | **✓** |
| Effort hours saved tracking | ✗ | ✗ | ✗ | **✓** |
| Escalation decision engine | ✗ | Partial | ✗ | **✓** |

## Inspired By

Amazon's ORR program (65% incident reduction, 99.97% availability, $4B+ annual savings)
and 13 years of running large-scale incident response at hyperscale.
