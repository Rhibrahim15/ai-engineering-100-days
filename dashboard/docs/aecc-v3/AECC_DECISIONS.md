# AECC Personal Workspace — Decision Register v3.8

| ID | Decision | Status | Notes |
|---|---|---|---|
| D-001 | Complete private personal workspace before Academy development | Agreed | Academy is deferred until workspace acceptance and a separate go-ahead |
| D-002 | Preserve existing public portfolio | Agreed | Do not replace or expose private workspace records |
| D-003 | Preserve 100-day challenge automation | Agreed | Maintain compatibility with current progress script/workflow |
| D-004 | No backend/database/persistent workspace storage currently implemented | Current-state fact | Applies to inspected GitHub baseline; local working tree has separate uncommitted work |
| D-005 | IndexedDB is a possible local persistence/cache layer | Under review | Do not lock Phase 1 to IndexedDB-only; evaluate personal and multi-user architecture together |
| D-006 | Local-first workspace architecture | Under review | Multi-user access requires trusted server-side identity, tenancy, and authorization |
| D-007 | Hybrid, context-aware AI Mentor | Agreed direction | Must support learning, practice, engineering, research, communication, and teaching |
| D-008 | User-controlled context and memory | Required design constraint | No silent sharing or automatic memory promotion |
| D-009 | Public publishing is opt-in and reviewable | Required design constraint | Separate sanitised publication projection |
| D-010 | Real records are the source of truth for metrics and notifications | Agreed | No fabricated dates, progress, reminders, or activity |
| D-011 | Seven learning pillars and eight-stage AECC method retained | Existing product framework | Changes require explicit review |
| D-012 | Neon/PostgreSQL is not selected for AECC by virtue of another project | Guardrail | Evaluate only if future backend need is established |
| D-013 | AECC initial membership is invitation-only | Agreed | No public self-registration for initial rollout |
| D-014 | Invitation links are unique, single-use, and expiring | Agreed | Admin can set custom expiry and revoke unused links; redeemed links cannot be reused |
| D-015 | Invitation links are enrolment credentials, not login/API credentials | Agreed | Members authenticate through their own account after registration |
| D-016 | Default invitation link expiry is seven days | Agreed | Admin may choose a custom expiry per invitation and revoke an unused link |
| D-017 | Architecture must be tenant-aware before persistence is selected | Agreed direction | Founder workspace first; member isolation and server-side authorization designed before Phase 2 persistence implementation |
| D-018 | Implementation follows the 13-phase roadmap v4.0 | Agreed | Phase-gated delivery; no phase marked complete without evidence and user acceptance |
| D-019 | AECC entry flow is animated brand splash → login → authenticated workspace | Agreed | Applies to founder and future members; existing valid sessions pass through session validation without repeated login |
| D-020 | Authentication and protected workspace routing are core foundation requirements | Agreed | Auth provider is selected in Phase 1; founder sign-in and session-aware routing are implemented in Phase 2; invitation registration remains Phase 11 |
| D-021 | Platform Owner emergency access to private member content uses a break-glass model | Agreed | Only for serious support/security incidents; requires documented justification, narrowly scoped access, strict time limit, comprehensive audit logging, and member notification. It is not routine browsing or standing access. Detailed controls are a Phase 1 security-design requirement. |
| D-022 | Each account has one default personal workspace and may have additional workspaces later | Agreed | Keep onboarding centred on one default personal workspace. Model account-to-workspace membership as a relationship so optional additional workspaces can be introduced later without redesign. Multi-user personal workspaces remain isolated; shared platform resources are not personal workspaces. Multi-owner collaboration is not implied. |
| D-023 | Break-glass approval uses a hybrid dual-control model | Agreed | Require a second authorised administrator's approval when available. If a serious, time-critical incident requires action and no second approver is available, one authorised administrator may activate break-glass with documented urgency and justification, minimum necessary scope, strict automatic expiry, tamper-evident audit, prompt member notification subject to narrowly documented notification-delay exceptions, and mandatory independent retrospective review. Exact role, duration, notification and review SLAs remain Phase 1 design items. |
| D-024 | Account deletion includes a short, disclosed recovery grace period before permanent deletion | Agreed | A member-initiated deletion enters a clearly disclosed, time-limited recovery period; the account and private data are then permanently deleted from active systems. Copies in backups expire under a defined backup lifecycle. A legal or serious security hold may delay deletion only when authorised, narrowly scoped, documented, and reviewed. The exact grace-period duration, hard-delete execution schedule, backup expiry, and hold procedure remain Phase 1 design items. |
| D-025 | AECC adopts the approved baseline data-retention schedule | Agreed | Account deletion has a 30-day recovery window; rolling backups are retained for 35 days; security audit records and authentication events are retained for 12 months; temporary export archives/download links expire after 24 hours; minimal invitation redemption/security evidence is retained for 90 days; operational metadata is reviewed and unnecessary records removed within 90 days after account closure. Personal workspace records remain while the account is active; uploaded files/previews follow source-file retention; AI conversations remain until member deletion or account deletion; delegated AI context is task-bound and temporary; public portfolio content remains until authorised unpublication/removal, followed by CDN invalidation. Legal and provider-specific validation is a release requirement. |

## Decision process

New architectural or product decisions must record context, options, consequences, and migration impact. Proposed decisions remain proposals until explicitly approved. This register should be updated when the user confirms or changes a decision.
