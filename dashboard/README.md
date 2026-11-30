# AECC — AI Engineering Command Centre

A personal development platform and professional portfolio for AI engineering, research, software engineering and innovation.

**Core philosophy:** Learn. Think. Research. Build. Validate. Communicate. Improve.

## Product experiences

- **Public Portfolio** — an editorial professional presence for approved identity details, skills, projects, research, achievements and contact information.
- **Private Workspace** — a local-first environment for learning, research, problem-solving, engineering practice and professional development.

The two experiences share a visual system but have separate navigation and data-access boundaries.

## Current implementation

Sprint 1 foundation:
- React + TypeScript + Vite
- Public portfolio route structure
- Private workspace navigation shell
- Responsive dark design system
- Seven learning pillars and eight-stage problem-solving framework
- Explicit placeholders for modules not yet implemented

This is an early development build. The workspace shell is not yet protected by authentication and must not be treated as secure for public deployment.

## Development

```bash
npm install
npm install react-router-dom
npm run dev
```

Production build:

```bash
npm run build
```

## Architecture principles

1. Private workspace data must never become public automatically.
2. Public content is an explicitly approved, sanitised projection.
3. Publishing is opt-in, reviewable and reversible.
4. Browser route hiding is not an access-control mechanism.
5. Automated evidence can detect activity but cannot certify understanding or research quality.
6. Preserve existing 100-day challenge evidence and progress automation.

## Roadmap

1. Application Foundation
2. Portfolio Identity
3. Learning Management
4. Thinking and Communication
5. Research and Innovation
6. Analytics and Publishing

See `AECC_SPECIFICATION.md` for the product and architecture source of truth.
