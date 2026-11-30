# AECC Multi-User Platform — Product Proposal v1.0

**Status:** Proposed expansion for product review; not an implementation commitment.  
**Relationship:** Extends AECC Personal Workspace v3.0. The founder's personal workspace remains private and is not the template data for members.

## 1. Vision

Evolve AECC from a single-user personal command centre into a multi-user learning and engineering platform. The platform owner can invite colleagues and learners. Each accepted member receives a newly provisioned, isolated personal workspace with shared platform capabilities and optional integrations.

The platform should combine:
- A private personal workspace for every member.
- Shared, curated learning resources and challenge templates.
- An administrator console for invitations and platform operations.
- Optional AI Mentor access with transparent limits and privacy controls.
- Optional GitHub connection for each individual member.

## 2. Core experience

1. An administrator creates an invitation campaign or individual invitation.
2. AECC generates a secure invitation URL and/or human-readable invitation code.
3. The recipient opens the link, reviews the invitation, and creates an account.
4. The recipient verifies their email or completes the configured identity check.
5. The recipient accepts the terms and privacy notice.
6. AECC provisions a fresh workspace owned by that member.
7. The member chooses onboarding preferences and may connect GitHub.
8. The member starts with a clean challenge and learning plan, or optionally imports their own supported data.

Invitation acceptance must be atomic and idempotent: repeated clicks or retries must not create duplicate accounts, memberships, or workspaces.

## 3. Invitation and access management

The administrator console should support:
- Create invitation.
- Set role and allowed features.
- Set expiry date/time.
- Set maximum uses (single-use by default).
- Optionally restrict to specified email addresses or domains.
- View status: pending, accepted, expired, revoked, exhausted.
- Revoke an unused invitation.
- View basic audit events for creation, redemption, and revocation.
- Resend or copy invitation link.

Security requirements:
- Invitation secrets must be cryptographically random and high entropy.
- Store only a secure hash of redeemable secrets where feasible.
- Never use a permanent administrator API token as an invitation code.
- Do not put secrets or personal data in analytics URLs or logs.
- Rate-limit redemption attempts and protect signup against abuse.
- Bind an invitation to its intended email when configured.
- A redeemed invitation cannot be reused beyond its allowed use count.
- Revocation and expiry must be enforced server-side, not only in the UI.

An invitation is a one-time or limited-use enrolment credential. It is not an API access token and must not grant ongoing administrator privileges.

## 4. Roles and tenancy

Initial role proposal:
- Platform Owner: controls platform configuration, invitations, member administration, shared resources, and operational policies.
- Member: owns and manages their private workspace.
- Future Mentor/Facilitator: may access only explicitly shared cohort or teaching records, if that product is later approved.

Use tenant-aware authorization on every server operation. A member must never be able to access another member's workspace by changing a URL, ID, or request payload.

The founder's own personal workspace should be treated as a distinct private tenant or owner account. Administrator privileges must not imply invisible access to private member content. Any support access must be explicit, scoped, time-limited, and audited.

## 5. Workspace provisioning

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

This proposal materially changes the architecture. A local-only IndexedDB application cannot securely provide invitations, account registration, remote member workspaces, central entitlement enforcement, or shared AI quotas.

Before launching multi-user access, AECC will need a trusted server-side platform boundary, including:
- Authentication and account lifecycle.
- Tenant-aware authorization.
- Persistent server-side member and invitation records.
- Secure workspace provisioning.
- Secure secret/token handling.
- Audit events and rate limiting.
- Server-mediated AI access if the platform pays for AI.
- Backup, restore, monitoring, and incident response.

IndexedDB may remain useful as a local cache/offline layer, but it cannot be the authority for membership or access control. A backend/database decision must be made deliberately with threat model, operational cost, deployment, and recovery requirements. No provider is selected by this proposal.

## 9. Data boundaries

Keep these areas separate:
1. Founder private workspace.
2. Each member's private workspace.
3. Shared platform curriculum/templates.
4. Optional cohort/class spaces, only if later approved.
5. Public portfolio publication projection.
6. Platform administration and audit metadata.

Platform administrators should see operational metadata necessary to manage access (account status, invitation history, entitlement, usage totals), not automatically browse private journals, files, conversations, or research notes.

## 10. Rollout strategy

Do not build the multi-user platform before the single-user domain model and core workflows are understood. However, do not lock the architecture into a single-user-only design.

Recommended sequence:
1. Finish Phase 0 product and security decisions.
2. Build and validate the founder's personal workspace domain model and core flows.
3. Evaluate multi-tenant data boundaries and backend requirements before finalising persistence architecture.
4. Build authentication, tenancy, invitation redemption, and workspace provisioning as a distinct platform phase.
5. Add GitHub OAuth and member-level integrations.
6. Add AI Mentor entitlements, quotas, and cost controls.
7. Run cross-tenant isolation and security testing before inviting real users.

This may change the order and scope of the original roadmap. Phase 1 should not be finalised as IndexedDB-only until this proposal is reviewed.

## 11. Acceptance criteria for a future pilot

- Administrator can create, expire, and revoke invitations.
- A valid invitation provisions exactly one new member workspace.
- Expired, revoked, exhausted, or invalid invitations are rejected server-side.
- Two test members cannot read or modify each other's records.
- Founder personal records are not copied into member workspaces.
- Shared templates are distinct from member progress.
- GitHub connection is optional, scoped, and individually revocable.
- AI quotas and platform spending caps are enforced server-side.
- Member data export and account deletion policies are defined and tested.
- Security review covers tenant isolation, invitation abuse, account recovery, token storage, and administrator privileges.

## 12. Open decisions

The following are not yet decided:
- Is the first rollout invitation-only or open registration with invite codes?
- Are members peers using AECC independently, or will there eventually be cohorts and facilitators?
- Which features are included in the initial member entitlement?
- Will AI be platform-funded, member-funded, or a hybrid?
- Is GitHub read-only integration sufficient for the first release?
- What retention, deletion, and support-access policies should apply?
- Which backend, database, authentication provider, and hosting model meet the requirements and budget?

Do not silently treat these open questions as approved decisions.
