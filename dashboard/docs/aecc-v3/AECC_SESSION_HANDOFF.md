# AECC Personal Workspace — Session Handoff v5.3

## Current objective

Complete the founder's private AECC Personal Workspace, then run an invitation-only multi-user pilot on the tenant-aware architecture. Academy remains deferred until Personal Workspace acceptance and separate explicit approval.

## Canonical planning documents

- Product Specification: AECC Product v4.0
- Architecture: AECC Architecture v4.5
- Roadmap: AECC Roadmap v4.2
- Backlog: AECC Implementation Backlog v4.3
- Multi-user policy: AECC Multi-User Platform v1.5
- Decisions: AECC Decision Register v4.0 (includes D-019 through D-027)
- Data Model: AECC Data Model v4.3 (continue Phase 1 review)
- Authentication and entry UX: AECC Authentication and Entry UX v1.0
- AI Mentor contract: AECC AI Mentor v1.0
- Test strategy: AECC Test Strategy v2.3
- Authorization model: AECC Authorization and Permission Model v1.1
- Data governance: AECC Data Governance and Trust Boundaries v1.0

## Verified current-state facts

- Repository: `Rhibrahim15/ai-engineering-100-days`.
- Existing application stack: React 19, TypeScript 7, Vite 8, React Router 7.
- Public portfolio and workspace shell/navigation exist.
- Most private workspace routes are placeholders or generic module pages.
- The inspected GitHub main baseline has no backend, database, or durable workspace persistence.
- The documentation branch `docs/aecc-personal-workspace-v3` is 24 commits ahead of `main`, 0 behind at its latest comparison. The working branch `work/aecc-personal-workspace-v3` is 6 commits ahead of the documentation branch and 0 behind at the latest comparison.
- The planning branch contains documentation only; no application code was added through those planning commits.
- Local working tree was inspected after reconciliation: modified `dashboard/src/App.tsx`, `day01/README.md`, `day01/notes.md`, `day01/reflection.md`; untracked `dashboard/src/hooks/useWorkspaceClock.ts`. The earlier Day 01 edits are superseded by the agreed fresh challenge restart; preserve them as historical/uncommitted material until safely reviewed, but do not treat them as active work.
- The local App change integrates the clock hook. Preserve it; do not replace it with a guessed implementation.
- Dashboard production build passed with the local clock hook integrated.
- The earlier Day 01 Python tests passed 4/4, but that attempt is now superseded and must not be counted toward the fresh 100-day challenge.
- The new 100-day challenge baseline is 0/100; do not carry forward the old `in_progress_days: 1` state. Preserve historical files and automation until a deliberate compatible reset/adaptation is planned.
- Existing challenge directories, progress files, update script, and GitHub Actions workflow must be preserved.

## Approved product decisions

- Complete founder's private workspace first.
- Preserve public portfolio and existing 100-day automation.
- Design for multi-tenancy before finalising persistence.
- IndexedDB may be an offline/cache adapter; it is not the authority for identity, invitation, entitlement, or access control.
- Do not assume a backend/database provider from another project.
- Initial membership is invitation-only; no public self-registration.
- Invitation links are unique, single-use, expiring enrolment credentials, not login/API credentials.
- Default invitation expiry is seven days; administrator can customise expiry and revoke unused links.
- One successful redemption permanently consumes the link.
- Each member receives a fresh isolated workspace and independent challenge instance.
- Shared templates and personal progress remain separate.
- Routine admin access to private member content is prohibited. Break-glass uses hybrid approval: dual-control by default when a second authorised administrator is available; a single authorised administrator may activate only for a serious, time-critical incident when a second approver is unavailable or unsafe to wait for. The emergency path requires documented rationale, least-privilege scope, automatic expiry, tamper-evident audit, member notification (with only narrowly justified and reviewed delay), and mandatory independent retrospective review.
- Each account receives one default personal workspace. The account-to-workspace membership model supports additional workspaces later; this does not approve shared/team workspaces or multi-owner collaboration.
- GitHub integration is optional per member.
- AI Mentor access requires usage/cost controls and privacy boundaries.
- Academy is deferred pending explicit approval.

## Working rules

1. Do not repeat inspections already completed unless new changes make them necessary.
2. Read the exact current file before editing it.
3. Preserve uncommitted work; never reset, clean, force-push, or discard local changes.
4. Work on a feature branch; no destructive branch operation without a preservation plan.
5. Implement one coherent workflow at a time.
6. Run relevant build, lint, unit, integration, and end-to-end tests; report exact results.
7. Do not mark a module complete because its route or UI exists.
8. Do not invent activity, progress, reminders, analytics, or test results.
9. Keep private workspace data separate from the public portfolio.
10. Keep the existing 100-day automation contract compatible.
11. Academy remains deferred until explicit user approval.
12. Prefer complete, reviewable file changes and explain exactly what changed.

## Phase 0 status

Local branch reconciliation was verified by the user: `work/aecc-personal-workspace-v3` was created from `main`, the remote documentation branch was fast-forwarded into it, and the previously uncommitted dashboard/Day 01 files plus untracked clock hook remained present. No local destructive operation was performed.

The working branch contains subsequent documentation commits recording the break-glass policy, fresh challenge restart, and multi-workspace ownership decision. The GitHub connector updates the remote branch; the user's local branch must fetch and fast-forward these later commits when ready. Do not claim those commits are already present locally.

The earlier Day 01 attempt is superseded. The fresh challenge baseline is 0/100; do not carry forward the old progress state. Preserve historical files and reusable automation until a deliberate compatible adaptation is designed.

The v4.2 roadmap, architecture, product scope, backlog, data model v4.1, test strategy, multi-user policy v1.4, authentication/entry UX, decision register v3.5, and this handoff are the canonical planning documents.

## Phase 1 status

D-023 records the user's approval of the hybrid break-glass model. The architecture and test strategy now describe the default dual-control path and constrained single-operator emergency exception. Exact eligible roles, maximum duration, notification-delay criteria/SLA, reviewer assignment/SLA, and audit retention remain open Phase 1 design items.

D-021 approves break-glass emergency administrator access under strict controls. D-022 approves one default personal workspace per account with a relationship model that can support additional workspaces later. Exact workspace-creation, membership, and role constraints remain part of Phase 1 design.

## Authorization model status

The proposed Phase 1 permission matrix is documented in `AECC_AUTHORIZATION_MODEL.md` v1.0. It separates platform roles, workspace membership, break-glass requester/approver/reviewer capabilities, and delegated AI/service identities. The matrix is a security-design baseline, not an implementation claim. Remaining decisions include exact role eligibility, step-up authentication, break-glass duration, notification/review SLAs, audit retention, and emergency escalation. The user has agreed to proceed with this design work; no specific permission exceptions beyond previously approved decisions should be treated as separately approved without confirmation.

## Data governance and trust-boundary status

The user approved proceeding with data classification, trust boundaries, data lifecycle, and threat severity. These are documented in `AECC_DATA_GOVERNANCE_AND_TRUST_BOUNDARIES.md` v1.1 and referenced by the architecture, data model, authorization model, and test strategy. Initial risk ratings are qualitative inherent-risk estimates, not measured residual risk. D-024 now approves a short, clearly disclosed account-deletion recovery grace period, followed by permanent deletion from active systems; backup copies expire under a defined lifecycle, with only authorised, narrowly scoped, documented, and reviewed legal/security holds allowed to delay deletion. The exact hard-delete execution details, legal/security hold procedure, archival triggers, provider residency/AI terms, encryption/key management, RPO/RTO, incident SLAs, and residual-risk ownership remain open Phase 1 decisions. D-026 export behaviour must be validated against applicable law and selected-provider contracts before release. D-025 retention periods must be validated against applicable law and selected-provider contracts before release.

## Latest approved decision

D-024 records the user's approval of the account-deletion policy described above. The policy is approved at the principle level; exact timing and operational procedures remain open and must be defined before implementation. The remote working branch has been updated; the user's local branch has not yet fetched these latest documentation commits.

D-025 records approval of the baseline retention schedule: 30-day account-deletion recovery window; 35-day rolling backup retention; 12-month security audit and authentication-event retention; 24-hour temporary export lifetime; 90-day minimal invitation evidence; operational metadata review/removal within 90 days after account closure; active-account retention for personal workspace records; source-bound retention for uploaded files/previews; member-controlled AI conversation retention; task-bound transient AI context; and public content until authorised unpublication/removal with CDN invalidation. Legal and provider-specific validation is a mandatory release requirement. The schedule is approved as policy, not as evidence of implementation.

D-026 records approval of a complete, portable, securely delivered member export. Members may export all authorised workspaces or a selected scope. The package includes JSON records, applicable CSV tables, original uploads, saved/generated artifacts, AI conversation history, relevant settings, metadata/provenance, and a checksum manifest; it excludes credentials/secrets, internal security/audit records, other members' private data, and non-exportable provider-internal data. Delivery requires authenticated ownership, step-up verification for full exports, explicit scope confirmation, an encrypted asynchronous archive, re-authentication, a single-use scoped link, and 24-hour expiry/revocation. Legal and provider-specific portability validation remains a release requirement. This is an approved policy, not an implementation claim.

## Affordability constraint

D-027 records the user's explicit affordability constraint: evaluate genuinely free/no-cost infrastructure and AI options first. Prefer zero-cost options that still satisfy security, privacy, portability, and operational requirements. For every free tier, verify quotas, expiry/inactivity suspension, payment-card requirements, overage and automatic-upgrade behaviour, regional availability, and upgrade triggers. Never activate a paid plan, paid API, recurring commitment, or service that may incur charges without the user's explicit prior approval and a stated cost estimate. Design quotas, rate limits, budget alerts, and kill switches before enabling metered services. If no safe free option exists, explain the gap and offer low-cost alternatives for approval; do not silently incur costs or weaken security.

## Provider evaluation status

A preliminary free/no-cost-first provider evaluation is recorded in `AECC_PROVIDER_EVALUATION.md` v0.1 (desk-research snapshot dated 30 November 2026). Candidate families include Cloudflare Pages/Workers/D1/R2, Neon Postgres, Supabase, Better Auth, Clerk, Firebase Spark, and local/open-weight AI. Candidate A (Cloudflare Pages + Workers + Neon Postgres + Better Auth + optional R2) is the leading candidate for deeper proof-of-fit, not a selected or approved stack. Supabase and a Cloudflare-native D1 option remain comparison alternatives. Important free-tier risks include Supabase inactivity pausing and lack of automatic free backups, Cloudflare D1 daily hard quota enforcement, R2 billing activation/overage verification, and Vercel Hobby's personal/non-commercial restriction. No provider account, paid plan, billing method, production database, or integration has been created or selected. Provider terms, quotas, regions, card requirements, overage behaviour, and legal/provider-specific privacy requirements must be rechecked before selection.

## Next execution step

Continue Phase 1 by finalising entity relationships, authorization rules, threat model, break-glass activation and oversight controls, and provider evaluation using `AECC_PROVIDER_EVALUATION.md`, applying D-027 free/no-cost-first selection and cost controls. Next, create a weighted comparison and propose disposable proof-of-fit tests; obtain explicit approval before provisioning any provider resources. Do not begin feature implementation or select a backend/auth provider before the Phase 1 decision gate is satisfied.


## Provider scorecard and proof-of-fit status

A weighted, provisional comparison is recorded in `AECC_PROVIDER_SCORECARD_AND_POF.md` v0.1. Current desk-research scores: Candidate A (Cloudflare Pages + Workers + Neon PostgreSQL + Better Auth) 77/100; Candidate B (Cloudflare Pages + Supabase Free) 73/100; Candidate C (Cloudflare Pages + Workers + D1) 65/100. These are transparent engineering judgments, not measured benchmarks or security approvals. Candidate A is recommended as the first proof-of-fit target only; no provider is selected.

The document defines mandatory pass/fail gates and ten disposable proof-of-fit tests covering billing boundaries, runtime/database compatibility, authentication, invitation redemption, tenant isolation, backup/restore, export/deletion, file access, quota exhaustion, and operational recovery. Tests must use synthetic data only. No hosted test resource is authorised yet; obtain explicit approval for the exact disposable resources and account requirements before provisioning. No payment method, paid service, production domain, or production data may be introduced under the current approval.

## Next execution step

Review the weighted criteria and scores, then decide whether to approve the narrowly scoped Candidate A disposable proof-of-fit. If approved, specify only the minimum test resources and use synthetic data. If Candidate A fails a mandatory gate, test the same requirements against Candidate B or C rather than relaxing security, backup, privacy, or cost controls. Feature implementation and provider selection remain blocked until the Phase 1 decision gate is satisfied.


## Candidate A proof-of-fit approval

On 30 November 2026, the user approved a narrowly scoped disposable Candidate A proof-of-fit: Cloudflare Workers + Neon PostgreSQL, synthetic data only, disposable resources, no R2, no production domain, no production data, no payment method, no paid plan, and no automatic upgrade. Stop immediately if either provider requires billing activation or the free-tier boundary is unclear. This is not provider selection, production deployment, or permission to incur charges.

The available connected tools do not provide direct Cloudflare or Neon account provisioning. Hosted setup is therefore pending the user's provider account access and verification of the no-charge onboarding path. Do not claim resources have been created. Continue with preparation and local/no-account test harness work where possible; do not request or accept passwords, API tokens, or secrets in chat. Use a secure provider interface for any secret entry if a supported workflow becomes available.

## Immediate next step

Prepare the minimal Worker + Neon test harness and setup checklist, with synthetic fixtures and explicit teardown instructions. Before creating hosted resources, verify account eligibility, card/billing requirements, plan limits, overage behaviour, and region from the provider's current UI/docs. If the free-only path cannot be confirmed, stop and ask the user before proceeding.


## Provider account readiness update

On 1 December 2026, the user confirmed existing Cloudflare and Neon accounts are both on free plans, with no billing method and no paid subscription configured. This is account readiness only: no Worker, Neon project/database, production resource, or integration has yet been created. The previously approved Candidate A disposable proof-of-fit boundary remains unchanged: Cloudflare Workers + Neon PostgreSQL, synthetic data only, no R2, no production domain/data, no payment method, no paid plan, and no automatic upgrade. Before creating each resource, verify the provider UI still shows the free/no-billing path and stop if billing activation or unclear overage behaviour appears.

## Immediate next step

Guide the user through creating one disposable Neon project/database on the free plan. Use a clearly marked test name and region chosen after checking availability/latency and provider terms. Do not ask the user to paste credentials or connection strings into chat. Store secrets only in the provider's secure interface or an approved secret-entry flow. Then prepare a minimal Worker connection test with synthetic data and explicit teardown instructions.


## Database proof-of-fit update — 1 December 2026

The disposable Candidate A test has now been completed. Verified topology: Cloudflare Worker `aecc-pof-worker` → Hyperdrive binding `aecc-pof-runtime` → Neon PostgreSQL `neondb`. The isolated test schema was `aecc_pof`; its tables were `workspaces`, `memberships`, and `test_records`. A dedicated `aecc_pof_runtime` role was used, with no superuser, BYPASSRLS, role-creation, or database-creation privileges.

RLS and FORCE ROW LEVEL SECURITY were confirmed on all three tables. Six policies were assigned to the runtime role. The Worker harness reported **14/14 checks passed** for the tested synthetic-identity scenarios: own-tenant reads, cross-tenant read/write denial, missing-identity denial, and transaction identity non-leakage to the next transaction on the same client. A post-test query confirmed both synthetic records remained present and unchanged.

The detailed report is in `database-proof-of-fit/`. This result validates only the tested path and policies. It does not constitute a complete security audit, production readiness, or provider selection. In particular, `app.user_id` is a PostgreSQL custom setting, not an independent authentication boundary; production identity must be derived from a verified server session and propagated through a trusted transaction boundary. Own-tenant write success, broad concurrent/pool-reuse tests, authentication, invitation redemption, backup/restore, export/deletion, file access, quota exhaustion, and operational recovery remain unproven.

### Updated immediate next step

1. Complete the Phase 1 security/architecture close-out: verified-session identity propagation, permission matrix and tenant-scoped repository contracts, invitation atomicity/provisioning, break-glass operating parameters, and threat-model review.
2. Reconcile the remaining provider gates: authentication, invitation, backup/restore, export/deletion, file access, quota exhaustion, operational recovery, current provider terms/regions/privacy, and no-cost boundaries.
3. Hold the Phase 1 decision gate. Do not select Candidate A or start Phase 2 implementation until the gate is reviewed and explicitly accepted.

The user's free/no-cost boundary remains in force: no payment method, paid plan, automatic upgrade, production domain/data, or unapproved billable service.

## Current execution handoff — 2 December 2026

The previous "Next execution step" notes in this handoff are historical and superseded by the current consolidated review. Continue from `AECC_PHASE_1_CLOSURE_REVIEW.md`.

### Current verified disposition

- Branch: `work/aecc-personal-workspace-v3`.
- Consolidated Phase 1 review created and committed.
- Approved invitation policy decisions D-INV-001 through D-INV-007 remain approved.
- D-ACC-001 MFA policy remains approved.
- D-SESSION-001 is now approved: members 12-hour idle / 7-day absolute; platform administrators 30-minute idle / 8-hour absolute; sensitive-action step-up freshness 10 minutes.
- Candidate A disposable Worker/Hyperdrive/Neon POF remains 14/14 for its defined synthetic tests only; Candidate A is not selected.
- Identity/session and tenant-scoped repository contracts are documented; implementation and broad verification remain open.
- Phase 1 policy/design baseline is **CLOSED/ACCEPTED** on 2 December 2026; Phase 2 provider-neutral foundations are **ACTIVE**. Live provider-backed capabilities remain gated by P0 evidence.
- No paid plan, payment method, automatic upgrade, production domain/data, or unapproved metered service is authorised.

### Immediate next action

Continue Phase 1 close-out under the approved policy baseline. Finalise legal/security-hold and break-glass operational parameters; reconcile the authorization matrix, data model, trust boundaries and threat model; revalidate provider capabilities and no-cost constraints; then complete the remaining synthetic proof-of-fit and backup/restore evidence. Do not reopen approved D-SESSION-001 or D-RECOVERY-001 absent material new evidence.

Preserve local uncommitted application and Day 01 files, the untracked clock hook, public portfolio, and existing 100-day automation. Do not reset, clean, force-push, overwrite unrelated work, select a provider, or start Phase 2 prematurely.


## D-SESSION-001 approval record — 2 December 2026

The user explicitly approved: member interactive session idle timeout 12 hours and absolute lifetime 7 days; platform-administrator idle timeout 30 minutes and absolute lifetime 8 hours; sensitive-action step-up freshness 10 minutes. These are approved policy values. Provider enforcement and automated tests remain outstanding. Next: operationalise approved legal/security-hold and break-glass principles; D-RECOVERY-001 is already approved.


## D-RECOVERY-001 approval record — 2 December 2026

The user approved fail-closed exceptional recovery. If all registered recovery channels are lost and the identity provider cannot establish sufficiently strong ownership proof, AECC denies recovery. Support personnel cannot override identity using personal details, workspace knowledge, support messages, or invitation links. Any future exception requires separate explicit approval and independent high-assurance review. Provider capability verification and recovery tests remain outstanding. Next work: finalise operational legal/security-hold and break-glass parameters, provider validation, and technical evidence.

## Phase 1 policy roundup — 2 December 2026

The user has approved all recommended Phase 1 policy decisions. The approved baseline includes D-INV-001–007, D-ACC-001, D-SESSION-001, D-RECOVERY-001, D-024/D-025, D-026, D-021/D-023 and D-027. The precise session values are member 12-hour idle / 7-day absolute, administrator 30-minute idle / 8-hour absolute, and 10-minute step-up freshness. Exceptional recovery is fail-closed when sufficient ownership proof is unavailable.

### Current status and next work

- Policy approval is recorded; do not ask the user to re-approve these decisions absent material new evidence.
- Finalise legal/security hold governance and operational break-glass parameters/runbook.
- Reconcile authorization matrix, data model, trust boundaries, threat model and architecture.
- Revalidate provider terms/capabilities and free-tier boundaries. Candidate A is not selected.
- Complete remaining synthetic evidence: verified identity propagation, own-tenant writes, concurrency/pool reuse, invitation atomicity, backup/restore, export/deletion, file access, quota exhaustion and operational recovery.
- Define cost ceilings, quotas, alerts and kill switches without enabling paid usage.
- Conduct final Phase 1 exit review and obtain explicit user acceptance.

**Phase 1 is accepted for transition. Phase 2 provider-neutral foundation work is active; live capabilities remain evidence-gated.** No paid plan, payment method, automatic upgrade, production domain/data, provider selection or unapproved metered service is authorised. Preserve local uncommitted dashboard/Day 01 work and existing automation; do not reset, clean, force-push or overwrite unrelated work.


## Phase 1 accepted; Phase 2 started — 2 December 2026

The user explicitly directed: “let's finalize this phase and move to the next,” confirming approval of all recommended policies. Record Phase 1 as **CLOSED for policy/design decisions** and Phase 2 as **ACTIVE for provider-neutral foundation work**. This is not a claim that the system is production-ready.

### Accepted policy baseline — do not reopen absent material new evidence

D-INV-001–007 (invitation/provisioning); D-ACC-001 (MFA); D-SESSION-001 (member 12h idle / 7d absolute, administrator 30m idle / 8h absolute, step-up 10m); D-RECOVERY-001 (fail-closed recovery); D-024/D-025 (deletion and retention); D-026 (member export); D-021/D-023 and D-BREAKGLASS-001 (dual-control default and constrained audited emergency exception); D-HOLD-001 (lawful, narrow, documented, time-limited holds with independent review); D-027 (free/no-cost-first); verified-session identity authority; tenant-scoped repository contracts and no unscoped private-data fallback.

### Phase 2 immediate work

Start with provider-neutral foundations only: inspect the current dashboard structure, define domain types and validation, establish repository/transaction ports and application use cases, and add contract tests. Preserve existing dashboard, public portfolio, Day 01/100-day challenge files, progress schema, scripts, GitHub Actions, and uncommitted local work. Do not reset, clean, force-push, or overwrite unrelated changes.

### Gates that remain mandatory before live capabilities

Provider comparison and free-tier revalidation; identity-provider verification; server-session-to-request-principal propagation; full tenant authorization and write/concurrency/pool tests; atomic invitation provisioning; recovery/session/step-up/revocation tests; backup/restore; export/deletion; file access; quota/abuse; operational recovery; legal/security-hold and break-glass runbooks; RPO/RTO and cost controls. Candidate A remains a POF candidate, not a selected provider. No production/member data, provider selection, paid activation, payment method, automatic upgrade, or unapproved metered service is authorised.

**Next task:** Phase 2 / Task 2.1 — inspect and map the existing dashboard modules and current domain concepts, then define the provider-neutral domain model and validation contract. Do not begin live authentication or database integration yet.


## Candidate A implementation-target approval — 10 December 2026

The founder explicitly approved Candidate A as AECC's implementation target, subject to D-027. Record D-028 and ADR-001 as authoritative. Target: Cloudflare Pages + Cloudflare Workers + Neon PostgreSQL + Better Auth. R2 is optional and excluded until its payment-card/billing activation, overage, and no-charge boundary are independently verified.

### Verified local baseline reported by the user

- Branch: `work/aecc-personal-workspace-v3`.
- HEAD: `50df755` (`docs(aecc): record scope-bound repository contract`); branch was up to date with origin.
- Preserved uncommitted changes: `day01/README.md`, `day01/notes.md`, and `day01/reflection.md`. Do not reset, clean, stash, or overwrite these without the user's instruction.
- From the dashboard directory, `npm test`: 58 passed, 0 failed.
- `npm run lint`: 0 warnings, 0 errors.
- `npm run build`: successful.
- The initial `Set-Location .\dashboard` failed because the user was already inside the dashboard directory; subsequent checks ran successfully from the current directory.

### Immediate implementation sequence

1. Implement the provider-neutral trusted request principal, workspace authorization, repository ports and transaction/unit-of-work contract.
2. Define server/runtime package boundary and Worker entry without disturbing the existing Vite dashboard or challenge automation.
3. Add Better Auth behind an auth/session adapter; map verified sessions to immutable internal account IDs and preserve approved session/recovery/step-up policy.
4. Add Neon migrations and a transaction adapter through the supported Worker connectivity path; verify Hyperdrive/driver transaction pinning and parameterized transaction-local identity.
5. Add least-privilege runtime role, forced RLS, scoped repositories and integration tests.
6. Prove own-tenant writes, cross-tenant denial, concurrency/pool reuse, revocation races, rollback and identity cleanup.
7. Complete backup/restore, export/deletion, quota, privacy, region, monitoring, recovery and incident gates before production activation.

### Non-authorisations and safety gates

D-027 remains binding. No payment method, paid plan, automatic upgrade, billable overage, R2 activation, production domain/data, member onboarding, or public deployment is authorised. Revalidate current provider terms, free quotas, region, privacy, billing and no-cost boundaries before creating or enabling each resource. The disposable POF result (14/14) is narrow evidence only, not production isolation proof. Do not mark tasks complete without implementation and test evidence.
