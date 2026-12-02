# AECC Phase 1 — Consolidated Closure Review v1.0

**Review date:** 2 December 2026  
**Branch:** `work/aecc-personal-workspace-v3`  
**Status:** ACCEPTED FOR TRANSITION on 2 December 2026 — residual technical/provider evidence carried as Phase 2 P0 gates  
**Purpose:** consolidate the Phase 1 design decisions, proof already obtained, remaining decisions, and evidence required before Phase 2.

## 1. Decision boundary

Phase 1 defines the architecture, tenancy, identity, authorization, data lifecycle, provider constraints, and security controls. It is not complete merely because design documents exist or a narrow proof-of-fit passes. The user explicitly accepted the Phase 1 policy/design baseline and directed transition to Phase 2 on 2 December 2026. Phase 1 is closed as a policy-and-architecture decision phase. This is not a claim of production readiness: unresolved implementation, provider, legal, operational, and proof-of-fit evidence is carried forward as mandatory Phase 2 P0 gates before authentication, live persistence, private-data handling, provider selection, or production use.

The user's free/no-cost-first constraint remains binding. No paid plan, payment method, recurring commitment, automatic upgrade, production domain, production data, or unapproved metered service is authorised.

## 2. Approved policy decisions already recorded

These decisions should not be reopened unless new evidence demonstrates a material conflict:

- Invitation recipient binding to one specific verified email; no unbound bearer redemption in the pilot (D-INV-001).
- Existing authenticated accounts may redeem only when they have no default personal workspace (D-INV-002).
- Seven-day default and maximum invitation lifetime; revoke and reissue rather than extend (D-INV-003).
- Platform-managed email preferred; controlled one-time manual link sharing as fallback (D-INV-004).
- Layered invitation rate limits; exact thresholds set through abuse testing (D-INV-005).
- Up to 90-day minimal idempotency evidence (D-INV-006).
- Unprovisioned identities remain no-access; cleanup eligibility after 30 inactive days, subject to provider/legal capability (D-INV-007).
- MFA mandatory for platform administrators, encouraged for members, and step-up mandatory for sensitive actions (D-ACC-001).
- 30-day member deletion recovery window; 35-day rolling backups; 12-month authentication/security audit retention; 24-hour temporary export lifetime; 90-day invitation evidence and post-closure operational metadata cleanup (D-025 and lifecycle design).
- Account/workspace-scoped export policy and secure delivery requirements (D-026).
- Verified-session identity must be the source of server-side principal; client-supplied identifiers are selectors, never authority.
- Tenant-scoped repository and unit-of-work contracts; no unscoped private-data fallback.
- Hybrid break-glass model: dual approval by default, narrowly constrained single-operator emergency exception, with audit and independent review.

The corresponding canonical design documents remain authoritative for full requirements and caveats.

## 3. Evidence already obtained

### 3.1 Candidate A disposable database proof-of-fit

The disposable Cloudflare Worker → Hyperdrive → Neon PostgreSQL test used synthetic data and a dedicated runtime role without superuser or BYPASSRLS privileges. RLS and FORCE ROW LEVEL SECURITY were enabled on three test tables. The harness passed 14/14 defined checks, including tested cross-tenant denial and transaction identity non-leakage to the next transaction on the same client. Both synthetic records remained unchanged after testing.

This is bounded evidence only. It does not prove verified authentication, independent identity authority, all write paths, broad concurrency/pool reuse, production security, backup/restore, or provider suitability. Candidate A remains a leading proof-of-fit candidate, not a selected provider.

### 3.2 Design artifacts documented

- `AECC_IDENTITY_AND_SESSION_PROPAGATION.md`
- `AECC_TENANT_SCOPED_REPOSITORY_CONTRACTS.md`
- `AECC_INVITATION_REDEMPTION_AND_WORKSPACE_PROVISIONING.md`
- `AECC_ACCOUNT_LIFECYCLE_AND_RECOVERY.md`
- `database-proof-of-fit/`

Documented is not the same as reviewed, implemented, tested, or accepted.

## 4. Approved policy baseline and operationalisation

D-SESSION-001 and D-RECOVERY-001 are approved. The user has also approved the recommended policy baseline, including the legal/security-hold and hybrid break-glass principles. Remaining hold and break-glass details are operational parameters and evidence requirements, not requests to reopen the approved principles.

### D-SESSION-001 — approved session and step-up windows

Proposed defaults for the initial founder workspace and future pilot:

| Session class | Idle timeout | Absolute lifetime |
|---|---:|---:|
| Member interactive session | 12 hours | 7 days |
| Platform administrator session | 30 minutes | 8 hours |

Proposed step-up freshness: 10 minutes for sensitive actions. Re-authentication is required after expiry. Revoke sessions and refresh credentials on password/factor reset, recovery completion, verified email change, suspected compromise, suspension, or deletion request. Provider capabilities must be verified before adopting these values.

**Status:** APPROVED by the user on 2 December 2026, exactly as proposed.

### D-RECOVERY-001 — exceptional recovery (approved 2 December 2026)

Proposed default: if all registered recovery channels are lost and the identity provider cannot provide a sufficiently strong recovery process, fail closed. Do not permit support staff to override identity based on personal details, workspace contents, or a support message. Any future exception requires a separately approved, independently reviewed high-assurance process that does not grant routine content access.

**Status:** APPROVED by the user on 2 December 2026.

### D-HOLD-001 — legal/security holds

**Policy principle approved:** holds must be lawful, narrowly scoped, documented, time-bounded, access-restricted, and subject to periodic independent review. A hold must not become a general-purpose reason to retain private content indefinitely. Before implementation, specify authorised roles, permitted grounds, maximum duration/review cadence, notification exceptions, evidence retention, and independent oversight, then validate against applicable law and provider contracts.

**Status:** policy principle approved; operational/legal parameters and provider validation open.

### D-BREAKGLASS-001 — operational parameters

**Policy principle approved:** dual approval by default, with a narrowly constrained single-operator emergency exception only for a serious, time-critical incident when a second approver is unavailable or unsafe to wait for. Every activation must be incident-bound, justified, least-privilege, time-limited, audited, notified (unless a documented exception applies), and independently reviewed.

Exact eligible roles, maximum activation duration, step-up requirements, notification-delay criteria/SLA, independent reviewer/SLA, audit retention, and escalation must be made operational and tested.

**Status:** policy principle approved; operational parameters and tests open.

## 5. Mandatory technical and provider evidence still required

| Workstream | Evidence required before Phase 1 exit | Current state |
|---|---|---|
| Identity provider | Verify verified-email claims, secure sessions/cookies, MFA assurance, step-up, revocation, recovery, deletion and export capabilities | Open |
| Runtime identity | Demonstrate verified server session → immutable request principal → authorized workspace scope → transaction-local database identity | Design documented; implementation/POF open |
| Authorization | Final permission matrix for platform/workspace roles, resource/action rules, delegation, files, search, exports, jobs and AI tools | Design review and implementation evidence open |
| Repository isolation | Required contract tests, own-tenant CRUD, cross-tenant negative tests, missing-identity denial, concurrency and pooled-connection reuse | Contracts documented; broad tests open |
| Invitations | Concurrent one-time redemption, expiry, revocation, exact verified recipient, atomic workspace/membership provisioning and idempotent retry | Design documented; provider proof/tests open |
| Backup/restore | Encrypted off-provider backup, manifest/checksum, clean-environment restore, integrity checks, documented RPO/RTO and deletion tombstone replay | Open |
| Export/deletion | Scoped export inspection; active-store and supported derivative deletion; backup expiry and restore reconciliation | Policy/design documented; proof open |
| File access | Authenticated owner access, non-owner denial, short-lived link expiry/revocation, object metadata isolation | Open |
| Quota/abuse | Safe quota exhaustion, rate-limit behaviour, bounded retries, no unexpected billing, no data corruption | Open |
| Operations | Outage/recovery exercise, alerting, audit integrity, incident runbook, safe shutdown and resource teardown | Open |
| Provider review | Current free quotas, billing/card requirements, overage/auto-upgrade, regions, terms, subprocessors, privacy, export/deletion and legal suitability for A/B/C | Revalidation open |
| Data governance | Confirm applicable legal requirements, data residency/transfers, AI provider retention/training, key management and retention schedule | Open |
| Threat model | Review threat scenarios, severity/likelihood, mitigations, residual risks and named acceptance authority | Open |
| Domain/data model | Reconcile entities, stable IDs, ownership constraints, lifecycle/status vocabulary, provenance and shared-template versioning | Review/acceptance open |
| Break-glass | Complete activation, scope, expiry, notification, independent review and audit operating procedure; test denial paths | Parameters/tests open |
| Cost controls | Define per-member quotas, rate limits, budget alerts, kill switches and cost ceilings before any metered service | Open |

## 6. Transition acceptance and deferred Phase 2 P0 gates

The user accepted transition on 2 December 2026. The following items are not silently waived; they are mandatory Phase 2 P0 gates before enabling the corresponding live capability:

1. Architecture, domain/data model, authorization matrix, trust boundaries, and threat model are reviewed and internally consistent.
2. The user has explicitly accepted D-SESSION-001 and D-RECOVERY-001; legal-hold and break-glass operational parameters still require review.
3. Provider comparison is revalidated against current free-tier, billing, region, privacy, legal, export, deletion, and recovery constraints.
4. A provider decision is explicitly made, or a documented deferred decision includes a safe interim architecture and clearly bounded implementation scope.
5. Identity/session and tenant-scoped repository contracts have a credible implementation/test plan tied to the selected architecture.
6. Mandatory proof-of-fit gates have passed or any deferred gate is explicitly excluded from Phase 2 with a safe reason and no false production-readiness claim.
7. Backup/restore, export/deletion, file access, quota exhaustion, invitation, operational recovery, and cross-tenant evidence is reviewed.
8. Cost ceilings, quotas, alerts, and kill switches are defined without authorising paid usage.
9. All canonical documents and the handoff agree on status and next steps.
10. Record evidence and residual-risk acceptance before any production or member-data release.

## 7. Phase 2 transition sequence

1. Begin Phase 2 with provider-neutral domain types, validation schemas, repository ports, and application use-case contracts; preserve the current React app and existing portfolio/100-day automation.
2. Reconcile the authorization matrix, data model, trust boundaries, and threat model before connecting private-data operations.
3. Finalise legal/security-hold and break-glass runbooks using the approved principles; do not invent unapproved operational exceptions.
4. Revalidate provider terms, free quotas, billing/overage, regions, privacy, export/deletion, and recovery; explicitly decide whether to select a provider or defer selection with a safe interim boundary.
5. Complete synthetic proof-of-fit for verified identity propagation, own-tenant writes, concurrency/pool reuse, invitation atomicity, backup/restore, export/deletion, file access, quota exhaustion, and operational recovery.
6. Only after the relevant P0 gates pass, implement provider-backed authentication and authoritative persistence. No production/member data or paid usage until separately authorised.

Phase 2 provider-neutral foundation work is authorised by the user's transition decision. Provider selection, live authentication/persistence, production deployment/data, and paid activation are not authorised by this review.

## 8. Current disposition

**Phase 1: CLOSED for policy/design decisions; transition accepted on 2 December 2026.**  
**Phase 2: ACTIVE for provider-neutral foundation work; live auth/persistence remains gated by P0 evidence.**  
**Candidate A: leading POF candidate only; not selected.**  
**Approved security policies: retain as recorded; do not reopen without material new evidence. D-SESSION-001 and D-RECOVERY-001 are approved.**


## D-RECOVERY-001 approval record — 2 December 2026

The user approved the fail-closed exceptional recovery policy: when all registered recovery channels are lost and the identity provider cannot establish sufficiently strong proof of account ownership, AECC must deny account recovery. Support personnel may not override identity using personal details, workspace knowledge, support messages, or invitation links. Any future exception requires a separately approved, independently reviewed high-assurance process and must not grant routine private-content access. Provider capability verification and recovery-flow tests remain outstanding.

## Phase 1 policy roundup — user approval recorded 2 December 2026

The user confirmed approval of all recommended policy decisions in the Phase 1 review. The accepted policy baseline is consolidated as follows:

- **Invitations/provisioning:** D-INV-001 through D-INV-007 remain approved, including verified-recipient binding, one-time redemption, seven-day maximum lifetime, layered rate limits, idempotency evidence, and no-access treatment for unprovisioned identities.
- **Authentication:** D-ACC-001 remains approved: administrator MFA mandatory, member MFA encouraged, and step-up required for sensitive actions.
- **Sessions:** D-SESSION-001 approved: members 12-hour idle / 7-day absolute; administrators 30-minute idle / 8-hour absolute; step-up freshness 10 minutes.
- **Exceptional recovery:** D-RECOVERY-001 approved: fail closed when registered recovery channels are lost and sufficient ownership proof cannot be established; no support-agent identity override or invitation-link bypass.
- **Account lifecycle/data governance:** D-024/D-025 approved at policy level: 30-day deletion recovery window, 35-day rolling backups, 12-month security/authentication audit retention, 24-hour export lifetime, and the approved invitation/operational metadata retention rules.
- **Member export:** D-026 approved at policy level with scoped authorization, step-up, encrypted asynchronous archive, single-use delivery and 24-hour expiry.
- **Break-glass:** D-021/D-023 hybrid access principles remain approved: dual control by default and a narrowly constrained, documented, audited single-operator emergency exception.
- **Free-first provider selection:** D-027 remains binding: no paid plan, payment method, automatic upgrade, production data/domain, or unapproved metered service without separate explicit approval.

The user's approval accepts the policy recommendations and the transition from Phase 1 to Phase 2. It does **not** waive operational details, legal/provider validation, implementation, tests, or evidence gates listed below; those remain Phase 2 P0 prerequisites for the affected live capabilities. In particular, legal/security hold authority and review procedure, break-glass eligible roles/duration/notification/reviewer SLAs, and provider-specific enforcement remain closure work.

### Phase 1 close-out disposition

**Policy decisions:** approved baseline recorded.  
**Architecture/design artifacts:** documented; consistency review remains required.  
**Technical/provider evidence:** incomplete.  
**Provider selection:** not made; Candidate A remains a proof-of-fit candidate only.  
**Phase 1:** not yet formally closed.  
**Phase 2:** remains blocked until the remaining exit evidence is reviewed and the user explicitly accepts the Phase 1 exit.

### Remaining mandatory exit gates

1. Reconcile the authorization matrix, data model, trust boundaries, threat model and canonical architecture documents.
2. Finalise legal/security hold governance and the operational break-glass runbook (eligible roles, scope, expiry, notification exceptions, independent review, audit and escalation).
3. Revalidate provider terms, free quotas, billing/card/overage behaviour, regions, subprocessors, privacy, verified-email/MFA/session/recovery capabilities, export/deletion and account portability.
4. Decide whether to select a provider or formally defer selection with a safe, provider-neutral Phase 2 boundary. No provider is selected by this approval.
5. Complete remaining synthetic proof-of-fit: verified-session-to-request-principal propagation, own-tenant write paths, authorization coverage, concurrent invitation redemption, connection-pool/concurrency isolation, backup/restore, export/deletion, file access, quota exhaustion and operational recovery.
6. Define and rehearse encrypted off-provider backup/restore, including RPO/RTO, integrity checks and deletion-tombstone replay.
7. Define cost ceilings, quotas, alerts and kill switches without authorising paid usage.
8. Reconcile all canonical documents, record evidence and residual risks, and obtain explicit Phase 1 exit acceptance.

No production deployment, paid activation, provider selection, or Phase 2 implementation is authorised by this roundup.


## Phase 1 transition acceptance — 2 December 2026

The user explicitly directed that Phase 1 be finalised and that work move to the next roadmap phase, confirming: “I approved all best policies.” Record this as acceptance of the complete recommended Phase 1 policy baseline and acceptance to transition into Phase 2.

### Accepted policy baseline

- D-INV-001–007: invitation recipient binding, eligibility, seven-day maximum lifetime, revoke/reissue, managed-email preference/manual one-time fallback, layered rate limits, bounded idempotency evidence, and no-access treatment for unprovisioned identities.
- D-ACC-001: mandatory administrator MFA, encouraged member MFA, and step-up for sensitive actions.
- D-SESSION-001: member 12-hour idle / 7-day absolute; administrator 30-minute idle / 8-hour absolute; step-up freshness 10 minutes.
- D-RECOVERY-001: fail-closed exceptional recovery when sufficient ownership proof is unavailable; no support-agent override or invitation-link bypass.
- D-024/D-025: 30-day deletion recovery window, 35-day rolling backups, 12-month security/authentication audit retention, 24-hour temporary export lifetime, 90-day minimal invitation evidence, and approved lifecycle/metadata retention principles.
- D-026: scoped, authenticated, step-up protected, encrypted asynchronous member export with single-use 24-hour delivery.
- D-021/D-023 and D-BREAKGLASS-001: dual approval by default; narrowly constrained, incident-bound, time-limited, audited single-operator emergency exception with notification and independent review.
- D-HOLD-001: lawful, narrowly scoped, documented, time-bounded, access-restricted legal/security holds with periodic independent review; no indefinite general-purpose retention.
- D-027: free/no-cost-first provider boundary; no paid plan, payment method, automatic upgrade, production domain/data, or unapproved metered service without separate explicit approval.
- Verified server-session identity as the authority for request principals; client-provided identifiers are never authorization authority; tenant-scoped repository contracts and no unscoped private-data fallback.

### Transition scope and honest status

Phase 1 is closed as the policy/design decision phase. Phase 2 is active for provider-neutral domain/application foundations. The technical and provider evidence listed in Section 5 is carried forward as Phase 2 P0 work and remains mandatory before enabling live authentication, authoritative remote persistence, member onboarding, private file access, exports/deletion, or production data. Candidate A remains an unselected proof-of-fit candidate. This transition does not certify production readiness and does not authorise paid services.
