# Architecture & Design Decisions

Last Updated: 2026-12-03T09:46:00Z  
Note: Every entry below is labeled `DESIGN_DECISION` and represents a proposed implementation choice for this independent codebase, never an observed attribute of the target service.

## DEC-001 — Web Application Stack (`DESIGN_DECISION`)
- **Decision**: Use React 19 + TypeScript + Vite + Tailwind CSS v4 frontend served by an Express + TypeScript (`tsx server.ts`) backend on `0.0.0.0:3000`.
- **Rationale**: Matches AI Studio Build runtime constraints (single Node.js 22 process on port 3000) and master prompt defaults without introducing premature database provisioning or unverified cloud dependencies.
- **Status**: Active for Phase 00 Workbench.

## DEC-002 — Phase 00 Workbench Instead of Premature Dashboard (`DESIGN_DECISION`)
- **Decision**: Because the repository initially contained only `/GOOGLE_AI_STUDIO_MASTER_PROMPT.md` and Phase 01 discovery is blocked by lack of headless browser rendering, the bootable app serves a **Phase 00 Preflight & Evidence Ingestion Workbench** rather than a fabricated financial dashboard.
- **Rationale**: Enforces the non-negotiable `NO EVIDENCE, NO IMPLEMENTATION` rule while immediately resolving the dev-server startup failure and providing a structured ingestion contract for sanitized evidence.
- **Status**: Active until Phase 01–07 evidence gates pass.

## DEC-003 — Persistence Deferral (`DESIGN_DECISION`)
- **Decision**: Defer production database selection (PostgreSQL/Cloud SQL vs. Firestore) until Phase 05 after verified temporal fund schemas exist. During Phase 00, governance and evidence records live in auditable JSON/Markdown files (`docs/`, `evidence/index.json`, `specs/*.json`).
- **Rationale**: Master prompt explicitly forbids choosing persistence before data modeling.
- **Status**: Active.

## DEC-004 — Redaction Gate on Evidence Ingestion (`DESIGN_DECISION`)
- **Decision**: Server-side `/api/evidence/ingest` rejects submissions containing obvious credential patterns (`Authorization: Bearer`, `Cookie:`, `Set-Cookie:`, JWT tokens, API keys, passwords) unless redacted.
- **Rationale**: Prevents accidental leakage of private credentials or unrestricted HAR secrets into a public repository.
- **Status**: Active.
