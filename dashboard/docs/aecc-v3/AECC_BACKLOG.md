# AECC Implementation Backlog v4.8

This backlog follows AECC Roadmap v4.0. Items are proposed until implementation evidence and acceptance are recorded.  
Priority: **P0** = prerequisite/safety gate; **P1** = core delivery; **P2** = later enhancement.

## Phase 0 — Repository preservation and baseline reconciliation (P0)

- [ ] Preserve local uncommitted dashboard changes, Day 01 edits, and untracked clock hook.
- [ ] Preserve public portfolio and 100-day challenge directories, progress schema, script, and GitHub Actions workflow.
- [ ] Reconcile planning branch documents with the local implementation branch without overwriting work.
- [ ] Record verified current branch/base and local-vs-remote differences.
- [ ] Treat the earlier Day 01 attempt as superseded by the agreed fresh challenge restart; do not carry its progress into the new baseline.
- [ ] Preserve historical files and existing automation until the new challenge baseline and compatible automation changes are deliberately designed.
- [ ] Update roadmap, architecture, product, backlog, decisions, and session handoff consistently.
- [ ] Establish a repeatable test and acceptance process.

## Phase 1 — Architecture, tenancy, and security decisions (P0)

- [ ] Define founder workspace, member workspace, shared-template, admin, audit, and public-publication boundaries.
- [ ] Define account, membership, workspace, role, and tenant ownership semantics, including one default personal workspace per account and a relationship model that can support additional workspaces later.
- [ ] Define server-side authorization rules and tenant-scoped repository contracts.
- [ ] Finalise and implement the role/resource/action permission matrix in `AECC_AUTHORIZATION_MODEL.md`; keep platform and workspace roles separate.
- [ ] Define scoped, revocable AI/integration delegation and authorization checks for background jobs, files, search, exports, and tool execution.
- [ ] Define shared curriculum/challenge template versioning and separate member progress.
- [ ] Define domain entities, stable IDs, timestamps, status vocabulary, provenance, and relationships.
- [ ] Define repository ports and application service contracts independent of storage.
- [ ] Evaluate persistence topology for authoritative server data and optional offline/cache support.
- [ ] Complete the free-first provider comparison in `AECC_PROVIDER_EVALUATION.md`; validate current quotas, billing/card requirements, terms, regions, overage behaviour, and export/deletion guarantees.
- [ ] Evaluate backend/database/auth/hosting choices against security, cost, operations, portability, backups, and recovery.
- [ ] Run approved disposable proof-of-fit tests for the shortlisted stack before any provider selection; no production setup or paid activation without explicit approval.
- [ ] Apply D-027 free/no-cost-first evaluation to every infrastructure and AI provider; document quotas, inactivity/expiry rules, payment-card requirements, overage/auto-upgrade behaviour, regional limits, export paths, and safe shutdown before selecting.
- [ ] Define cost ceilings, per-member quotas, rate limits, budget alerts, and kill switches; obtain explicit user approval before enabling any paid plan or metered service.
- [ ] Define invitation lifecycle, account recovery, atomic provisioning, idempotency, and replay protection.
- [ ] Implement the approved account-deletion lifecycle: clearly disclose the recovery grace period, permanently delete account/private data from active systems after expiry, propagate deletion to derived stores/providers where supported, and expire backup copies under the defined backup lifecycle; support only authorised, documented, narrowly scoped legal/security holds.
- [ ] Implement and test D-025 retention schedule: 30-day account-deletion recovery window; 35-day rolling backups; 12-month security audit and authentication-event retention; 24-hour temporary export lifetime; 90-day minimal invitation evidence and post-closure operational-metadata cleanup; source-bound file/preview retention; task-bound AI context; and public-cache invalidation.
- [ ] Define archival triggers and legal/security hold authority/workflow; verify the full schedule against applicable law and selected-provider contracts before release.
- [ ] Specify hybrid break-glass approval: dual approval by default; documented single-operator emergency path only when serious/time-critical and second approver unavailable; define eligible roles, maximum duration, notification exceptions/SLA, independent reviewer/SLA, audit retention, and escalation.
- [ ] Threat-model session theft/fixation, account recovery takeover, role escalation, missing tenant filters, invitation leakage/replay, AI retrieval leakage, object-storage access, secret exposure, denial of service/AI spend, audit tampering, and backup compromise.
- [ ] Define trust boundaries, data classification, severity/likelihood ratings, permission matrix, incident response, and security verification evidence.
- [ ] Finalise per-class retention, archival, deletion, legal hold, backup expiry, and deletion propagation requirements.
- [ ] Define provider data residency, AI retention/training/subprocessor requirements, and cross-boundary transfer review.
- [ ] Implement D-026 export: account/workspace-scoped JSON and applicable CSV, originals and saved artifacts, AI conversation history and relevant settings, manifest/checksums, explicit exclusions, step-up verification, encrypted asynchronous archive, single-use 24-hour download, revocation, and metadata-only audit.
- [ ] Validate legal data-portability obligations and selected-provider export limitations before release.
- [ ] Define backup RPO/RTO, restore frequency, and named residual-risk acceptance authority.
- [ ] Define AI context boundaries, secure provider secrets, member quotas, platform spending caps, and emergency disable.
- [ ] Record Architecture Decision Records; do not assume another project's provider choice.

## Phase 2 — Core application and data foundation (P0) — ACTIVE, Candidate A implementation target

**Architecture decision:** D-028 / ADR-001 approves Cloudflare Pages + Workers, Neon PostgreSQL, and Better Auth as the implementation target, subject to D-027. Implement behind provider adapters. Local and synthetic-data work may proceed; production/member data, paid activation, R2, and deployment remain gated by current provider verification and P0 security/operational evidence.

- [ ] Incrementally modularise app shell and routing.
- [ ] Build an accessible, lightweight animated splash using the actual AECC logo; respect reduced-motion preferences.
- [ ] Implement founder login using the Phase 1-selected authentication provider; no hardcoded credentials or client-only mock login.
- [ ] Implement splash/session-check/login/workspace routing, including session restoration, expiry, sign-out, loading, and error states.
- [ ] Protect private workspace routes and verify unauthenticated access is denied.
- [ ] Define domain types and validation schemas.
- [ ] Define repository interfaces and application use cases.
- [ ] Implement approved persistence adapter(s), versioned schemas, and migrations.
- [ ] Implement transaction boundaries and migration/recovery tests.
- [ ] Add optional local/offline cache only behind an adapter.
- [ ] Implement settings and device-local clock/timezone behaviour.
- [ ] Implement domain activity events and audit-relevant event handling.
- [ ] Implement validated export/import, backup, restore, and recovery.
- [ ] Add unit, integration, migration, and data-integrity tests.

## Phase 3 — Live Workspace (P1)

- [ ] Replace static overview data with real repository queries.
- [ ] Implement daily plan CRUD and completion.
- [ ] Implement study-session lifecycle and timer.
- [ ] Build activity timeline from real events.
- [ ] Add real quick actions.
- [ ] Add real project, research, and opportunity summaries.
- [ ] Add deadline and reminder rules.
- [ ] Add notification centre with read/snooze/dismiss.
- [ ] Add daily summary derived from actual records.
- [ ] Add honest empty/loading/error/success states.

## Phase 4 — Learning operations (P1)

- [ ] Curriculum taxonomy and seven-pillar explorer.
- [ ] Learning paths, topics, objectives, resources, and prerequisites.
- [ ] Daily planner and study tracker history/filters.
- [ ] Practice exercises, attempts, tests, and feedback.
- [ ] Assessments, rubrics, and review records.
- [ ] Learning journal.
- [ ] Evidence records and GitHub references.
- [ ] Challenge progress adapter preserving current automation schema.
- [ ] Separate curriculum, challenge, and project progress.
- [ ] Verify Day 01 completion state only when all required evidence is present.

## Phase 5 — Thinking, communication, and teaching (P1)

- [ ] Eight-stage Thinking Lab records.
- [ ] Technical writing and English practice records.
- [ ] Presentation and speaking practice.
- [ ] Lesson and teaching-plan builder.
- [ ] Slide/handout draft workflow.
- [ ] Assignment and rubric builder.
- [ ] Teaching activity and learner feedback records.

## Phase 6 — Research and engineering management (P1)

- [ ] Research question and paper library.
- [ ] Literature notes with source attribution.
- [ ] Hypothesis, method, experiment, and finding records.
- [ ] Dataset and benchmark registry.
- [ ] Project briefs and repository links.
- [ ] Tasks, milestones, issues, and architecture decisions.
- [ ] Project evidence and release records.

## Phase 7 — Innovation and opportunities (P1)

- [ ] Problem bank with source, context, and validation state.
- [ ] Innovation pipeline and stage-transition criteria.
- [ ] Opportunity records and source URLs.
- [ ] Eligibility and deadline tracking.
- [ ] Application documents checklist.
- [ ] Follow-up reminders and application history.

## Phase 8 — AI Mentor (P1)

- [ ] Define provider-neutral Mentor request/response contracts.
- [ ] Define conversation and message records.
- [ ] Build explicit context picker and tenant-aware retrieval.
- [ ] Add learning and practice workflows.
- [ ] Add code and project assistance workflow.
- [ ] Add research and dataset assistance workflow.
- [ ] Add teaching-preparation workflow.
- [ ] Add source/provenance and uncertainty presentation.
- [ ] Require confirmation for record writes and external actions.
- [ ] Separate conversation history from user-approved memory.
- [ ] Add secure provider settings and privacy disclosure.
- [ ] Add member quotas, platform spending caps, and emergency disable before multi-user AI access.

## Phase 9 — Intelligence and productivity (P2)

- [ ] Universal search and permission-aware indexing.
- [ ] Transparent analytics and metric definitions.
- [ ] AI-generated recommendations, clearly labelled.
- [ ] Knowledge library and file-aware context.
- [ ] Saved views and cross-module summaries.
- [ ] Configurable notifications and reminders.

## Phase 10 — Advanced tools and integrations (P2)

- [ ] File generation and export formats.
- [ ] Voice interface.
- [ ] Narrow-scope agents and tool permissions.
- [ ] Scheduled workflows and external integrations.
- [ ] Browser/computer operations with approval and audit.

## Phase 11 — Invitation-only multi-user pilot (P0 for member launch)

- [ ] Account registration only through valid invitation.
- [ ] Secure sign-in, verification, and account recovery.
- [ ] Invitation generation with unique high-entropy one-time secret.
- [ ] Seven-day default expiry and administrator-customisable expiry.
- [ ] Revocation of unused invitations.
- [ ] Server-side expiry, replay, and redemption enforcement.
- [ ] Atomic, idempotent invitation redemption and workspace provisioning.
- [ ] Fresh isolated workspace and independent 100-day challenge per member.
- [ ] Shared versioned templates separated from member progress.
- [ ] Platform admin console for operational metadata and invitations.
- [ ] Optional member-level GitHub OAuth/App connection and revocation.
- [ ] Member-level AI entitlements, quotas, rate limits, spending caps, and kill switch.
- [ ] Cross-tenant access-denial and data-leakage tests.
- [ ] Export, deletion, retention, and support-access tests.
- [ ] Pilot runbook and member onboarding.

## Phase 12 — Hardening, deployment, and acceptance (P0 release gate)

- [ ] End-to-end tests for founder and member critical journeys.
- [ ] Data integrity, migration, export, restore, and recovery rehearsal.
- [ ] Security and privacy review.
- [ ] Cross-tenant isolation and invitation-abuse review.
- [ ] Accessibility and responsive review.
- [ ] Performance and error-handling review.
- [ ] Monitoring, logging, and incident-response runbook.
- [ ] Documentation and deployment/rollback plan.
- [ ] User acceptance.

## Definition of done

A backlog item is done only when implementation exists, relevant tests pass, the user workflow is verified, data/privacy behaviour is documented, and acceptance is recorded. A visual placeholder, mock record, plan, or generated suggestion is not completion evidence.


## Phase 1 proof-of-fit progress — 1 December 2026

- [x] Run the approved disposable Candidate A Worker + Neon runtime/database connectivity test using synthetic data only.
- [x] Verify the dedicated runtime role is not superuser and does not have BYPASSRLS.
- [x] Verify RLS and FORCE ROW LEVEL SECURITY on the three disposable test tables.
- [x] Run the scoped two-tenant RLS isolation harness: 14/14 checks passed.
- [x] Verify the two synthetic records remain unchanged after the test.
- [ ] Complete verified-session identity propagation design; the test's `app.user_id` custom setting is not an authentication boundary.
- [ ] Test own-tenant writes and broader concurrent/connection-pool reuse.
- [ ] Complete authentication/session and invitation redemption proof.
- [ ] Complete encrypted off-provider backup and restore rehearsal.
- [ ] Complete export/deletion, file-access, quota-exhaustion, and operational-recovery tests.
- [ ] Recheck provider terms, region, privacy/subprocessors, quotas, and billing/overage boundaries.
- [ ] Review Phase 1 exit criteria and record explicit user acceptance before Phase 2.

The completed experiment is documented in `database-proof-of-fit/`. These checkmarks apply only to the specific synthetic proof-of-fit work described there; they do not mark the overall Phase 1 or provider selection complete.


## Phase 1 security-design progress — 2 December 2026

The following design artifacts are documented and cross-referenced; these checkmarks mean the design documents exist, not that the controls are implemented or tested:

- [x] Document verified-session identity and transaction-context propagation in `AECC_IDENTITY_AND_SESSION_PROPAGATION.md`.
- [x] Document provider-neutral tenant-scoped repository, authorized workspace scope, unit-of-work, and special access-path contracts in `AECC_TENANT_SCOPED_REPOSITORY_CONTRACTS.md`.
- [ ] Review and explicitly accept the identity/session and repository-contract designs.
- [ ] Implement and test server-side authentication, authorization, scoped repositories, transaction propagation, and all required negative/concurrency tests after Phase 1 acceptance.

The original Phase 1 checklist contains implementation and proof items carried forward as Phase 2 P0 gates. The user accepted the Phase 1 policy/design baseline and authorised provider-neutral Phase 2 foundation work; live provider-backed capabilities remain gated.


## Phase 1 invitation/provisioning design progress — 2 December 2026

- [x] Document provider-neutral invitation secret handling, lifecycle, authenticated redemption, atomic workspace/membership provisioning, idempotency, concurrency, audit/outbox, failure handling, and acceptance tests in `AECC_INVITATION_REDEMPTION_AND_WORKSPACE_PROVISIONING.md`.
- [x] Approve recipient binding: each invitation is bound to one specific verified email (D-INV-001).
- [x] Approve existing-account eligibility: an authenticated account may redeem only if it has no default personal workspace (D-INV-002).
- [x] Approve seven-day default and maximum invitation lifetime (D-INV-003).
- [x] Approve platform-managed email as preferred delivery and controlled one-time manual link sharing as fallback (D-INV-004).
- [x] Approve layered rate limits by network/IP, device/client signal, invitation, and account; exact thresholds remain subject to abuse testing (D-INV-005).
- [x] Approve up to 90-day retention of minimal idempotency evidence (D-INV-006).
- [x] Approve no-access abandoned sign-ups and cleanup eligibility after 30 days without activity, subject to provider/legal capability (D-INV-007).
- [ ] Review and explicitly accept the invitation/provisioning design as a whole.
- [ ] Verify the selected persistence/authentication/email architecture can satisfy atomicity, uniqueness, verified identity, delivery, and recovery requirements.
- [ ] Implement and test invitation issuance/redemption and workspace provisioning only after Phase 1 acceptance.

## Phase 1 account lifecycle/recovery design progress — 2 December 2026

- [x] Document account states, verified session lifecycle, email changes, recovery, compromise response, suspension, deletion, retention, audit, and required tests in `AECC_ACCOUNT_LIFECYCLE_AND_RECOVERY.md`.
- [x] Approve D-ACC-001: MFA mandatory for platform administrators; encouraged for members; step-up required for sensitive actions.
- [x] Approve D-SESSION-001: member sessions 12-hour idle / 7-day absolute; platform-administrator sessions 30-minute idle / 8-hour absolute; sensitive-action step-up freshness 10 minutes.
- [ ] Verify selected identity-provider enforcement of D-SESSION-001 and test idle expiry, absolute expiry, step-up expiry, rotation, and revocation.
- [x] Approve D-RECOVERY-001: fail closed if all registered recovery channels are lost and the identity provider cannot establish sufficient proof; no support-agent override or invitation-link bypass.
- [ ] Verify identity-provider support for secure recovery and test the fail-closed path, enumeration resistance, rate limits, and any separately approved exceptional review.
- [ ] Verify identity-provider support for session revocation, verified-email claims, recovery, and identity deletion.
- [ ] Review and explicitly accept the account lifecycle/recovery design.
- [ ] Implement and test lifecycle/recovery only after Phase 1 acceptance.

This checkmark records a design artifact only. No real invitation, account, membership, or workspace was created. The Phase 1 policy/design baseline is accepted; invitation implementation and proof remain Phase 2 P0 gates.

## Phase 1 consolidated closure review — 2 December 2026

- [x] Create the consolidated decision/evidence review in `AECC_PHASE_1_CLOSURE_REVIEW.md`.
- [x] Consolidate already-approved invitation, MFA, retention, export, identity-boundary, repository-contract, and break-glass principles without reopening them.
- [x] Obtain explicit user approval of D-SESSION-001 session idle/absolute expiry and 10-minute step-up freshness windows.
- [x] Obtain explicit user approval of D-RECOVERY-001 fail-closed exceptional recovery policy.
- [ ] Finalise legal/security hold governance and operational break-glass parameters.
- [ ] Review authorization matrix, data model, threat model, and repository contracts as one coherent boundary.
- [ ] Revalidate provider terms, regions, privacy, quotas, billing/overage, export/deletion, and recovery capabilities.
- [ ] Complete remaining authentication, own-tenant write, concurrency/pool, invitation, backup/restore, export/deletion, file, quota, and operational proof-of-fit work.
- [ ] Complete explicit Phase 1 exit review and record user acceptance before Phase 2.

This is a consolidated review aid. Phase 1 is closed for policy/design decisions; Phase 2 provider-neutral foundation work is active. Candidate A remains unselected.


## D-SESSION-001 approval update — 2 December 2026

- [x] User approved member interactive sessions: 12-hour idle timeout and 7-day absolute lifetime.
- [x] User approved platform-administrator sessions: 30-minute idle timeout and 8-hour absolute lifetime.
- [x] User approved 10-minute step-up freshness for sensitive actions.
- [ ] Verify provider enforcement and test idle/absolute expiry, step-up expiry, rotation, revocation, and global sign-out.

Policy decision is approved; implementation and provider capability verification remain Phase 2 P0 work.


## D-RECOVERY-001 approval update — 2 December 2026

- [x] User approved fail-closed recovery when all registered channels are lost and the identity provider cannot establish sufficient proof.
- [x] Prohibit support-agent identity overrides based on personal details, workspace knowledge, support messages, or invitation links.
- [ ] Verify provider recovery capabilities and test denial, rate limiting, enumeration resistance, and recovery audit behaviour.

Policy is approved; provider verification and implementation tests remain Phase 2 P0 work.

## Phase 1 policy roundup — 2 December 2026

The user has approved all recommended Phase 1 policy decisions. Treat the following as approved policy baselines, not implementation evidence:

- [x] D-INV-001 through D-INV-007 — invitation, redemption, provisioning and abandoned-sign-up policies.
- [x] D-ACC-001 — MFA and sensitive-action step-up policy.
- [x] D-SESSION-001 — member 12h idle / 7d absolute; administrator 30m idle / 8h absolute; step-up freshness 10m.
- [x] D-RECOVERY-001 — fail-closed exceptional recovery; no support-agent override or invitation bypass.
- [x] D-024/D-025 — account deletion and retention policy baselines.
- [x] D-026 — scoped, encrypted, time-limited member export policy.
- [x] D-021/D-023 — hybrid break-glass principles (dual control by default; constrained audited emergency exception).
- [x] D-027 — free/no-cost-first provider evaluation and explicit approval before any paid/metered commitment.

Remaining Phase 1 P0 work is evidence and operationalisation: legal/security hold governance; exact break-glass roles/duration/notification/reviewer SLAs; authorization/data-model/threat-model reconciliation; current provider capability and legal/privacy review; verified identity propagation; broad tenant isolation and concurrency tests; invitation atomicity; encrypted backup/restore; export/deletion; file access; quota/abuse and operational recovery; cost controls; and explicit Phase 1 exit acceptance.

**Status:** policy baseline approved; Phase 1 is closed for policy/design decisions. Phase 2 provider-neutral foundation work is active; live provider-backed capabilities remain gated by evidence. Candidate A is not selected.


## Phase 1 transition acceptance and Phase 2 carry-forward — 2 December 2026

The user accepted all recommended Phase 1 policy decisions and explicitly directed transition to Phase 2. Phase 1 is closed for policy/design decisions. Do not ask the user to re-approve the accepted policy baseline absent material new evidence.

### Accepted policy decisions

- [x] D-INV-001–007 — invitation and provisioning policy baseline.
- [x] D-ACC-001 — administrator MFA mandatory; member MFA encouraged; step-up for sensitive actions.
- [x] D-SESSION-001 — members 12h idle / 7d absolute; administrators 30m idle / 8h absolute; 10m step-up freshness.
- [x] D-RECOVERY-001 — fail-closed exceptional recovery; no support override or invitation bypass.
- [x] D-024/D-025 — deletion grace, backup, audit, export, invitation and operational metadata retention policy baseline.
- [x] D-026 — scoped, encrypted, authenticated member export policy.
- [x] D-021/D-023 / D-BREAKGLASS-001 — dual approval by default and tightly constrained, audited emergency exception.
- [x] D-HOLD-001 — lawful, narrow, documented, time-bounded, access-restricted holds with independent review.
- [x] D-027 — free/no-cost-first boundary; no paid services or unapproved metered usage.
- [x] Verified-session identity authority and tenant-scoped repository/no-unscoped-fallback principles.

### Phase 2 work authorised now (provider-neutral)

- [ ] Audit and modularise the existing app shell incrementally; preserve public portfolio and 100-day challenge automation.
- [ ] Define domain types, stable identifiers, validation schemas, and lifecycle/status enums from the accepted domain model.
- [ ] Define repository ports, transaction/unit-of-work contracts, and application use cases independent of storage provider.
- [ ] Add unit/contract tests for tenant scope and missing-identity denial at the domain/application boundary.
- [ ] Reconcile the authorization matrix, data model, trust boundaries, and threat model before implementing live private-data routes.

### Mandatory P0 gates before live provider-backed capabilities

- [ ] Revalidate provider terms, free quotas, billing/card/overage behaviour, regions, privacy, export/deletion and recovery. Candidate A is not selected.
- [ ] Prove verified server session → immutable request principal → authorized workspace scope → transaction-local DB identity.
- [ ] Complete own-tenant write tests, cross-tenant negative tests, concurrent/pool-reuse isolation, and authorization coverage.
- [ ] Test atomic invitation redemption/provisioning, recovery, session expiry/step-up/revocation, and fail-closed paths.
- [ ] Complete encrypted off-provider backup/restore, export/deletion propagation, file access, quota exhaustion, and operational recovery evidence.
- [ ] Finalise legal/security-hold and break-glass runbooks, RPO/RTO, cost ceilings, alerts, quotas, and kill switches.
- [ ] Obtain separate explicit approval before provider selection if it creates a production commitment, paid activation, payment method, or billable usage.

**Phase transition does not waive these gates.** No production/member data or live provider-backed authentication/persistence until relevant P0 evidence is reviewed and accepted. No paid service is authorised.
