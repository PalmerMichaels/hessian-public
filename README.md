# Hessian Public Clean-Room Demo

This repository contains an original TypeScript demo for the Hessian company scope: a forward-deployed operations-agent workspace for automating business operations. The implementation uses synthetic workflows, deterministic logic, and mocked enterprise integrations only.

## What It Demonstrates

- Workflow mapping for customer onboarding, procurement exceptions, and invoice reconciliation.
- Process-run monitoring with healthy, attention, and blocked states.
- Agent deployment controls with rollout sliders, modes, guardrails, and explainable recommendations.
- Task queues scored by severity, due window, blocker state, and effort.
- Audit trails for synthetic agent and operator decisions.
- ROI and time-saved analytics based on documented synthetic assumptions.
- Mocked CRM, ERP, ticketing, HRIS, and messaging integrations.

## Setup

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Validate the project:

```bash
npm run typecheck
npm test
npm run build
```

Run all validation steps together:

```bash
npm run validate
```

## Project Structure

- `src/data/seed.ts` contains synthetic sample workflows, runs, tasks, audit events, assumptions, and mocked integrations.
- `src/lib/operations.ts` contains deterministic workflow, prioritization, deployment, analytics, and seed-data validation logic.
- `src/main.ts` renders the original browser workspace.
- `tests/` contains Node test-runner coverage for calculations, recommendations, sample-data integrity, setup documentation, and disclaimer boundaries.
- `PLAN.md` documents the clean-room scope, milestones, and validation plan.

## Clean-Room And Non-Regulated Disclaimer

This is a clean-room public demo. All workflows, UI copy, logic, sample data, recommendations, and interface elements are original to this repository and use synthetic records only. No proprietary code, assets, branding, marketing copy, private data, customer data, or access-control bypasses are included.

This demo does not deliver real consulting, outsourced operations, production automation, or managed business-process execution. It is not a production operations platform and cannot make decisions against live enterprise systems.

All CRM, ERP, ticketing, HRIS, messaging, and vendor-system references are mocked. They do not read, write, purchase, approve, send, provision, execute, or modify real business records.
