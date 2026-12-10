# AECC Provider and Infrastructure Evaluation v0.1

**Status:** Historical desk-research snapshot dated 30 November 2026. Candidate A was subsequently approved as AECC's implementation target on 10 December 2026 (D-028 / ADR-001), subject to D-027. The quota and plan details below are not current guarantees; re-verify every plan and contract immediately before account setup, resource creation, or deployment.

## 1. Governing constraint

D-027 requires a free/no-cost-first strategy. Prefer genuinely zero-cost options that meet AECC's security, privacy, portability, and operational requirements. Do not activate a paid plan, metered API, payment method, recurring commitment, or automatic upgrade without the user's explicit prior approval and a stated cost estimate. Never weaken tenant isolation, authentication, backup/recovery, or privacy merely to stay within a free tier.

For every candidate, verify:
- Current free quotas and whether limits are daily, monthly, or lifetime.
- Whether a payment card or billing account is required to start.
- What happens at quota exhaustion: hard stop, throttling, suspension, or billable overage.
- Whether auto-upgrade or pay-as-you-go can occur.
- Inactivity suspension, data retention, recovery, and account closure rules.
- Data region, subprocessors, privacy terms, security controls, export, and deletion guarantees.
- Suitability for invitation-only multi-user production, not only prototypes.

## 2. Preliminary candidate matrix

| Layer | Candidate | Free/no-cost evidence (snapshot) | Important limitations / risks | Preliminary assessment |
|---|---|---|---|---|
| Frontend hosting | Cloudflare Pages | Free plan: up to 500 builds/month, one concurrent build, 20,000 files/site; static asset requests are free/unlimited | Pages Functions consume Workers quota; deployment retention and file limits apply | Strong candidate for static frontend hosting; verify terms, domains, and deployment workflow |
| Server/API | Cloudflare Workers | Free plan: 100,000 requests/day; 10 ms CPU per invocation and other runtime limits | Daily request cap; CPU/runtime limits; over-quota requests fail; design graceful service limits | Strong candidate for lightweight API if workload fits; verify spending/billing controls before enabling |
| Relational database | Neon Postgres | Free plan snapshot: 100 projects, 100 compute-hours/project/month, 1 GB storage/project, 5 GB public network transfer/project/month; compute scales to zero | Free compute and storage are bounded; instant restore window is limited; do not treat it as a complete independent backup strategy | Strong Postgres candidate for evaluation; validate region, backup/export, restore and tenancy behaviour |
| Relational database + auth + storage | Supabase Free | $0 tier lists 500 MB database, 50,000 MAUs, 1 GB storage, 5 GB egress | Free projects may pause after low activity over 7 days; no automatic database backups on Free; limited audit retention and storage | Convenient integrated prototype option, but pausing and backup gaps are material risks for AECC |
| Database / serverless SQL | Cloudflare D1 | Free: up to 10 databases/account, 500 MB/database, 5 GB total storage/account; 7-day Time Travel; daily read/write caps are enforced | SQLite/D1 rather than PostgreSQL; daily quota exhaustion causes query failures until reset; SQL and migration portability needs testing | Possible all-Cloudflare option, but compare carefully against Postgres and AECC relational requirements |
| Authentication | Better Auth (open source) | Self-hosted/open-source library; organization plugin supports membership, invitations, roles and custom permissions | AECC owns secure deployment, session handling, email delivery, migrations, monitoring and updates; library features do not replace AECC's server-side authorization model | Strong low-cost candidate with a Postgres backend; must be security-reviewed and tested |
| Managed authentication | Clerk Hobby | Free tier currently advertises up to 50,000 monthly retained users per application and core sign-in features | Vendor dependency, free-tier feature boundaries, dashboard-seat/log retention constraints, provider terms and export need review | Candidate for comparison, not selected |
| Authentication / platform alternative | Firebase Spark | No-cost plan; most auth methods are no-cost; no payment method needed for many Spark services | Firestore/Storage/Hosting quotas; exceeding quota can shut off the affected product for the rest of the month; document database may add modelling complexity | Useful alternative if zero-card setup is decisive; less aligned with relational data model |
| Object/file storage | Cloudflare R2 | Standard storage free allowance: 10 GB-month, 1M Class A and 10M Class B operations/month; internet egress free | R2 requires a billing/subscription setup; usage beyond allowance is billable; confirm card requirement and hard spending safeguards | Promising, but not automatically a zero-risk/no-card option; do not activate until billing controls are verified |
| AI inference | Local/open-weight models; hosted providers only for controlled experiments | Local inference can avoid per-token API fees if existing hardware is adequate; hosted free credits are limited or changeable | Local hardware, latency, memory, quality and maintenance; hosted inference may require credits or paid usage; privacy/provider review required | Prefer local/offline experiments first where practical; no production AI provider selected |

## 3. Source notes

Official provider sources consulted for this snapshot:

- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/
- Cloudflare Pages Functions pricing: https://developers.cloudflare.com/pages/functions/pricing/
- Cloudflare D1 limits: https://developers.cloudflare.com/d1/platform/limits/
- Cloudflare D1 free quota enforcement: https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/
- Cloudflare R2 pricing: https://developers.cloudflare.com/r2/pricing/
- Neon free-plan quotas: https://github.com/neondatabase/website/blob/main/content/faqs/free-plan-limits-and-quotas.md
- Supabase pricing: https://supabase.com/pricing
- Supabase free-project pausing: https://supabase.com/docs/guides/platform/free-project-pausing
- Supabase free-plan backups: https://supabase.com/kb/faqs/platform/free-plan-backups
- Better Auth organization and access control: https://better-auth.com/docs/plugins/organization
- Clerk pricing: https://clerk.com/pricing
- Firebase Spark plan: https://firebase.google.com/docs/projects/billing/firebase-pricing-plans
- Vercel Hobby restrictions: https://vercel.com/legal/terms

## 4. Early conclusions (not decisions)

1. Cloudflare Pages is a promising free candidate for the static frontend. Vercel Hobby is not a default candidate for AECC's intended multi-user/business use because its terms restrict Hobby use to personal or non-commercial use.
2. Cloudflare Workers is a promising low-cost API candidate, provided the API can fit its free CPU/request limits and quota exhaustion is handled safely.
3. Neon Postgres and Supabase Postgres deserve a direct comparison. Neon currently looks attractive for relational portability and free compute/storage; Supabase bundles useful auth and storage but inactivity pausing and lack of automatic free-tier backups require mitigation.
4. Cloudflare D1 may simplify an all-Cloudflare deployment, but its SQLite model and daily hard quota need explicit evaluation against AECC's relational schema and migration strategy.
5. Better Auth is a promising no-license-cost authentication candidate, but it transfers operational responsibility to AECC. Clerk and Firebase remain comparison candidates.
6. R2 is promising for files, but its billing activation and overage controls must be checked before any use. A nominal free allowance is not enough to satisfy D-027.
7. AI should not be made a mandatory recurring-cost dependency for the first release. Evaluate local/open-weight models and a provider-neutral adapter; hosted inference must remain disabled until cost, retention, training, region and deletion terms are approved.

## 5. Provisional architecture candidates for deeper evaluation

**Candidate A — Open stack:** Cloudflare Pages + Cloudflare Workers + Neon Postgres + Better Auth + optional R2. Advantages: static hosting and edge API free quotas, relational Postgres, open-source auth, relatively portable domain model. Risks: multiple vendors, R2 billing activation, backups/recovery design, Workers runtime compatibility and operational complexity.

**Candidate B — Integrated stack:** Cloudflare Pages + Supabase Free (Postgres/Auth/Storage). Advantages: fewer moving parts and integrated auth/storage. Risks: project inactivity pausing, no automatic free backups, storage/database quotas, and future paid upgrade pressure.

**Candidate C — Cloudflare-native stack:** Cloudflare Pages + Workers + D1 + R2. Advantages: coherent edge platform and simple deployment topology. Risks: SQLite/D1 rather than Postgres, daily hard query quotas, R2 billing activation, and portability/migration work.

**Decision update — 10 December 2026:** Candidate A is approved as the implementation target, subject to D-027. This resolves the target architecture choice; it does not mean the stack is production-ready or that every provider capability has passed validation. Candidate B and C remain documented alternatives if Candidate A fails a mandatory gate.

## 6. Required validation before production activation

- Verify provider account eligibility, payment-card requirements, terms of service, data regions, subprocessors, and billing settings.
- Confirm free-tier overage behaviour and ensure no automatic paid upgrade or charge can occur.
- Run a minimal auth/session prototype with founder login, secure session renewal/revocation, and recovery.
- Test invitation-only onboarding with one-time, expiring, revocable links and atomic redemption.
- Test tenant-scoped Postgres schema/repository contracts and cross-tenant denial.
- Test server-side file authorization and short-lived download links.
- Test data export and deletion propagation.
- Demonstrate encrypted off-provider logical backups and a successful restore; do not rely solely on a provider's free-tier backup/restore feature.
- Load-test quota behaviour and verify graceful degradation rather than cross-tenant leakage or data loss.
- Confirm AI provider data handling, quotas, spending caps, and emergency disable before enabling hosted inference.

## 7. Open questions

- Exact deployment region and provider data residency suitability for Nigerian users.
- Whether Neon free-plan restore and export capabilities are sufficient when combined with independent backups.
- Whether R2 can be used without a payment card and with a hard no-charge boundary.
- Email delivery for invitation, verification, recovery, and security notifications without a recurring cost.
- Whether Cloudflare Workers runtime constraints fit the selected auth adapter and database driver.
- Whether local AI inference is practical on the user's current hardware; assess separately before making it a production dependency.
- Legal/provider review of data processing, retention, deletion, export and subprocessors remains mandatory before release.

## 8. Next step

Implement the Candidate A adapter foundation locally and verify each provider-specific capability against the mandatory gates. Revalidate current terms, free quotas, card/billing requirements, overage behaviour, data region, privacy and recovery before creating or enabling resources. No payment method, paid plan, automatic upgrade, billable overage, production data, or production deployment is authorised by this document. R2 remains excluded pending its own explicit billing/no-charge review.
