# AECC Personal Workspace — Architecture v4.7

**Status:** Target architecture and decision framework. Proposed components are not claims of implementation.  
**Primary constraint:** preserve the existing public portfolio and 100-day challenge automation.  
**Product direction:** founder's private workspace first; invitation-only multi-user capability follows on a tenant-aware foundation.

## 1. Verified current-state boundary

The inspected GitHub baseline uses React 19, TypeScript, Vite 8, and React Router 7. The public portfolio and workspace shell/navigation exist; most private workspace destinations are placeholders or generic module pages. The inspected baseline has no workspace backend, database, or durable workspace persistence.

The previously inspected local working tree contains uncommitted dashboard and Day 01 changes plus an untracked `dashboard/src/hooks/useWorkspaceClock.ts`. The dashboard production build passed, and the Day 01 Python unit suite passed four tests. These local changes must be preserved and reconciled; they are not assumed to exist on GitHub main.

Do not interpret proposed architecture below as implemented functionality.

## 2. Architectural principles

- Domain and application logic must not depend on React, browser storage, or a particular database.
- Persistence and external services sit behind explicit ports/adapters.
- Every private record has an owner/workspace boundary.
- Authorization is enforced server-side for every remote operation; hiding UI controls is not authorization.
- Shared templates are immutable/versioned publication inputs; member progress is separately owned.
- Public portfolio content is an explicitly approved projection, never a direct view of private workspace tables.
- Admin operations and audit metadata are separate from private member content.
- AI context is explicitly selected and authorised.
- Prefer incremental migration over wholesale rewrite.

## 3. Logical architecture

```
Web UI / Routes
      |
Feature modules + view models
      |
Application use-cases / commands / queries
      |
Domain model + validation + business rules
      |
Ports: repositories, clock, IDs, files, AI, auth context
      |
Adapters
  |-- approved server-side persistence
  |-- optional local/offline cache (e.g. IndexedDB)
  |-- file/object storage
  |-- AI providers
  |-- GitHub and other integrations
      |
Trusted server boundary
  |-- authentication and account lifecycle
  |-- tenant-aware authorization
  |-- invitation redemption and provisioning
  |-- AI entitlements, quotas, and secrets
  |-- audit, rate limits, monitoring
```

The implementation target is recorded in `AECC_ADR_001_CANDIDATE_A_IMPLEMENTATION_TARGET.md`: Cloudflare Pages + Workers, Neon PostgreSQL, and Better Auth, with R2 excluded pending a separate no-charge/billing review. This target decision does not waive Phase 2 P0 provider validation, security, privacy, backup, recovery, or release gates. Provider-specific code must remain behind adapters; do not let domain/application logic depend on vendor SDK types.

Account lifecycle, verified-session recovery, suspension, deletion, and retention requirements are specified in `AECC_ACCOUNT_LIFECYCLE_AND_RECOVERY.md`. Invitation policy and atomic provisioning requirements are specified in `AECC_INVITATION_REDEMPTION_AND_WORKSPACE_PROVISIONING.md`. These are accepted provider-neutral policy/design baselines, not implementation evidence or provider selections.

## 4. Suggested code organisation

```
dashboard/src/
  app/                 # app shell, router, providers
  features/            # user-facing modules
  domain/
    models/
    events/
    rules/
    validation/
  application/
    use-cases/
    ports/
  infrastructure/
    persistence/
    cache/
    integrations/
    ai/
  shared/
    components/
    hooks/
    utilities/
  tests/

server/                 # location/name decided in implementation design
  auth/
  tenancy/
  invitations/
  workspaces/
  entitlements/
  audit/
  ai/
  integrations/
  tests/
```

This is a target organisation, not a claim about current folders. Keep the first refactor small and evidence-led.

## 5. Tenancy and data boundaries

Treat the following as distinct security and ownership domains:

1. **Founder private workspace:** owned by the founder; never used as member seed data.
2. **Member private workspace:** each account receives one default isolated personal workspace. The model supports additional workspaces for an account later through explicit membership relationships; this does not imply shared/team workspaces or multi-owner collaboration.
3. **Shared platform resources:** versioned curriculum, challenge templates, and approved resources.
4. **Platform administration:** invitation state, account status, entitlements, aggregate usage, and operational metadata.
5. **Audit records:** security-relevant administrative and consequential action events.
6. **Public portfolio projection:** explicitly selected, sanitised, approved content.
7. **Optional cohort/facilitator spaces:** not in initial pilot; require a separate product and access decision.

Every private record and query must be scoped to an authenticated principal and an authorised workspace membership. Never trust a client-supplied owner ID or workspace ID as authority. Resolve the authenticated principal, membership, role, and active workspace on the trusted server boundary. Each account has one default personal workspace; additional workspaces may be added later without changing the ownership model. Multi-owner collaboration is out of scope unless separately approved.

Platform Owner privileges do not grant routine access to private journals, files, research, or conversations. The approved exception is the hybrid break-glass path for serious support/security incidents: dual-control approval by a distinct authorised administrator is the default when available; a single authorised administrator may activate only for a serious, time-critical incident when a second approver is unavailable or unsafe to wait for. Both paths require documented justification, least-privilege scope, automatic expiry, tamper-evident audit events, member notification (with narrowly justified and reviewed delay only), and post-incident review. Every single-operator activation requires independent retrospective review. Exact eligible roles, maximum duration, notification exceptions/SLA, reviewer/SLA, and audit retention are Phase 2 P0 operationalisation and test requirements. Break-glass must never become standing permission or ordinary content browsing.

## 5.1 Authorization and permission model

The canonical Phase 1 role and permission matrix is maintained in `AECC_AUTHORIZATION_MODEL.md` v1.1. Apply deny-by-default, server-derived identity, explicit active workspace membership, resource-level permissions, and contextual checks to every request. Platform roles and workspace roles are separate scopes. The Platform Owner has no routine private-content access. Break-glass is a temporary incident-bound capability grant, not a standing role; approvers and reviewers do not receive content access merely by holding those responsibilities. AI and integration identities operate only through explicit, purpose-bound, revocable delegation.

## 5.2 Data governance and trust boundaries

The canonical classification, trust-boundary, lifecycle, and preliminary risk model is `AECC_DATA_GOVERNANCE_AND_TRUST_BOUNDARIES.md` v1.0. Apply its rules to primary records and all derived copies, including caches, logs, exports, backups, previews, search indexes, embeddings, and AI-provider transfers. Data classification follows source sensitivity unless a documented review justifies a reduction. Publication creates a separate sanitised projection; it never changes the source record's privacy. Provider selection must consider data residency, retention, subprocessors, deletion guarantees, and security controls.

## 6. Domain boundaries and core entities

Expected bounded contexts include:
- Identity and membership: Account, Membership, Role, Invitation, Verification, Session.
- Workspace: Workspace, WorkspaceMembership, WorkspaceSettings, WorkspaceProvisioning. An account has one default personal workspace at onboarding; the account-to-workspace relationship supports additional workspaces later.
- Shared learning: CurriculumVersion, LearningPathTemplate, ChallengeTemplate, Resource.
- Personal learning: CurriculumEnrollment, LearningProgress, PlanItem, StudySession, PracticeAttempt, Assessment, JournalEntry, Evidence.
- Challenge: ChallengeInstance, ChallengeDay, ChallengeEvidence, VerificationState.
- Research: ResearchQuestion, Paper, LiteratureNote, Hypothesis, Method, Dataset, Experiment, Finding, Citation.
- Engineering: Project, RepositoryLink, Task, Milestone, IssueReference, ArchitectureDecision, Release.
- Innovation: Problem, ValidationEvidence, InnovationStage.
- Opportunities: Opportunity, Application, Requirement, FollowUp.
- Knowledge: FileAsset, Note, ExternalReference.
- AI: Conversation, Message, ContextSelection, UserMemory, AIUsage, AIEntitlement.
- Platform operations: AuditEvent, Notification, ReminderRule, UsageAggregate.
- Publishing: PublicationCandidate, PublicationApproval, PublishedProjection.

This list is a modelling starting point, not a final schema. Define relationships and lifecycle constraints as the first Phase 2 provider-neutral domain-model task.

## 7. Persistence strategy and decision gate

Do not lock the system to IndexedDB-only persistence.

Evaluate a coherent model for:
- Authoritative server-side identity, membership, invitations, and authorization.
- Authoritative private workspace records and shared template versions.
- Optional local cache/offline capability.
- File/object storage and lifecycle.
- Cross-device access and sync expectations.
- Export, deletion, backup, restore, and migration.
- Local development and deployment operations.

IndexedDB may be used as a cache/offline adapter or a limited local capability. It must not be the authority for invitation validity, account identity, member entitlements, or cross-member access control.

Before selecting a provider, compare viable options using:
- Tenant isolation and authorization primitives.
- Authentication and account recovery.
- Data model fit and transaction semantics.
- Security controls, encryption, secrets, and audit.
- Backup, restore, export, and portability.
- Operational complexity and maintainability.
- Free-tier limits, expected cost, and scaling risks.
- Zero-cost-first suitability: free-tier sustainability, quota ceilings, inactivity policies, payment-card requirements, overage/auto-upgrade behaviour, and whether the service can be safely disabled before charges accrue.
- Affordability and cost governance: no paid activation without explicit user approval; budget caps, per-member quotas, alerts, rate limits, and kill switches for metered services.
- Deployment fit and environment support.

Provider selection is resolved by D-028 and ADR-001: Candidate A (Cloudflare Pages + Workers, Neon PostgreSQL, Better Auth) is AECC's approved implementation target. The decision is not production-readiness approval. R2 remains optional and excluded until its billing activation, card requirement, overage behaviour, and hard no-charge boundary are verified. Revalidate current provider terms, quotas, regions, subprocessors, privacy, export/deletion, backup/restore and billing behaviour before creating or enabling each resource. No paid plan, payment method, automatic upgrade, billable overage, production data, or production deployment is authorised without separate explicit approval. Maintain provider-neutral domain/application contracts and isolate vendor-specific behaviour behind adapters.

## 8. Invitation and workspace provisioning boundary

Invitation links are enrolment credentials only. They are not login credentials, API tokens, or enduring membership credentials.

Required server-side behaviour:
- Generate a unique, high-entropy, single-use secret.
- Store a secure verifier/hash rather than a redeemable plaintext secret where feasible.
- Apply a seven-day default expiry; allow administrator-selected expiry per invitation.
- Allow revocation of unused invitations.
- Check expiry, revocation, and prior redemption using an authoritative server clock.
- Atomically consume a valid invitation and provision exactly one account membership/workspace.
- Make retries idempotent; reject replay and duplicate provisioning.
- Rate-limit attempts and avoid account-enumeration leaks.
- Record creation, redemption, expiry, revocation, and provisioning audit events.

The browser may display invitation state but is never the enforcement authority.

## 9. Shared templates versus member progress

Shared curriculum and challenge templates are versioned platform resources. Each member has separate enrollment/progress records referencing a specific template version. Updating a template must not overwrite a member's history, completion evidence, or personal customisations.

Every provisioned member receives a new independent challenge instance. Founder progress, private notes, projects, files, GitHub credentials, conversations, and analytics are never copied to members.

## 10. Domain event model

Record meaningful successful operations, for example:
- PlanItemCreated / Updated / Completed
- StudySessionStarted / Paused / Resumed / Completed
- LearningEvidenceAdded
- ChallengeDayVerified
- ProjectStatusChanged
- ResearchFindingRecorded
- InvitationCreated / Redeemed / Revoked / Expired
- WorkspaceProvisioned
- MemberEntitlementChanged
- ReminderTriggered / Dismissed
- PortfolioItemApproved / Revoked

Events are generated by successful domain operations, not inferred from page views. Persisted domain records remain the source of truth; an activity log is an auditable trail, not a premature event-sourcing mandate.

## 11. AI and integration boundaries

- Keep provider credentials and privileged operations server-side.
- Explicitly select and authorise context for each AI request.
- Enforce tenant scope during retrieval, not merely after generation.
- Separate retrieval from generation and preserve source provenance.
- Treat model output as untrusted suggestions.
- Require confirmation for writes, publishing, external messages, destructive actions, and consequential tool execution.
- Keep conversation history separate from user-approved long-term memory.
- Apply per-member rate/usage limits and platform spending caps.
- Provide a platform emergency disable control.
- Disclose what context is transmitted to each AI provider.
- Do not use private member records for cross-member retrieval or training by default.

## 12. GitHub integration boundary

GitHub connection is optional and belongs to an individual member. Prefer OAuth or GitHub App installation with minimum permissions. Read-only access is the default where possible. Store credentials securely on the trusted server side, support revocation/disconnection, and require explicit confirmation for write operations. One member's credentials and repository access must never be visible to another.

## 13. Public portfolio boundary

The public portfolio consumes only an approved, sanitised publication projection. Publishing requires preview and explicit approval. Revocation removes an item from the public projection. Private workspace records, notes, files, reminders, conversations, and personal analytics are never public by default.

## 14. Security, privacy, and resilience

- Server-side authorization on every member-scoped read and write.
- Validate imported data and external responses.
- Escape rendered user content; avoid unsafe HTML rendering.
- No secrets in source control or client bundles.
- Rate-limit authentication, invitation redemption, and expensive AI operations.
- Minimise AI context transmission and retain only necessary operational metadata.
- Define retention, deletion, export, backup, restore, and incident-response procedures.
- Test migration rollback/recovery and cross-tenant isolation.
- Document local-device privacy limitations; local-first is not equivalent to protection on a compromised device.
- Make consequential administrator/support access visible and auditable.

## 15. Architecture decision record requirements

For each major decision, record:
- Problem and constraints.
- Options considered.
- Chosen approach and rationale, or explicit deferral.
- Security/privacy implications.
- Cost and operational implications.
- Migration and rollback plan.
- Tests and acceptance criteria.
- Decision owner and date.

The architecture should be multi-tenant aware from the beginning while delivering the founder's personal workspace first. Do not prematurely implement the entire distributed platform before the domain and workflow requirements are understood.


## 10. Threat model and break-glass control requirements

The following threats are in scope for Phase 1 design. These are requirements and test targets, not claims that controls are implemented.

| Threat / abuse case | Required control | Verification evidence |
|---|---|---|
| Member changes workspace or record identifiers | Server derives actor identity from authenticated session and checks active membership plus resource-level permission on every operation | Cross-tenant read/write/delete/export denial tests |
| Missing tenant predicate in a repository query | Tenant-scoped repository interfaces; fail closed when workspace context is absent; prohibit unscoped private-data queries in application paths | Repository contract tests and query review |
| Privilege escalation through role or membership mutation | Only authorised server-side use cases may change roles/memberships; enforce separation of duties and audit consequential changes | Role matrix tests and negative API tests |
| Session theft, fixation, or stale sessions | Secure cookie/session configuration, rotation where supported, expiry, revocation, CSRF protections where applicable, re-authentication for sensitive actions | Session lifecycle and security tests |
| Account recovery takeover | Verified recovery channels, single-use expiring recovery tokens, rate limits, user notifications, session revocation after recovery | Recovery abuse and replay tests |
| Invitation guessing, leakage, replay, or concurrent redemption | High-entropy secrets, hashed storage, rate limits, server-side expiry/revocation, atomic single-use redemption and idempotent provisioning | Entropy/storage inspection, replay and concurrency tests |
| Administrator browses private member content | Operational admin interfaces expose metadata only; content access denied by default | Admin negative-access tests |
| Break-glass abused, over-scoped, or left active | Hybrid dual-control by default; documented single-operator emergency exception; incident binding; least privilege; automatic expiry; tamper-evident audit; member notification; independent retrospective review | Approval-path, scope, expiry, audit-integrity, notification and review tests |
| AI retrieval crosses workspace boundary | Authorize context before retrieval and again before tool/action execution; tenant-filter vector and document stores; no cross-member private retrieval/training by default | Adversarial retrieval and tool authorization tests |
| File/object URL shared across tenants | Short-lived scoped access, server authorization before issuance, non-guessable object keys, malware/type/size validation | Cross-tenant object access and upload validation tests |
| Secrets exposed in browser, logs, analytics, or errors | Provider secrets server-side; redaction; least-privilege tokens; rotation and revocation | Secret scanning and log-redaction tests |
| Data loss, corruption, ransomware, or malicious import | Versioned backups, isolated backup credentials, tested restore, validated import, retention and deletion policy | Restore drills, import fuzz/negative tests |
| Abuse, denial of service, or unexpected AI spend | Per-account/workspace rate limits, quotas, global spend caps, alerts, kill switch, abuse monitoring | Load, quota-boundary and kill-switch tests |
| Audit log tampering or sensitive-data overcollection | Append-only/tamper-evident audit design, restricted audit access, integrity checks, data minimisation and retention policy | Tamper detection and audit access tests |

### 10.1 Break-glass state machine

`requested → approved → active → expired/revoked → reviewed`

The emergency single-operator route is `requested → emergency-activated → active → expired/revoked → independent-review`. It must record why a second approver was unavailable and why delay was unsafe. Failed, rejected, expired-pending, and cancelled requests must also be auditable. No request may expose content before the required approval path is satisfied.

### 10.2 Threat-model design work still open

Phase 1 must assign severity/likelihood, identify trust boundaries and data classifications, define the role/permission matrix, specify session and recovery controls, model account/workspace lifecycle abuse, set incident response and notification SLAs, choose audit retention/integrity mechanism, define backup threat separation, and evaluate provider controls. Exact break-glass duration, role eligibility, notification exceptions, reviewer SLA, and retention must be decided before implementation.


## 16. Identity and session propagation design

The detailed Phase 1 identity/session contract is maintained in [AECC_IDENTITY_AND_SESSION_PROPAGATION.md](./AECC_IDENTITY_AND_SESSION_PROPAGATION.md) v1.0. It defines the verified-session-to-server-principal flow, workspace authorization sequence, transaction-local database context, background-job delegation, failure behaviour, and required tests. The design is a proposal, not an implementation claim. In particular, PostgreSQL `app.user_id` is only a trusted-server-set transaction context carrier; it is not an independent authentication boundary. Provider selection and Phase 1 acceptance remain open.


## 17. Tenant-scoped repository contracts

The provider-neutral repository and unit-of-work boundary is specified in [AECC_TENANT_SCOPED_REPOSITORY_CONTRACTS.md](./AECC_TENANT_SCOPED_REPOSITORY_CONTRACTS.md) v1.0. Private repositories require an authorized workspace scope and transaction-bound unit of work; public projections, shared templates, operational metadata, audit, and delegated context use distinct access boundaries. This is design guidance, not implemented functionality.


## 18. Invitation redemption and atomic provisioning contract

The provider-neutral enrolment lifecycle, single-use invitation state machine, authenticated redemption flow, atomic account/default-workspace/owner-membership provisioning, idempotency, concurrency, audit/outbox, failure behaviour, and acceptance tests are specified in [AECC_INVITATION_REDEMPTION_AND_WORKSPACE_PROVISIONING.md](./AECC_INVITATION_REDEMPTION_AND_WORKSPACE_PROVISIONING.md) v1.0. The contract preserves invitation-only enrolment and does not select an authentication or persistence provider. Implementation remains blocked on Phase 1 policy and decision gates.


## Phase transition status — 2 December 2026

The user accepted the Phase 1 policy/design baseline and authorised Phase 2 provider-neutral foundation work. The next implementation sequence is domain types and validation, repository/transaction ports, application use cases, and contract tests. Provider selection, live authentication, authoritative remote persistence, member onboarding, and production/member data remain gated by Phase 2 P0 evidence. Candidate A remains unselected; D-027 free/no-cost-first constraints remain binding.
