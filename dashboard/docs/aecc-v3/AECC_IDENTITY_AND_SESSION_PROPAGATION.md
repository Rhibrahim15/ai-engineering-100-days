# AECC Identity and Session Propagation Design v1.0

**Status:** Phase 1 design proposal for review. This is not an implementation or provider-selection claim.  
**Scope:** Trusted identity propagation from browser session to application authorization, tenant-scoped database transactions, and delegated background work.  
**Related canonical documents:** `AECC_ARCHITECTURE.md`, `AECC_AUTHENTICATION_AND_ENTRY_UX.md`, `AECC_AUTHORIZATION_MODEL.md`, `AECC_DATA_GOVERNANCE_AND_TRUST_BOUNDARIES.md`, and `database-proof-of-fit/`.

## 1. Security objective

AECC must derive the acting account from a verified server-side authentication session. A browser-provided account ID, owner ID, role, workspace ID, email address, or database setting is never proof of identity or authority.

Authentication establishes **who is acting**. Authorization separately establishes **what that principal may do**, in which workspace, on which resource, and under what conditions.

The database proof-of-fit demonstrated a narrow RLS policy path using a synthetic `app.user_id` transaction setting. That setting is a context carrier, not an authentication mechanism. It is trustworthy only when set by the trusted server after session verification, within a tightly controlled transaction. A database role able to execute arbitrary SQL can generally set a custom PostgreSQL configuration value itself; therefore RLS based on this value does not independently contain arbitrary SQL execution or a compromised application server.

## 2. Trust-boundary flow

```text
Browser
  |
  | Secure, HttpOnly session cookie
  v
Trusted application entry (Worker/API)
  |
  | 1. Validate session with auth adapter
  | 2. Resolve immutable internal account ID
  | 3. Check account/session status
  v
Request Principal (server-created, immutable)
  |
  | 4. Resolve requested workspace as an untrusted selector
  | 5. Verify active membership + permission
  v
Application use case
  |
  | 6. Begin database transaction
  | 7. Set transaction-local identity context
  | 8. Execute tenant-scoped repository operations
  v
Neon PostgreSQL (least-privilege runtime role + RLS)
  |
  | Commit/rollback; transaction-local context ends
  v
Response (no session secret or privileged identity data)
```

No client code connects directly to the authoritative database. The browser receives neither the database connection string nor a privileged database credential.

## 3. Authentication session requirements

The selected authentication adapter must provide a server-verifiable session and a stable subject identifier. The application maps that provider subject to an immutable internal `account_id`; email addresses and display names are mutable attributes and must not be used as ownership keys.

Preferred browser session properties, subject to provider capability and security review:

- Opaque, unpredictable session identifier in a `Secure`, `HttpOnly`, appropriately `SameSite` cookie.
- HTTPS only; no session identifiers in URLs, browser storage, application logs, or analytics.
- Server-side session validation on every protected request, or a cryptographically verified short-lived session assertion with explicit revocation/staleness bounds.
- Expiry, revocation, rotation where supported, and invalidation on sign-out, account disablement, recovery, or security-sensitive credential changes.
- CSRF protection for cookie-authenticated state-changing requests, using appropriate SameSite policy plus origin/CSRF token checks where required.
- Rate limiting and safe error responses for sign-in, recovery, and session endpoints.
- Step-up verification for sensitive operations such as full export, security-setting changes, and other high-impact actions.

Do not implement custom password hashing, token signing, or cryptography. Provider-specific session properties must be verified before selection.

## 4. Server-created request principal

After validating the session, middleware creates an immutable request principal. The conceptual shape is:

| Field | Source | Rule |
|---|---|---|
| `accountId` | Internal account mapped from verified auth subject | Required; immutable for request |
| `sessionId` | Validated server-side session | Required for interactive requests; never returned to client |
| `authenticatedAt` | Auth/session provider | Used for freshness and step-up checks |
| `assuranceLevel` | Auth provider/session | Used only if the provider exposes a verifiable assurance signal |
| `actorType` | Server execution context | `member`, `platform_operator`, or a separately constrained service actor |
| `requestId` | Server-generated correlation ID | For safe audit/log correlation |

This principal is created by trusted middleware and passed explicitly to application use cases. It is not deserialized from request JSON or copied from caller-controlled headers.

A workspace ID supplied in a URL or request body is only a **selection request**. The server must load the authoritative workspace and membership relationship and check that the principal is currently authorised. Do not treat a remembered “active workspace” in local storage as authority.

## 5. Authorization sequence

For every protected operation:

1. Validate the session and create the request principal.
2. Reject disabled accounts, revoked sessions, expired sessions, or missing identity.
3. Resolve the target resource and its authoritative owner/workspace relationship.
4. For a requested workspace, verify that it exists and the principal has an active membership.
5. Evaluate the exact action/resource permission and contextual conditions.
6. Apply step-up, consent, quota, rate, delegation, and state checks where required.
7. Deny by default if any dependency is missing, stale, or unavailable.
8. Record appropriate security/audit metadata without logging private payloads or secrets.
9. Only then execute the use case and repository operation.

Every path must use the same authorization contract: API routes, server actions, repository calls, search, exports, file access, AI retrieval, integration tools, and background jobs. A successful UI route check is not sufficient.

## 6. PostgreSQL transaction context

For the current proof-of-fit topology, the proposed adapter boundary is:

1. Authenticate and authorize the request in trusted server code.
2. Acquire a database connection through the approved Hyperdrive/runtime adapter.
3. Begin an explicit transaction.
4. Set the verified internal `account_id` as a **transaction-local** context value using a parameterized database operation equivalent to `set_config('app.user_id', $1, true)`. The final argument must request transaction-local scope.
5. Set any additional context only where a documented policy requires it; do not accept arbitrary context keys or values from the browser.
6. Execute all membership and tenant-scoped repository operations inside that same transaction.
7. Commit on success or roll back on error.
8. Release the connection only after the transaction has ended.

Mandatory rules:

- Never use session-level `SET app.user_id` on a pooled connection.
- Never interpolate identity values into SQL strings; use parameter binding.
- Never allow repository methods to silently open a second connection outside the established transaction context.
- Fail closed if the identity context cannot be established or transaction state is uncertain.
- Do not run private-data queries before identity context and authorization are established.
- Ensure transaction cleanup on all success, exception, timeout, and cancellation paths.
- Test that the next transaction on a reused connection has no inherited identity.
- Use a dedicated runtime database role with no superuser or `BYPASSRLS`, and only the minimum required schema/table privileges.
- Keep migrations and administrative maintenance on a separate, tightly controlled role that is never exposed to request-serving code.

RLS remains defence in depth. It protects against missing tenant predicates in ordinary application queries when the trusted transaction context is correct. It does not make arbitrary SQL execution safe: SQL injection or a compromised request-serving process may be able to set a custom context value. Parameterized queries, safe query construction, least privilege, restricted database permissions, and application security remain mandatory.

## 7. Interactive requests versus background work

Interactive requests derive identity from a verified user session. Background jobs do not inherit a browser cookie and must not trust a queued `account_id` as sufficient authority.

A delegated job must carry a server-created, integrity-protected job envelope containing:

- initiating account and workspace IDs;
- a unique job ID and purpose;
- allowed resource/action scope;
- creation time and expiry;
- the relevant consent/delegation reference;
- idempotency key and audit correlation ID.

At execution time, the worker verifies the envelope, checks that the account/membership/delegation remains active and unrevoked, and re-authorizes each resource/action. Expired, revoked, malformed, or unverifiable jobs fail closed. Service identity is distinct from the member principal and cannot enumerate tenants.

## 8. Failure behaviour

| Condition | Required outcome |
|---|---|
| Missing/invalid/revoked session | Reject protected request; no database access to private data |
| Account disabled or deletion pending | Deny ordinary workspace access according to account lifecycle policy |
| Missing internal account mapping | Fail closed; do not fall back to email or client ID |
| Missing/invalid workspace membership | Deny; do not infer ownership |
| Missing database identity context | RLS returns no authorised rows or operation is denied |
| Transaction setup failure | Roll back; do not execute repository query |
| Connection/transaction state uncertain | Discard or safely reset connection according to driver/provider guidance; never reuse uncertain identity state |
| Authorization service unavailable | Deny protected operation |
| Background delegation expired/revoked | Stop job before accessing private data or performing actions |

Responses should avoid revealing whether another user's account, workspace, or record exists.

## 9. Required tests before Phase 1 acceptance

### Authentication and principal
- Forged `accountId`, `ownerId`, role, and workspace fields in request body/query/header do not change the server principal.
- Invalid, expired, revoked, and disabled sessions cannot reach private repositories.
- Email changes do not change the internal account ownership key.
- Session rotation, sign-out, recovery, and revocation behave as specified by the selected provider.

### Workspace authorization
- A valid user cannot select another user's workspace by changing a URL or request payload.
- Missing membership and suspended membership deny access.
- Platform Owner and approver/reviewer capabilities do not grant routine private-content access.
- Every repository/API/file/search/export/AI/job path enforces the same permission contract.

### Database transaction context
- Missing identity context denies private row access.
- Transaction-local context is cleared at commit and rollback.
- Reused pooled connections do not leak identity to the next transaction.
- Concurrent requests for different accounts on separate/reused pooled connections cannot observe each other's rows.
- A failed transaction setup never falls through to an unscoped query.
- SQL parameters are bound; identity is never concatenated into SQL.
- Runtime role cannot bypass RLS or perform schema/role administration.

### Delegated work
- Jobs fail if expired, revoked, altered, or missing a valid delegation.
- A job re-checks membership and resource permissions at execution time.
- Service actors cannot enumerate accounts/workspaces or exceed the granted scope.

## 10. Decisions still required

- Select the authentication/session provider only after the provider decision gate.
- Verify provider support for secure cookie sessions, revocation, rotation, recovery, MFA/step-up, and required audit events.
- Decide whether session lookup is database-backed on each request or uses a short-lived verified assertion with explicit revocation strategy.
- Define maximum acceptable session staleness and revocation propagation.
- Define exact CSRF/origin protections for the chosen deployment topology.
- Verify Hyperdrive/driver transaction pinning and pooling semantics for transaction-local context; do not assume connection reuse behaviour.
- Decide exact service/job-envelope signing and key-rotation design.
- Define database grants and migration/runtime role separation in executable migrations.
- Complete concurrency, SQL-injection-resilience, and connection-pool tests.

## 11. Phase 1 acceptance gate

This design is ready for implementation only when the team has:

- an approved authentication/session provider and verified session contract;
- a stable internal account identity mapping;
- a documented server-created principal contract;
- an approved authorization decision procedure;
- a transaction-scoped database context adapter with verified pooling semantics;
- separate runtime and migration database roles;
- an explicit background-job delegation contract;
- passing automated negative tests for spoofing, revocation, tenant isolation, transaction cleanup, and concurrency;
- documented residual risks and explicit user acceptance.

Until then, `app.user_id` remains a proof-of-fit test mechanism only. No production authentication or provider selection is implied.
