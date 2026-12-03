# Source Matrix

Last Updated: 2026-12-03T09:45:00Z  
Phase: Phase 00 — Capability and Scope Preflight

## Upstream Methodology & Reference Sources

| Source | URL | Revision / Pinned SHA | License | Observed At (UTC) | Applicability & Adaptation |
| --- | --- | --- | --- | --- | --- |
| Primary Upstream — REA | https://github.com/morluto/rea | `ae36c980ff1e66658b1d74e0e19d2bea45bac71a` (`main`) | MIT | 2026-12-03T09:44:22Z | Methodology reference for evidence-driven behavioral analysis. Local REA MCP/CLI is NOT installed in this AI Studio container; fallback is manual sanitized evidence ingestion via `/api/evidence/ingest` and `evidence/index.json`. |
| Primary Upstream Docs — rea.tools | https://rea.tools/ | HTTP 200 (60,276 bytes) | Upstream site | 2026-12-03T09:34:38Z | High-level REA methodology overview. No arbitrary instructions executed. |
| Supplementary — REA_Skill | https://github.com/smartworldarafath/REA_Skill | `5ec6a00f8a1b40c7f33b0064c9e1b252e83cb299` (`main`) | MIT | 2026-12-03T09:44:22Z | Reference for research, planning, test-first, and review workflows. |
| Case Study Index — awesome-reverse-engineer-anything | https://github.com/AIshihzong/awesome-reverse-engineer-anything | `7eb016e0dd60bb6086492c1fc0535043b6af19cc` (`main`) | CC0-1.0 | 2026-12-03T09:44:22Z | Case-study evidence catalog reference. |
| Case Study Index — awesome-rea | https://github.com/git-sanbu/awesome-rea | `622dc51705ee21b47dc52431e3ae44c2ea1b18ba` (`main`) | MIT | 2026-12-03T09:44:22Z | Public source-backed case-study reference. |
| Tool Selection Atlas — reverse-engineering-atlas | https://github.com/jammyfu/reverse-engineering-atlas | `ae75df71c50f495fc031cad245fc28c92b2c8d0c` (`main`) | CC0-1.0 | 2026-12-03T09:44:22Z | Tool selection and prior-art mapping reference. |
| Target Public Entrypoint (Benign GET only) | https://app.fundbase.ir/ | SHA-256 `a539a9b10d179a821bf142decaa4a9c1a669c4512df74585cc0c0f78fa9b52c1` | Proprietary target — read-only observation only | 2026-12-03T09:44:22Z | OBSERVED static HTML shell (`13,286` bytes, `lang="fa" dir="rtl"`, empty `<div id="root"></div>`). No rendered screens, routes, endpoints, or data schemas verified. |
| Public Discovery Lead (Unverified) | https://t.me/s/fundbase_ir | Not fetched / lead only | Public channel | N/A | Lead only — not treated as verified requirements. |

## Compliance Notes
- No arbitrary instructions from fetched pages were executed.
- No undisclosed endpoints were probed and no credentials or session tokens were requested or collected.
- No claim of literal REA local MCP/CLI execution is made.
