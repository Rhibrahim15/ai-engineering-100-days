# AECC Multi-User Platform — Product Proposal v1.6

**Status:** Proposed expansion with invitation policy and default lifetime approved. Other platform decisions remain open.  
**Relationship:** Extends AECC Personal Workspace v3.0. The founder's personal workspace remains private and is not the template data for members.

## 1. Vision

Evolve AECC from a single-user personal command centre into a multi-user learning and engineering platform. The platform owner invites colleagues and learners. Each accepted member receives one default, newly provisioned, isolated personal workspace with shared platform capabilities and optional integrations. The account/workspace model may support additional workspaces later; creating them is not part of the initial member onboarding flow.

The platform combines:
- A private personal workspace for every member.
- Shared, curated learning resources and challenge templates.
- An administrator console for invitations and platform operations.
- Optional AI Mentor access with transparent limits and privacy controls.
- Optional GitHub connection for each individual member.

## 2. Approved registration and invitation policy

**AECC membership is invitation-only.** Public self-registration is not enabled for the initial rollout.

The approved invitation model is:
- An administrator creates a unique invitation link from the administrator panel.
- Each link is single-use: one successful redemption only.
- **Default invitation lifetime: 7 days from creation.**
- The administrator may choose a different expiry for an individual invitation.
- The administrator can revoke an unused link before it expires.
- Once successfully redeemed, the link is permanently consumed.
- Expired, revoked, invalid, or already-used links cannot create an account or provision a workspace.
- A recipient who misses the expiry or loses a link must request a newly generated invitation.

The seven-day default is a configurable default, not a hard maximum. The administrator's chosen expiry is stored as an absolute timestamp and displayed in the administrator's local timezone with clear timezone context. Server-side expiry checks use an authoritative server clock.

The link is an enrolment credential, not a login credential, API token, or permanent membership token. After registration, members sign in through their own account authentication method.

The recipient flow:
1. Opens the invitation link.
2. Sees the invitation validity and any applicable restrictions.
3. Creates an account and completes the configured verification.
4. Accepts the terms and privacy notice.
5. Redeems the invitation exactly once.
6. Receives a newly provisioned personal workspace.
7. Completes onboarding and may optionally connect GitHub.

Invitation redemption and workspace provisioning must be atomic and idempotent. Retries must not create duplicate accounts, memberships, or workspaces. The server must enforce expiry, revocation, and one-time use; client-side checks alone are insufficient.

## 3. Invitation and access management

The administrator console should support:
- Create invitation link.
- Apply a seven-day default expiry automatically.
- Allow administrator to set a custom expiry date/time for each invitation.
- Show the exact expiry timestamp and timezone before creation.
- Optionally bind the invitation to a specified email address.
- View status: pending, accepted, expired, revoked.
- Revoke an unused invitation.
- View creation, redemption, expiry, and revocation audit events.
- Copy or share the invitation link.

Security requirements:
- Invitation secrets must be cryptographically random and high entropy.
- Store only a secure hash of redeemable secrets where feasible.
- Never use a permanent administrator API token as an invitation link.
- Do not put secrets or personal data in analytics URLs or logs.
- Rate-limit redemption attempts and protect signup against abuse.
- Enforce one-time redemption and expiry server-side.
- Avoid revealing whether an email address has an account through public error messages.
- Ensure a redeemed link cannot be reused even if the browser retries or a request is replayed.

## 4. Roles and tenancy

Initial role proposal:
- Platform Owner: controls platform configuration, invitations, member administration, shared resources, and operational policies.
- Member: owns and manages their default personal workspace; future additional workspaces require explicit membership and authorization rules.
- Future Mentor/Facilitator: may access only explicitly shared cohort or teaching records, if that product is later approved.

Use tenant-aware authorization on every server operation. A member must never be able to access another member's workspace by changing a URL, ID, or request payload.

The founder's own personal workspace should be treated as a distinct private tenant or owner account. Administrator privileges must not imply invisible access to private member content. Any support access must be explicit, scoped, time-limited, and audited.

## 4.1 Roles and permission boundaries

The canonical permission matrix is `AECC_AUTHORIZATION_MODEL.md` v1.0. Initial platform operations are limited to invitations, account/membership status, shared resources, entitlements, and operational metadata. Platform Owner status does not grant routine access to private member content. Workspace access requires an explicit active WorkspaceMembership. Second approver and independent reviewer are separate capabilities, not unrestricted admin roles. An approver does not gain content access by approving; a reviewer receives incident and audit evidence, not private content by default. AI services receive only member-selected, server-authorised, purpose-bound and revocable context.

## 5. Workspace provisioning

Initial account provisioning creates one default personal workspace and an explicit owner membership. The account-to-workspace relationship is modelled separately so additional workspaces can be supported later without schema redesign. Any future additional workspace must have explicit membership, role, selection, and authorization rules. This decision does not approve shared/team workspaces or multi-owner collaboration.

Every new member receives one default personal workspace. The model may later support additional workspaces for the same account, but the initial pilot does not imply team or multi-owner collaboration.

Every new member receives:
- Empty personal plans, sessions, journal, projects, research, and analytics.
- Shared curriculum and challenge templates, where enabled.
- A new independent 100-day challenge instance.
- Default settings and onboarding preferences.
- Optional AI Mentor entitlement.
- Optional GitHub connection prompt.

Do not copy the founder's study history, notes, reflections, project records, private files, GitHub tokens, AI conversations, or analytics into a member workspace.

Shared templates are published, versioned resources. A member's progress is stored separately from the template. Updating a shared template must not overwrite an individual's completed work or personal customisations.

## 6. GitHub integration

GitHub connection is optional and belongs to each member.

- Prefer GitHub OAuth or GitHub App installation with minimum required permissions.
- Explain the requested permissions and why they are needed.
- Do not ask users to paste personal access tokens into ordinary profile fields.
- Keep credentials encrypted and server-side if a backend is used.
- Support disconnect/revocation and token expiry.
- Read-only repository access should be the default where possible.
- Any write operation requires explicit confirmation and appropriate scope.
- Never expose one member's repository connection to another member.

The platform should remain useful if a member skips GitHub connection.

## 7. AI Mentor access and cost controls

AI Mentor access can be offered as an entitlement, but it must have explicit operating and cost controls.

Possible access models to evaluate:
- Platform-provided shared AI allowance with per-member quotas.
- Tiered access (for example, limited trial and expanded access).
- Member-provided API key, only if the provider and UX support safe BYOK.
- A future sponsored or institutional allowance.

Required controls:
- Per-member rate and usage limits.
- Platform-wide spending caps and emergency disable switch.
- Transparent usage feedback and limits.
- Model/provider availability handling.
- Abuse prevention and request logging that avoids retaining unnecessary prompt content.
- Clear disclosure of what workspace context is transmitted to an AI provider.
- No cross-member retrieval or training on private member records by default.
- No promise of unlimited AI access until funding and cost model are validated.

## 8. Backend and architecture implications

A local-only IndexedDB application cannot securely provide invitations, account registration, remote member workspaces, central entitlement enforcement, or shared AI quotas.

Before launching multi-user access, AECC will need a trusted server-side platform boundary, including:
- Authentication and account lifecycle.
- Tenant-aware authorization.
- Persistent server-side member and invitation records.
- Secure workspace provisioning.
- Secure secret/token handling.
- Audit events and rate limiting.
- Server-mediated AI access if the platform pays for AI.
- Backup, restore, monitoring, and incident response.

IndexedDB may remain useful as a local cache/offline layer, but it cannot be the authority for membership or access control. The persistence architecture for the founder's personal workspace and the future multi-user service must be evaluated together before Phase 1 is locked. A backend/database decision must be made deliberately with threat model, operational cost, deployment, and recovery requirements. No provider is selected by this proposal.

## 9. Data boundaries

Keep these areas separate:
1. Founder private workspace.
2. Each member's private workspace.
3. Shared platform curriculum/templates.
4. Optional cohort/class spaces, only if later approved.
5. Public portfolio publication projection.
6. Platform administration and audit metadata.

Platform administrators should see operational metadata necessary to manage access (account status, invitation history, entitlement, usage totals), not automatically browse private journals, files, conversations, or research notes. The only approved exception is the controlled break-glass process defined in Section 9.1; ordinary administration and support must not expose private content.

## 9.1 Break-glass approval and oversight

The approved approval model is hybrid:
- Two-person control is the default: an initiating administrator requests access and a distinct authorised administrator approves it before private content is exposed, where a second approver is available.
- A single authorised administrator may activate emergency access only when the incident is serious and time-critical and a second approver is unavailable or would cause unacceptable delay. The initiator must record why dual approval was unavailable and why immediate access was necessary.
- The emergency path is not a convenience bypass. It must be flagged as single-operator activation and trigger mandatory independent retrospective review.
- Both paths require a specific incident/ticket reference, purpose, affected member/workspace, requested data categories and actions, least-privilege scope, start time, automatic expiry, and auditable approval/activation events.
- Access must be technically constrained to the approved scope and automatically revoked at expiry. Extensions require a new approval/activation decision; no standing access.
- Member notification is required. Any delay must be exceptional, justified, recorded, limited to the minimum necessary period, and reviewed; notification must follow as soon as the risk that justified delay has passed.
- Audit records must be tamper-evident and include requester, approver (or single-operator reason), incident reference, scope, timestamps, access/actions, expiry/revocation, notification, and review outcome. Audit logs must not unnecessarily duplicate private content.
- A reviewer independent of the initiating administrator must examine every single-operator activation and any flagged exception. Review records findings, scope compliance, notification, remediation, and closure.

The following are still Phase 1 design decisions, not yet fixed: eligible roles and approver eligibility, maximum activation duration, whether a short pending approval window is permitted, exact notification-delay criteria and SLA, reviewer assignment and review SLA, audit retention, and emergency escalation if no independent reviewer exists.

## 10. Rollout strategy

Do not build the multi-user platform before the single-user domain model and core workflows are understood. However, do not lock the architecture into a single-user-only design.

Recommended sequence:
1. Complete product, tenancy, and security decisions.
2. Build and validate the founder's personal workspace domain model and core flows.
3. Evaluate multi-tenant data boundaries and backend requirements before finalising persistence architecture.
4. Build authentication, one-time invitation redemption, tenancy, and workspace provisioning as a distinct platform phase.
5. Add GitHub OAuth and member-level integrations.
6. Add AI Mentor entitlements, quotas, and cost controls.
7. Run cross-tenant isolation and security testing before inviting real users.

## 11. Acceptance criteria for a future pilot

- Administrator can create a unique invitation link with a seven-day default expiry.
- Administrator can override the default expiry for an individual invitation.
- A valid link can be redeemed exactly once.
- Administrator can revoke an unused link.
- Expired, revoked, invalid, or redeemed links are rejected server-side.
- A valid invitation provisions exactly one member account and workspace.
- Repeated redemption requests do not create duplicate records.
- Two test members cannot read or modify each other's records.
- Founder personal records are not copied into member workspaces.
- Shared templates are distinct from member progress.
- GitHub connection is optional, scoped, and individually revocable.
- AI quotas and platform spending caps are enforced server-side.
- Member data export and account deletion policies are defined and tested.
- Security review covers tenant isolation, invitation abuse, account recovery, token storage, and administrator privileges.

## 12. Open decisions

The following remain undecided:
- Are members peers using AECC independently, or will there eventually be cohorts and facilitators?
- Which features are included in the initial member entitlement?
- Will AI be platform-funded, member-funded, or a hybrid?
- Is GitHub read-only integration sufficient for the first release?
- What retention, deletion, and support-access policies should apply?
- Which backend, database, authentication provider, and hosting model meet the requirements and budget?

Do not silently treat these open questions as approved decisions.
