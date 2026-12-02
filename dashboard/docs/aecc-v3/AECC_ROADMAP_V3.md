# AECC Personal Workspace Roadmap v4.2

**Priority:** complete and accept the founder's private Personal Workspace before beginning Academy development.  
**Delivery model:** phase-gated, evidence-based implementation.  
**Status:** Phase 1 policy/design baseline accepted on 2 December 2026; Phase 2 provider-neutral foundation work authorised. Live provider-backed capabilities remain evidence-gated.

## Product boundary and non-negotiable constraints

- The public portfolio remains preserved and separate from private workspace records.
- Existing 100-day challenge files, progress schema, scripts, and GitHub Actions automation remain compatible.
- The founder's workspace is private and is not a source of copied personal data for members.
- Future membership is invitation-only. Each member receives an isolated workspace.
- Shared curriculum/challenge templates are separate from each member's progress.
- Platform administration does not automatically grant access to private member journals, files, research, or conversations.
- No backend, database, authentication provider, or hosting provider is selected by this roadmap.
- Academy remains deferred until Phase 12 acceptance and a separate explicit approval.

## Phase 0 — Repository preservation and baseline reconciliation

**Goal:** safely establish the implementation baseline using the inspections already completed.

- Preserve the known local uncommitted dashboard changes and untracked `useWorkspaceClock.ts`; earlier Day 01 edits are superseded by the fresh challenge restart and are not active completion work.
- Preserve the public portfolio and existing 100-day challenge automation.
- Bring the AECC planning documents into the implementation working branch without overwriting local work.
- Reconcile differences between local files and GitHub main.
- Update the roadmap, architecture, product scope, backlog, and handoff to this approved sequence.
- Record current dashboard build evidence; define a fresh 100-day challenge baseline without carrying forward the superseded Day 01 progress.
- Confirm branch strategy and a safe backup/recovery route before any local branch operation.

**Exit gate:** local changes are preserved and accounted for; planning baseline is consistent; the implementation branch contains the agreed docs; no destructive operation or accidental portfolio/automation change occurred.

## Phase 1 — Architecture, tenancy, and security decisions

**Goal:** decide the system boundaries before committing to persistence or backend technology.

- Define founder, member, shared-template, platform-admin, audit, and public-publication data boundaries.
- Define tenant ownership and authorization requirements for every server operation; each account starts with one default personal workspace, while the membership model can support additional workspaces later.
- Define domain entities, stable IDs, timestamps, status vocabularies, provenance, and relationships.
- Define repository ports and application service contracts independent of storage.
- Evaluate local persistence, remote persistence, offline/cache needs, authentication, hosting, and deployment as one coherent design.
- Evaluate backend/database/auth providers against security, operational burden, cost, portability, backups, and recovery.
- Define invitation, account lifecycle, workspace provisioning, and account recovery requirements.
- Define data export, deletion, retention, and incident-response requirements.
- Specify the approved break-glass administrator access process, including incident threshold, justification, scope, expiry, audit, member notification, and post-incident review.
- Define AI context boundaries, provider-secret handling, quotas, and spending controls.
- Record approved architecture decisions and rejected alternatives. Do not assume Neon/PostgreSQL or any other provider.

**Exit gate:** Phase 1 policy/design decisions accepted by the user on 2 December 2026. Remaining technical/provider/legal/operational proof is tracked as Phase 2 P0 prerequisites and must pass before the corresponding live capabilities or production/member data are enabled.

## Phase 2 — Core application and data foundation

**Goal:** build the reusable domain and application foundation.

- Incrementally modularise the existing React application; avoid a disruptive rewrite.
- Implement domain types, validation, IDs, repository interfaces, and application use cases.
- Implement the approved persistence adapter(s), schema versioning, and migrations.
- Keep browser storage behind adapters; IndexedDB may be used for offline/cache/local capability where appropriate, not as authority for membership or access control.
- Implement the branded animated splash screen using the approved AECC logo; respect reduced-motion preferences and keep the transition lightweight.
- Implement the login screen and founder sign-in using the Phase 1-selected authentication provider; do not use hardcoded credentials or client-only mock authentication.
- Implement session-aware entry routing: splash/session check → workspace for a valid session, otherwise login; handle expiry, sign-out, loading, and authentication errors.
- Protect workspace routes and ensure unauthenticated users cannot access private workspace data.
- Implement settings and device-local clock/timezone behaviour.
- Implement domain activity events and auditable activity records.
- Implement validated export/import, backup, restore, and recovery.
- Add unit, integration, migration, and data-integrity tests.

**Exit gate:** founder sign-in, session restoration, expiry, sign-out, and protected routing work with the selected provider; the actual AECC logo is used in the splash; representative records can be created, read, updated, deleted, reloaded, exported, restored, and migrated without loss; ownership boundaries are enforced by the architecture.

## Phase 3 — Live Workspace

- Build the operational overview from real saved records.
- Show planned work separately from completed/actual sessions.
- Implement study-session lifecycle: start, pause, resume, finish.
- Build activity timeline and quick actions from real events.
- Show real project, research, and opportunity updates.
- Implement configured deadlines, reminders, notifications, and daily summaries.
- Provide honest empty, loading, error, and success states.

**Exit gate:** every visible metric, timeline item, and notification traces to a saved record or an explicit configured rule.

## Phase 4 — Learning operations

- Seven-pillar Curriculum Explorer.
- Learning paths, topics, objectives, prerequisites, and resources.
- Daily Planner and Study Tracker.
- Practice Lab, attempts, and feedback.
- Assessments, rubrics, and review.
- Learning Journal.
- Evidence & GitHub links.
- Challenge progress adapter that preserves the current automation contract.
- Separate curriculum, 100-day challenge, and project progress.

**Exit gate:** a learning item can be selected, planned, practised, evidenced, reviewed, and reported without conflating progress systems.

## Phase 5 — Thinking, communication, and teaching

- Eight-stage Thinking Lab.
- Writing and English communication practice.
- Presentation and speaking preparation.
- Teaching preparation workflow: learn → practise → prepare → teach → assign → assess.
- Lesson outlines, slide/handout drafts, assignments, and rubrics.
- Record delivered teaching separately from generated drafts and plans.

**Exit gate:** a complete teaching-preparation cycle can be recorded and reviewed with clear evidence of what was actually delivered.

## Phase 6 — Research and engineering management

- Research questions, papers, literature notes, hypotheses, methods, datasets, experiments, findings, and citations.
- Project briefs, repositories, tasks, milestones, issues, architecture decisions, documentation, releases, and evidence.
- Link research and project evidence to learning records without duplicating mutable records.

**Exit gate:** research and project lifecycles persist with traceable evidence and explicit status rules.

## Phase 7 — Innovation and opportunities

- Global Problem Bank with provenance, stakeholder context, and validation.
- Innovation Pipeline with explicit stage gates.
- Opportunity Tracker for jobs, grants, scholarships, competitions, clients, and fellowships.
- Application records, required documents, deadlines, status history, and follow-ups.

**Exit gate:** problems and opportunities have traceable sources, explicit status, and actionable reminders.

## Phase 8 — AI Mentor

- Hybrid Mentor interface and conversation history.
- Explicit context selection and retrieval from authorised workspace records.
- Learning, practice, code, research, project, dataset, writing, and teaching workflows.
- Source attribution, uncertainty labels, and clear distinction between generated and verified results.
- Provider abstraction and secure server-side configuration.
- User-controlled memory separated from conversation history.
- Confirmation before writes, publishing, external messages, or consequential tool actions.

**Exit gate:** Mentor uses only authorised context, cites available sources, respects tenant boundaries, and cannot silently mutate records or expose private content.

## Phase 9 — Intelligence and productivity

- Universal search across authorised records.
- Cross-module summaries and recommendations.
- Analytics with transparent metric definitions.
- Knowledge retrieval and saved views.
- Real notification centre and configurable reminders.

**Exit gate:** search respects permissions; analytics reconcile with source records; recommendations are clearly labelled as suggestions.

## Phase 10 — Advanced tools and integrations

- File generation and attachment workflows.
- Voice interaction.
- Specialised agents with narrow permissions.
- External service integrations.
- Scheduled workflows and monitoring.
- Browser/computer operation where justified.
- Action approvals, audit trail, and revocation.

**Exit gate:** each integration has scoped permissions, visible data disclosure, failure handling, and auditable user approval.

## Phase 11 — Invitation-only multi-user pilot

**Goal:** introduce members only after the founder's core workspace and multi-tenant foundations are stable.

- Implement account authentication, verification, recovery, and lifecycle.
- Implement invitation administration and redemption.
- Enforce unique, high-entropy, single-use invitation links server-side.
- Default expiry is seven days; administrator may customise each invitation's expiry and revoke unused invitations.
- Treat invitation links as enrolment credentials, never login credentials or API tokens.
- Make redemption and workspace provisioning atomic and idempotent.
- Provision a fresh isolated workspace and independent 100-day challenge for each member.
- Publish shared curriculum/challenge templates separately from member progress.
- Provide member-level optional GitHub connection with minimum permissions.
- Add member-level AI entitlements, quotas, rate limits, platform spending caps, and emergency disable controls.
- Expose operational administration metadata without granting automatic access to private member content.
- Test cross-tenant access denial, invitation replay, expiry, revocation, provisioning retries, export, and deletion.

**Exit gate:** at least two test members can use separate workspaces; no cross-member access is possible; invitation lifecycle and AI controls pass security tests before real invitations are issued.

## Phase 12 — Hardening, deployment, and acceptance

- End-to-end tests for critical founder and member journeys.
- Data integrity, migration, export, restore, and recovery rehearsals.
- Security, privacy, and cross-tenant isolation review.
- Accessibility and responsive QA.
- Performance, logging, monitoring, and error handling.
- Documentation, deployment plan, rollback plan, and operational runbook.
- User acceptance against the agreed product scope.

**Exit gate:** the Personal Workspace is complete, tested, recoverable, and explicitly accepted by the user.

## After Phase 12 — Academy (deferred)

Academy planning and implementation begin only after Phase 12 acceptance and separate explicit user approval. Academy is not an automatic follow-on task.

## Dependency order

Repository preservation → architecture/tenancy/security → core application/data foundation → Live Workspace → learning operations → thinking/teaching → research/projects → innovation/opportunities → AI Mentor → intelligence → advanced integrations → invitation-only pilot → hardening and acceptance.

Design work may overlap when useful, but implementation must respect dependencies. Mock-only AI prototypes may be explored earlier, but must not be represented as production features or use real private records before the context, persistence, security, and privacy contracts are ready.

## Phase completion policy

A phase is complete only when:
1. Its scoped implementation exists.
2. Its acceptance criteria are met.
3. Relevant automated tests pass.
4. Manual verification evidence is recorded.
5. Known limitations are documented.
6. The user reviews and accepts the phase.

A plan, mockup, placeholder route, or unverified claim is not completion evidence.


## Phase 1 status update — 1 December 2026

The approved disposable Candidate A proof-of-fit has produced positive but bounded evidence. The Cloudflare Worker → Hyperdrive → Neon PostgreSQL test path ran with a dedicated non-superuser runtime role, RLS and FORCE ROW LEVEL SECURITY on three disposable tables, and six scoped policies. The synthetic two-tenant harness reported 14/14 checks passed; post-test inspection confirmed the two synthetic records were unchanged. See `database-proof-of-fit/` and `AECC_PROVIDER_SCORECARD_AND_POF.md`.

This evidence advances Phase 1 but does not complete its exit gate. Verified authentication identity propagation, own-tenant writes, broader concurrency/pool testing, invitation lifecycle, backup/restore, export/deletion, file access, quota exhaustion, operational recovery, and provider/legal/privacy review remain open. Candidate A is not selected. Phase 2 implementation remains blocked pending Phase 1 decision-gate review and explicit acceptance.

## Phase 1 consolidated closure review — 2 December 2026

The detailed close-out matrix is maintained in `AECC_PHASE_1_CLOSURE_REVIEW.md`. Approved security policies and documented design artifacts are retained; legal/security-hold and break-glass operational parameters, provider capability review, threat/data-model review, and mandatory proof-of-fit evidence remain open. The Candidate A database test is bounded positive evidence only; Candidate A is not selected. **Phase 1 remains open and Phase 2 remains blocked pending explicit user acceptance.**


## D-SESSION-001 approval — 2 December 2026

The user approved member session limits of 12-hour idle / 7-day absolute, platform-administrator limits of 30-minute idle / 8-hour absolute, and 10-minute step-up freshness for sensitive actions. Provider capability verification and implementation tests remain Phase 1 work. Fail-closed exceptional recovery is approved. Legal/security-hold and break-glass operational parameters, provider evaluation, and remaining proof-of-fit evidence remain open. Phase 1 is accepted for transition; Phase 2 provider-neutral foundation work is authorised. The remaining technical/provider evidence remains mandatory before live auth, persistence, or production use.


## D-RECOVERY-001 approval — 2 December 2026

The user approved fail-closed exceptional recovery: if all registered recovery channels are lost and the identity provider cannot establish sufficiently strong ownership proof, account recovery is denied. Support-agent overrides using personal details, workspace knowledge, support messages, or invitation links are prohibited. Provider recovery capability verification and tests remain open. Legal/security hold governance, break-glass operating parameters, provider evaluation, and remaining proof-of-fit evidence also remain open. Phase 1 is closed for policy/design decisions; Phase 2 is active for provider-neutral foundations. Remaining evidence gates still block live provider-backed capabilities.

## Phase 1 policy roundup — 2 December 2026

The user approved all recommended Phase 1 policy decisions: invitation/provisioning (D-INV-001–007), MFA (D-ACC-001), session limits and step-up freshness (D-SESSION-001), fail-closed exceptional recovery (D-RECOVERY-001), account deletion/retention (D-024/D-025), member export (D-026), hybrid break-glass principles (D-021/D-023), and free/no-cost-first provider constraints (D-027).

This approval closes the outstanding policy-approval portion of the review; it does not close the technical/provider evidence gate. Legal/security hold governance and operational break-glass parameters still require precise runbooks. Provider selection, identity/session enforcement, broader authorization/isolation tests, invitations, backup/restore, export/deletion, file access, quota/abuse and operational recovery evidence remain outstanding. Candidate A remains unselected. **Phase 1 remains open; Phase 2 remains blocked pending evidence review and explicit Phase 1 exit acceptance.**


## Phase 1 transition acceptance — 2 December 2026

The user explicitly accepted the recommended Phase 1 policy baseline and directed transition to Phase 2. The accepted baseline is recorded in `AECC_PHASE_1_CLOSURE_REVIEW.md` and includes D-INV-001–007, D-ACC-001, D-SESSION-001, D-RECOVERY-001, D-024/D-025, D-026, D-021/D-023, D-HOLD-001, D-BREAKGLASS-001, and D-027, plus the verified-session identity and tenant-scoped repository principles.

**Phase 1 status:** closed for policy/design decisions.  
**Phase 2 status:** active for provider-neutral domain types, validation, repository ports, application use cases, and incremental app modularisation.

This is a controlled transition, not a production-readiness declaration. Provider selection, verified authentication enforcement, live persistence, member onboarding, file access, export/deletion, backup/restore, and production/member data remain blocked by their Phase 2 P0 evidence gates. Candidate A remains unselected. No paid service, payment method, automatic upgrade, or unapproved metered usage is authorised.
