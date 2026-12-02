# AECC Tenant-Scoped Repository Contracts v1.0

**Status:** Phase 1 provider-neutral design proposal. These contracts are not implemented and do not select a database, ORM, backend, or authentication provider.

**Purpose:** make it difficult for application code to read or mutate private workspace data without a server-verified actor, an authorized workspace scope, and a transaction carrying the same trusted identity context.

## 1. Contract hierarchy

Private-data access follows this sequence:

`verified session → RequestPrincipal → authorized WorkspaceScope → permission check → scoped UnitOfWork → repository operation`

Each stage is mandatory. A later stage must not reconstruct or weaken an earlier authorization decision.

- Authentication middleware creates the principal from a verified, current session.
- A trusted authorization service resolves the requested workspace against that principal and an active membership.
- The use case checks the exact action/resource permission and contextual restrictions.
- A scoped unit of work binds the principal and authorized workspace to one transaction.
- Repositories accept that scope and expose tenant-constrained operations only.
- The server returns only the authorized result; client IDs are selectors, never proof of access.

See `AECC_IDENTITY_AND_SESSION_PROPAGATION.md` for session and transaction identity propagation, and `AECC_AUTHORIZATION_MODEL.md` for the permission model.

## 2. Server-created request context

The following is conceptual TypeScript, not an implementation requirement for a particular framework:

```ts
type RequestPrincipal = Readonly<{
  accountId: AccountId;
  sessionId: SessionId;
  authenticatedAt: Instant;
  assuranceLevel: AuthAssuranceLevel;
  actorType: "human" | "service";
  requestId: RequestId;
}>;

type AuthorizedWorkspaceScope = Readonly<{
  principal: RequestPrincipal;
  workspaceId: WorkspaceId;
  membershipId: MembershipId;
  membershipRole: WorkspaceRole;
  authorizationDecisionId: AuthorizationDecisionId;
}>;

type AuthorizedAction = Readonly<{
  scope: AuthorizedWorkspaceScope;
  resource: ResourceClass;
  action: PermissionAction;
}>;
```

Rules:

- These values are created inside trusted server code; they are not deserialized from request bodies, query strings, route parameters, browser storage, or arbitrary headers.
- A requested workspace ID may be accepted as a selector, but the server must resolve an active membership and authorize the action before constructing `AuthorizedWorkspaceScope`.
- Scope objects are immutable and request/use-case bound. Do not cache them across requests or treat them as durable credentials.
- Service actors require a validated, unexpired delegation with explicit subject, purpose, resource scope, permitted actions, and revocation/expiry checks. A service identity is not a member.
- Missing, stale, ambiguous, or unavailable identity/membership data fails closed.

## 3. Repository and unit-of-work ports

Private repositories must require an authorized scope and a transaction-bound unit of work. The exact interface can be adapted to the domain, but the security properties cannot be removed.

```ts
interface WorkspaceUnitOfWork {
  readonly scope: AuthorizedWorkspaceScope;
  readonly transactionId: TransactionId;
  commit(): Promise<void>;
  rollback(): Promise<void>;
}

interface WorkspaceUnitOfWorkFactory {
  run<T>(
    scope: AuthorizedWorkspaceScope,
    work: (uow: WorkspaceUnitOfWork) => Promise<T>
  ): Promise<T>;
}

interface JournalRepository {
  findById(
    uow: WorkspaceUnitOfWork,
    id: JournalEntryId
  ): Promise<JournalEntry | null>;

  list(
    uow: WorkspaceUnitOfWork,
    query: JournalListQuery
  ): Promise<JournalEntry[]>;

  create(
    uow: WorkspaceUnitOfWork,
    input: CreateJournalEntry
  ): Promise<JournalEntry>;

  update(
    uow: WorkspaceUnitOfWork,
    id: JournalEntryId,
    expectedVersion: number,
    patch: UpdateJournalEntry
  ): Promise<JournalEntry | null>;

  delete(
    uow: WorkspaceUnitOfWork,
    id: JournalEntryId,
    expectedVersion: number
  ): Promise<boolean>;
}
```

The examples illustrate a pattern, not a requirement to create one generic repository interface for every entity. Prefer small domain-specific ports and explicit use cases.

### Required repository behaviour

- **Find by ID:** query by both the requested record ID and the workspace ID from the authorized unit of work. An ID match alone is insufficient.
- **List/search:** every query includes the authorized workspace predicate before pagination, ranking, aggregation, or result counting.
- **Create:** derive workspace ownership from the unit-of-work scope. Ignore or reject client-supplied `workspaceId`, `ownerId`, actor IDs, role fields, and provenance claims.
- **Update/delete:** constrain the mutation by record ID and authorized workspace; use optimistic concurrency/version checks where applicable. Return a non-disclosing not-found/denied result where revealing cross-tenant existence would leak information.
- **Relationships:** validate that referenced private records belong to the same authorized workspace unless an explicit cross-domain/public/shared relationship is part of the model.
- **Bulk operations:** apply the same scope to every affected row and report only safe aggregate outcomes.
- **Transactions:** all reads/writes for a use case use the same unit of work and transaction. Fail if the identity context cannot be established.
- **No ambient authority:** repositories must not obtain a global admin client, infer the current user from mutable global state, or fall back to an unscoped query.

An internal administrative/migration adapter may need broader access for controlled maintenance. It must be a separate port, unavailable to ordinary application use cases, restricted to dedicated server operations, and independently audited. It is not a fallback for a failed workspace-scoped call.

## 4. Query and mutation patterns

Good conceptual pattern:

```sql
SELECT *
FROM journal_entries
WHERE id = :record_id
  AND workspace_id = :authorized_workspace_id;
```

Unsafe pattern:

```sql
SELECT * FROM journal_entries WHERE id = :record_id;
```

For creation, the authoritative workspace comes from the server-created scope:

```ts
const record = await journalRepository.create(uow, {
  workspaceId: uow.scope.workspaceId, // assigned by trusted use-case/repository boundary
  title: input.title,
  body: input.body,
  provenance: validatedProvenance
});
```

Prefer an input type that does not contain `workspaceId` at all; the example shows the assignment boundary explicitly. The repository should set ownership itself from `uow.scope`, not trust a caller-supplied value.

## 5. Resource classes and repository boundaries

| Data category | Examples | Access contract |
|---|---|---|
| Private workspace data | Journal, plans, study sessions, research, projects, challenge progress, conversations, member files | Requires `AuthorizedWorkspaceScope` and resource/action permission |
| Shared platform resources | Versioned curriculum, challenge templates, approved learning resources | Separate shared-resource ports; controlled publication writes; member progress is never stored in these records |
| Public portfolio projection | Approved published items | Public read only from sanitised projection; private source records remain protected |
| Platform operational metadata | Invitation status, account status, entitlements, usage aggregates | Dedicated operational ports and explicit platform permissions; no implicit private-content access |
| Security audit | Authentication, denials, admin actions, break-glass events | Restricted audit port; append-only/tamper-evident semantics; minimise private payload |
| Delegated/transient context | AI-selected excerpts, tool grants, job envelopes | Purpose-bound, action-bound, expiring delegation; revalidate before each use |

Do not combine these categories behind a generic `AdminRepository` or a single unscoped data client.

## 6. Special access paths use the same boundary

### Search and analytics

- Search filters by authorized workspace before scoring, pagination, snippets, counts, and facets.
- Search indexes and cached results inherit the source record's workspace and classification.
- Analytics aggregate only records in the authorized scope. Platform-wide aggregates use a separate operational pipeline and must not expose private content by default.

### Files and object storage

- Resolve a file reference through a scoped repository before issuing a download or upload capability.
- Object keys are opaque identifiers, not authorization.
- Signed URLs are short-lived and constrained to one object and operation; issuance itself requires authorization.
- Validate file type, size, malware status, ownership, retention, and deletion state.
- Derivatives, previews, OCR, embeddings, and extracted text inherit source ownership/classification.

### AI retrieval and tools

- Resolve every selected context item through the same scoped repository boundary before retrieval.
- Apply workspace and delegation filters before content reaches the model.
- Re-check authorization and delegation at tool execution time, not only when the conversation starts.
- Read delegation does not imply write, publish, send, delete, or other external-action authority.
- Conversation history, user-approved memory, and transient context selection remain distinct records.

### Background jobs and scheduled work

- Queue a signed/integrity-protected job envelope containing actor, workspace, purpose, permitted actions/resources, issued-at, expiry, and idempotency key; do not treat a raw workspace ID as authority.
- At execution, validate envelope integrity and expiry, confirm account/membership/delegation remains active, and re-authorize the exact action.
- Use a fresh scoped unit of work. Do not reuse a request transaction or stale authorization object.
- Record actor attribution and outcome. Retries must be idempotent and remain within the original scope.

### Export and deletion

- Export/deletion use dedicated use cases that enumerate only records in the authorized workspace and enforce step-up/confirmation and retention/legal constraints.
- Include derived files/indexes/caches according to the canonical data-governance policy.
- Platform operators cannot invoke member export or deletion merely through platform role.

## 7. Type-level and code-organisation guardrails

- Keep private repository ports in application/domain-facing interfaces; keep database clients and ORM models inside infrastructure adapters.
- Do not export a general-purpose database client to feature components or browser code.
- Make the scoped unit of work a required argument for every private repository method.
- Use distinct types for client selectors and server-authorized scope; avoid structurally interchangeable plain strings where practical (branded IDs or opaque constructors).
- Construct authorized scope only through the authorization service; keep its constructor/module private.
- Separate public/shared/operational ports from private workspace ports.
- Avoid methods named `findAll()`, `getById(id)`, or `update(id, patch)` on private repositories unless they require the scoped unit of work and enforce tenant predicates.
- Add lint/static checks where practical to prevent direct adapter imports from UI/features and direct database access outside adapters.
- Do not over-generalise. A domain-specific repository with explicit scope is safer and easier to review than a universal abstraction that hides query semantics.

TypeScript types are developer guardrails, not runtime security. The trusted server must validate every scope and enforce authorization regardless of compile-time types.

## 8. Required contract tests

Tests must use at least two synthetic workspaces and principals. Cover:

1. Missing principal cannot construct an authorized scope.
2. Client-supplied account, role, owner, or workspace values cannot impersonate another actor.
3. A principal without active membership cannot obtain the target workspace scope.
4. A member can read their own record.
5. A member cannot read another workspace's record by changing its ID.
6. List/search/count/facets never include another workspace's records.
7. Create always assigns the authorized workspace, ignoring/rejecting spoofed ownership fields.
8. Update/delete cannot mutate another workspace's record, including bulk operations.
9. Cross-workspace relationship references are rejected unless explicitly permitted.
10. Missing transaction identity context fails closed.
11. Transaction-local identity does not leak across reused connections, concurrent requests, rollback, or failure.
12. Expired/revoked sessions, memberships, and delegations deny subsequent access.
13. File URLs, previews, extracted text, embeddings, and exports preserve the source boundary.
14. AI retrieval filters before model submission and tool actions re-authorize.
15. Background jobs revalidate scope at execution and cannot expand their queued grant.
16. Platform operational roles cannot access private repositories through alternate paths.
17. Shared templates remain distinct from member-specific enrollment/progress.
18. Public projections expose only explicitly approved fields.

Tests must assert both the result and absence of leakage through counts, error differences, logs, traces, caches, and timing-sensitive response paths where appropriate.

## 9. Operational and database enforcement

Repository predicates are mandatory even if the selected database also supports row-level security. Database RLS is defense in depth, not a substitute for verified identity, authorization, or safe query construction.

If PostgreSQL is selected:

- Set identity context only from trusted server code after session verification and workspace authorization.
- Use transaction-local context in the same transaction as tenant queries.
- Use a dedicated runtime role without superuser or `BYPASSRLS`; keep migration/administrative credentials separate.
- Ensure policies and grants match repository permissions and test behaviour under the actual runtime role and pooling topology.
- Treat custom session variables as context carriers, not cryptographic identity; arbitrary SQL execution or a compromised trusted process may be able to change them.

Equivalent guarantees must be evaluated if another datastore is selected.

## 10. Phase 1 decisions and implementation gates

Before implementation, Phase 1 must settle:

- Canonical account/workspace/membership identifiers and the final ownership mapping.
- Whether scope is resolved per request or per use case, and how multi-resource operations authorize each resource.
- Permission vocabulary and resource-class mapping for every repository operation.
- Transaction and connection-pooling semantics of the selected persistence adapter.
- How service delegations and job envelopes are issued, verified, revoked, and rotated.
- How public/shared/operational/audit ports are isolated from private workspace ports.
- Test strategy for concurrency, bulk operations, search/indexes, files, exports, and alternate access paths.

This document completes only the repository-contract design deliverable. It does not complete Phase 1, authorize Phase 2, select a provider, or claim any repository/security code has been implemented.
