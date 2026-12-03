# Architecture Overview

Last Updated: 2026-12-03T09:46:00Z  
Status: `DESIGN_DECISION` (Phase 00 Workbench Architecture Only — Target Parity Architecture NOT FROZEN; awaiting Phase 05 gate)

## Current Runtime Architecture (`DESIGN_DECISION`)
- **Single-Process Server (`server.ts`)**: Node.js 22 + Express listening on `0.0.0.0:3000`, mounting Vite middleware in development (`npm run dev`) and serving static `dist/` assets in production (`npm run build && npm run start`).
- **Workspace API Routes (`DESIGN_DECISION`)**:
  - `GET /api/health` — Returns process uptime, Node version, and Phase 00 readiness.
  - `GET /api/workspace/summary` — Aggregates live counts from `evidence/index.json`, `specs/*.json`, and runtime capability checks.
  - `GET /api/workspace/docs` — Lists and serves markdown artifacts under `/docs/` and `/GOOGLE_AI_STUDIO_MASTER_PROMPT.md`.
  - `GET /api/workspace/specs` — Returns all machine-readable JSON inventories under `/specs/` and `/evidence/index.json`.
  - `POST /api/preflight/probe` — Runs a benign, read-only HTTP GET against an allowlisted URL (`https://app.fundbase.ir/` or pinned upstream REA docs) and returns observed HTTP status, headers, SHA-256 hash, `<html` dir/lang, and `<title>` without probing hidden endpoints.
  - `POST /api/evidence/ingest` — Validates schema fields and rejects unredacted secrets/tokens/cookies before appending a new immutable evidence entry to `evidence/index.json`.
- **Frontend (`src/`)**: React 19 + TypeScript + Tailwind CSS v4 workspace UI displaying real Phase 00–11 gates, capability inventory, live preflight probe results, empty/blocked spec tables, governance document viewer, and sanitized evidence intake form.

## Deferred Target Parity Architecture (Phase 05 — `NOT_STARTED`)
- Route tree, domain services, financial calculation layer, persistent storage ADR, caching/sync pipeline, and access-control model remain `NOT_STARTED` until Phase 01–04 evidence gates pass.
