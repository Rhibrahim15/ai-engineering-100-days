# AECC Account Lifecycle and Recovery v1.0

**Status:** Phase 1 provider-neutral security design proposal. This document defines lifecycle and recovery requirements; it does not claim implementation, select an identity provider, or authorise Phase 2.

**Purpose:** define how an AECC account is activated, secured, suspended, recovered, closed, and deleted without weakening verified identity, workspace isolation, member privacy, or the approved data-retention rules.

## 1. Governing invariants

1. A verified identity-provider session establishes identity; it does not by itself establish AECC account status, workspace membership, or permission.
2. The trusted server derives account identity and authentication assurance from a validated session. Browser-supplied account IDs, email-verification flags, status, or role are never authoritative.
3. Account state and workspace membership are separate. A valid account with no workspace has no private workspace access.
4. Suspended, deletion-pending, closed, or otherwise ineligible accounts cannot continue ordinary private operations.
5. Recovery is an identity-security workflow, not a support override. Platform operators cannot simply assign a new email, bypass verification, or impersonate a member.
6. Security factors, recovery tokens, session secrets, and integration credentials are C3 sensitive account/security data: never log or expose their plaintext to operators, AI, or ordinary analytics.
7. Every security-sensitive lifecycle transition is attributable, auditable, and protected against replay and concurrency.
8. Account deletion is not complete when access is merely disabled or a database row is hidden. Active stores, derived data, external providers where supported, and backup expiry must be handled under D-024/D-025.
9. Platform administration has no routine access to private workspace content. Lifecycle support is limited to operational metadata unless an independently authorised break-glass process applies.
10. Fail closed when identity, account state, recovery proof, or deletion status is missing, stale, ambiguous, or unavailable.

## 2. Actors and boundaries

| Actor | Allowed responsibility | Boundary |
|---|---|---|
| Account owner | Manage own profile, verified email, sessions, security settings, recovery, export, and deletion requests | Must prove control using the configured authentication/recovery process |
| Identity provider | Authenticate identity and verify configured identity factors | Does not assign AECC workspace membership or override AECC account status |
| Trusted AECC server | Validate session, account state, recovery proof, authorization, and lifecycle transitions | Never accepts client-asserted identity or status as authority |
| Platform operator | Inspect limited account/security operational metadata and execute explicitly authorised administrative actions | No routine private-content access; cannot bypass account recovery |
| Recovery service | Issue, validate, expire, and consume recovery challenges | No broad account or workspace access |
| Background lifecycle worker | Expire sessions, process scheduled cleanup/deletion, reconcile providers and derived stores | Rechecks current account state and deletion/hold markers before every action |
| Independent reviewer | Review exceptional security actions and emergency paths | Review does not grant general content access |

## 3. Account state model

Account lifecycle state is distinct from authentication-provider identity state and WorkspaceMembership state.

| State | Meaning | Private workspace access |
|---|---|---|
| invited / unprovisioned | Authenticated identity may exist, but no valid invitation has been redeemed and no personal workspace provisioned | None |
| active | Account is eligible for ordinary sign-in and workspace authorization | Only through active membership and normal authorization |
| recovery_pending | A recovery/security challenge is underway; state is used to restrict sensitive changes where risk requires | Existing access may be limited; sensitive actions require step-up |
| suspended | Account access has been disabled due to owner action, security response, or authorised platform process | None |
| deletion_pending | Owner requested deletion; 30-day recovery window is active | None; sessions and credentials are revoked |
| deletion_processing | Grace period ended; permanent deletion and propagation are underway | None |
| closed | Active account and private data deletion has completed; only permitted minimal audit/retention evidence remains | None |

Conceptual transitions:

```text
invited/unprovisioned --valid invitation + verified recipient + atomic provision--> active
active --recovery challenge started--> recovery_pending
recovery_pending --verified recovery completed--> active
active --owner/admin authorised suspension--> suspended
suspended --verified owner recovery or authorised reinstatement--> active
active --verified owner deletion request--> deletion_pending
suspended --verified owner deletion request--> deletion_pending
deletion_pending --owner cancels within 30 days via verified recovery--> active or suspended*
deletion_pending --30 days elapsed, no valid hold--> deletion_processing
deletion_processing --active-system deletion + propagation/reconciliation--> closed
```

`* `Return to active only when no independent suspension remains. If a security suspension is still in force, cancellation of deletion restores the account to suspended pending separate review.

Rules:

- No client may set account state directly.
- State transitions are server-side use cases with explicit preconditions and audit events.
- Repeated transition requests are idempotent; conflicting transitions are serialized or resolved by conditional writes.
- Account state does not silently create, remove, or alter workspace memberships except through explicitly defined provisioning, suspension, or deletion workflows.
- Identity-provider deletion or suspension is not assumed to atomically update AECC. Reconciliation is required.

## 4. Sign-in and session lifecycle

- Authenticate through the selected provider and validate the resulting session on the trusted server.
- Use opaque, unpredictable session identifiers in Secure, HttpOnly, appropriately SameSite cookies over HTTPS; apply CSRF protections to state-changing requests.
- Do not store access/session tokens in localStorage, URLs, analytics, or client-visible logs.
- Rotate session identifiers after authentication, privilege/assurance changes, recovery, and other high-risk transitions.
- Support server-side session revocation, idle and absolute expiry, and global sign-out for account security events. Apply D-SESSION-001: member interactive sessions expire after 12 hours idle or 7 days absolute; platform-administrator sessions expire after 30 minutes idle or 8 hours absolute, whichever occurs first.
- Check account state and session revocation on every protected request or through a documented short-lived validation mechanism with bounded staleness. High-risk actions require fresh validation.
- A password/factor change, recovery completion, verified email change, suspected compromise, suspension, or deletion request revokes existing sessions by default. A recovery flow may create one new session only after successful proof and policy checks.
- Record session creation, refresh/rotation, revocation, expiry, suspicious failure, and step-up events without recording session secrets.
- Keep authentication-event records for 12 months under D-025.

## 5. Email ownership and change

Email is an identity and notification attribute, not an independent authorization credential supplied by the browser.

- Store verified email state from the trusted identity-provider mapping; never trust a client-supplied verification flag.
- A change to the account's primary email requires an authenticated session, recent reauthentication/step-up, proof of control of the new address, and notification to the previous verified address where it remains reachable.
- Do not replace the primary email until the new address is verified.
- Where the old address is unavailable or suspected compromised, use the documented recovery process and stronger proof; support personnel cannot manually override verification.
- Invitation recipient binding is immutable after issue. An email change does not rewrite pending invitations; the issuer revokes and reissues to the new verified address.
- Rate-limit email changes, prevent rapid repeated changes, audit the event, and revoke sessions/refresh credentials as defined by the security policy.
- Avoid account enumeration in email-change, sign-in, and recovery responses.

## 6. Account recovery

### 6.1 Recovery principles

- Recovery must restore control to the legitimate account owner, not merely provide a support shortcut.
- Prefer provider-supported recovery with verified email and/or stronger configured factors. Provider capabilities, assurance levels, and account-takeover protections must be assessed before selection.
- Recovery challenges are high-entropy, single-use, short-lived, purpose-bound, and bound to the target account and recovery operation. Store only a verifier; never log or display a recovery secret after issuance.
- Require a fresh challenge for each recovery operation. A challenge for sign-in recovery cannot be reused for email change, deletion cancellation, or MFA reset.
- Apply rate limits and progressive delays by account, network/device signals, and recovery challenge. Use generic responses and avoid disclosing whether an account exists.
- Notify existing verified channels of recovery initiation and completion where safe and technically supported.
- Recovery does not bypass workspace authorization or create a membership. After recovery, ordinary authorization is evaluated again.
- Recovery tokens, security evidence, and recovery audit events follow C3/C5 handling and the applicable retention schedule; do not retain reusable recovery secrets.

### 6.2 Lost authenticator or inaccessible email

- Use the selected provider's secure recovery mechanisms where they meet AECC requirements.
- If a member loses an authenticator but retains a verified recovery channel, require that channel plus any provider-supported additional proof, then rotate/re-enrol the factor and revoke prior sessions.
- If the member loses access to the primary email, require an alternative pre-registered recovery factor or a provider-supported high-assurance process. Do not allow an operator to change the email based only on a support message, invitation link, personal details, or knowledge of workspace contents.
- If no reliable recovery proof remains, fail closed under D-RECOVERY-001. Support personnel may not override identity using personal details, workspace knowledge, support messages, or invitation links. Any future exception requires a separately approved, independently reviewed high-assurance process and must not grant routine private-content access.
- MFA enrolment, reset, removal, and recovery require step-up and notification.

### 6.4 D-ACC-001 — Multi-factor authentication (approved 2 December 2026)

**Decision:** MFA is mandatory for all platform administrators. Members are strongly encouraged to enable MFA. Step-up verification is mandatory for sensitive member and administrative actions, including primary email changes, account recovery and factor reset, full-account exports, deletion cancellation, and other high-risk security operations.

**Enforcement requirements:**

- The trusted server evaluates authentication assurance for each protected operation; a client-side MFA indicator is never authoritative.
- Platform-administrator sessions must satisfy the selected provider's approved MFA assurance before privileged operations are available.
- Member-facing enrollment should be clear and encouraged without blocking ordinary low-risk member use solely for lack of MFA.
- Sensitive actions require fresh step-up assurance appropriate to the action. Under D-SESSION-001, step-up freshness is 10 minutes; after that window, re-authentication is required.
- MFA reset/recovery must use the separately defined high-assurance recovery process; helpdesk or platform operators cannot simply disable a member's factor.
- Support phishing-resistant methods where the selected provider offers them; provider capability and factor choices must be evaluated before selection.
- Audit enrollment, challenge success/failure, reset, removal, and step-up events without recording secrets.

This decision establishes the product policy. Exact factor support, assurance levels, and provider enforcement remain subject to provider verification before implementation. The 10-minute step-up freshness window is approved under D-SESSION-001.

### 6.3 Suspected account compromise

1. Allow the member or authorised security operator to initiate a protective suspension.
2. Revoke active sessions, refresh tokens, and relevant delegated grants.
3. Freeze high-risk changes such as email, MFA reset, integration credential changes, export, and deletion cancellation until identity is re-established.
4. Notify verified channels where safe; avoid sending sensitive incident details to a potentially compromised channel.
5. Preserve minimal security evidence under the 12-month audit/authentication retention baseline.
6. Require fresh verified recovery and step-up before reinstatement.
7. Re-authorize integrations and review outstanding jobs/delegations before restoring normal operation.

## 7. Suspension and reinstatement

Suspension may be initiated by the account owner for protection, or by an authorised platform security process for a documented policy/security reason.

- Suspension immediately blocks new private workspace requests and revokes active sessions and delegated credentials.
- Background jobs, scheduled actions, AI delegations, and external integrations must re-check account status before execution; queued jobs are paused or cancelled according to risk.
- A platform suspension requires a reason category, actor, timestamp, scope, review/expiry condition, and member notification unless a documented security exception applies.
- Platform operators may inspect only necessary operational/security metadata; suspension does not grant content access.
- Reinstatement requires an authorised, audited transition. If compromise is suspected, require verified recovery and credential/session rotation first.
- A suspension must not silently delete member content or bypass the account-deletion process.

## 8. Member-initiated account deletion (D-024/D-025)

The approved baseline is a 30-day recovery window.

### 8.1 Request and grace period

- Require an authenticated account owner, recent reauthentication/step-up, explicit confirmation, and a clear summary of consequences.
- On acceptance, set `deletion_pending`, record the authoritative request time and scheduled deletion time, revoke all sessions/refresh tokens and integration/delegation grants, and disable ordinary account/workspace access.
- Clearly disclose that the member has 30 days to cancel through verified recovery. Normal account access remains disabled during this period.
- Cancellation requires fresh verified recovery and explicit confirmation. If no separate suspension remains, return the account to active; otherwise return to suspended.
- Notify the member of request, cancellation, and scheduled completion using verified channels where possible.
- Do not permit routine sign-in to restore access during the grace period.

### 8.2 Permanent deletion and propagation

After 30 days, if no valid cancellation or authorised hold exists:

1. Transition to `deletion_processing` using an idempotent server-side job.
2. Revoke remaining sessions, provider credentials, OAuth grants, API keys, and delegated jobs.
3. Delete account-owned private records and AI conversation history from active primary stores.
4. Delete or tombstone files, object versions, previews, thumbnails, search/vector indexes, caches, analytics derivatives, and other copies under AECC control.
5. Request deletion from external processors/providers where supported and contractually available; record provider response/status without copying private content.
6. Remove or anonymise unnecessary operational metadata within 90 days after closure.
7. Preserve only minimal security/audit evidence required under the 12-month D-025 schedule, with strict access controls and no private-content payloads.
8. Record completion and unresolved provider/backup exceptions. Do not mark deletion complete while required active-system propagation is unverified.

Backups retain a rolling 35-day schedule. Deletion from active systems does not mean immediate erasure from existing backup snapshots. Restore procedures must replay deletion/tombstone records so a deleted account is not resurrected. Any legal or serious-security hold must be authorised, narrowly scoped, documented, time-bounded, and reviewed.

### 8.3 Deletion failure and reconciliation

- Use durable deletion workflow state and idempotent per-store/provider tasks.
- Retry transient failures with bounded backoff and alert on persistent failures.
- Never silently skip an unavailable store or provider.
- Separate “access disabled,” “active-system deletion complete,” and “backup expiry complete” in status/reporting.
- Provide the account owner a truthful status that distinguishes active-system deletion from backup expiry and any provider limitation.
- A restore must apply the deletion ledger before the restored system accepts user traffic.

## 9. Abandoned unprovisioned accounts

This lifecycle is distinct from deletion of an active member account.

- A person may create an identity-provider account before completing invitation redemption. Until redemption and atomic provisioning succeed, that identity remains unprovisioned and has no AECC private workspace access.
- If no valid redemption occurs and there is no activity for 30 days, the AECC account mapping/session state is eligible for cleanup.
- Revoke AECC sessions and remove the unprovisioned mapping. Request provider-side identity deletion only where supported, safe, and authorised by the provider's contract/API; do not claim success without confirmation.
- Retain minimal invitation/security evidence for up to 90 days; remove unnecessary operational metadata within 90 days after closure.
- If the same person later receives a valid invitation, they may authenticate again and redeem subject to D-INV-001/D-INV-002. Cleanup must not create an account/workspace or make a previously consumed invitation reusable.
- Reconcile partial provider cleanup and avoid deleting an identity that has become linked to another valid AECC account.

## 10. Data retention and export/deletion alignment

This design inherits the approved data governance baseline; it does not replace it.

| Data | Baseline |
|---|---|
| Active private workspace records and AI conversations | Retain while account is active, subject to member deletion controls |
| Recovery/session secrets | Never retain plaintext; store only protected verifiers where needed |
| Session/authentication events | 12 months |
| Security audit events | 12 months |
| Invitation and minimal redemption evidence | Up to 90 days after terminal state |
| Post-closure operational metadata | Remove unnecessary metadata within 90 days |
| Temporary export archive/link | 24 hours after generation |
| Backups | Rolling 35 days |
| Account deletion recovery window | 30 days; ordinary access disabled during this period |

Exports remain governed by D-026: authenticated owner, scoped authorization, step-up for full-account export, asynchronous encrypted archive, single-use link, and 24-hour expiry. Exclude credentials, recovery tokens, internal security/audit records, and other members' private data.

## 11. Audit and privacy

Record lifecycle events with actor, account reference, event type, timestamp, outcome, request/correlation ID, and minimal security metadata:

- Sign-in/session issuance, rotation, expiry, and revocation.
- Recovery initiation, challenge outcome, factor reset/enrolment, and email change.
- Account suspension, reinstatement, deletion request, cancellation, processing, and closure.
- Administrative lifecycle action and its authority/reason.
- Provider deletion request/result and reconciliation status.
- Failed or conflicting lifecycle transitions.

Never log passwords, raw session or recovery tokens, private keys, complete invitation URLs, or private workspace content. Restrict audit access and preserve integrity. Security audit and authentication records follow the 12-month retention baseline; operational metadata is minimised and reviewed for removal within 90 days after closure.

## 12. Required verification tests

1. Unprovisioned identity cannot read or create private workspace records.
2. Only a valid invitation with exact verified recipient binding can provision an eligible account.
3. Existing account with no default workspace can redeem; existing account with a default workspace cannot create another.
4. Client-supplied account ID, email verification, account state, or role cannot alter the server-derived principal.
5. Suspended account cannot access private APIs, files, search, AI retrieval, or workspace routes.
6. Revoked/expired session is denied; session rotation invalidates the old identifier.
7. Recovery challenge is single-use, purpose-bound, account-bound, expires, and resists replay.
8. Recovery rate limits and generic responses prevent enumeration and brute-force abuse.
9. Email change requires step-up and proof of new address; old address is not replaced before verification.
10. Lost-authenticator flow cannot be completed by support impersonation or workspace-knowledge questions.
11. Compromise response revokes sessions and delegated credentials and pauses risky background work.
12. Suspension and reinstatement are audited and do not mutate private content.
13. Deletion request revokes sessions and disables normal access immediately.
14. Deletion cancellation inside 30 days requires verified recovery; cancellation after deadline is denied.
15. At day 30, deletion processing starts exactly once unless a valid hold applies.
16. Deletion removes private data from active stores and supported derivatives/providers, with reconciliation for failures.
17. Backup restore reapplies deletion tombstones and cannot resurrect a closed account.
18. Rolling 35-day backup expiry and 12-month audit retention are represented honestly.
19. Post-closure operational metadata is minimised/removed within 90 days.
20. Unprovisioned-account cleanup after 30 days does not delete a subsequently valid account or reusable invitation.
21. Export remains account/workspace-scoped and excludes credentials, recovery secrets, and other members' data.
22. Every lifecycle transition is idempotent, concurrency-safe, and auditable without secrets or private-content payloads.

## 13. D-SESSION-001 — session expiry and step-up freshness (approved 2 December 2026)

The user approved the following policy exactly as proposed:

| Session class | Idle timeout | Absolute lifetime |
|---|---:|---:|
| Member interactive session | 12 hours | 7 days |
| Platform administrator session | 30 minutes | 8 hours |

Sensitive actions require step-up authentication no older than 10 minutes. Re-authentication is required when the step-up window expires. The stricter of idle timeout and absolute lifetime ends the session. These are policy requirements; provider enforcement, session revocation semantics, and test evidence must be verified before implementation.

## 14. Open Phase 1 decisions and acceptance

The following require explicit policy/provider review before implementation:

- Exact cleanup schedule/notifications for unprovisioned provider identities, subject to provider capabilities and legal review.
- Legal-hold authority, scope, maximum duration, member notification exceptions, and independent review.
- Provider-specific session revocation, verified-email claims, recovery, identity deletion, export, and data deletion capabilities.
- Applicable Nigeria/data-protection and other relevant legal obligations, provider contracts, and regions must be reviewed before launch.

The 30-day deletion grace period, 35-day rolling backup retention, 12-month authentication/security-audit retention, 90-day invitation evidence, 24-hour temporary export lifetime, and post-closure operational-metadata cleanup are inherited approved baselines (D-024/D-025/D-026). They are not implementation evidence.

This document does not implement authentication, recovery, suspension, or deletion; select a provider; complete Phase 1; or authorize Phase 2. All required verification tests remain future work.


## D-RECOVERY-001 — exceptional recovery (approved 2 December 2026)

The user approved a fail-closed policy for loss of all registered recovery channels. If the identity provider cannot establish sufficiently strong proof of account ownership, AECC denies recovery. Support personnel cannot override identity based on personal details, workspace contents, support messages, or invitation links. Any future exception requires separate explicit approval, an independently reviewed high-assurance process, and must not grant routine private-content access. This policy is approved; provider capability verification, operational procedures, and recovery tests remain outstanding.
