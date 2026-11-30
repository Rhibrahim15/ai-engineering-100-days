# AECC Personal Workspace — Session Handoff

## Current objective
Finish the complete private AECC personal workspace before beginning any Academy implementation.

## Planning baseline
- Product Specification: AECC Product v3.0
- Architecture: AECC Architecture v3.0
- Roadmap: AECC Roadmap v3.0
- Backlog: AECC Backlog v3.0
- Data Model: AECC Data Model v3.0
- AI Mentor contract: AECC AI Mentor v1.0
- Decisions: AECC Decisions v3.0
- Test strategy: AECC Test Strategy v1.0

## Important current-state facts
- Existing app uses React 19, TypeScript, Vite 8, and React Router 7.
- Public portfolio and workspace shell/navigation exist.
- Most private workspace routes are placeholders or generic module pages.
- No backend, database, or durable workspace persistence is implemented in the inspected GitHub main baseline.
- IndexedDB is planned, not implemented.
- A local clock hook prepared in an earlier session was not present on GitHub main at inspection time; reconcile local files before replacing or merging anything.
- Existing 100-day challenge directories, progress files, script, and GitHub Actions workflow must be preserved.
- Existing challenge automation supports a narrower status vocabulary than the proposed workspace. Do not change its contract casually.
- The user's local working tree may differ from GitHub main. Inspect before any destructive operation.

## Working rules
1. Read the relevant source and current files before editing.
2. Never overwrite user changes without inspecting and reconciling them.
3. Work on a feature branch; do not force-push or rewrite history.
4. Implement one phase and one coherent workflow at a time.
5. Run the relevant build, lint, unit, and integration tests; report exact results.
6. Do not mark a module complete because its route or UI exists.
7. Do not invent activity, progress, reminders, analytics, or test results.
8. Keep private workspace data separate from the public portfolio.
9. Academy remains deferred until explicit user approval.
10. Prefer complete, reviewable file changes and explain exactly what changed.

## Next engineering step
Review and approve the v3 planning baseline, then reconcile the local working tree with GitHub. Only after that begin Phase 1 domain types, repository interfaces, and persistence design. Do not start by adding a backend or choosing a hosted database.
