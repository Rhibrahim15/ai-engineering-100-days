# AECC Personal Workspace — Test Strategy v1.0

## Principles
- Test behaviour and data integrity, not only rendering.
- No phase is accepted on screenshots alone.
- Use deterministic fixtures and controllable clocks.
- Never use fake production data to imply real user activity.
- Keep existing 100-day challenge tests and workflow intact.

## Test layers

### Domain unit tests
- Status transitions and validation.
- Study-session duration and pause/resume calculations.
- Planner completion versus actual session records.
- Curriculum progress and challenge progress separation.
- Opportunity deadline calculations.
- Innovation stage gate rules.
- Metric aggregation and timezone boundaries.

### Repository and persistence tests
- CRUD operations.
- IndexedDB transactions and indexes.
- Version migrations from every supported schema.
- Export/import round trips.
- Invalid and malformed import rejection.
- Backup/restore and recovery from interrupted operations.
- Referential integrity and deletion behaviour.

### UI/component tests
- Loading, empty, error, and success states.
- Forms validate and persist.
- Keyboard navigation and focus management.
- Search filters and result privacy.
- Confirmation flows for consequential actions.

### End-to-end journeys
1. Create a plan → start session → pause/resume → complete → verify dashboard and analytics.
2. Create curriculum item → practise → attach evidence → review → verify curriculum status.
3. Update a challenge day → verify existing progress automation remains compatible.
4. Create project → add tasks/milestone → attach GitHub evidence → verify status derivation.
5. Create research question → add paper/note/experiment → record finding with provenance.
6. Capture problem → validate evidence → create innovation case → advance through gate criteria.
7. Save opportunity → record application → set follow-up → verify notification.
8. Select workspace context → ask Mentor → inspect source attribution → approve or reject a proposed write.
9. Approve portfolio item → verify only sanitised projection is public → revoke and verify removal.

## Release gates
- TypeScript build and lint pass.
- Unit and integration tests pass.
- Critical end-to-end journeys pass.
- Migration and restore rehearsal succeeds.
- Accessibility review completed.
- Privacy and security review completed.
- Existing portfolio routes and challenge automation regression tests pass.
- User acceptance recorded.

## Evidence
Each accepted backlog item should link to code, tests, and observed behaviour. If a test has not run, report it as not run. Do not claim a passing result without actual output.
