# AECC Personal Workspace Roadmap v3.0

**Priority rule:** finish and accept the private personal workspace before beginning Academy development.  
**Status:** Planned. No phase below should be marked complete without implementation evidence and user acceptance.

## Phase 0 — Product baseline and repository reconciliation
**Goal:** remove ambiguity before coding.
- Confirm current GitHub baseline against the user's local working tree.
- Preserve the public portfolio and existing 100-day automation.
- Approve product specification, architecture, data model, decisions, backlog, and test strategy.
- Define module contracts, data boundaries, terminology, and completion rules.
- Record known gaps between repository main and local uncommitted work.

**Exit gate:** one agreed source of truth; no destructive changes; implementation sequence and acceptance tests defined.

## Phase 1 — Application and data foundation
- Incremental modularisation of the React app.
- Domain types, validation, IDs, repository interfaces, and application use-cases.
- Versioned IndexedDB adapter and migration framework (first persistence layer; not currently implemented).
- Settings and local clock/timezone handling.
- Domain activity events.
- Export/import and backup/restore baseline.
- Unit and migration tests.

**Exit gate:** create, read, update, delete, reload, export, and restore representative records without data loss.

## Phase 2 — Live Workspace
- Real overview assembled from saved records.
- Daily plan and actual sessions shown separately.
- Study timer/session lifecycle.
- Activity timeline and quick actions.
- Real deadlines, reminder rules, notifications, and daily summary.
- Empty states that honestly reflect no recorded activity.

**Exit gate:** every visible metric and timeline item traces to persisted data or a clearly labelled configured rule.

## Phase 3 — Learning operations
- Seven-pillar curriculum explorer.
- Daily planner workflows.
- Study tracker.
- Practice Lab and attempts.
- Assessments and review.
- Learning Journal.
- Evidence & GitHub links.
- Preserve separate 100-day challenge data and current automation contract.

**Exit gate:** a learning item can be selected, planned, practised, evidenced, reviewed, and reported without conflating challenge progress.

## Phase 4 — Thinking, communication, and teaching workflows
- Eight-stage Thinking Lab.
- Writing and communication practice.
- Presentation and speaking preparation.
- Teaching preparation workflow: learn → practise → prepare → teach → assign → assess.
- Lesson outlines, slide/handout drafts, assignments, and rubrics.

**Exit gate:** a complete teaching-preparation cycle can be recorded with generated drafts distinguished from delivered work.

## Phase 5 — Research and engineering management
- Research questions, papers, literature notes, hypotheses, methods, datasets, experiments, findings, citations.
- Project briefs, repositories, tasks, milestones, issues, architecture decisions, documentation, releases.
- Link research and project evidence to learning records.

**Exit gate:** research and project lifecycle records persist and link to evidence; statuses are derived from explicit rules.

## Phase 6 — Problem discovery, innovation, and opportunities
- Global Problem Bank with provenance and validation.
- Innovation Pipeline with stage gates.
- Opportunity Tracker for jobs, grants, scholarships, competitions, and clients.
- Application records, required documents, deadlines, and follow-ups.

**Exit gate:** problem and opportunity records have traceable sources, explicit status, and real reminders.

## Phase 7 — AI Mentor
- Mentor interface and conversation history.
- Context selection and retrieval from approved workspace records.
- Learning, practice, code, research, project, writing, and teaching workflows.
- Source attribution, uncertainty labels, and action confirmation.
- Provider abstraction and configuration.
- User-controlled memory separated from conversation history.

**Exit gate:** Mentor can answer from selected workspace context with provenance, and cannot silently mutate records or expose private content.

## Phase 8 — Intelligence and productivity layer
- Universal search across authorised records.
- Cross-module summaries and recommendations.
- Analytics with transparent definitions.
- Real notification centre and configurable reminders.
- Knowledge retrieval and saved views.

**Exit gate:** search respects boundaries; analytics reconcile with source records; recommendations are labelled as suggestions.

## Phase 9 — Advanced tools and integrations
- Specialised agents with narrow permissions.
- File generation and attachment workflows.
- Voice interaction.
- External service integrations.
- Scheduled workflows and monitoring.
- Browser/computer operation where justified.
- Action approvals, audit trail, and revocation.

**Exit gate:** every integration has scoped permissions, visible data disclosure, failure handling, and auditable user approval.

## Phase 10 — Hardening, release, and acceptance
- End-to-end workflow tests.
- Data integrity, migration, export, restore, and recovery tests.
- Security and privacy review.
- Accessibility and responsive QA.
- Performance and error monitoring.
- Documentation and user acceptance.
- Deployment decision and rollback plan.

**Exit gate:** user explicitly accepts the complete personal workspace.

## After Phase 10 — Academy (deferred)
Academy planning and implementation begin only after explicit user approval. Existing future Academy notes are retained as deferred requirements; they are not part of this workspace release.

## Dependency order
Foundation → Live Workspace → Learning operations → Thinking/teaching → Research/projects → Innovation/opportunities → AI Mentor → intelligence → integrations → hardening.

Some design work can overlap, but implementation must respect data and security dependencies. AI Mentor may be prototyped earlier only with mock data and must not be presented as a production feature before its context, privacy, and persistence contracts are ready.
