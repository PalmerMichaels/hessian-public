# Clean-Room Implementation Plan

## Assignment Confirmation

- Repository directory: `hessian-public`
- Company scope: Hessian
- Product concept: forward-deployed AI agents and a platform for automating business operations
- Implementation target: an original operations-agent workspace demo using only synthetic data and mocked integrations

## Clean-Room Scope

- Build original TypeScript code, UI copy, workflows, sample data, and validation logic for this repository.
- Use synthetic companies, processes, runs, tasks, audit events, analytics, and enterprise integrations.
- Mock enterprise-system integrations such as CRM, ERP, ticketing, HRIS, and messaging connectors.
- Avoid proprietary code, assets, branding, marketing copy, private data, customer data, and access-control bypasses.
- Avoid claims that real consulting, outsourced operations, or production-grade automation services are delivered.
- Present the app as a non-regulated demonstration only, not a production operations platform.

## Milestones

1. Create a runnable TypeScript app structure with package scripts for development, validation, and tests.
2. Add seed data for workflows, process runs, deployment controls, task queues, audit trails, integrations, and ROI/time-saved metrics.
3. Implement deterministic operations-agent logic that maps workflows, prioritizes tasks, recommends deployment actions, and calculates time-saved analytics.
4. Build an original user interface for the workspace, including workflow mapping, run monitoring, agent controls, task queues, audit history, integration status, and analytics.
5. Add tests or validation scripts that verify calculations, recommendations, seed data integrity, and clean-room disclaimers.
6. Document setup steps, scripts, sample-data boundaries, mocked integration boundaries, and clean-room/non-regulated disclaimers in the README.

## Validation Plan

- Run TypeScript type checking with `npm run typecheck`.
- Run automated tests with `npm test`.
- Run a production build with `npm run build`.
- Verify the working tree is clean after committing.
- Commit on `main` and push to `origin main`.
