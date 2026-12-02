# AECC Personal Workspace — Data Model Baseline v4.3

**Status:** Conceptual model for Phase 1 review; no database or persistence implementation is implied.  
**Important:** this model must be finalised with the tenant-aware architecture before implementation.

## Shared conventions

- Every persisted entity has a stable ID, createdAt, updatedAt, and schemaVersion where applicable.
- Timestamps are stored as unambiguous instants (ISO 8601 UTC); display uses the user's configured/device-local timezone.
- User-authored, imported, externally sourced, and AI-generated content carry provenance.
- Status values are explicit enums with documented transitions.
- Relationships use IDs; avoid copying mutable records across modules.
- Deletion, archival, retention, and export semantics must be defined before implementation.
- Every private workspace record is owned by a workspace and must be scoped through an authenticated account's active WorkspaceMembership.
- Each account receives one default personal workspace at onboarding. The data model supports additional workspaces through explicit membership rows; additional workspace creation is a later capability, not a Phase 2 requirement.
- A workspace has an explicit owner account and membership records. The initial personal-workspace model does not imply multi-owner/team collaboration.
- Never trust a client-supplied ownerId or workspaceId as authorization.

## Platform and tenancy entities

| Domain | Entities | Key relationships |
|---|---|---|
| Identity | Account, AccountVerification, AuthSession, RecoveryRequest | Account owns memberships |
| Membership | Membership, Role, Permission | Membership joins an account to a workspace or platform scope; role is scoped to that relationship |
| Workspace | Workspace, WorkspaceMembership, WorkspaceSettings, WorkspaceProvisioning | Each account receives one default personal workspace; the membership relation supports optional additional workspaces later. Workspace is the security boundary for personal records |
| Invitations | Invitation, InvitationRedemption | Invitation created by admin; one successful redemption |
| Shared resources | CurriculumTemplate, CurriculumVersion, ChallengeTemplate, ResourceVersion | Versioned shared content; no member progress stored here |
| Administration | AdminOperation, Entitlement, UsageAggregate | Operational metadata only |
| Audit | AuditEvent | Actor, action, target, timestamp, outcome |
| Public publishing | PublicationCandidate, PublicationApproval, PublishedProjection | Explicitly approved sanitised projection |

## Proposed personal workspace entities

| Domain | Entities | Key relationships |
|---|---|---|
| Profile/settings | WorkspaceProfile, Preference, ReminderRule | Owned by a workspace |
| Curriculum | Pillar, Subject, LearningPath, CurriculumItem, LearningEvidence, CurriculumEnrollment | Enrollment references a shared curriculum version |
| Planning | Plan, PlanItem | PlanItem may reference curriculum/project/opportunity |
| Study | StudySession, SessionNote | Session may reference plan item and curriculum item |
| Practice | Exercise, PracticeAttempt, Feedback | Attempt references exercise |
| Assessment | Assessment, Rubric, AssessmentSubmission, Review | Submission references assessment |
| Journal | JournalEntry | Optional links to sessions, projects, research |
| Thinking | ProblemStatement, ReasoningRecord, DecisionRecord | Uses AECC eight-stage method |
| Communication | WritingPractice, Presentation, LessonPlan, Assignment, TeachingRecord | Lesson workflow links materials and assessment |
| Research | ResearchQuestion, Paper, LiteratureNote, Hypothesis, Experiment, Dataset, Finding | Findings link to experiment and sources |
| Projects | Project, Task, Milestone, Issue, ArchitectureDecision, Release, Evidence | Tasks and milestones belong to project |
| Innovation | ProblemRecord, InnovationCase, Prototype, Validation | Innovation case traces to problem evidence |
| Opportunities | Opportunity, Application, ApplicationDocument, FollowUp | Application references opportunity |
| Knowledge | KnowledgeAsset, FileReference, ExternalLink, Collection | Asset may link to domain records |
| Mentor | Conversation, Message, ContextSelection, MemoryItem, MentorAction | Context selection records what was shared |
| Notifications | Notification, ReminderRule, NotificationPreference | Notification links to triggering event |
| Activity | ActivityEvent | References source entity and action |
| Challenge | ChallengeInstance, ChallengeDay, ChallengeEvidence | Each member has an independent instance |
| Integrations | IntegrationConnection, CredentialReference, PermissionGrant | Scoped to one account/workspace |
| AI usage | AIEntitlement, AIUsageRecord | Member-level quota and usage; platform aggregate separately |

## Authorization model reference

The canonical role, resource-class, and action matrix is defined in `AECC_AUTHORIZATION_MODEL.md` v1.1. Keep platform roles separate from WorkspaceMembership roles. A platform role does not imply workspace membership or private-content permission. Break-glass access is represented as an expiring, incident-bound grant with separate requester, approver (when applicable), and reviewer references; it must not be represented as a permanent administrator role. AI/service access is represented as a scoped delegation from an authenticated member, not as independent workspace membership.

## Data governance reference

The canonical data classes, inheritance rules, trust boundaries, lifecycle requirements, and preliminary threat ratings are defined in `AECC_DATA_GOVERNANCE_AND_TRUST_BOUNDARIES.md` v1.0. Classification applies to derived content (including embeddings, indexes, summaries, previews, caches, exports, logs, and backups). Every entity and derived artifact must retain ownership, provenance, classification, and retention/deletion semantics where applicable. Publication is a separate sanitised projection with explicit approval and revocation.

## Ownership and access rules

- Private workspace entities must carry workspace ownership, directly or through an unambiguous parent relation.
- Every remote query and mutation must derive the authorized workspace from the authenticated server-side principal and a validated WorkspaceMembership; never accept a workspace ID from the client without checking membership and permission.
- Platform admin records do not grant access to private workspace content.
- Shared templates are read-only/versioned platform resources; personal progress and customisations belong to the member workspace.
- Founder workspace data is never copied into member workspaces.
- Integration credentials are never shared between members.
- Audit events record consequential administrative and security actions without unnecessarily copying private content.
- Public portfolio data is a separate projection built only from approved publication records.

## Important distinctions

- PlanItem is intended work; StudySession is actual work.
- CurriculumItem completion is not a challenge-day completion.
- Each member's ChallengeInstance is independent and references a shared ChallengeTemplate version.
- Project status is not a learning progress metric.
- AI-generated drafts are not verified evidence.
- A repository URL is not proof that a task passed tests.
- Opportunity deadline and follow-up dates are distinct.
- Conversation history is not automatically long-term memory.
- Portfolio publication is a separate approval record, not a boolean on arbitrary private data.
- Invitation redemption is not authentication; a redeemed invitation cannot be reused as a login credential.

## Status examples (to be finalised per domain)

- Invitation: pending, redeemed, expired, revoked.
- Membership: invited, active, suspended, revoked.
- Learning evidence: draft, submitted, verified, needs_revision.
- Plan item: planned, in_progress, completed, skipped.
- Study session: active, paused, completed, abandoned.
- Research item: proposed, active, analysed, published, archived.
- Opportunity: discovered, researching, eligible, preparing, submitted, interviewing, awarded, declined, expired, archived.
- Publication: private, pending_review, approved, revoked.

These are proposed workspace vocabularies. Existing challenge automation states must remain compatible until an explicit migration is designed.

## Derived data

Analytics, streaks, totals, summaries, and timelines should be computed from authoritative records or reproducible materialised views. Any cache must be rebuildable. Never persist a manually typed aggregate as an independently verified fact. AI usage aggregates must not expose private prompt content to platform administrators by default.

## Migration requirements

- Numbered, deterministic migrations.
- Backup before destructive transformations.
- Validation after each migration.
- Import preview and conflict handling.
- Tests for every supported schema version.
- No silent dropping of unknown fields during import/export.
- Explicit owner/workspace assignment for legacy single-user records.
- Create exactly one default personal workspace and owner membership for each account during initial provisioning; additional workspace membership must be explicit and separately authorized.
- Tenant migration must be tested for cross-workspace leakage and orphaned records.


## Tenant-scoped repository contract reference

The provider-neutral contract for server-created principals, authorized workspace scopes, scoped units of work, private repository methods, and access paths (search, files, AI, jobs, export) is defined in [AECC_TENANT_SCOPED_REPOSITORY_CONTRACTS.md](./AECC_TENANT_SCOPED_REPOSITORY_CONTRACTS.md) v1.0. This remains a Phase 1 design proposal; it does not imply persistence implementation.


## Invitation redemption and provisioning reference

Use [AECC_INVITATION_REDEMPTION_AND_WORKSPACE_PROVISIONING.md](./AECC_INVITATION_REDEMPTION_AND_WORKSPACE_PROVISIONING.md) v1.0 for invitation secret handling, lifecycle, atomic redemption, idempotent default-workspace provisioning, membership creation, and failure/concurrency tests. Invitation redemption is enrolment, not authentication. A provisioned account receives one default personal workspace and an explicit owner membership; shared templates and member progress remain separate.
