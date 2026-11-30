# AECC Personal Workspace — Test Strategy v2.3

## Principles

- Test behaviour and data integrity, not only rendering.
- No phase is accepted on screenshots alone.
- Use deterministic fixtures and controllable clocks.
- Never use fake production data to imply real user activity.
- Keep existing 100-day challenge tests and workflow intact.
- Treat tenant isolation and authorization as critical correctness properties.
- Test server-side enforcement; client-side hiding is not a security test.

## Test layers

### Domain unit tests

- Status transitions and validation.
- Study-session duration and pause/resume calculations.
- Planner completion versus actual session records.
- Curriculum progress and challenge progress separation.
- Opportunity deadline calculations.
- Innovation stage gate rules.
- Metric aggregation and timezone boundaries.
- Invitation expiry, revocation, and single-use state transitions.
- Workspace provisioning idempotency rules.
- Shared-template version references and member progress separation.

### Repository and persistence tests

- CRUD operations and ownership scoping.
- Transactions and indexes for the selected persistence adapter.
- Version migrations from every supported schema.
- Export/import round trips.
- Invalid and malformed import rejection.
- Backup/restore and recovery from interrupted operations.
- Referential integrity and deletion behaviour.
- Explicit assignment of legacy records to the founder workspace.
- Queries cannot return records outside the authorized workspace.

### Authorization and security tests

- Unauthenticated requests cannot access private workspace records.
- Member A cannot read, update, delete, export, or infer Member B's records.
- Tampering with workspace IDs or record IDs does not bypass authorization.
- Platform admin cannot automatically read private journals, files, research, or conversations.
- Any approved support access is scoped, time-limited, visible, and audited.
- Break-glass request cannot expose content before approval; when a second authorised approver is available, distinct requester and approver identities are required.
- The single-operator emergency path is available only under the documented serious/time-critical exception; it records why dual approval was unavailable and why delay was unsafe.
- Break-glass scope cannot exceed approved member/workspace, data categories, actions, or incident purpose.
- Break-glass access expires automatically; extension requires a new approval/activation decision; expired/revoked sessions cannot continue accessing content.
- Member notification is sent according to policy; any delay is justified, recorded, time-limited, and followed by notification.
- Every single-operator activation receives independent retrospective review; review outcome and remediation are recorded.
- Audit events capture request, approval/emergency rationale, scope, activation, access/actions, expiry/revocation, notification, and review without copying unnecessary private content.
- Tampering with or deleting audit events is prevented or detected.
- Invitation secrets are high entropy and not stored/logged in redeemable plaintext.
- Expired, revoked, invalid, and redeemed invitation links are rejected server-side.
- Invitation replay and concurrent redemption produce at most one membership/workspace.
- Redemption is rate-limited and does not leak account-existence information.
- Member GitHub credentials and AI context cannot cross tenant boundaries.
- AI entitlements, per-member quotas, platform spending caps, and emergency disable are enforced server-side.

### Authorization matrix tests

- Unauthenticated visitor can read only explicitly public resources.
- Workspace Owner can perform permitted actions in their own workspace but cannot access another workspace.
- Platform Owner can manage approved operational metadata but cannot read member private content by default.
- Second approver can approve/reject a qualifying request but cannot read private content merely by approving.
- Independent reviewer can inspect incident/audit evidence but cannot browse private member content by default.
- AI/service identity can access only explicitly delegated context and actions; delegation expiry/revocation is enforced at execution time.
- Platform role does not imply WorkspaceMembership; workspace membership does not imply platform administration.
- Background jobs, search, exports, file URLs, embeddings, and tool calls repeat server-side authorization.

### Data governance and trust-boundary tests

- Verify C0 publication includes only approved, sanitised fields and does not expose the private source record.
- Verify derived summaries, embeddings, previews, exports, logs, caches, and backups inherit source classification unless a documented review permits otherwise.
- Verify AI/provider transfers contain only selected, authorised, minimum-necessary context and are attributed to the requesting member.
- Verify unauthorised and malformed inputs are rejected at each trust boundary, including uploads, imports, external API responses, and model outputs.
- Verify deletion and revocation propagate to primary records, object storage, previews, caches, search/vector indexes, and provider deletion interfaces where supported.
- Verify temporary export archives and download links expire and cannot be accessed by another account.
- Verify backup restore does not cross tenant boundaries or restore revoked access contrary to policy.
- Verify logs contain no credentials, recovery secrets, or unnecessary private prompt/file content.
- Verify public cache invalidation after unpublishing and the handling of already distributed exports/backups is documented.

### UI/component tests

- Loading, empty, error, and success states.
- Forms validate and persist.
- Keyboard navigation and focus management.
- Search filters and result privacy.
- Confirmation flows for consequential actions.
- Invitation expiry/timezone display and status labels.
- Clear privacy disclosure for optional GitHub and AI context sharing.

### End-to-end journeys

1. Create a plan → start session → pause/resume → complete → verify dashboard and analytics.
2. Create curriculum item → practise → attach evidence → review → verify curriculum status.
3. Update a challenge day → verify existing progress automation remains compatible.
4. Create project → add tasks/milestone → attach GitHub evidence → verify status derivation.
5. Create research question → add paper/note/experiment → record finding with provenance.
6. Capture problem → validate evidence → create innovation case → advance through gate criteria.
7. Save opportunity → record application → set follow-up → verify notification.
8. Select workspace context → ask Mentor → inspect source attribution → approve or reject a proposed write.
9. Approve portfolio item → verify only sanitised projection is public → revoke and verify removal.
10. Create invitation → redeem once → verify exactly one new account/workspace and independent challenge instance.
11. Attempt invitation replay, expiry, and revocation → verify server rejection.
12. Authenticate as two members → attempt cross-tenant reads/writes/exports → verify denial.
13. As platform admin, inspect operational metadata → verify private member content remains inaccessible by default.
14. Connect and disconnect one member's GitHub account → verify no other member can use or inspect the credential.
15. Exhaust a member AI quota → verify server enforcement and platform spending cap.

## Release gates

- TypeScript build and lint pass.
- Unit and integration tests pass.
- Critical end-to-end journeys pass.
- Migration and restore rehearsal succeeds.
- Tenant isolation and invitation-abuse tests pass before member pilot.
- Accessibility review completed.
- Privacy and security review completed.
- Existing portfolio routes and challenge automation regression tests pass.
- User acceptance recorded.

## Evidence

Each accepted backlog item should link to code, tests, and observed behaviour. If a test has not run, report it as not run. Do not claim a passing result without actual output.
