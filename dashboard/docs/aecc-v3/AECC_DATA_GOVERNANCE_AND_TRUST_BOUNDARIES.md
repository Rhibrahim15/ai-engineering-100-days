# AECC Data Governance and Trust Boundaries v1.3

**Status:** Phase 1 security-design baseline. These are target requirements, not claims of implemented controls. Classification labels, lifecycle rules, and preliminary threat ratings must be reviewed before implementation and revisited as the platform evolves.

## 1. Governing principles

- Collect and retain only data needed for a defined AECC purpose.
- Classify data by its sensitivity and consequence of disclosure, alteration, loss, or misuse—not by file extension or module name.
- Every private data item has an authoritative owner/workspace boundary and provenance.
- Default to private. Sharing and publication are explicit, scoped, reviewable, and revocable where technically possible.
- A public projection is a separate approved output; it is not a public flag on the original private record.
- Authentication, authorization, encryption, and audit are complementary controls; none replaces the others.
- Apply authorization before data leaves a trusted boundary, including before AI retrieval, file delivery, export, search indexing, and background processing.
- Define retention and deletion per data class and legal/operational need; do not retain everything indefinitely by default.
- Backups, logs, caches, embeddings, derived analytics, and provider copies are in scope for data governance.

## 2. Data classification

| Class | Examples | Confidentiality / integrity concern | Default access and handling |
|---|---|---|---|
| C0 — Public | Public portfolio pages, approved published projects, public resources | Public disclosure is intended; integrity and provenance still matter | Public read only after publication approval; version and record source/approval |
| C1 — Shared platform | Curated curriculum, challenge templates, platform guidance, shared resource versions | Unauthorised modification could affect many members | Authenticated read according to product policy; restricted publishing/editing; versioned and attributable |
| C2 — Personal private | Plans, journal entries, study sessions, research notes, project records, challenge progress, private conversations, personal files | Disclosure or tampering can harm privacy, reputation, learning, or work | Private to authorised workspace membership; no routine platform-admin content access |
| C3 — Sensitive account/security | Authentication factors, recovery tokens, session secrets, integration credentials, private keys, security recovery evidence | Compromise can enable account takeover or access to other systems | Strictly limited security services and account-owner controls; hash/tokenise where appropriate; encrypt secrets; never expose plaintext credentials to platform operators or AI |
| C4 — Operational metadata | Account status, invitation state, membership status, entitlements, aggregate usage, service health | Can reveal user activity or enable targeted abuse | Limited to roles with an operational need; minimise granularity and avoid content payloads |
| C5 — Security audit | Authentication events, denials, admin changes, break-glass request/approval/access/review events | Must support accountability while avoiding a second copy of private content | Restricted security access; tamper-evident/append-oriented design; integrity monitoring and defined retention |
| C6 — Delegated/transient context | Member-selected excerpts/files sent to AI, scoped tool inputs, temporary export jobs | May inherit the sensitivity of source records and cross a provider boundary | Inherit the highest source classification; purpose-bound, minimum necessary, time-limited, disclosed, and not retained beyond the defined purpose without separate basis |

Classification inheritance rules:
- Derived summaries, embeddings, thumbnails, search indexes, exports, logs, caches, and backups inherit the source's classification unless a documented transformation and review establishes otherwise.
- Redaction or aggregation may reduce sensitivity only when re-identification and linkage risks are assessed.
- A record containing multiple classes is governed by the highest applicable class.
- C6 is a handling state, not a downgrade: delegated content keeps its original classification.

## 3. Trust boundaries and data flows

| Boundary | Components / actors | Data crossing | Required controls |
|---|---|---|---|
| TB-1 Client device | Browser, PWA, local cache, downloaded files | Session cookie, user input, cached private data, selected uploads | Secure session handling, CSP and XSS controls, no provider secrets, minimise local cache, clear/sign-out behaviour, device-risk disclosure |
| TB-2 Trusted application server | API, domain use cases, authorization, jobs | Authenticated requests, private records, permissions, audit events | Server-derived identity, deny-by-default authorization, input validation, rate limits, CSRF protections where applicable, secret isolation |
| TB-3 Authoritative data stores | Database, cache, search index, vector index | Private records, metadata, embeddings, derived state | Tenant-scoped access, least-privilege service identities, encryption, backups, isolation tests, deletion propagation |
| TB-4 File/object storage | Upload service, object store, download/preview service | Original files, derived previews, export archives | Server-authorised issuance, short-lived scoped URLs, non-guessable keys, type/size validation, malware scanning where feasible, lifecycle/deletion controls |
| TB-5 External AI provider | Model API, embedding/reranking services | Only explicitly selected prompt/context and required metadata | Provider review, user disclosure, minimisation, transport protection, retention/training terms review, per-member quotas, no cross-member context |
| TB-6 External integrations | GitHub and future connected services | OAuth grants, repository metadata, scoped commands | Per-member connection, minimum scopes, server-side secret storage, explicit action confirmation, revocation and audit |
| TB-7 Platform operators | Platform Owner, support operator, approver, reviewer | Operational metadata; exceptional incident evidence | Role separation, MFA/step-up for sensitive actions, no routine content access, hybrid break-glass, independent review |
| TB-8 Public delivery | Portfolio site, published projection, CDN | Approved publication payloads and static assets | Separate projection, explicit approval, sanitisation, preview, provenance, revocation/unpublish and cache invalidation |

Boundary rules:
- Data is untrusted when received from a browser, upload, import, external API, model output, or user-provided URL.
- A component must not assume that data validated by another boundary remains safe after modification or delay; validate at the point of use.
- Secrets never enter public client bundles, source control, ordinary analytics, or unredacted logs.
- Cross-boundary transfers must have an identified purpose, data minimisation rule, authorization decision, and retention expectation.
- Provider-specific terms, region, retention, training use, subprocessors, and deletion guarantees must be assessed before selecting an external AI/storage provider.

## 4. Data lifecycle requirements

| Stage | Required behaviour | Evidence / controls |
|---|---|---|
| Collection | State purpose, source, owner, classification, and whether optional; avoid unnecessary fields | Data inventory, validation schema, consent/disclosure where required |
| Ingestion | Treat files, URLs, imports, and model output as untrusted; validate format, size, encoding, content and provenance | Validation tests, upload restrictions, safe parsing, malware scanning where feasible |
| Storage | Assign authoritative owner/workspace; encrypt in transit and at rest where supported; isolate secrets; separate operational and content stores logically | Access-control review, key management, tenant-scoped repository tests |
| Use / processing | Re-authorize every request and background job; enforce purpose limitation and least privilege | Permission tests, job authorization tests, audit for consequential actions |
| AI / external transfer | Show what context leaves AECC; send minimum selected content; disclose provider handling; do not use private records for cross-member retrieval/training by default | Context-selection record, provider assessment, usage log without unnecessary prompt content |
| Sharing / publication | Keep source private; create a distinct sanitised projection; require preview and explicit approval; support revocation and unpublish | Publication candidate, approval record, output diff/preview, cache invalidation test |
| Export | Authenticate, authorize, scope to the requester, confirm sensitive exports, protect archive during transit and temporary storage | Export audit event, expiry of download link and temporary archive, export completeness tests |
| Retention / archival | Define per-class retention and triggers; legal/security holds require explicit authority and audit; archive remains protected | Retention schedule, lifecycle jobs, hold/release audit |
| Deletion | Define soft-delete vs hard-delete semantics; propagate to indexes, caches, previews, derived data and providers where supported; backups expire under schedule | Deletion workflow, tombstones where needed, deletion verification and backup-expiry policy |
| Backup / recovery | Encrypt backups, isolate credentials, restrict restore authority, test restore and tenant boundaries; define RPO/RTO before launch | Restore rehearsal, integrity checks, recovery runbook |
| Disposal | Revoke credentials, expire temporary grants, remove temporary files and keys safely | Revocation/deletion logs and periodic review |

Deletion is not complete merely because a UI row disappears. The system must account for copies in search/vector indexes, object storage, caches, exports, AI-provider retention where contractually controllable, and backups. **Approved account-deletion policy (D-024):** member-initiated account deletion enters a short, clearly disclosed recovery grace period. After that period, the account and its private data are permanently deleted from active systems. Backup copies expire under a defined backup lifecycle rather than being represented as immediately erased. A legal or serious security hold may delay deletion only when authorised, narrowly scoped, documented, and reviewed. The exact grace-period duration, hard-delete execution schedule, backup expiry, and hold procedure remain open Phase 1 design items.

**Approved baseline retention schedule (D-025):**

| Data category | Approved baseline | Handling notes |
|---|---|---|
| Personal workspace records | Retain while the account is active | Subject to member controls and the approved account-deletion lifecycle |
| Uploaded files and derived previews | Retain while the source file is retained | Delete previews and derivatives when the source is deleted, subject to backup expiry and provider capabilities |
| AI conversations | Retain until the member deletes them or deletes their account | Temporary delegated context is separate and must not be retained as conversation history by default |
| AI delegated/transient context | Only for the authorised task | Discard temporary copies when the task expires or completes, unless the member separately saves an output as a record |
| Invitations | Until redeemed, revoked, or expired | Retain only minimal redemption/security evidence for 90 days |
| Session and authentication records | 12 months | Retain security-relevant events; never retain plaintext credentials or session secrets |
| Operational metadata | Only while needed for service operation | Review after account closure and remove unnecessary records within 90 days |
| Security audit records | 12 months | Restrict access, minimise content, and preserve integrity |
| Temporary exports and download links | 24 hours after generation | Expire both the link and temporary archive; require fresh authorisation for a new export |
| Backups | Rolling 35-day retention | Restrict and encrypt; deletion from active systems does not imply immediate erasure from existing backup snapshots |
| Public portfolio content | Until authorised unpublication or removal | Invalidate CDN/public caches after unpublication or removal |

**Approved export policy (D-026):**

- **Scope:** a member can request a complete export of all workspaces they are authorised to access, or select a workspace/scope. An export never crosses an account/workspace authorization boundary.
- **Contents:** structured records in JSON; tabular records in CSV where applicable; original uploaded files; saved/generated artifacts; AI conversation history; relevant user settings; timestamps, relationships, provenance, and a manifest with file checksums. Include a human-readable index/summary where practical, but machine-readable content is authoritative.
- **Excluded data:** passwords, authentication/session secrets, recovery tokens, private keys, internal security/audit records, other members' private data, and provider-internal data that AECC cannot lawfully or technically export. Shared platform resources are represented by stable references/version identifiers rather than copied into the member's private archive.
- **Authorization:** require an authenticated account owner and server-side scope checks. Require step-up verification for a full-account export, explicit confirmation of the requested scope, and re-authorization when the archive is downloaded.
- **Delivery:** generate asynchronously; protect temporary archives with encryption at rest and in transit; use a single-use, narrowly scoped download link; expire both link and temporary archive 24 hours after generation; support revocation and regeneration on request. Do not expose permanent public URLs.
- **Audit:** record requester/account, scope, request and completion times, outcome, archive expiry, download/revocation events, and relevant security metadata. Do not copy export contents or sensitive payloads into ordinary logs.
- **Release validation:** verify applicable legal portability/access requirements and provider-specific export/deletion limitations before launch. If a provider's data cannot be exported, disclose the limitation before the member connects or transfers that data.

**Account-deletion timeline:** a verified member request enters a 30-day recovery window. During that period, normal account access is disabled, active sessions and credentials are revoked, and the member may cancel deletion through verified recovery. At the end of the window, permanently delete the account and private data from active systems and propagate deletion to supported indexes, object storage, caches, previews, derived records, and provider interfaces. Backup copies expire through the rolling 35-day schedule. Restores must reapply deletion records so deleted accounts are not silently resurrected. Any legal or serious security hold must be authorised, narrowly scoped, documented, time-bounded, and reviewed.

**Release condition:** legal and provider-specific validation of this schedule is mandatory before launch. Confirm applicable law, contractual retention/deletion capabilities, provider regions and subprocessors, and any mandatory retention or erasure requirements. Where a provider cannot meet the approved handling requirements, do not transfer the affected data to that provider.

The schedule is an approved baseline, not a claim that retention/deletion controls are implemented. Exact legal-hold authority/workflow, provider-specific deletion guarantees, backup restore procedures, and any legally required exceptions must be resolved before release.

## 5. Threat severity and prioritisation method

Use a qualitative risk model until asset inventory, deployment topology, provider controls, and realistic exposure are known.

- **Likelihood:** Low / Medium / High, based on exposure, attacker capability, exploitability, and existing controls.
- **Impact:** Low / Medium / High / Critical, considering confidentiality, integrity, availability, account compromise, cross-tenant scope, financial cost, and reputational harm.
- **Priority:** Critical when a plausible event can expose multiple tenants, compromise credentials or privileged control, or cause unrecoverable data loss; High for private-data disclosure, account takeover, or material integrity/availability impact; Medium for bounded and recoverable impact; Low for limited nuisance with no sensitive data or privilege effect.
- These are preliminary inherent ratings before implementation controls, not measured residual risk. Reassess residual risk after controls and tests.

| Threat scenario | Likelihood (initial) | Impact (initial) | Priority | Primary treatment |
|---|---|---|---|---|
| Cross-tenant authorization bypass | Medium | Critical | Critical | Server-side tenant scoping, deny-by-default, adversarial isolation tests |
| Platform admin routine access or break-glass abuse | Medium | High | High | Role separation, hybrid approval, scoped grant, expiry, audit and independent review |
| Account/session takeover | Medium | High | High | MFA/step-up evaluation, secure sessions, recovery protections, revocation and alerts |
| Invitation theft/replay or signup abuse | Medium | High | High | High-entropy one-time secret, hashed verifier, atomic redemption, rate limiting |
| AI retrieval or tool execution crosses tenant boundary | Medium | Critical | Critical | Authorize before retrieval and at execution; delegated context; adversarial tests |
| Secret/token exposure | Medium | Critical | Critical | Server-side secret storage, least privilege, rotation, scanning and redaction |
| Malicious file/import or unsafe content parsing | Medium | High | High | Type/size limits, safe parsers, scanning, sandboxing where feasible |
| Public publication leaks private source material | Medium | High | High | Separate projection, sanitisation, explicit preview/approval, revoke/unpublish |
| Backup compromise or failed recovery | Low–Medium | Critical | High | Isolated backup credentials, encryption, restore drills and recovery targets |
| Audit tampering or over-collection | Low–Medium | High | High | Restricted append-oriented logs, integrity monitoring, minimisation and retention |
| Denial of service or AI cost exhaustion | Medium | Medium–High | High | Rate limits, per-member quotas, global caps, alerts and kill switch |
| Local device/cache exposure | Medium | Medium–High | High | Minimise local sensitive cache, secure session, clear-on-sign-out options and user guidance |

Threat owners and risk acceptance authority must be assigned before launch. A Critical or High residual risk requires documented mitigation or explicit risk acceptance by the designated accountable owner; it must not be silently waived.

## 6. Required security verification

- Test every trust boundary with unauthorised, malformed, oversized, stale, replayed, and cross-tenant inputs.
- Test authorization at API, repository, file, search, vector retrieval, export, background-job, and integration/tool layers.
- Test that a published projection contains only approved fields and that unpublishing invalidates public caches.
- Test deletion propagation across primary records, indexes, object storage, caches, and provider deletion interfaces where available.
- Test that backup restoration preserves tenant boundaries and does not resurrect revoked access or deleted content contrary to policy.
- Test logs for secret leakage and unnecessary prompt/file content.
- Test break-glass scope, expiry, notification, audit integrity, and independent review.
- Record test evidence and residual risks; a documented control without a passing test is not verified.

## 7. Open Phase 1 decisions

- Define archival triggers and verify the approved D-025 retention schedule against applicable law and selected-provider contracts before release.
- Implement and test the 30-day deletion recovery window, hard-delete execution, 35-day backup expiry, legal/security hold workflow, and restore-time deletion replay.
- Implement and test D-026 export scope, JSON/CSV package, file/artifact inclusion, excluded-data rules, step-up verification, encrypted temporary archive, single-use 24-hour download, revocation, and metadata-only audit; validate legal/provider portability constraints before release.
- Data residency and acceptable provider jurisdictions.
- AI provider retention/training requirements and acceptable subprocessors.
- Encryption/key-management expectations and recovery access.
- Security monitoring, incident severity definitions, response/notification SLAs.
- RPO/RTO targets and backup/restore frequency.
- Named risk owner and residual-risk acceptance process.
- Whether any C2/C3 data may be stored in local offline cache and under what device protections.
