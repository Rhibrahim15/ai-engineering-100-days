# AECC Personal Workspace — Data Model Baseline v3.0

**Status:** Conceptual model for review; no database or persistence implementation is implied.

## Shared conventions
- Every persisted entity has a stable ID, createdAt, updatedAt, and schemaVersion where applicable.
- Timestamps are stored as unambiguous instants (ISO 8601 UTC); display uses device-local timezone unless the user configures otherwise.
- User-authored, imported, externally sourced, and AI-generated content carry provenance.
- Status values are explicit enums with documented transitions.
- Relationships use IDs; avoid copying mutable records across modules.
- Deletion and archival semantics must be defined before implementation.

## Proposed entities

| Domain | Entities | Key relationships |
|---|---|---|
| Profile/settings | WorkspaceProfile, Preference, ReminderRule | Owns workspace preferences |
| Curriculum | Pillar, Subject, LearningPath, CurriculumItem, LearningEvidence | Item belongs to path/pillar; evidence references item |
| Planning | Plan, PlanItem | PlanItem may reference curriculum/project/opportunity |
| Study | StudySession, SessionNote | Session may reference plan item and curriculum item |
| Practice | Exercise, PracticeAttempt, Feedback | Attempt references exercise; feedback references attempt |
| Assessment | Assessment, Rubric, AssessmentSubmission, Review | Submission references assessment |
| Journal | JournalEntry | Optional links to sessions, projects, research |
| Thinking | ProblemStatement, ReasoningRecord, DecisionRecord | Uses AECC eight-stage method |
| Communication | WritingPractice, Presentation, LessonPlan, Assignment, TeachingRecord | Lesson workflow links materials and assessment |
| Research | ResearchQuestion, Paper, LiteratureNote, Hypothesis, Experiment, Dataset, Finding | Findings link to experiment and sources |
| Projects | Project, Task, Milestone, Issue, ArchitectureDecision, Release, Evidence | Tasks and milestones belong to project |
| Innovation | ProblemRecord, InnovationCase, Prototype, Validation | Innovation case traces to problem evidence |
| Opportunities | Opportunity, Application, ApplicationDocument, FollowUp | Application references opportunity |
| Knowledge | KnowledgeAsset, FileReference, ExternalLink, Collection | Asset may link to any domain record |
| Mentor | Conversation, Message, ContextSelection, MemoryItem, MentorAction | Context selection records what was shared |
| Notifications | Notification, ReminderRule, NotificationPreference | Notification links to triggering event |
| Activity | ActivityEvent | References source entity and action |
| Publishing | PortfolioItem, PublicationApproval | Approved projection only |

## Important distinctions
- PlanItem is intended work; StudySession is actual work.
- CurriculumItem completion is not a challenge-day completion.
- Challenge progress remains a separate imported/maintained record with compatibility mapping.
- Project status is not a learning progress metric.
- AI-generated drafts are not verified evidence.
- A URL to a repository is not proof that a task passed tests.
- Opportunity deadline and follow-up dates are distinct.
- Conversation history is not automatically long-term memory.
- Portfolio publication is a separate approval record, not a boolean on arbitrary private data.

## Status examples (to be finalised per domain)
- Learning evidence: draft, submitted, verified, needs_revision.
- Plan item: planned, in_progress, completed, skipped.
- Study session: active, paused, completed, abandoned.
- Research item: proposed, active, analysed, published, archived.
- Opportunity: discovered, researching, eligible, preparing, submitted, interviewing, awarded, declined, expired, archived.
- Publication: private, pending_review, approved, revoked.

These are proposed workspace vocabularies. The existing challenge automation's supported states must remain compatible until an explicit migration is designed.

## Derived data
Analytics, streaks, totals, summaries, and timelines should be computed from authoritative records or reproducible materialised views. Any cache must be rebuildable. Never persist a manually typed aggregate as if it were an independently verified fact.

## Migration requirements
- Numbered, deterministic migrations.
- Backup before destructive transformations.
- Validation after each migration.
- Import preview and conflict handling.
- Tests for older supported schema versions.
- No silent dropping of unknown fields during import/export.
