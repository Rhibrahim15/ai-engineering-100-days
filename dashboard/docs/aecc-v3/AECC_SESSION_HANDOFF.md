# AECC Personal Workspace — Session Handoff v4.1

## Current objective

Complete the founder's private AECC Personal Workspace, then run an invitation-only multi-user pilot on the tenant-aware architecture. Academy remains deferred until Personal Workspace acceptance and separate explicit approval.

## Canonical planning documents

- Product Specification: AECC Product v4.0
- Architecture: AECC Architecture v4.1
- Roadmap: AECC Roadmap v4.1
- Backlog: AECC Implementation Backlog v4.1
- Multi-user policy: AECC Multi-User Platform v1.3
- Decisions: AECC Decision Register v3.4 (includes D-019 through D-021)
- Data Model: AECC Data Model v4.0 (reconcile/approve tenant-aware model during Phase 1)
- Authentication and entry UX: AECC Authentication and Entry UX v1.0
- AI Mentor contract: AECC AI Mentor v1.0
- Test strategy: AECC Test Strategy v2.0 (extend with implementation-specific auth/session tests as needed)

## Verified current-state facts

- Repository: `Rhibrahim15/ai-engineering-100-days`.
- Existing application stack: React 19, TypeScript 7, Vite 8, React Router 7.
- Public portfolio and workspace shell/navigation exist.
- Most private workspace routes are placeholders or generic module pages.
- The inspected GitHub main baseline has no backend, database, or durable workspace persistence.
- The documentation branch `docs/aecc-personal-workspace-v3` is 24 commits ahead of `main`, 0 behind at its latest comparison. The working branch `work/aecc-personal-workspace-v3` is 6 commits ahead of the documentation branch and 0 behind at the latest comparison.
- The planning branch contains documentation only; no application code was added through those planning commits.
- Local working tree was inspected after reconciliation: modified `dashboard/src/App.tsx`, `day01/README.md`, `day01/notes.md`, `day01/reflection.md`; untracked `dashboard/src/hooks/useWorkspaceClock.ts`. The earlier Day 01 edits are superseded by the agreed fresh challenge restart; preserve them as historical/uncommitted material until safely reviewed, but do not treat them as active work.
- The local App change integrates the clock hook. Preserve it; do not replace it with a guessed implementation.
- Dashboard production build passed with the local clock hook integrated.
- The earlier Day 01 Python tests passed 4/4, but that attempt is now superseded and must not be counted toward the fresh 100-day challenge.
- The new 100-day challenge baseline is 0/100; do not carry forward the old `in_progress_days: 1` state. Preserve historical files and automation until a deliberate compatible reset/adaptation is planned.
- Existing challenge directories, progress files, update script, and GitHub Actions workflow must be preserved.

## Approved product decisions

- Complete founder's private workspace first.
- Preserve public portfolio and existing 100-day automation.
- Design for multi-tenancy before finalising persistence.
- IndexedDB may be an offline/cache adapter; it is not the authority for identity, invitation, entitlement, or access control.
- Do not assume a backend/database provider from another project.
- Initial membership is invitation-only; no public self-registration.
- Invitation links are unique, single-use, expiring enrolment credentials, not login/API credentials.
- Default invitation expiry is seven days; administrator can customise expiry and revoke unused links.
- One successful redemption permanently consumes the link.
- Each member receives a fresh isolated workspace and independent challenge instance.
- Shared templates and personal progress remain separate.
- Routine admin access to private member content is prohibited. The approved exception is break-glass emergency access for serious support/security incidents, with documented justification, narrow scope, strict automatic expiry, comprehensive audit logging, member notification, and post-incident review.
- GitHub integration is optional per member.
- AI Mentor access requires usage/cost controls and privacy boundaries.
- Academy is deferred pending explicit approval.

## Working rules

1. Do not repeat inspections already completed unless new changes make them necessary.
2. Read the exact current file before editing it.
3. Preserve uncommitted work; never reset, clean, force-push, or discard local changes.
4. Work on a feature branch; no destructive branch operation without a preservation plan.
5. Implement one coherent workflow at a time.
6. Run relevant build, lint, unit, integration, and end-to-end tests; report exact results.
7. Do not mark a module complete because its route or UI exists.
8. Do not invent activity, progress, reminders, analytics, or test results.
9. Keep private workspace data separate from the public portfolio.
10. Keep the existing 100-day automation contract compatible.
11. Academy remains deferred until explicit user approval.
12. Prefer complete, reviewable file changes and explain exactly what changed.

## Phase 0 status and remaining action

The repository and local working tree were inspected in the prior session. Do not ask the user to repeat those commands. The known local modifications and test results above are the preservation baseline.

The GitHub planning branch is remote and ahead of main. The local working tree is not accessible through the GitHub connector. To reconcile locally, use a safe Git operation that preserves the dirty working tree; do not claim the local merge has happened until the user or a connected local execution environment verifies it.

The v4 roadmap, architecture, product scope, backlog, data model, test strategy, multi-user policy, authentication/entry UX, decision register v3.4, and this handoff are the canonical planning documents. Their GitHub commits do not modify local files or merge the planning branch into main.

## Next execution step

Complete Phase 0 by reconciling the remote planning branch into a local implementation branch while preserving the inspected dirty working tree. After confirming the docs are present locally and the working tree is intact, close Phase 0 and continue Phase 1 with domain boundaries, data model, threat model, break-glass controls, and architecture decision records. Do not begin feature implementation or choose a backend provider before Phase 1 decisions are accepted.
