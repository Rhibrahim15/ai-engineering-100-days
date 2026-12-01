# The Day I Spent Building a Database Instead of Features — And Why It Was Worth It

**AECC engineering journal · 1 December 2026**  
**Workstream:** AI Engineering Command Centre (AECC)  
**Experiment:** Disposable Cloudflare Workers + Neon PostgreSQL proof-of-fit  
**Status:** Technical proof-of-fit; not production-ready

---

## The feature I did not build

A workspace product can look deceptively complete. There can be a dashboard, navigation, project cards, notes, tasks, and a polished interface. But if the persistence layer cannot reliably separate one person's data from another's, the product is not ready to hold real work.

That was the problem behind this experiment.

AECC is being designed as a personal workspace first, with a possible invitation-only multi-user model later. Its existing planning documents already set an important boundary: private workspace records must remain private, identity and membership must be enforced server-side, and the infrastructure strategy must be free/no-cost-first without weakening security or silently creating costs.

Instead of adding another visible feature, I spent this session testing a small but foundational question: could a disposable Worker connect to PostgreSQL and demonstrate row-level tenant separation under a restricted runtime database role?

The experiment was deliberately narrow. It used synthetic users and records, a disposable schema, no production domain, no real member content, no R2, no payment method, and no paid plan. The goal was evidence, not a provider-selection announcement.

## The first lesson: a database connection is not the same as a safe database connection

The test architecture used a Cloudflare Worker as the API boundary, Cloudflare Hyperdrive as the connection layer, and Neon PostgreSQL as the relational database.

A first important check was the database role used by the application runtime. During the setup, a role with elevated privileges was identified as unsuitable for the tenant-isolation test: the observed role inherited privileged access and had RLS bypass capability. A role that can bypass row-level security cannot be the identity used to demonstrate that row-level policies protect ordinary application traffic.

A dedicated runtime role, `aecc_pof_runtime`, was therefore used for the proof-of-fit. The catalog inspection returned:

| Attribute | Observed value |
|---|---:|
| Superuser | false |
| Bypass RLS | false |
| Inherit | false |
| Can login | true |
| Create roles | false |
| Create databases | false |

This is a useful design distinction: the role that owns or administers a database is not the same role that should serve routine application queries. The runtime identity should have only the privileges required by the application path.

These observations describe this disposable setup. They should not be read as a universal statement about Neon defaults or every Neon-created role.

## Row-level security became the centre of the experiment

The proof-of-fit schema was named `aecc_pof`. It contained three tables:

- `workspaces`
- `memberships`
- `test_records`

Row-level security was enabled and forced on all three tables. A catalog query against PostgreSQL's relation metadata confirmed both `rowsecurity=true` and `forcerowsecurity=true` for each table.

Six policies were present, all scoped to the runtime role:

| Table | Policy | Operation |
|---|---|---|
| memberships | `membership_select_own` | SELECT |
| test_records | `record_select_member` | SELECT |
| test_records | `record_insert_member` | INSERT |
| test_records | `record_update_member` | UPDATE |
| test_records | `record_delete_member` | DELETE |
| workspaces | `workspace_select_member` | SELECT |

The policies used a transaction-local application identity setting, `app.user_id`, together with membership checks. The Worker established the identity inside a transaction and then executed the operation being tested.

That transaction-local detail matters. Identity context should not accidentally persist beyond the transaction or leak into a later operation when a database connection is reused.

## The live Worker test

The live test was executed against the deployed disposable Worker on 1 December 2026. The Worker response reported:

| Metric | Result |
|---|---:|
| Tests executed | 14 |
| Passed | 14 |
| Failed | 0 |

The passing checks covered:

1. User A can read their own workspace.
2. User A can read their own record.
3. User A cannot read User B's workspace.
4. User A cannot read User B's record.
5. User A cannot update User B's record.
6. User A cannot delete User B's record.
7. User A cannot insert into User B's workspace.
8. User B can read their own workspace.
9. User B can read their own record.
10. User B cannot read User A's workspace.
11. User B cannot read User A's record.
12. Transaction identity does not leak into the next transaction tested on the same client.
13. Missing identity cannot read records.
14. Missing identity cannot read workspaces.

The database was inspected after the Worker test. Both original synthetic records remained present and unchanged:

| Synthetic record | Workspace | Title |
|---|---|---|
| A | `11111111-1111-4111-8111-111111111111` | Private record belonging to A |
| B | `22222222-2222-4222-8222-222222222222` | Private record belonging to B |

The result is encouraging: the tested runtime path denied the cross-tenant operations in the test matrix while allowing each synthetic user to read their own test data.

## What the result proves—and what it does not

The result proves only what was executed and observed in this disposable harness:

- The Worker reached the PostgreSQL database through the configured connection path.
- The connection used the dedicated non-superuser, non-BYPASSRLS runtime role.
- RLS was enabled and forced on the three test tables.
- The six inspected policies were assigned to the runtime role.
- The 14 specific Worker checks returned the expected outcomes.
- The two original synthetic records were still present and unchanged after the tests.

It does **not** prove that AECC is production-ready or that every possible tenant escape has been eliminated.

Most importantly, `app.user_id` is a PostgreSQL custom setting, not an independent authentication system. If a compromised Worker or an attacker with arbitrary SQL access can choose that setting, the setting alone does not prove the caller's identity. A production design must derive identity from a verified server-side authentication session and propagate it through a trusted boundary. The database policy then acts as a second enforcement layer, not as a replacement for authentication.

The harness also used fixed synthetic identities. It did not complete a full authentication lifecycle, account recovery, invitation redemption, or real user/session revocation. It did not test successful writes within a user's own workspace. The identity-leak check covered the next transaction on the same client; it was not a comprehensive concurrency or connection-pool reuse test across independent Worker requests.

Backups and restores, export and deletion, data-region suitability, operational recovery, quota exhaustion, and production monitoring remain separate release gates in AECC's test strategy.

## Why this was still worth doing

The point of an infrastructure proof-of-fit is not to create a green checkmark. It is to expose the assumptions that would otherwise be hidden beneath product features.

This small experiment helped separate four questions that are easy to blur together:

1. Can the application runtime connect to the database?
2. Is the runtime database identity appropriately restricted?
3. Do database policies enforce the tested workspace boundary?
4. Is the identity supplied to those policies trustworthy?

The first three received useful, observable evidence for this narrow test. The fourth remains a major design and implementation task.

That is progress. It is better to discover the gap while the database contains synthetic fixtures than after real users have stored private work in the system.

## Current disposition

Keep this result as evidence for the Candidate A proof-of-fit. Do not treat it as final provider selection or production approval. Continue against the existing AECC release gates: verify real-session identity propagation, broaden tenant-isolation coverage, test safe writes, exercise pooled/concurrent requests, and complete backup/restore, export/deletion, privacy, quota, and recovery work before any member pilot.

The visible feature work can wait. A trustworthy workspace needs a trustworthy foundation.

---

## Experiment facts

| Item | Observed setup |
|---|---|
| API runtime | Cloudflare Worker |
| Database connection layer | Cloudflare Hyperdrive |
| Database | Neon PostgreSQL |
| Test schema | `aecc_pof` |
| Runtime role | `aecc_pof_runtime` |
| Tables | `workspaces`, `memberships`, `test_records` |
| RLS | Enabled and forced on all three tables |
| Policies | Six, assigned to the runtime role |
| Synthetic test result | 14/14 passed |
| Test date | 1 December 2026 |
| Production data used | No |
| Paid plan or payment method used | No |

## Related records

- [Architecture diagram](./architecture.md)
- [Tenant-isolation test flow](./tenant-isolation-flow.md)
- [Evidence notes](./evidence/README.md)
- Canonical AECC provider scorecard: [AECC_PROVIDER_SCORECARD_AND_POF.md](../AECC_PROVIDER_SCORECARD_AND_POF.md)
- Canonical AECC test strategy: [AECC_TEST_STRATEGY.md](../AECC_TEST_STRATEGY.md)
