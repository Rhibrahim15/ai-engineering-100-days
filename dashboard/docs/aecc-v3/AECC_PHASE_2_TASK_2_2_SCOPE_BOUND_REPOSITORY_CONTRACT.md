# AECC Phase 2 — Task 2.2: Scope-Bound Repository Contract

**Status:** Application contract migrated; persistence adapter enforcement remains outstanding.
**Branch:** `work/aecc-personal-workspace-v3`

## Implemented application boundary

- Authorization lookup is exposed separately as `UnitOfWork.workspaceAccess`.
- `authorizeWorkspace` validates trusted principal, requested workspace selector, returned record identity, active workspace/membership state, and domain invariants before issuing the branded scope.
- `UnitOfWork.execute(scope, callback)` requires the authorized scope and exposes only repositories already bound to it.
- PlanItem repository methods no longer accept workspace IDs: create accepts business fields only, list accepts no tenant selector, find accepts only the item ID, and conditional update accepts item ID plus expected version.
- Use cases verify returned records against the authorized scope.
- Application test doubles have been migrated to the scoped contract.

## Mandatory adapter enforcement still outstanding

No production persistence adapter currently implements this port. The interface alone does not prove tenant isolation.

Every adapter implementing `UnitOfWork.execute` MUST, inside the same transaction used for the private-data operation:
1. Re-read membership using `scope.accountId`, `scope.workspaceId`, and `scope.membershipId`.
2. Confirm workspace and membership are active and the current role still equals `scope.role`.
3. Fail closed if membership is missing, revoked, suspended, moved, or has changed role.
4. Bind every repository query and mutation to the verified workspace.
5. Derive record ownership from scope, never input.
6. Make conditional updates atomic across workspace, record ID, and expected version.

TypeScript branding is a compile-time guardrail, not proof of identity, membership, or permission at runtime.

## Verification boundary

Application tests cover authorization outcomes, scoped repository signatures, ownership validation, lifecycle operations, and optimistic concurrency behaviour. They do not replace adapter-level tests for the selected database/runtime role, connection pooling, transaction-local identity propagation, revocation races, or row-level security. Do not mark tenant isolation complete until adapter-level tests exist and pass.
