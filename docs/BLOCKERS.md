# Blockers Register

Last Updated: 2026-12-03T09:46:00Z

## BLK-001 — Client-Rendered Target Shell & Missing Headless Browser (Blocks Phase 01)
- **Phase Blocked**: Phase 01 — Systematic discovery (and downstream Phases 02–09)
- **Classification**: `BLOCKED`
- **Attempted Method**:
  1. Checked local container for `chromium`, `google-chrome`, `playwright` via `which` — none installed.
  2. Executed benign public HTTP GET against `https://app.fundbase.ir/` (`2026-12-03T09:44:22Z`).
  3. Observed HTTP `200 OK` (`13,286` bytes, SHA-256 `a539a9b10d179a821bf142decaa4a9c1a669c4512df74585cc0c0f78fa9b52c1`), `<html lang="fa" dir="rtl">`, `<title>فاندبیس | مرجع کامل صندوق‌های سرمایه‌گذاری ایران</title>`, and `<body><div id="root"></div></body>` with no server-rendered screen DOM.
- **Missing Evidence**:
  - Rendered visible routes, navigation hierarchy, screen layouts (desktop & mobile), interactive controls, default states, and visible labels.
- **Exact User-Supplied Artifact Needed**:
  - One or more of:
    1. Desktop & mobile screenshots of authorized public views with viewport dimensions and capture timestamps.
    2. Sanitized DOM text / component inventory notes from an authorized local browser session.
    3. Permitted public API documentation or strictly redacted HAR (all cookies, auth headers, tokens, and personal identifiers removed).
    4. Task walkthrough notes describing exact user actions and observed UI state transitions.
- **Safe Independent Tasks Completed / Available**:
  - Phase 00 capability audit, upstream reference pinning (`docs/SOURCE_MATRIX.md`), empty schema scaffolding (`specs/*.json`), and bootable Phase 00 Preflight & Evidence Ingestion Workbench on port `3000`.

## BLK-002 — Permitted Production Market Data Source Verification (Blocks Phase 03–06)
- **Phase Blocked**: Phase 03 — Data sources and contract analysis
- **Classification**: `UNKNOWN` / `BLOCKED`
- **Missing Evidence**:
  - Verified required field list from Phase 01/02 and verified access/licensing/schema for candidate Iranian market data sources (e.g., FIPIRAN, TSETMC, CODAL).
- **Exact User-Supplied Artifact Needed**:
  - Confirmation of licensed/permitted upstream data providers and sample dated snapshots with provenance.
