# AECC Personal Workspace Backlog v3.0

This is an initial, dependency-ordered backlog. Items are proposed work, not completed work. Priority: P0 = prerequisite, P1 = core, P2 = later enhancement.

## P0 — Governance and safety
- [ ] Reconcile local working tree with GitHub main; inventory uncommitted files.
- [ ] Record protected files and existing 100-day automation contract.
- [ ] Approve product specification and module boundaries.
- [ ] Define stable ID, timestamp, status, and provenance conventions.
- [ ] Define data classification and public publication boundary.
- [ ] Define test gates and evidence required for completion.

## P0 — Domain and persistence foundation
- [ ] Define domain types and validation schemas.
- [ ] Define repository interfaces and application use-cases.
- [ ] Define IndexedDB schema, indexes, versioning, and migrations.
- [ ] Implement migration tests and transaction handling.
- [ ] Implement export/import format and validation.
- [ ] Implement backup/restore and recovery tests.
- [ ] Implement device-local clock and timezone behaviour.
- [ ] Implement settings persistence.
- [ ] Implement activity-event recording.

## P1 — Live Workspace
- [ ] Replace static overview data with real repository queries.
- [ ] Implement daily plan CRUD and completion.
- [ ] Implement study-session lifecycle and timer.
- [ ] Build activity timeline from real events.
- [ ] Add real quick actions.
- [ ] Add deadline and reminder rules.
- [ ] Add notification centre and read/snooze/dismiss.
- [ ] Add daily summary derived from actual records.
- [ ] Add empty/loading/error states.

## P1 — Learning
- [ ] Curriculum taxonomy and seven-pillar explorer.
- [ ] Learning paths, topics, objectives, and prerequisites.
- [ ] Study tracker history and filters.
- [ ] Practice exercises, attempts, and feedback.
- [ ] Assessments, rubrics, and review records.
- [ ] Learning journal.
- [ ] Evidence records and GitHub references.
- [ ] Challenge progress adapter preserving current automation schema.
- [ ] Separate curriculum, challenge, and project progress views.

## P1 — Thinking, communication, teaching
- [ ] Eight-stage Thinking Lab records.
- [ ] Technical writing and English practice records.
- [ ] Presentation and speaking practice.
- [ ] Lesson and teaching-plan builder.
- [ ] Slide/handout draft workflow.
- [ ] Assignment and rubric builder.
- [ ] Teaching activity and learner feedback records.

## P1 — Research and projects
- [ ] Research question and paper library.
- [ ] Literature notes with source attribution.
- [ ] Hypothesis, method, experiment, and finding records.
- [ ] Dataset and benchmark registry.
- [ ] Project brief and repository links.
- [ ] Tasks, milestones, issues, and architecture decisions.
- [ ] Project evidence and release records.

## P1 — Innovation and opportunities
- [ ] Problem bank with source and validation state.
- [ ] Innovation pipeline and stage-transition criteria.
- [ ] Opportunity records and source URLs.
- [ ] Eligibility and deadline tracking.
- [ ] Application documents checklist.
- [ ] Follow-up reminders and application history.

## P1 — AI Mentor
- [ ] Define provider-neutral Mentor request/response contracts.
- [ ] Define conversation and message records.
- [ ] Build explicit context picker.
- [ ] Add retrieval over approved workspace records.
- [ ] Add learning and practice workflows.
- [ ] Add code and project assistance workflow.
- [ ] Add research and dataset assistance workflow.
- [ ] Add teaching-preparation workflow.
- [ ] Add source/provenance and uncertainty presentation.
- [ ] Require confirmation for record writes and external actions.
- [ ] Separate conversation history from user-approved memory.
- [ ] Add provider settings and privacy disclosure.

## P2 — Intelligence and integrations
- [ ] Universal search and indexing strategy.
- [ ] Transparent analytics and metric definitions.
- [ ] AI-generated recommendations, clearly labelled.
- [ ] Knowledge library and file-aware context.
- [ ] File generation and export formats.
- [ ] Voice interface.
- [ ] Narrow-scope agents and tool permissions.
- [ ] Scheduled workflows and external integrations.
- [ ] Browser/computer operations with approval and audit.

## P0 before release
- [ ] End-to-end tests for critical journeys.
- [ ] Accessibility and responsive review.
- [ ] Security and privacy review.
- [ ] Export/restore rehearsal.
- [ ] Performance and error handling review.
- [ ] Documentation and user acceptance.

## Definition of done
A backlog item is done only when implementation exists, tests pass, the relevant user workflow is verified, data behaviour is documented, and the user accepts it. A visual placeholder, mock record, or generated suggestion is not evidence of completion.
