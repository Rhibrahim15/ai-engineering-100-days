# AECC Invitation Redemption and Workspace Provisioning v1.0

**Status:** Phase 1 provider-neutral security design proposal. This document is not an implementation claim and does not select an authentication provider, database, transaction engine, or hosting platform.

**Purpose:** define how an invited person becomes an authenticated account with exactly one default personal workspace and an active owner membership, without allowing invitation replay, concurrent double redemption, cross-account binding, or partially provisioned membership state.

## 1. Governing invariants

1. Invitation links are enrolment credentials only. They are not login credentials, API tokens, session tokens, or enduring membership credentials.
2. Authentication is completed through the selected authentication system. Possession of an invitation does not authenticate a user.
3. The server validates invitation state, expiry, revocation, intended recipient policy, and authenticated account identity.
4. A successful redemption consumes the invitation exactly once and creates or confirms one account-to-workspace relationship.
5. Each account receives exactly one default personal workspace at initial provisioning. The initial release does not create team/shared workspaces or multi-owner collaboration.
6. The new workspace is empty and isolated. Founder data, another member's data, private files, conversations, GitHub credentials, analytics, and progress are never copied.
7. Redemption, membership creation, default workspace creation, and provisioning audit evidence are committed atomically within the authoritative datastore transaction.
8. Retries by the same authenticated account with the same idempotency key return the original successful result without creating duplicates. A different account cannot reuse a redeemed invitation.
9. Missing, stale, ambiguous, or unavailable facts fail closed.
10. No member registration is available outside a valid invitation during the invitation-only pilot.

## 2. Actors and trust boundaries

| Actor | Responsibility | Must not be trusted to |
|---|---|---|
| Platform invitation issuer | Authorised operator creates, revokes, and inspects invitation metadata | Read or retrieve a stored raw invitation secret after issuance |
| Invitee | Receives the invitation and completes sign-up/sign-in | Supply authoritative account, role, workspace, or membership IDs |
| Authentication provider | Verifies identity and establishes an authenticated session | Decide AECC workspace membership or consume AECC invitations |
| Trusted AECC server | Validates session and invitation, authorizes redemption, provisions workspace | Accept browser-supplied ownership/role as authority |
| Authoritative persistence adapter | Atomically enforces invitation and provisioning invariants | Permit unscoped application writes or duplicate provisioning |
| Audit/outbox processor | Delivers notifications and post-commit side effects | Change committed membership or workspace ownership |

The browser is an untrusted presentation surface. It may carry the invitation secret during the enrolment flow, but must not decide whether the invitation is valid or redeemed.

## 3. Invitation record and secret handling

Conceptual invitation fields:

| Field | Purpose |
|---|---|
| invitationId | Stable internal identifier |
| secretVerifier | One-way verifier/hash of a high-entropy secret; never the raw secret |
| status | pending, redeemed, expired, or revoked |
| createdAt / expiresAt | Authoritative UTC instants |
| createdByAccountId | Authenticated issuer identity |
| intendedRecipient | Optional recipient binding, according to the policy decision in Section 11 |
| redeemedAt | Set once on successful commit |
| redeemedByAccountId | Authenticated account that consumed the invitation |
| redemptionIdempotencyKeyHash | Safe reference to the successful redemption attempt, where retained |
| workspaceId / membershipId | Resulting provisioned resources, if redeemed |
| revokedAt / revokedByAccountId | Revocation evidence |
| metadata | Non-sensitive issuance context and audit correlation |

Secret requirements:

- Generate a cryptographically secure, unpredictable, high-entropy random secret. The final byte length/encoding is a Phase 1 decision, but it must resist online guessing and be rate-limited.
- Store only a one-way verifier. Use a keyed verifier/HMAC or a password-hashing approach appropriate to a uniformly random high-entropy token; keep any server pepper/key outside source control and rotate it under an explicit key-management plan.
- Display the raw link only at issuance. Do not provide a later “reveal invitation” operation.
- Do not put email addresses, account IDs, workspace IDs, roles, or other personal data in the URL.
- Redact the secret from application logs, analytics, traces, error reports, referrer headers, and support tooling. Set restrictive referrer policy and avoid third-party scripts on redemption pages.
- Do not store the raw secret in localStorage, IndexedDB, cookies, or long-lived browser state. Clear it from the client flow after validation/redemption.
- Store only minimal invitation evidence under the retention schedule in the data-governance document.

The current architecture specifies a seven-day default expiry, administrator-customisable expiry per invitation, revocation of unused invitations, authoritative server-side expiry/revocation checks, rate limiting, and audit events. Any custom expiry must be bounded by a policy maximum decided before implementation.

## 4. Invitation lifecycle

`created → pending → redeemed`

Alternative terminal transitions:

- `pending → expired` when authoritative server time is at or beyond expiresAt.
- `pending → revoked` when an authorised issuer revokes it.
- `redeemed`, `expired`, and `revoked` are terminal for redemption. No reactivation or secret reuse.

Rules:

- The server computes expiry using its authoritative clock; never trust client time.
- Expiry is evaluated at redemption commit, not only when the invitation page is first opened.
- Revocation and redemption race through the same authoritative record/locking or compare-and-set mechanism. Exactly one terminal transition may win.
- A preview/validation request is read-only and does not reserve or consume the invitation.
- The UI must not reveal whether an arbitrary email/account exists. Responses should avoid account enumeration.
- Reissuing an invitation creates a new invitation and new secret; it never resets or reuses a previous token.

## 5. End-to-end enrolment flow

1. **Issue:** an authorised platform operator requests an invitation. The server verifies issuer permission, applies expiry policy, generates the secret, stores its verifier and metadata, and returns the raw link once.
2. **Deliver:** the operator shares the link through the approved channel. Delivery is outside the database transaction; delivery status is operational metadata and does not make the link valid.
3. **Open:** the invitee opens the link over HTTPS. The server validates the secret verifier and current status without consuming it. The page shows only safe, minimal information.
4. **Authenticate:** the invitee signs up or signs in through the selected authentication provider. Email/identity verification requirements are determined by the authentication policy. The provider establishes a session; the trusted AECC server validates it and derives a server-created RequestPrincipal.
5. **Review:** the server rechecks the invitation, expiry, revocation, and any recipient-binding policy using the authenticated principal. It must not trust a client-supplied account ID.
6. **Redeem:** the client submits the invitation secret and an idempotency key over a protected request. The server verifies the session and anti-CSRF controls, then enters the atomic redemption operation.
7. **Provision:** within the transaction, the server consumes the invitation and creates or confirms the account record, default personal workspace, owner membership, provisioning record, and audit/outbox events.
8. **Commit:** all authoritative changes commit together. If any required operation fails, the transaction rolls back and the invitation remains pending unless an explicit terminal expiry/revocation transition occurred.
9. **Establish workspace session:** after commit, the server returns the safe workspace entry result. The client does not select or assign its own workspace owner/role.
10. **Notify:** post-commit outbox processing sends the configured confirmation/notification. Delivery retries do not repeat provisioning.

A successful authentication-provider account creation may precede AECC redemption. If the invitation is invalid or loses a concurrent race, the authenticated account remains unprovisioned and has no private workspace access; it must not be silently granted membership. Account cleanup/abandoned-signup policy is a separate lifecycle decision.

## 6. Atomic redemption and provisioning transaction

The selected datastore must support an equivalent atomic transaction or conditional-write design. The conceptual sequence is:

```text
BEGIN

1. Load invitation by secret verifier under a lock or atomic conditional update.
2. Confirm status = pending.
3. Confirm expiresAt > authoritative_now.
4. Confirm not revoked and recipient policy matches authenticated principal.
5. Resolve the authenticated account using the verified provider subject.
6. Enforce uniqueness: one successful redemption per invitation.
7. Enforce one default personal workspace per account.
8. Create or confirm the account record.
9. Create exactly one default personal workspace.
10. Create the active owner WorkspaceMembership.
11. Mark invitation redeemed and bind it to the account/workspace/membership.
12. Create WorkspaceProvisioning completion record.
13. Append audit event and transactional outbox event.
14. Persist idempotency result.

COMMIT
```

Important implementation constraints:

- Lock or atomically claim the invitation row before checking and changing its state. A read-then-write sequence without concurrency control is unsafe.
- Use database uniqueness constraints or equivalent authoritative conditional writes for invitation redemption, default workspace ownership, and owner membership.
- Workspace, membership, invitation state, provisioning record, audit event, and outbox event must not be partially committed.
- The account identifier comes from the verified server-side authentication mapping, never from the request body.
- Workspace owner and membership role are assigned by the provisioning use case. The invitee cannot request an elevated role.
- A transaction failure rolls back the entire set of authoritative changes. Do not “best effort” create a workspace or membership outside the transaction.
- Notifications, email delivery, analytics, and other external calls occur after commit through an outbox or equivalent retryable mechanism. Do not call external services while holding a database transaction open.
- If the selected authentication provider or persistence system cannot support the required atomicity, document a safe saga with explicit intermediate states, compensating actions, reconciliation, and tests before selecting it. Do not claim atomicity when the architecture is actually distributed.

## 7. Idempotency, retries, and concurrency

Each redemption request includes a high-entropy idempotency key generated by the client and bound server-side to the authenticated account and invitation. The key itself is not an authorization credential.

Required outcomes:

| Scenario | Required outcome |
|---|---|
| Same account retries after successful commit with same key | Return the same safe result; do not create another workspace or membership |
| Same account retries after successful commit with a different key | Return an already-redeemed result for that same account without creating duplicates, subject to safe response policy |
| Different account attempts a redeemed invitation | Deny; do not disclose the redeemer's identity |
| Two requests from the same account race | One transaction commits; the other resolves to the same idempotent outcome or a safe already-redeemed response |
| Two different accounts race | Exactly one may redeem; the other is denied |
| Revocation races redemption | Exactly one terminal transition wins according to transaction/conditional-write ordering |
| Expiry boundary races redemption | Server-side commit-time expiry check determines eligibility |
| Process crashes before commit | No partial account/workspace/membership/redemption state |
| Process crashes after commit but before response | Retry returns the committed result |
| Notification delivery fails | Membership remains valid; outbox retries delivery without reprovisioning |

Use stable uniqueness constraints and a durable idempotency record/result. Do not rely only on an in-memory mutex, process-local cache, or client-side disabled button.

## 8. Provisioned account and workspace invariants

On successful initial redemption:

- One authenticated Account maps to one verified authentication-provider subject.
- Exactly one default personal Workspace is created for that account.
- Exactly one active owner WorkspaceMembership links that account to that workspace.
- The workspace is private by default.
- No other account is a member unless a later, separately approved product capability explicitly adds one.
- The platform role is not copied from the invitation. Invitation issuer permissions do not become invitee permissions.
- No founder/member private data is copied into the new workspace.
- Shared curriculum and challenge templates remain platform-owned versioned resources.
- Member enrollment, progress, and challenge instances are separate workspace-owned records.

If the account already has a default workspace, the redemption flow must not create a second one. The default policy should reject the invitation as already provisioned or return an idempotent already-provisioned outcome only when the invitation/account binding is explicitly valid. It must never attach an invitation to a different existing workspace or silently add a second membership.

## 9. Failure behaviour and user-facing outcomes

| Condition | Server behaviour | Safe user-facing outcome |
|---|---|---|
| Malformed/unknown secret | Deny; rate-limit; audit suspicious patterns without logging secret | Invitation unavailable or invalid |
| Expired invitation | Atomically mark expired where appropriate; deny | Invitation expired; request a new invitation |
| Revoked invitation | Deny | Invitation unavailable; contact issuer |
| Already redeemed by same account | Return safe idempotent/already-provisioned result | Continue to existing workspace or show already used |
| Already redeemed by another account | Deny; do not reveal account identity | Invitation unavailable or already used |
| Authenticated account does not satisfy recipient binding | Deny; do not consume invitation | Sign in with the intended account or contact issuer |
| Missing/invalid/revoked session | Deny; do not consume invitation | Sign in again |
| Workspace/membership creation failure | Roll back all authoritative changes | Temporary failure; retry safely |
| Unique constraint/concurrency conflict | Resolve by re-reading committed state and idempotency binding | Continue if same account won; otherwise invitation unavailable |
| Audit/outbox persistence failure | Roll back the transaction if audit/outbox are required atomic records | Temporary failure; retry safely |
| Email/notification delivery failure after commit | Keep committed membership; retry outbox | Workspace access remains valid; notification may be delayed |
| Unknown provider/database outcome | Do not assume failure or success; reconcile using idempotency record before retry | Processing status; retry/check safely |

Responses must not expose whether a particular email address or account exists, the identity of another redeemer, internal workspace IDs, or secret verifier details.

## 10. Audit and operational controls

Record, at minimum:

- Invitation created, by whom, with expiry and recipient-binding policy.
- Delivery attempt/result metadata where available; never record the secret.
- Validation failures and rate-limit events at an appropriate aggregate level.
- Invitation redeemed, expired, or revoked.
- Account/workspace/membership provisioning outcome and correlation IDs.
- Idempotent retry, duplicate, conflict, and reconciliation outcomes.
- Administrative invitation inspection/revocation.

Audit events should contain actor, action, target reference, timestamp, outcome, request/correlation ID, and minimal safe metadata. Avoid storing invitation secrets, full URLs, authentication tokens, or unnecessary personal content. Apply the canonical security-audit retention and integrity requirements.

Operational controls:

- Rate-limit by network/device signals and invitation identifier without making a single shared network a permanent denial-of-service target.
- Alert on repeated guessing, high failure rates, redemption races, abnormal invitation creation, and provisioning inconsistencies.
- Provide an authorised revoke action for unused invitations.
- Provide a reconciliation job/report for incomplete external side effects, not a bypass around the transaction.
- Ensure platform administration can inspect invitation metadata and provisioning status without routine access to member private content.

## 11. Phase 1 policy decisions

The existing architecture defines the seven-day default expiry and administrator-customisable expiry. Decisions are recorded explicitly below; unresolved items remain open and must not be inferred during implementation.

### D-INV-001 — Recipient binding (approved 2 December 2026)

**Decision:** Every invitation in the initial invitation-only pilot is bound to one specific email address, and redemption is permitted only when the authenticated account has verified that exact intended email address.

**Consequences and enforcement requirements:**

- Store the intended recipient email in a normalised, consistently compared form, with appropriate protection and minimisation. The exact normalisation rules must be documented and tested; do not apply provider-specific transformations such as removing dots or plus-tags unless the verified identity provider guarantees equivalent semantics.
- After authentication, the trusted server must obtain the verified email and verification status from the validated provider session/identity mapping. A browser-supplied email or `email_verified` flag is never authoritative.
- Require exact match against the invitation's immutable recipient binding and require verified status at redemption time.
- Do not consume the invitation on a mismatch. Return a safe response that does not disclose whether another account/email exists.
- The invitation secret alone never authenticates a user and never overrides the email binding.
- If the issuer entered the wrong address, revoke the invitation and issue a new one. Do not edit the recipient binding after the link has been issued or delivered.
- No unbound/bearer invitation exception is permitted in the initial pilot. Any future exception requires a separate explicit policy decision, narrow eligibility, and audit controls.
- Add tests for unverified email, exact-match success, mismatch denial, email change between opening and redemption, case/normalisation handling, and attempted client-side identity spoofing.

This decision does not choose an authentication provider or define all account email-change/recovery behaviour; those remain part of the account lifecycle design.

### D-INV-002 — Existing-account eligibility (approved 2 December 2026)

**Decision:** An existing authenticated AECC account may redeem a valid invitation only if it does not already have a default personal workspace. Accounts that already have a default personal workspace are not eligible to use invitation redemption to create another default workspace or obtain an additional membership in the initial pilot.

**Consequences and enforcement requirements:**

- The server derives the account identity from the verified session and checks authoritative provisioning state before redemption.
- Eligibility must be checked again within the authoritative atomic redemption/provisioning operation to prevent races with another provisioning request.
- An eligible existing account follows the same recipient-binding rule: its authenticated email must be verified and exactly match the invitation's immutable intended recipient.
- If the account already has a default personal workspace, deny redemption without creating or attaching another workspace or membership. Use a safe response that does not expose private workspace details.
- The invitation must not be consumed when the account is ineligible, unless a separately documented terminal expiry/revocation transition applies.
- A concurrent first-time provisioning race must resolve to exactly one default workspace and one owner membership. A losing attempt must not create duplicates or partially consume an invitation.
- Add tests for an existing account with no workspace, an account with an existing workspace, two concurrent provisioning attempts, and a verified-email mismatch.

This policy does not authorise multi-workspace membership, team collaboration, or invitations that add members to an existing workspace.

### D-INV-003 — Invitation expiry ceiling (approved 2 December 2026)

**Decision:** Seven days is both the default and the maximum invitation lifetime in the initial pilot. An authorised issuer may select a shorter expiry; no invitation may be valid for more than seven days from issuance.

- Compute expiry from the authoritative issuance timestamp and enforce it at redemption commit.
- Do not extend an issued invitation. Revoke and reissue a new invitation when more time is required.
- Test exact expiry-boundary behaviour, clock handling, and attempted administrator over-extension.

### D-INV-004 — Invitation delivery (approved 2 December 2026)

**Decision:** Platform-managed email is the preferred delivery channel when a verified email-delivery service is selected and approved. Controlled manual link sharing is the fallback for the initial pilot or when delivery integration is unavailable.

- The raw invitation link is shown only once at issuance and cannot later be retrieved from AECC.
- Manual sharing is an issuer-controlled action; show a clear warning to send it only to the intended recipient through a private channel.
- Record delivery method and outcome metadata, not the raw secret or full URL.
- Email delivery occurs after invitation creation through a retryable outbox; delivery failure does not alter invitation validity.
- The selected email provider must pass the same free-first, privacy, region, retention, and cost review as other providers.

### D-INV-005 — Invitation abuse controls (approved baseline 2 December 2026)

**Decision:** Apply layered rate limiting and abuse detection by network/IP, device or client signal where privacy-appropriate, invitation identifier, and authenticated account. Use progressive delays and temporary throttling/blocking for suspicious patterns.

- Do not use one fixed global threshold that could permanently block a shared network or legitimate users.
- Exact thresholds, windows, and escalation values are configuration informed by threat modelling and abuse testing before launch.
- Return generic responses that do not reveal whether an email or account exists.
- Audit aggregate security metadata without logging invitation secrets or unnecessary personal data.

### D-INV-006 — Idempotency evidence retention (approved 2 December 2026)

**Decision:** Retain the minimum idempotency binding and safe redemption outcome for up to 90 days, aligned with the approved 90-day minimal invitation evidence period. Do not retain the raw idempotency key.

- Store a verifier/hash or otherwise protected reference, bound to invitation and authenticated account.
- The retained result contains only what is required to resolve safe retries and provisioning reconciliation; exclude secrets and private workspace content.
- Expire or irreversibly minimise the idempotency evidence at the end of the 90-day period, subject to a documented legal/security hold where authorised.

### D-INV-007 — Abandoned sign-ups (approved baseline 2 December 2026)

**Decision:** An authenticated identity that never completes valid invitation redemption remains unprovisioned and receives no AECC private workspace access. An unprovisioned sign-up with no successful redemption and no activity for 30 days is eligible for cleanup, subject to provider capability and applicable legal requirements.

- Do not create a workspace or membership before successful, atomic invitation redemption.
- Revoke active AECC sessions and remove the unprovisioned AECC account mapping during cleanup; request deletion of the provider-side identity only where the provider contract/API supports it and doing so will not affect another AECC account or external service.
- Retain only the minimal invitation/security evidence required by the approved 90-day schedule; remove unnecessary operational metadata within the approved post-closure window.
- Do not treat this cleanup rule as the member-initiated 30-day account-deletion grace period; that separate lifecycle is governed by D-024/D-025 and the account lifecycle design.
- Failed or ambiguous provider deletion must be recorded for safe reconciliation; do not claim deletion where the provider cannot confirm it.

### Decisions still required

No invitation policy decisions remain open in this document. Provider-specific capability verification, review/acceptance, and implementation/testing remain required before launch.
2. **Expiry ceiling:** define the maximum administrator-selected expiry beyond the seven-day default.
3. **Invitation delivery:** define approved delivery channels and whether the platform sends email or the issuer shares the one-time link manually.
4. **Rate limits:** set per-IP/device/invitation/account thresholds, progressive delays, and abuse escalation.
5. **Idempotency retention:** define how long the minimal idempotency binding/result is retained, consistent with the 90-day minimal invitation evidence rule.
6. **Account lifecycle:** define handling of authenticated accounts that never complete a valid redemption, including cleanup and support process.
2. **Email changes:** if email-bound, define whether the intended address must be verified before redemption and how an issuer corrects a typo (revoke and reissue; do not edit the binding after delivery).
3. **Existing accounts:** may an already authenticated account redeem an invitation only when it has no default workspace, or should invitations be restricted to newly provisioned accounts in the first pilot?
4. **Expiry ceiling:** define the maximum administrator-selected expiry beyond the seven-day default.
5. **Invitation delivery:** define approved delivery channels and whether the platform sends email or the issuer shares the one-time link manually.
6. **Rate limits:** set per-IP/device/invitation/account thresholds, progressive delays, and abuse escalation.
7. **Idempotency retention:** define how long the minimal idempotency binding/result is retained, consistent with the 90-day minimal invitation evidence rule.
8. **Account lifecycle:** define handling of authenticated accounts that never complete a valid redemption, including cleanup and support process.

These are explicit policy gates, not values to guess during implementation.

## 12. Required tests

Use synthetic accounts and at least two isolated workspaces. Required tests include:

1. Valid pending invitation redeems successfully.
2. Invalid secret is denied without consuming a valid invitation.
3. Expired invitation is denied at server commit-time.
4. Revoked invitation is denied.
5. Redeemed invitation cannot be consumed by a different account.
6. Invitation cannot authenticate a user or create a session by itself.
7. Recipient-binding mismatch is denied without consuming the invitation.
8. Client-supplied accountId, workspaceId, ownerId, role, or membershipId cannot influence provisioned ownership or privilege.
9. Successful redemption creates exactly one default workspace and one active owner membership.
10. Repeated request with same idempotency key returns the same outcome.
11. Repeated request with different key cannot create duplicate workspace/membership.
12. Concurrent same-account redemption creates one result only.
13. Concurrent different-account redemption has exactly one winner.
14. Revocation-versus-redemption race has exactly one terminal outcome.
15. Expiry-versus-redemption race uses authoritative time and has deterministic outcome.
16. Failure at each provisioning step rolls back all authoritative changes.
17. Crash after commit but before response is safely recovered by retry.
18. Outbox notification retries do not duplicate provisioning.
19. Existing default workspace does not cause a second default workspace.
20. Founder and other member data are absent from the new workspace.
21. Audit records exist for successful, failed, revoked, expired, and conflict outcomes without storing secrets.
22. Enumeration and brute-force controls do not reveal account/email existence.
23. The provisioned membership works with the tenant-scoped repository contract; no unscoped data path is introduced.
24. Reconciliation detects and safely handles incomplete external side effects.

## 13. Phase 1 acceptance gate

This design is ready for review when the user has explicitly decided the policy items in Section 11 and the architecture/authentication/persistence choices can support the required guarantees.

Before implementation, record decisions for recipient binding, existing-account eligibility, expiry ceiling, delivery channel, rate limits, idempotency retention, and abandoned-account lifecycle. Confirm that the selected datastore supports the atomic transaction/conditional-write semantics, uniqueness constraints, locking, and outbox requirements.

This document does not implement invitation issuance or redemption, provision a real account/workspace, select a provider, close Phase 1, or authorize Phase 2. All required tests remain future verification work.
