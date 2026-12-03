# Scope & Authorization Boundaries

Last Updated: 2026-12-03T09:45:00Z  
Phase: Phase 00 — Capability and Scope Preflight

## In-Scope Work (Authorized Now)
1. **Phase 00 Environment & Capability Inventory**: Document actual tools available in the AI Studio container (`Node.js v22.23.5`, `npm 10.9.9`, `git`, `curl`, `python3`, outbound HTTPS fetch; NO headless browser/Playwright/Chromium, NO local REA MCP/CLI).
2. **Governance & Artifact Scaffolding**: Maintain `docs/*`, `evidence/index.json`, and `specs/*.json` schemas.
3. **Phase 00 Preflight & Evidence Ingestion Workbench (`DESIGN_DECISION`)**: Bootable React + TypeScript + Vite + Express web application on port `3000` (`0.0.0.0`) that exposes workspace artifacts, runs benign HTTP accessibility probes, enforces secret/token redaction checks, and ingests user-supplied sanitized evidence records.

## Out-of-Scope / Blocked Until Verified Evidence Exists
- Any financial dashboard UI, fund list, NAV table, return chart, market heatmap, or money-flow indicator.
- Any invented routes, screens, API endpoints, payloads, database tables, or financial formulas claiming parity with `https://app.fundbase.ir/`.
- Any credential collection, session cookie reuse, bypassing of access controls, or probing of undisclosed endpoints.
- Any AI-synthesized financial data or placeholder numbers.

## Authorization & Licensing Boundaries
- Independent implementation only; distinct brand identity (`Fundbase Research Workbench` for Phase 00; final product brand must remain independent unless explicit rights are established).
- Target public observation limited strictly to benign HTTP GET of `https://app.fundbase.ir/` and user-supplied authorized, redacted artifacts.
- Upstream market data candidates (e.g., FIPIRAN, TSETMC, CODAL) remain unverified candidates until Phase 03 access, schema, and licensing verification.
