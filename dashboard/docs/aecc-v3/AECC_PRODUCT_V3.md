# AECC Personal Workspace — Product Specification v4.0

**Status:** Approved product direction for implementation planning.  
**Immediate delivery:** complete the founder's private Personal Workspace.  
**Future expansion:** invitation-only multi-user platform, designed for from the architectural foundation.  
**Academy:** deferred until the Personal Workspace is complete, tested, accepted, and separately approved.  
**Implementation status:** this is a product specification, not evidence that proposed functionality exists.

## 1. Product vision

The AI Engineering Command Centre (AECC) is an operating environment for learning, thinking, researching, building, validating, communicating, and improving. It combines a private workspace with a separately curated public portfolio.

AECC must function as a genuine system of record, not a collection of attractive but inert screens. Every displayed status, metric, reminder, timeline item, and completion state must trace to a user action, authoritative record, configured rule, or clearly labelled AI suggestion.

## 2. Product delivery strategy

### Immediate focus: founder's private workspace
Build and accept the founder's complete personal workspace first. Preserve the existing public portfolio and 100-day challenge automation.

### Architectural requirement: future multi-user support
Although member onboarding is a later delivery phase, tenancy, ownership, authorization, and data boundaries must be considered before persistence architecture is selected. Do not build a single-user-only data model that would require unsafe retrofitting.

### Future member experience
Membership is invitation-only for the initial rollout. Each invited member receives an independent account and fresh, isolated personal workspace. Shared curriculum/challenge templates are distinct from individual progress.

### Explicitly deferred
- Academy learner portal, admissions, classes, cohorts, grading operations, certificates, and student records.
- Public self-registration for the initial multi-user rollout.
- Cohort/facilitator features until separately approved.
- Unrestricted autonomous agents or automatic public publishing.

## 3. Product principles

1. **Truthful state:** never fabricate activity, progress, deadlines, notifications, or completion.
2. **Privacy by default:** private records remain private; access is scoped and visible.
3. **Evidence-based progress:** completion requires defined evidence and, where applicable, human verification.
4. **Separation of concerns:** curriculum, challenge, project, and research progress remain distinct.
5. **User control:** AI context, memory, reminders, integrations, and publishing are reviewable and controllable.
6. **Incremental delivery:** implement, test, and accept each phase before expanding scope.
7. **Preservation:** do not break the public portfolio, learning repository, or existing progress automation.
8. **Accessible utility:** responsive, keyboard-usable interfaces with clear empty, loading, error, and success states.
9. **Tenant isolation:** one member must never access another member's private records.

## 4. Users and roles

### Founder / Platform Owner
Uses a private workspace and manages platform-level configuration, invitations, membership status, shared templates, and operational policies. Platform administration does not automatically grant unrestricted visibility into private member content.

### Member
Uses an independent private workspace, personal progress, settings, conversations, and optional integrations. Members authenticate using their own account after invitation redemption.

### Future Mentor / Facilitator
Not part of the initial pilot. Any future role must receive only explicitly shared cohort or teaching records through separately approved permissions.

## 5. Primary user jobs

- Plan and record focused learning sessions.
- Navigate a structured curriculum across seven learning pillars.
- Practise concepts and track evidence of mastery.
- Research papers, questions, datasets, and experiments.
- Manage software and AI projects from idea to validation.
- Capture real-world problems and develop innovations.
- Track opportunities and application follow-ups.
- Prepare to teach: learn → practise → prepare materials → teach → assign → assess.
- Use a context-aware AI Mentor without treating guesses as facts.
- Curate selected achievements into a public portfolio.
- For platform owner: invite members and manage operational access without browsing private member content by default.

## 6. Information architecture

### Personal workspace
- Overview / Live Workspace
- Curriculum Explorer
- Daily Planner
- Study Tracker
- Practice Lab
- Thinking Lab
- Communication Lab
- Research Laboratory
- Projects & Engineering
- Global Problem Bank
- Innovation Pipeline
- Opportunity Tracker
- Assessments
- Learning Journal
- Evidence & GitHub
- Knowledge & Files
- AI Mentor
- Universal Search
- Notifications
- Analytics
- Settings

### Platform administration (later multi-user phase)
- Invitation management
- Member/account status
- Shared curriculum and challenge templates
- AI entitlements and usage aggregates
- Audit and operational events
- Platform configuration

### Public portfolio
The public portfolio remains a separate curated presentation layer. It may display only explicitly approved and sanitised publication records. It must never query private workspace data directly.

## 7. Learning framework

### Seven learning pillars
1. Programming & Software Engineering
2. Mathematics & Computer Science Foundations
3. AI & Machine Learning
4. Data Science & Data Engineering
5. Research & Scientific Thinking
6. Product, Design & Innovation
7. Communication, Leadership & Professional Development

### Eight-stage AECC method
1. Observe
2. Define
3. Investigate
4. Reason
5. Conceptualise
6. Build
7. Validate
8. Communicate

### Progress separation
- Curriculum progress is based on curriculum items and evidence.
- The 100-day challenge is an independent sequence with its own instance, day status, and evidence.
- Project milestones derive from project records.
- Research outputs derive from research records.
- These measures must not be merged into one misleading completion percentage.

Preserve the existing challenge automation contract and its supported states. Richer workspace states must map safely without silently changing the current progress script or workflow.

## 8. Live Workspace requirements

The Live Workspace is the operational home screen, not a static dashboard. It should provide:
- Device-local date, time, and timezone, correctly refreshing when the device timezone changes.
- Today's saved plan and actual recorded sessions as separate views.
- Start, pause, resume, and finish study-session actions.
- Current learning focus and quick links.
- Recent activity derived from actual events.
- Project, research, and opportunity updates from stored records.
- Upcoming deadlines and reminders only when they exist in records or configured rules.
- Notifications from real events and enabled reminder settings.
- Daily summary derived from recorded activity.
- Honest empty states, such as “No sessions recorded today.”

The system must not invent plans, active projects, streaks, notifications, or progress.

## 9. Module requirements

### Curriculum Explorer
Manage pillars, subjects, learning paths, topics, resources, objectives, and prerequisites. Track status and evidence independently of challenge days.

### Daily Planner
Create, edit, reorder, and complete planned tasks. A plan is an intention, not proof that work happened.

### Study Tracker
Record actual sessions, timestamps, duration, focus area, notes, and optional linked task/project. Metrics derive only from saved sessions.

### Practice Lab
Create exercises, coding tasks, experiments, attempts, test results, feedback, and mastery evidence. Distinguish AI feedback from verified results.

### Thinking Lab
Capture problem statements, assumptions, reasoning, decision records, alternative hypotheses, and reflections using the eight-stage method.

### Communication Lab
Support technical writing, English improvement, presentations, speaking practice, teaching plans, lesson outlines, slides, assignments, and rubrics. Keep drafts distinct from delivered teaching evidence.

### Research Laboratory
Manage research questions, papers, literature notes, hypotheses, methods, datasets, experiments, findings, citations, and reproducibility notes. Preserve source attribution and distinguish evidence from interpretation.

### Projects & Engineering
Manage project briefs, objectives, repositories, tasks, milestones, issues, architecture decisions, documentation, releases, and evidence.

### Global Problem Bank and Innovation Pipeline
Capture real-world problems with sources, context, stakeholders, evidence, and validation status. Move selected problems through explicit discovery, definition, research, ideation, prototype, validation, and delivery gates.

### Opportunity Tracker
Track jobs, scholarships, grants, fellowships, competitions, clients, and other opportunities with source, eligibility, deadline, status, required documents, applications, and follow-ups. Clearly label expired or unverified opportunities.

### Assessments
Create self-assessments, quizzes, rubrics, submissions, feedback, and review outcomes. AI grading or feedback is advisory until accepted.

### Learning Journal
Capture dated reflections, lessons learned, blockers, decisions, and next actions with links to relevant records.

### Evidence & GitHub
Link commits, pull requests, tests, notebooks, documents, deployments, and other evidence. A repository link alone does not verify completion.

### Knowledge & Files
Provide a searchable library of user-added files, notes, links, and project knowledge. Preserve source, metadata, ownership, and record links. Do not send file content to AI providers without a visible authorised action.

### AI Mentor
A hybrid assistant embedded in workflows for explanations, Socratic questioning, practice, code review/debugging, research, datasets, architecture, writing, and teaching. It uses only context authorised for the current task.

### Search, notifications, analytics, settings
Search only authorised records. Generate notifications from real events and configured rules. Calculate analytics from real records with transparent definitions. Settings manage profile, timezone, targets, reminders, privacy, export/import, AI provider preferences, and memory controls.

## 10. AI Mentor trust requirements

- Label generated suggestions and unverified claims.
- Cite or link workspace sources when used.
- Ask before writing records, changing statuses, creating reminders, or publishing.
- Keep conversation history and long-term memory separate.
- Let users select which records are included in context.
- Never claim to have run code, read files, or completed actions unless they occurred.
- Enforce tenant scope during retrieval.
- For multi-user service, apply per-member usage limits, platform spending caps, and an emergency disable control.

## 11. Invitation-only membership policy

Approved policy for the initial multi-user rollout:
- No public self-registration.
- Administrator creates a unique invitation link.
- Default invitation lifetime is seven days.
- Administrator may customise expiry per invitation.
- Administrator may revoke an unused link.
- One successful redemption permanently consumes the link.
- Expired, revoked, invalid, and redeemed links cannot be reused.
- Invitation link is an enrolment credential, not a login credential or API token.
- Member signs in using their own account after registration.
- Redemption and workspace provisioning must be atomic, idempotent, and enforced server-side.

The invitation secret must be high entropy; store a secure verifier/hash where feasible; rate-limit redemption; and audit creation, redemption, expiry, and revocation.

## 12. Member workspace and privacy

Each member receives:
- Fresh personal plans, sessions, journal, projects, research, files, conversations, settings, and analytics.
- A new independent 100-day challenge instance.
- Access to shared curriculum and challenge templates where enabled.
- Optional personal GitHub connection.
- AI Mentor entitlement only where configured.

Never copy founder or another member's private notes, study history, reflections, projects, files, credentials, conversations, or analytics.

Platform administrators may manage account status, invitations, entitlements, and operational usage metadata. They do not automatically receive access to private member content. Any support access must be explicit, scoped, time-limited, and audited.

## 13. Persistence and system boundaries

Persistence architecture is not yet selected. Evaluate authoritative server-side identity, membership, invitations, authorization, and member records alongside the founder workspace's persistence and offline needs.

IndexedDB may be an optional cache/offline adapter; it must not be the authority for identity, invitations, entitlements, or access control. No provider is selected. Do not assume a database or hosting choice from another project.

The UI communicates with application/domain services, not directly with storage or privileged services.

## 14. Non-functional requirements

- Responsive desktop-first experience with usable tablet/mobile layouts.
- Keyboard navigation, visible focus, semantic controls, and accessible contrast.
- Clear errors and recoverable operations.
- Validation at service boundaries.
- Versioned schemas and tested migrations.
- Export, backup, and restore before release.
- No secrets embedded in client code.
- External AI calls disclose transmitted context.
- Tests for domain logic, persistence, migrations, tenant isolation, and critical journeys.

## 15. Definition of a completed module

A module is complete only when it has:
1. A defined purpose and user workflow.
2. Domain types and validation.
3. Real create/read/update/delete or equivalent operations.
4. Persistence and migration coverage where applicable.
5. Loading, empty, error, and success states.
6. Useful links to related modules.
7. Tests for critical logic and journeys.
8. Privacy and export considerations.
9. User acceptance against documented criteria.

## 16. Release acceptance

The founder's Personal Workspace is ready for multi-user pilot only when its agreed modules, persistence/recovery, AI Mentor boundaries, critical journeys, public portfolio, and 100-day automation have passed acceptance.

The invitation-only multi-user pilot is ready for real members only after account lifecycle, invitation enforcement, workspace provisioning, tenant isolation, privacy, and usage controls pass their own acceptance tests.

**Academy work does not begin automatically. It requires a separate explicit go-ahead after Personal Workspace acceptance.**
