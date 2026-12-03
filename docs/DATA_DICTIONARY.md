# Data Dictionary

Last Updated: 2026-12-03T09:46:00Z  
Status: `EMPTY` (Phase 03 Data Sources & Contract Analysis is `NOT_STARTED` / `BLOCKED`)

## Verified Target Financial Fields
None recorded yet (`0` verified fields). Per non-negotiable project rules, no fund identifiers, NAV fields, return horizons, prices, units, calendars, or market dates may be invented prior to direct evidence and permitted source verification.

## Governance & Evidence Record Schemas (`DESIGN_DECISION` / Master Prompt Contract)
- **Evidence Record (`evidence/index.json`)**:
  `id`, `source_url_or_artifact`, `observed_at`, `capture_method`, `role`, `viewport`, `artifact_hash_if_available`, `redaction_status`, `observation`, `limitations`, `confidence`
- **Feature Record (`specs/features.json`)**:
  `id`, `route_id`, `title`, `preconditions`, `trigger`, `inputs`, `outputs`, `state_transitions`, `validation`, `permissions`, `error_behavior`, `evidence_ids`, `dependencies`, `test_ids`, `status`
- **Data Contract (`specs/data-contracts.json`)**:
  `id`, `permitted_source`, `documented_or_observed_contract`, `field_path`, `type`, `unit`, `nullable`, `identifier`, `time_semantics`, `refresh_policy`, `license`, `evidence_ids`, `verification_status`
- **Formula Record (`specs/formulas.json`)**:
  `id`, `input_fields`, `precise_expression`, `units`, `rounding`, `date_window`, `edge_cases`, `reference_outputs`, `evidence_ids`, `verification_status`
- **Traceability Row (`specs/traceability.json`)**:
  `feature_id`, `evidence_ids`, `spec_ids`, `code_paths`, `test_ids`, `result`, `blockers`
