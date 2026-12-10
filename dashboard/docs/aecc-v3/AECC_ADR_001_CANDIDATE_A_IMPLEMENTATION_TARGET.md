# ADR-001: Candidate A as AECC's Implementation Target

- **Status:** Accepted
- **Decision date:** 10 December 2026
- **Decision owner:** AECC founder
- **Supersedes:** Provider-selection deferral in the preliminary provider evaluation
- **Governing constraint:** D-027 (free/no-cost-first)

## Context

AECC requires a trusted server boundary, verified account sessions, tenant-scoped authorization, relational persistence, transactionally propagated identity, portable data, and a sustainable operating model. The existing Candidate A proof-of-fit tested a disposable Cloudflare Worker → Hyperdrive → Neon PostgreSQL path with synthetic identities and reported 14/14 checks passing for its defined RLS scenarios. That result is useful but does not establish production readiness or authenticate users.

The founder has explicitly approved Candidate A as the implementation target, subject to D-027. This resolves the architecture target decision; it does not waive the evidence gates or authorise paid usage.

## Decision

Adopt the following as AECC's implementation target:

- **Frontend hosting:** Cloudflare Pages.
- **Trusted API/runtime:** Cloudflare Workers.
- **Relational database:** Neon PostgreSQL.
- **Authentication/session library:** Better Auth.
- **Object storage:** Cloudflare R2 is optional and excluded from the initial implementation until its billing/card requirements, overage behaviour, and safe no-charge boundary are independently verified.

The application remains provider-adapter based. Domain and application layers must not depend directly on Cloudflare, Neon, Better Auth, or vendor-specific SDK types.

## D-027 cost and activation boundary

1. Use only verified free/no-cost paths while they satisfy security, privacy, reliability, and operational requirements.
2. Before creating or enabling each provider resource, re-check current plan eligibility, quotas, region, terms, payment-card requirements, overage behaviour, automatic upgrade settings, and account billing state.
3. Do not add a payment method, activate a paid plan, enable a metered service, accept a recurring commitment, or permit billable overage without the founder's separate explicit prior approval and a stated cost estimate.
4. Configure hard usage limits, rate limits, graceful quota-exhaustion behaviour, alerts where available, and emergency disable controls before any metered capability is enabled.
5. If a required capability cannot operate safely within the verified no-cost boundary, stop and present the gap and cost estimate. Do not weaken security or silently incur charges.
6. No production deployment, production/member data, or public launch is authorised by this ADR.

## Required architecture

- Browser requests reach a trusted Worker/API boundary; the browser never connects directly to Neon.
- Better Auth sessions are verified server-side. A server-created immutable principal is derived from the verified session and mapped to an internal immutable account ID.
- Workspace IDs and roles supplied by the browser are selectors or untrusted input, never proof of identity or authority.
- Each protected operation revalidates account/session state, active workspace membership, role, and permission.
- Each database unit of work uses one explicit transaction and one pinned connection for all membership and tenant-scoped repository operations.
- The adapter sets the verified account identity using a parameterized transaction-local PostgreSQL context operation equivalent to `set_config('app.user_id', $1, true)`; it never uses session-level identity state on pooled connections.
- The runtime database role is least-privilege, non-superuser, and has no `BYPASSRLS`; RLS is forced on private tables. Migrations use a separate privileged role unavailable to request-serving code.
- Every transaction commits or rolls back before its connection is released. Uncertain transaction state fails closed and the connection is not reused unsafely.
- Better Auth's account/session tables and AECC's internal account, workspace, membership, and authorization model have explicit ownership and migration boundaries. Auth-library organization roles do not replace AECC authorization policy.

## Implementation sequence

1. Record this ADR and reconcile architecture, decision register, provider evaluation, scorecard, backlog, and session handoff.
2. Inspect the existing code and define server/runtime package boundaries without disturbing the current dashboard or 100-day challenge automation.
3. Implement provider-neutral server contracts: verified request principal, workspace authorization, repository ports, and transaction/unit-of-work interfaces.
4. Add Better Auth configuration and session adapter behind the trusted server boundary, with cookie, CSRF/origin, session expiry, revocation, recovery, and step-up requirements mapped to approved policy.
5. Implement the Neon transaction adapter through the supported Cloudflare Workers connectivity path. Verify Hyperdrive/driver transaction pinning and parameterized transaction-local identity propagation.
6. Add versioned PostgreSQL migrations, least-privilege runtime role, forced RLS, and explicit tenant policies. Keep migration credentials separate.
7. Implement tenant-scoped repositories and atomic membership checks inside the same transaction; fail closed on missing, revoked, suspended, moved, or role-changed membership.
8. Expand automated tests for own-tenant CRUD, cross-tenant denial, forged client identity, membership revocation races, concurrent requests, pool reuse, transaction rollback/cleanup, and connection identity non-leakage.
9. Establish encrypted off-provider backup, clean-environment restore, export/deletion propagation, quota and recovery runbooks before any production data.
10. Conduct a formal security, privacy, cost, and operational readiness review before production activation.

## Mandatory acceptance gates

No live production/member capability until the relevant evidence is reviewed and accepted:

- Verified Better Auth session → immutable request principal → authorized workspace scope → transaction-local Neon identity.
- Actual Worker/Hyperdrive/Neon runtime semantics tested under concurrency and connection reuse.
- Successful own-tenant writes and denied cross-tenant reads/writes across all exposed paths.
- Membership revocation, suspension, role change, account disablement, session expiry/revocation and recovery tested.
- Invitation redemption and workspace provisioning are atomic, idempotent, expiring and replay-safe before multi-user onboarding.
- Encrypted off-provider backup and successful restore; D-024/D-025/D-026 export, deletion, retention and backup-expiry requirements operationalised.
- Provider region, subprocessors, privacy terms, data processing, current quotas, billing and no-cost behaviour revalidated.
- RPO/RTO, incident response, break-glass, legal/security holds, monitoring, cost limits and kill switches documented and rehearsed.
- User acceptance and explicit release approval.

## Consequences

**Benefits:** a coherent implementation target, PostgreSQL relational portability, open-source authentication, and a tested starting point for the Worker-to-Neon connectivity path.

**Costs and risks:** multiple vendors; AECC owns Better Auth operations, email delivery, session lifecycle, migrations, security updates, backup/restore and monitoring; free quotas may constrain workload; provider terms and regions can change; R2 is not assumed safe or free.

**Rollback/portability:** keep domain/application contracts provider-neutral; isolate Better Auth and Neon behind adapters; maintain versioned SQL migrations and portable logical exports; preserve the ability to move hosting, auth, database or storage without rewriting domain logic.

## Explicit non-authorisations

This decision does not authorise payment-card entry, paid subscriptions, automatic upgrades, billable overage, R2 activation, production domain configuration, production data migration, member onboarding, or public deployment.
