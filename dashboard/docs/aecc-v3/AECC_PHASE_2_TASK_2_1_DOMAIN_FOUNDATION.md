# AECC Phase 2 — Task 2.1: Current-State Map and Provider-Neutral Domain Foundation

**Date:** 2 December 2026  
**Branch:** `work/aecc-personal-workspace-v3`  
**Phase status:** Phase 2 active — provider-neutral foundation work  
**Task status:** Ready for implementation planning; no application source changed by this document

## 1. Objective

Establish the first stable domain/application boundary for AECC without selecting a backend, database, authentication provider, or hosting provider. Map the existing dashboard to the accepted product/domain concepts, define the initial model and validation responsibilities, and identify the smallest safe incremental refactor.

This task follows the accepted Phase 1 policy baseline. It does not authorise live authentication, remote persistence, member onboarding, production data, provider selection, or paid services.

## 2. Verified current application baseline

The inspected branch currently contains:

- React 19, TypeScript, Vite 8, and React Router 7 in the dashboard package.
- A React entry point in `src/main.tsx` that mounts `App` under `StrictMode` and `BrowserRouter`.
- A large `src/App.tsx` that currently combines route definitions, navigation metadata, page components, public portfolio content, workspace shell, and UI-only state.
- Public portfolio routes for Home, About, Skills, Projects, Research, Achievements, Experience, Learning Journey, and Contact.
- Private workspace navigation for Overview, Curriculum Explorer, Daily Planner, Study Tracker, Practice Lab, Thinking Lab, Communication Lab, Research Laboratory, Projects, Global Problem Bank, Innovation Pipeline, Opportunity Tracker, Assessments, Learning Journal, Evidence & GitHub, Analytics, and Settings.
- A generic `ModulePage` placeholder for most workspace destinations. The Overview currently contains hard-coded presentation content and labels itself a local workspace.
- No configured backend/database/authentication dependency in the inspected `dashboard/package.json`. This is consistent with the architecture's statement that the current baseline has no authoritative workspace backend or durable remote persistence.

These observations describe the inspected GitHub branch, not potentially uncommitted local files. Preserve and reconcile local changes before applying any refactor.

## 3. Product and security invariants

1. Public portfolio and private workspace remain separate experiences and data boundaries.
2. Public content is an explicitly approved projection; private records are never published automatically.
3. Every private record belongs to an account/workspace boundary.
4. Each account receives one default personal workspace at onboarding; the relationship model can support additional workspaces later.
5. Platform roles and workspace roles are separate. Platform Owner does not imply routine access to member private content.
6. Server-side verified session is the source of the request principal. Client-supplied account, role, owner, or workspace IDs are never authorization authority.
7. Workspace-private operations require an active membership and explicit action/resource permission.
8. Deny by default; missing or ambiguous identity/scope means no access.
9. Shared curriculum/challenge templates are versioned platform resources; member enrolments and progress are separate owned records.
10. AI and integrations use only explicit, purpose-bound, time-bound, revocable delegation.
11. Local browser storage may be a cache/offline adapter, not authority for identity, membership, invitations, entitlements, or access control.
12. Keep the free/no-cost-first boundary. No provider selection, paid activation, payment method, automatic upgrade, or unapproved metered usage.

## 4. Initial bounded contexts and candidate aggregates

The following are the starting model from `AECC_ARCHITECTURE.md`; relationships and lifecycle rules must be made explicit before persistence schema work.

| Bounded context | Candidate entities / aggregate roots | Ownership / boundary |
|---|---|---|
| Identity & membership | Account, Membership, Role, Invitation, Verification, Session | Account identity is server-verified; membership grants scoped workspace access |
| Workspace | Workspace, WorkspaceMembership, WorkspaceSettings, WorkspaceProvisioning | Personal workspace is owned by its account; additional workspaces require explicit membership |
| Shared learning | CurriculumVersion, LearningPathTemplate, ChallengeTemplate, Resource | Platform-owned, versioned templates; publishing is controlled |
| Personal learning | CurriculumEnrollment, LearningProgress, PlanItem, StudySession, PracticeAttempt, Assessment, JournalEntry, Evidence | Workspace-owned private records |
| Challenge | ChallengeInstance, ChallengeDay, ChallengeEvidence, VerificationState | Per-account/workspace challenge state; shared template remains separate |
| Research | ResearchQuestion, Paper, LiteratureNote, Hypothesis, Method, Dataset, Experiment, Finding, Citation | Private research workspace records |
| Engineering | Project, RepositoryLink, Task, Milestone, IssueReference, ArchitectureDecision, Release | Private project records; external links do not grant access |
| Innovation | Problem, ValidationEvidence, InnovationStage | Private investigation and validation records |
| Opportunities | Opportunity, Application, Requirement, FollowUp | Private opportunity/application tracking |
| Knowledge | FileAsset, Note, ExternalReference | Workspace-owned; file/object access separately authorised |
| AI | Conversation, Message, ContextSelection, UserMemory, AIUsage, AIEntitlement | Private conversation/memory; scoped delegation and usage controls |
| Platform operations | AuditEvent, Notification, ReminderRule, UsageAggregate | Separate operational/security metadata boundary |
| Publishing | PublicationCandidate, PublicationApproval, PublishedProjection | Explicit approval required before public projection |

Do not turn every row into a database table automatically. First identify aggregate ownership, invariants, lifecycle, and transaction boundaries.

## 5. Proposed implementation boundary

Initial source organisation should follow the target structure already documented in `AECC_ARCHITECTURE.md`:

```text
dashboard/src/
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
  features/
  app/
  shared/
  tests/
```

Start with only the folders and modules needed for the first vertical slice. Do not perform a wholesale App.tsx rewrite.

### First domain slice

Use the Workspace and learning-planning concepts as the initial modelling slice:

- Branded identifiers for AccountId, WorkspaceId, MembershipId, PlanItemId, and StudySessionId.
- Workspace and WorkspaceMembership invariants.
- A small set of explicit status unions rather than arbitrary strings.
- UTC timestamps represented consistently at domain boundaries.
- Runtime validation for untrusted input; TypeScript types alone do not validate network/storage data.
- Repository ports scoped by an explicit trusted execution context, not caller-supplied user IDs.
- A unit-of-work/transaction abstraction so identity context and related writes share one transaction boundary.
- Deterministic tests for valid data, invalid data, missing identity/scope, and cross-workspace access denial.

The domain model must not import React, browser APIs, PostgreSQL/Neon, Cloudflare, or an authentication SDK.

## 6. Decisions deliberately deferred

- Database and hosting provider selection.
- Authentication provider selection and live session implementation.
- Concrete migration/schema tooling.
- Remote file/object storage.
- AI provider and model selection.
- Multi-member collaboration beyond the approved membership model.
- Production deployment and public/private domain configuration.

Candidate A (Cloudflare Worker + Hyperdrive + Neon PostgreSQL) remains a disposable proof-of-fit candidate only. Its 14/14 synthetic database checks are bounded evidence, not provider selection or production-readiness proof.

## 7. Acceptance criteria for Task 2.1

- [ ] Existing public portfolio and workspace routes are mapped and preserved.
- [ ] Domain concepts are mapped to bounded contexts and aggregate ownership.
- [ ] Account/workspace/membership invariants are explicit and testable.
- [ ] Public/private and shared-template/member-progress boundaries are explicit.
- [ ] Initial TypeScript domain types and runtime validation schemas are implemented without provider dependencies.
- [ ] Repository and unit-of-work ports are defined without storage-specific imports.
- [ ] Contract tests cover missing scope, own-workspace access, and cross-workspace denial at the application boundary.
- [ ] Dashboard build and lint pass; no unrelated local work or automation is lost.
- [ ] No live provider-backed capability is enabled as part of this task.

## 8. Immediate next implementation step

Inspect and reconcile the local working tree with this branch baseline. Then implement the first provider-neutral domain slice: identifiers, Workspace, WorkspaceMembership, validation, and focused unit tests. Keep the current UI functional and make changes in small, reviewable commits.
