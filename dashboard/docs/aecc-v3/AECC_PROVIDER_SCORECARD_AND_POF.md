# AECC Provider Scorecard and Proof-of-Fit Plan v0.1

**Status:** Historical provisional scorecard, 30 November 2026. Candidate A was approved as AECC's implementation target on 10 December 2026 (D-028 / ADR-001), subject to D-027. The scorecard and disposable proof-of-fit remain supporting evidence, not production-readiness or billing approval.

## 1. Decision boundary

D-027 governs this evaluation: genuinely free/no-cost options first. No account provisioning, billing activation, payment method, paid plan, recurring commitment, or metered API activation is authorised by this document. Any test requiring a provider account or resource must be approved separately before it is created. Prefer disposable test resources with synthetic data only.

The candidate architectures are:
- **A — Open stack:** Cloudflare Pages + Workers + Neon PostgreSQL + Better Auth; R2 optional and excluded from the initial test unless its billing safeguards are verified.
- **B — Integrated stack:** Cloudflare Pages + Supabase Free (PostgreSQL, Auth, Storage).
- **C — Cloudflare-native:** Cloudflare Pages + Workers + D1; R2 optional and excluded from the initial test unless billing safeguards are verified.

## 2. Weighted scorecard

Scores are preliminary engineering judgments on a 1–5 scale (5 = strongest fit). They are based on current public plan documentation and AECC's documented requirements, not on hands-on tests. A higher score does not mean the provider is secure by default.

| Criterion | Weight | A: Cloudflare + Neon + Better Auth | B: Cloudflare + Supabase | C: Cloudflare + D1 |
|---|---:|---:|---:|---:|
| No-cost viability and quota predictability | 20% | 4 | 3 | 4 |
| Tenant isolation and security-control fit | 20% | 4 | 4 | 3 |
| Relational model and portability | 15% | 5 | 5 | 2 |
| Backup, export and recovery fit | 15% | 3 | 2 | 3 |
| Authentication and invitation fit | 10% | 3 | 5 | 3 |
| Operational simplicity | 10% | 3 | 5 | 4 |
| Runtime/deployment fit | 5% | 4 | 4 | 5 |
| File-storage path | 5% | 3 | 4 | 3 |
| **Weighted total** | **100%** | **77/100** | **73/100** | **65/100** |

### Why the scores differ

**A — 77/100 (leading candidate for proof-of-fit, not selected).**
- PostgreSQL aligns with the documented relational domain model and reduces database-specific migration risk.
- Better Auth avoids a per-user auth licence, but AECC must own secure configuration, email delivery, session lifecycle, upgrades, and server-side authorization.
- Neon free quotas look useful for a prototype, but independent off-provider backups and restore rehearsals remain mandatory.
- Cloudflare Workers limits and database connectivity need a real runtime test.
- R2 is not assumed to be free-risk: exclude it until payment-card requirements, billing activation, and hard overage safeguards are verified.

**B — 73/100 (strongest integrated prototype alternative).**
- Supabase bundles PostgreSQL, authentication, and storage and reduces integration work.
- Free projects can pause after a week of low activity; Free does not include automatic database backups. These are significant continuity and recovery concerns for a workspace people may rely on.
- The architecture must demonstrate independent backups and restoration, and the user must accept the inactivity-pause behaviour or choose another tier/provider later. No paid upgrade is assumed.

**C — 65/100 (useful fallback if an all-Cloudflare footprint is decisive).**
- A coherent deployment topology and edge runtime are attractive.
- D1 is SQLite-based, not PostgreSQL. That is a material mismatch against the current relational model and raises migration/portability questions.
- Daily quota enforcement and hard failures must be tested under realistic workflows.
- R2 is excluded until billing safeguards are verified.

### Confidence and caveats

Confidence is **medium-low** because provider documentation cannot establish actual AECC workload fit, tenant isolation, backup recoverability, or legal suitability. Scores should be revised after proof-of-fit. Criteria and weights are explicit so they can be challenged rather than treated as objective facts. Security and privacy release gates are pass/fail requirements; a high aggregate score cannot compensate for a failed gate.

## 3. Mandatory pass/fail gates

A candidate is rejected for production consideration if any of these cannot be demonstrated:
1. Server-derived identity and workspace membership on every private operation.
2. Cross-tenant read/write denial, including direct object references, search, exports, file downloads, background jobs, and AI retrieval.
3. No accidental paid usage, automatic upgrade, or billable overage without explicit user approval.
4. A successful encrypted backup export and restore rehearsal independent of the primary provider's only copy.
5. Member export and deletion workflows compatible with D-024, D-025, and D-026.
6. Suitable data region, privacy terms, subprocessors, retention, deletion, and account-closure terms for intended Nigerian users.
7. Secrets are server-side only; no provider secret or privileged key is exposed to the browser.
8. Quota exhaustion fails safely without corrupting records, leaking data, or silently losing user work.

## 4. Disposable proof-of-fit plan

All tests use synthetic accounts and synthetic content. No real personal journals, files, research, credentials, or member records. No production domain or production database. Each test resource must be explicitly approved, named as disposable, and deleted after evidence is captured.

| Test | What to prove | Evidence required | Stop condition |
|---|---|---|---|
| POF-01 Account and billing boundary | Free eligibility, card requirement, no auto-upgrade, overage behaviour, spending controls | Screenshots/exported plan terms and settings; no payment method added | Any unavoidable billing activation or unclear charge path |
| POF-02 Runtime compatibility | Worker can securely reach the chosen database using supported connection approach | Minimal health check, migration and transaction test; latency/error log | Unsupported driver/runtime or unexpected paid feature |
| POF-03 Authentication | Founder sign-in, secure cookie/session, renewal, revocation, sign-out and recovery design | Automated tests and reviewed cookie/session configuration | Client-only trust, insecure token storage, or missing revocation |
| POF-04 Invitation redemption | Unique high-entropy one-time invite, expiry, revocation, atomic single redemption | Concurrent redemption test; exactly one successful consume | Replay or two successful redemptions |
| POF-05 Tenant isolation | Two synthetic users cannot read/write each other's workspace via any tested API path | Automated negative tests across CRUD, search, file and export routes | Any cross-tenant access |
| POF-06 Backup and restore | Encrypted off-provider logical backup can restore into a clean disposable database | Backup manifest/checksum, restore log, row-count and integrity checks | Restore cannot be completed or relies only on provider restore window |
| POF-07 Export and deletion | Export includes authorised synthetic records; deletion removes active copies and schedules backup expiry | Export inspection, deletion verification, derived-copy inventory | Secret/other-tenant data in export or undeleted active copies |
| POF-08 File access | Private object access is authenticated, scoped, short-lived and revocable | Tests for owner, non-owner, expired link and revoked access | Public-by-default object or cross-tenant download |
| POF-09 Quota exhaustion | Request/compute/database/storage limits fail gracefully | Controlled low-volume quota simulation or documented limit tests | Data corruption, unbounded retries, or accidental billing |
| POF-10 Operational recovery | Logs, alerting, incident evidence, restore procedure and provider outage handling | Short runbook and simulated recovery exercise | No viable recovery or unsafe operator access |

## 5. Recommended test order

1. **Documentation-only gate:** verify account eligibility, free quotas, billing/card requirements, data regions, terms, subprocessors, deletion/export, and quota behaviour for A, B, and C.
2. **No-account local tests:** implement provider-neutral repository, auth, invitation and tenant-isolation contracts with local test doubles; validate domain schema and migrations without connecting to a hosted service.
3. **Disposable hosted proof-of-fit:** only after explicit approval, test Candidate A first. Use synthetic data, minimal resources, no R2 initially, no production domain, and no payment method or paid activation.
4. **Fallback test:** if A fails a mandatory gate, test B or C against the same acceptance criteria; do not lower security or backup requirements to make a candidate pass.
5. **Decision review:** revise scores with actual test evidence, list unresolved risks and estimated future costs, then ask for explicit provider-selection approval.

## 6. Initial technical acceptance criteria

- Domain model and repository contracts remain provider-neutral.
- Every persisted private row has an explicit workspace/owner relationship and database constraints where practical.
- Tenant identity is derived from the verified server session, never trusted from request payloads.
- Invitation redemption is transactional and replay-safe.
- Database migrations are versioned and reproducible.
- Backup files are encrypted before leaving the trusted environment; keys are not stored beside backups.
- Restore is tested into a clean environment, not merely assumed from successful backup creation.
- File metadata and object permissions are checked server-side.
- AI integration remains disabled or local-only until its own privacy, quota, and cost gate passes.
- A provider free-tier limit cannot silently trigger a paid service.

## 7. Current recommendation

Proceed with **Candidate A as the first proof-of-fit target only**, because its PostgreSQL foundation best matches AECC's relational and portability needs while retaining a no-license-cost auth path. This is a recommendation to test, not to select or provision. Candidate B remains a credible integrated fallback if its pause and backup constraints can be safely handled. Candidate C remains a lower-ranked option unless all-Cloudflare simplicity becomes more important than PostgreSQL portability.

**Candidate A disposable proof-of-fit is approved in principle by the user.** The approved boundary is Cloudflare Workers + Neon PostgreSQL, synthetic data only, disposable resources, no R2, no production domain, no production data, no payment method, no paid plan, and no automatic upgrade. Stop if either provider requires billing activation or the free-tier boundary is unclear. This approval does not authorise a paid service, billing method, or production use. Actual hosted provisioning remains pending account access and verification of each provider's no-charge setup path.


## 8. Candidate A proof-of-fit — observed results (1 December 2026)

**Status:** POF-02 runtime/database connectivity and a narrowly scoped portion of POF-05 tenant isolation have been exercised successfully. Candidate A remains **not selected**.

### Tested topology

Cloudflare Worker `aecc-pof-worker` → Hyperdrive binding `aecc-pof-runtime` → Neon PostgreSQL database `neondb`. The disposable test schema was `aecc_pof`, with `workspaces`, `memberships`, and `test_records` tables. The dedicated runtime role was `aecc_pof_runtime`.

### Evidence

- The runtime role was verified as non-superuser and without `BYPASSRLS`, role creation, or database creation privileges.
- Row-level security and FORCE ROW LEVEL SECURITY were enabled on all three test tables.
- Six policies were assigned to the dedicated runtime role, covering workspace/member reads and test-record CRUD.
- The Worker test reported **14/14 checks passed**, including own-tenant reads, cross-tenant read/write denial, missing-identity denial, and transaction identity non-leakage to the next transaction on the same client.
- Post-test inspection confirmed both synthetic tenant records remained present and unchanged.

Detailed experiment notes, topology, and caveats are recorded in [database-proof-of-fit](./database-proof-of-fit/README.md).

### What this proves — and does not prove

This is positive evidence that the tested Worker/Hyperdrive/Neon path can enforce the specific RLS policies under the test harness. It is **not** a complete security audit, production readiness finding, or provider selection.

Important limitations:
1. The test used fixed synthetic identities. The PostgreSQL custom setting `app.user_id` is not an independent authentication boundary. A compromised Worker or arbitrary SQL path able to set that value could impersonate an identity. Production identity must come from a verified server session and be propagated through a trusted, tightly controlled transaction boundary.
2. Own-tenant successful writes were not comprehensively tested.
3. Connection reuse testing covered identity non-leakage to the next transaction on the same client; broad concurrent and pooled-connection stress testing remains outstanding.
4. Authentication/session lifecycle, invitation redemption, backup/restore, export/deletion, file access, quota exhaustion, and operational recovery have not been proven by this experiment.
5. Provider terms, data region, privacy/subprocessor suitability, current free-tier limits, and billing/overage boundaries require a separate current review before selection.

### Scorecard treatment

Do not automatically increase the aggregate candidate score from this single test. Record the result as positive POF evidence against the runtime-compatibility and narrow RLS-isolation criteria; revise numeric scores only after the remaining comparable tests and evidence review. The founder has since approved Candidate A as the implementation target; the historical scores are not a production-readiness rating.


## 9. Implementation-target decision update — 10 December 2026

The founder explicitly approved Candidate A as AECC's implementation target, subject to D-027. The selected target is Cloudflare Pages + Cloudflare Workers + Neon PostgreSQL + Better Auth. R2 remains optional and is excluded from the initial implementation until its billing activation, payment-card requirement, overage behaviour, and hard no-charge boundary are independently verified.

The 1 December 2026 disposable proof-of-fit remains limited to its synthetic identity and tested RLS scenarios (14/14 reported checks). It does not prove the production authentication-to-database identity path, successful own-tenant writes across the application, broad concurrency/pool isolation, revocation races, backup/restore, export/deletion, file access, quota exhaustion, or operational recovery.

Implementation may proceed behind provider adapters and with local/synthetic data. Live production/member capabilities remain blocked until the relevant P0 gates are evidenced and accepted. No payment method, paid plan, automatic upgrade, billable overage, production domain/data, or public deployment is authorised. See ADR-001 and D-028.
