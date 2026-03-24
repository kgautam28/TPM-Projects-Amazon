# TPM Program Health Tracker

> Executive-grade program health scoring, risk management, and milestone tracking — modeled on Amazon's KnightWatch platform serving 800+ Tier-1 services across 60+ organizations.

---

## Overview

Managing a $40B+ revenue program portfolio across 30,000+ engineers requires more than spreadsheets and weekly status emails. This tracker implements the health scoring, risk modeling, and dependency tracking framework used to run Amazon Digital Org programs at CEO-accountability level.

## Key Features

| Feature | Description |
|---------|-------------|
| **RAGB Health Scoring** | Red/Amber/Green/Blue composite score: milestone health × risk exposure × budget |
| **Risk Matrix** | Likelihood × Impact visualization with owner tracking and mitigation status |
| **Milestone Burndown** | Critical path analysis, completion % tracking, due-date delta alerts |
| **Dependency Chain** | Cross-program and cross-team dependency visualization |
| **Executive Rollup** | One-pager portfolio view for VP/CEO-level reporting |
| **Weekly Status Generator** | Structured weekly update templates per program |

## Tech Stack

React 18 · TypeScript · Recharts · Tailwind (inline) · Static JSON data

## Getting Started

```bash
npm install
npm start
# App: http://localhost:3000
```

## Programs Modeled

- **KnightWatch** — 800+ Tier-1 services, 60+ orgs
- **ORR Automation** — 65% incident reduction, 85% review automation
- **CORD Registry** — 10M+ entities, 5,000+ services
- **GPU Sharing Program** — 80% idle reduction, 50+ teams
- **Alternate Availability** — Sub-30s rollback vs 15-min industry average
- **Alexa+ Agentic Platform** — LLM quality at conversational scale
