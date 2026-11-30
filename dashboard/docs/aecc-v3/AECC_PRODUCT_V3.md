# AECC Personal Workspace — Product Specification v3.0

**Status:** Planning baseline  
**Scope:** Private personal workspace only  
**Academy:** Explicitly deferred until the personal workspace is implemented, tested, and accepted  
**Implementation status:** This document is a plan. It does not imply that backend, database, persistence, AI services, or workspace workflows already exist.

## 1. Product vision

The AI Engineering Command Centre (AECC) is a personal operating environment for learning, thinking, researching, building, validating, communicating, and improving. It combines a private workspace with a separately curated public portfolio.

The workspace must be useful as a real system of record—not a collection of attractive but inert screens. Every displayed status, metric, reminder, timeline item, and completion state must be traceable to a user action, persisted record, configured rule, or clearly labelled AI suggestion.

## 2. Delivery boundary

### In scope now
- Complete the private personal workspace before any Academy implementation.
- Preserve the existing public portfolio and its visual identity.
- Build real workflows behind the existing workspace navigation.
- Establish a local-first data layer, with IndexedDB planned as the first persistence mechanism.
- Add a context-aware hybrid AI Mentor after core domain records and workspace context are defined.
- Preserve the 100-day AI Engineering challenge and its existing progress automation.

### Explicitly out of scope for this release
- Academy learner portal, admissions, classes, cohorts, grading operations, certificates, or student records.
- A production backend, hosted database, authentication service, or cloud sync as an assumed prerequisite.
- Automatic publication of private workspace content.
- Autonomous agents with unrestricted access to files, accounts, or devices.

A future backend may be evaluated when real requirements justify remote access, multi-device sync, shared services, or secure server-side AI operations. No backend or database is currently implemented for this workspace.

## 3. Product principles

1. **Truthful state:** never fabricate activity, progress, deadlines, notifications, or completion.
2. **Local-first privacy:** private records remain private by default.
3. **Evidence-based progress:** completion requires defined evidence and, where applicable, human verification.
4. **Separation of concerns:** curriculum progress, challenge-day progress, project milestones, and research outputs are distinct.
5. **User control:** AI suggestions, memory, reminders, integrations, and publishing are reviewable and controllable.
6. **Incremental delivery:** implement, test, and accept each phase before expanding scope.
7. **Preservation:** do not break the existing portfolio, learning repository, or progress automation.
8. **Accessible utility:** responsive, keyboard-usable interfaces with clear empty, loading, error, and success states.

## 4. Users and primary jobs

The initial and only operational user is the workspace owner. Core jobs:
- Plan and record focused learning sessions.
- Navigate a structured curriculum across seven learning pillars.
- Practise concepts and track evidence of mastery.
- Research papers, questions, datasets, and experiments.
- Manage software and AI projects from idea to validation.
- Capture real-world problems and develop innovations.
- Track opportunities and application follow-ups.
- Prepare to teach: learn → practise → prepare materials → teach → assign → assess.
- Use an AI Mentor that understands selected workspace context without treating guesses as facts.
- Curate selected achievements into a public portfolio.

## 5. Information architecture

### Workspace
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

Existing navigation labels may be retained or refined during implementation, but each destination must have a defined purpose, data contract, and acceptance criteria. A route that only renders a generic placeholder is not a completed module.

### Public portfolio
The public portfolio remains a separate, curated presentation layer. It may display only explicitly approved and sanitised records. It must never query or expose private workspace storage directly.

## 6. Learning framework

### Seven learning pillars
1. Programming & Software Engineering
2. Mathematics & Computer Science Foundations
3. AI & Machine Learning
4. Data Science & Data Engineering
5. Research & Scientific Thinking
6. Product, Design & Innovation
7. Communication, Leadership & Professional Development

Pillar names and ordering are baseline taxonomy; curriculum content can evolve through user-approved edits.

### Eight-stage AECC method
1. Observe
2. Define
3. Investigate
4. Reason
5. Conceptualise
6. Build
7. Validate
8. Communicate

### Learning and challenge progress
- Curriculum progress is based on curriculum items and their evidence.
- The 100-day challenge is an independent sequence with its own day status and evidence.
- Project milestones are based on project records.
- These measures must not be merged into one misleading completion percentage.

Preserve existing challenge states and automation compatibility. The repository currently supports Not started, In progress, and Verified in its automation; richer workspace states must map safely and must not silently alter the existing script contract.

## 7. Live Workspace requirements

The Live Workspace is the operational home screen, not a static dashboard.

It should provide:
- Device-local date, time, and timezone, updating correctly when the device timezone changes.
- Today's saved plan and actual recorded sessions as separate views.
- Start, pause, resume, and finish study-session actions.
- Current learning focus and quick links to relevant records.
- Recent activity derived from actual events.
- Project, research, and opportunity updates derived from stored records.
- Upcoming deadlines and reminders only when they exist in user data or configured rules.
- Notifications generated from real events and enabled reminder settings.
- A concise daily summary derived from recorded activity.
- Clear empty states, e.g. “No sessions recorded today.”

The system must not invent a plan, infer that a project is active without evidence, or show fabricated streaks or notifications.

## 8. Module requirements

### Curriculum Explorer
Manage pillars, subjects, learning paths, topics, resources, objectives, and prerequisite relationships. Track status and evidence independently of challenge days.

### Daily Planner
Create, edit, reorder, and complete planned tasks. A plan is an intention; it is not proof that work happened.

### Study Tracker
Record actual sessions, timestamps, duration, focus area, notes, and optional linked task/project. Metrics derive only from saved sessions.

### Practice Lab
Create exercises, coding tasks, experiments, attempts, test results, feedback, and mastery evidence. Distinguish AI feedback from verified results.

### Thinking Lab
Capture problem statements, assumptions, reasoning, decision records, alternative hypotheses, and reflections using the eight-stage AECC method.

### Communication Lab
Support technical writing, English improvement, presentations, speaking practice, teaching plans, lesson outlines, slides, assignments, and assessment rubrics. Keep generated drafts distinct from delivered teaching evidence.

### Research Laboratory
Manage research questions, papers, literature notes, hypotheses, methods, datasets, experiments, findings, citations, and reproducibility notes. Preserve source attribution and distinguish extracted evidence from interpretation.

### Projects & Engineering
Manage project briefs, objectives, repositories, tasks, milestones, issues, architecture decisions, documentation, releases, and evidence. Project status must be computed from explicit project records and status rules.

### Global Problem Bank
Capture real-world problems with source, location/context, affected stakeholders, evidence, severity, and validation status. Do not present unverified observations as established facts.

### Innovation Pipeline
Move selected problems through discovery, definition, research, ideation, prototype, validation, and delivery. Every transition should have explicit criteria and linked evidence.

### Opportunity Tracker
Track scholarships, jobs, grants, fellowships, competitions, clients, and other opportunities with source URL, eligibility, deadline, status, required documents, application records, and follow-up reminders. Expired or unverified opportunities must be clearly labelled.

### Assessments
Create self-assessments, quizzes, rubrics, submissions, feedback, and review outcomes. AI-generated grading or feedback is advisory until accepted by the user.

### Learning Journal
Capture dated reflections, lessons learned, blockers, decisions, and next actions. Entries must retain timestamps and optional links to relevant records.

### Evidence & GitHub
Link commits, pull requests, tests, notebooks, documents, deployments, and other evidence to learning items or projects. Never mark a task verified merely because a repository link exists.

### Knowledge & Files
Provide a searchable library of user-added files, notes, links, and project knowledge. Preserve source, file metadata, ownership, and links to records. File content must not be sent to AI providers without an explicit, visible action or configured consent.

### AI Mentor
A hybrid assistant embedded in workspace workflows. It should support explanations, Socratic questioning, practice generation, code review/debugging, research assistance, dataset work, project architecture, writing, and the teaching workflow. It must use only context the user has authorised for the current task.

### Universal Search
Search across accessible workspace records, notes, projects, files metadata, and conversations where supported. Search results must respect privacy and record permissions.

### Notifications
Generate notifications from saved events, deadlines, configured reminders, and explicit system conditions. Support read/unread, snooze, dismissal, and settings.

### Analytics
Calculate learning time, consistency, curriculum progress, challenge progress, project activity, research activity, and opportunity outcomes from real records. Display definitions and date ranges for metrics.

### Settings
Manage profile preferences, timezone display/override if later needed, targets, reminders, appearance, data export/import, privacy, AI provider settings, and memory controls.

## 9. AI Mentor experience

The Mentor is not just a blank chat window. It is a context-aware assistant with user-selected workspace context and specialised workflows.

Core workflow:
**Learn → Practise → Prepare → Teach → Assign → Assess**

Capabilities:
- Explain concepts at adjustable depth.
- Ask Socratic questions and identify gaps.
- Generate exercises and evaluate attempts against explicit criteria.
- Help prepare notes, lesson plans, slides, assignments, and rubrics.
- Review and debug code using supplied files/context.
- Assist with literature review, research design, datasets, and experiments.
- Help plan and reason about projects and architecture.
- Support writing and communication practice.
- Summarise selected records and suggest next actions.

Trust requirements:
- Label generated suggestions and unverified claims.
- Cite or link workspace sources when using them.
- Ask before writing to records, changing statuses, creating reminders, or publishing.
- Keep conversation history and long-term memory separate.
- Provide user control over which records are included in context.
- Do not claim to have run code, read files, or completed actions unless that action actually occurred.

## 10. Data ownership and privacy

Data classes:
1. **Private workspace records:** personal learning, planning, research, projects, notes, files, conversations, reminders, and settings.
2. **Challenge records:** existing 100-day progress state and evidence, maintained with compatibility.
3. **Portfolio publication records:** explicitly selected, reviewed, sanitised content intended for public display.
4. **External references:** URLs, repository references, papers, and opportunity sources.
5. **AI-generated material:** drafts, explanations, summaries, and suggestions, clearly distinguished from user-authored or verified content.

Publication is opt-in, reviewable, and reversible. Private workspace records are never public by default.

## 11. Persistence and system boundaries

Initial target: local-first application persistence using a versioned IndexedDB data layer, introduced only after domain models and repository contracts are defined. IndexedDB is planned and is not currently implemented.

The UI should communicate with domain services/repositories rather than directly manipulating storage. Storage migrations, export/import, and recovery must be designed before meaningful user data accumulates.

A backend, authentication, hosted database, and synchronisation are future architectural options—not assumed to exist. Evaluate them only against documented requirements and explicit approval.

## 12. Non-functional requirements

- Responsive desktop-first experience with usable tablet/mobile layouts.
- Keyboard navigation, visible focus, semantic controls, and accessible contrast.
- Fast initial load and predictable navigation.
- Clear error handling and recoverable operations.
- Data validation at service boundaries.
- Versioned schemas and tested migrations.
- Export/backup and restore strategy before release.
- No secrets embedded in client code.
- External AI calls disclose what context is sent.
- Tests for domain logic, persistence, migrations, and critical user journeys.

## 13. Definition of a completed module

A module is not complete merely because its page renders. It must have:
1. A defined purpose and user workflow.
2. Domain types and validation.
3. Real create/read/update/delete or equivalent operations as appropriate.
4. Persistence and migration coverage where applicable.
5. Loading, empty, error, and success states.
6. Links to related modules where useful.
7. Tests for critical logic and user journeys.
8. Privacy and export considerations.
9. Acceptance review against documented criteria.

## 14. Release acceptance

The personal workspace is ready for Academy planning only when all agreed personal-workspace modules are implemented to their accepted scope, data persistence and recovery are tested, AI Mentor boundaries are clear, critical journeys pass, existing portfolio and challenge automation remain intact, and the user explicitly accepts the release.

**Academy work does not begin automatically at the end of a phase. It requires a separate explicit go-ahead.**
