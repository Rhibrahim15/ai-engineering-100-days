# AECC Authorization and Permission Model v1.1

**Status:** Accepted Phase 1 authorization design baseline; implementation and verification remain Phase 2 P0 work. This document is not an implementation claim. Role eligibility, provider-specific enforcement, and remaining break-glass parameters must be operationalised and tested before live private-data capabilities.

## 1. Governing rules

1. Deny by default. Every protected operation must have an explicit allow decision.
2. Authentication proves the caller's identity; it does not grant access to a workspace or record.
3. Workspace access requires an active account, an active WorkspaceMembership, the requested workspace, and permission for the specific action and resource.
4. The server derives the principal from a verified session. Client-supplied account, owner, role, or workspace identifiers are selectors at most, never authority.
5. Platform roles and workspace roles are separate scopes. A platform role never silently becomes a workspace-owner role.
6. The Platform Owner has no routine read access to members' private content.
7. Approver, reviewer, and emergency content-access responsibilities are separate capabilities. Holding one does not imply the others.
8. AI and integrations act only through short-lived, narrowly scoped delegation from an authenticated member.
9. Every consequential administrative, security, sharing, export, deletion, and delegated action is auditable.
10. UI hiding is not enforcement. Authorization is checked server-side at every request, query, file access, retrieval, and tool execution.

## 2. Identity and capability definitions

| Identity / capability | Meaning | Important boundary |
|---|---|---|
| Unauthenticated visitor | No authenticated account session | May access only explicitly public portfolio and public resources |
| Workspace Owner | Account that owns a personal workspace | Full ordinary control of that workspace, subject to platform safety controls |
| Workspace Member | Account with an explicit WorkspaceMembership | Initial release is personal-workspace only; no team collaboration is implied |
| Platform Owner | Trusted platform operator | Manages platform operations and operational metadata, not routine private content |
| Break-glass requester | Platform operator requesting exceptional content access | Must provide incident, purpose, target, data categories, actions, and requested duration |
| Break-glass approver | Distinct authorised operator approving a request | Approval does not itself grant content access or confer general admin rights |
| Emergency single operator | Authorised operator using the exceptional single-person path | Only serious/time-critical incidents when a second approver is unavailable or unsafe to wait for; mandatory independent review |
| Independent reviewer | Person assigned to review a completed emergency activation or flagged exception | Reviews audit evidence and scope compliance; no automatic content access |
| AI Mentor / service identity | Non-human service acting for an authenticated member | No independent workspace ownership; receives only explicit, purpose-bound context and tool permissions |

A person may hold more than one operational capability only if separation-of-duties rules remain effective. The requester must not approve their own dual-control request or perform its independent retrospective review.

## 3. Permission matrix

Legend: **Full** = permitted within the caller's own authorised scope; **Limited** = only the specific operation/metadata stated; **Delegated** = only with explicit member consent and a scoped grant; **No** = denied by default.

| Resource / action | Unauthenticated visitor | Workspace Owner / Member | Platform Owner | Second approver | Independent reviewer | AI/service identity |
|---|---|---|---|---|---|---|
| Public portfolio / published projection: read | Limited | Full | Full | Full | Full | Limited |
| Own private workspace records: read/write | No | Full | No, unless own workspace membership separately authorises it | No, unless own membership separately authorises it | No, unless own membership separately authorises it | Delegated |
| Another member's private records: read/write | No | No | No | No | No | No, unless that member explicitly delegates a scoped context |
| Own account/profile/security settings | No | Full | Own account only | Own account only | Own account only | No |
| Workspace membership and workspace selection | No | Own memberships only | Platform administration only; no implicit membership mutation | No | No | No |
| Invitations: create/revoke/view status | No | No | Limited | No by default | No | No |
| Account status and operational metadata | No | Own account status | Limited | Limited only for approval context | Limited for review context | No |
| Shared curriculum/templates: publish/manage | No | Read; personal progress remains private | Full within platform publishing controls | No | No | Read/delegated only |
| Member progress and challenge records | No | Full in own workspace | No | No | No | Delegated |
| AI usage totals/entitlements | No | Own usage and entitlement | Limited operational totals and entitlement management | Only incident/approval metadata if needed | Only review metadata if needed | Own request accounting only |
| Integration credentials/tokens | No | Manage own connections | No secret plaintext access | No | No | Delegated secret operation; never reveal credential |
| Audit records | No | Own security/activity records where exposed | Limited platform/security metadata; private content excluded | Request/approval audit metadata | Review-relevant audit evidence | Append only for its own attributed events |
| Break-glass request/approval | No | No | Request only if eligible; cannot self-approve | Approve/reject eligible request only | Review after activation | No |
| Export/delete own workspace | No | Full subject to confirmation, retention and legal/operational constraints | No member-content export/delete by ordinary admin action | No | No | Delegated only after member confirmation and narrow scope |

"Platform Owner" does not imply a separate unrestricted superuser. A founder may access their own workspace through an explicit WorkspaceMembership, not because of the platform role.

## 4. Authorization decision procedure

For every protected request, the trusted server must:

1. Validate the session and derive the authenticated principal.
2. Confirm the account is active and the session is not expired or revoked.
3. Resolve the requested resource and its authoritative workspace/owner relationship server-side.
4. Confirm an active WorkspaceMembership for that principal and workspace, where the resource is workspace-private.
5. Resolve the permission required for this exact action and resource class.
6. Check contextual restrictions: resource state, consent, sharing grant, step-up authentication, rate/quota, and any approval requirement.
7. Deny if any required fact is missing, ambiguous, stale, or unavailable.
8. Record a security audit event for denied sensitive operations and all consequential successful operations, without copying private content unnecessarily.

The same rules apply to REST/API endpoints, server actions, background jobs, search, file downloads, exports, AI retrieval, embeddings/vector search, and integration/tool calls. A previously authorised UI page does not authorise a later API call.

## 5. Delegated AI and integration access

- The member explicitly selects which records, files, or collections may be used as context.
- The server validates that every selected item belongs to a workspace the member may access.
- The delegation is purpose-bound, action-bound, time-bound, and revocable.
- Retrieval filters are applied before content reaches the model; filtering generated answers afterward is insufficient.
- Tool calls re-check authorization at execution time, including when a conversation or job resumes later.
- Read access does not imply write, publish, send, delete, or external action permission.
- Consequential writes and external actions require a member confirmation at the point of action unless a separately approved workflow defines a safe bounded exception.
- Service credentials remain server-side. AI/service identities cannot enumerate accounts or workspaces.
- Private member records are not used for cross-member retrieval or model training by default.

## 6. Break-glass permission boundary

Break-glass is a temporary, incident-bound capability grant, not a permanent role.

- Dual-control is the default when a second authorised approver is available.
- The emergency single-operator path is restricted to serious, time-critical incidents where a second approver is unavailable or waiting is unsafe.
- The request/activation names the incident, affected member/workspace, exact data categories, allowed actions, purpose, and expiry.
- Access is constrained to the approved target and operations. No broad workspace browsing or unrestricted database access.
- Automatic expiry revokes the capability. Extension requires a fresh decision and audit trail.
- Member notification is required; a delay must be exceptional, justified, recorded, limited, and reviewed.
- Every single-operator activation receives independent retrospective review.
- Approvers do not gain access merely by approving. Reviewers receive audit evidence, not private content by default.
- Emergency access must be unavailable to unauthenticated users and AI/service identities.

Carried into Phase 2 P0: eligible requester/approver roles, maximum activation duration, step-up authentication requirements, exact notification-delay criteria and SLA, reviewer assignment/SLA, audit retention, and escalation when no independent reviewer is available.

## 7. Data classes and default handling

| Class | Examples | Default access |
|---|---|---|
| Public | Approved portfolio pages and published resources | Public read |
| Platform shared | Versioned curriculum and challenge templates | Authenticated read according to product policy; controlled platform publishing |
| Personal private | Journals, plans, research, projects, conversations, files, progress | Owning workspace members only |
| Sensitive account/security | Recovery data, sessions, credentials, integration tokens | Account owner and narrowly scoped security services; secrets never shown in plaintext to platform operators |
| Operational metadata | Invitation state, account status, entitlement, aggregate usage | Platform operators according to operational permissions |
| Security audit | Authentication, permission denials, admin actions, break-glass events | Restricted security roles; append-only/tamper-evident handling |
| Delegated context | Member-selected records temporarily sent to AI or tools | Only the named service and purpose during the grant; minimise retention |

Data classification does not replace record-level authorization. A public-looking URL or unguessable file key is not a permission.

## Data classification and trust-boundary reference

Use `AECC_DATA_GOVERNANCE_AND_TRUST_BOUNDARIES.md` v1.0 as the canonical definition of C0–C6 data classes, classification inheritance, trust boundaries TB-1 through TB-8, lifecycle controls, and preliminary threat prioritisation. Authorization checks must be applied before every boundary crossing. A delegated AI context retains the highest classification of its source data; a service transfer is not a publication or classification downgrade.

## 8. Required negative tests

- Platform Owner cannot read a member journal by changing a URL, API parameter, database ID, or search query.
- A second approver cannot read private content before or after approval solely by virtue of approving.
- An independent reviewer cannot browse private content through the review console.
- A member cannot access another member's records, files, exports, AI context, or integration credentials.
- An AI service cannot retrieve unselected records or access a different workspace by manipulating context identifiers.
- Revoked membership, expired session, expired delegation, and expired break-glass grants deny subsequent requests.
- A background job re-checks authorization rather than relying on the permissions present when it was queued.
- A public portfolio projection never exposes unapproved private fields.

## 9. Phase 1 acceptance criteria

- Resource classes, ownership, and role scopes are documented.
- Every protected operation maps to an explicit permission.
- Server-side authorization is mandatory across APIs, repositories, files, search, AI and jobs.
- Platform operations remain separate from private member content.
- Break-glass dual-control and emergency single-operator paths are independently testable.
- Audit evidence is sufficient for accountability without unnecessarily duplicating private content.
- Remaining policy parameters are decided before implementation.


## Identity propagation reference

Use [AECC_IDENTITY_AND_SESSION_PROPAGATION.md](./AECC_IDENTITY_AND_SESSION_PROPAGATION.md) v1.0 as the detailed contract for deriving the principal from a verified session and carrying it through workspace authorization and database transactions. The permission model assumes this server-created principal; caller-supplied account/owner/role/workspace values are never authority. The PostgreSQL `app.user_id` setting is only a transaction-local context carrier set by trusted server code after authentication; it is not authentication by itself. Implementation and provider-specific session choices remain pending the Phase 1 decision gate.


## Tenant-scoped repository contract reference

Use [AECC_TENANT_SCOPED_REPOSITORY_CONTRACTS.md](./AECC_TENANT_SCOPED_REPOSITORY_CONTRACTS.md) v1.0 for the provider-neutral request-scope, authorized workspace scope, unit-of-work, tenant-scoped repository, special access-path, and contract-test requirements. Every private repository operation must carry a server-authorized workspace scope; no unscoped fallback is permitted. This is a design proposal, not implemented code.


## Invitation redemption authorization reference

Invitation creation, revocation, and redemption must follow [AECC_INVITATION_REDEMPTION_AND_WORKSPACE_PROVISIONING.md](./AECC_INVITATION_REDEMPTION_AND_WORKSPACE_PROVISIONING.md) v1.0. Redemption requires a separately verified authenticated session; the invitation secret is not a login credential. The trusted server derives the account principal, checks issuer/recipient policy and invitation state, and assigns the workspace owner membership itself. Invitation possession does not grant platform or workspace privileges.


## Phase transition status — 2 December 2026

The user accepted the policy/design baseline and authorised Phase 2 provider-neutral foundation work. The deny-by-default, verified-session principal, explicit workspace membership, least-privilege, delegated-AI, audit, and break-glass boundaries in this document are accepted policy/design requirements. They are not evidence of implemented enforcement. Before live private-data operations, Phase 2 P0 work must bind these requirements to a trusted server identity, repository/transaction boundaries, provider controls, and automated positive/negative tests.
