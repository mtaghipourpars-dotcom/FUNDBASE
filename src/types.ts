export type ConfidenceLevel = 'OBSERVED' | 'DERIVED' | 'INFERRED' | 'UNKNOWN' | 'BLOCKED';

export interface EvidenceRecord {
  id: string;
  source_url_or_artifact: string;
  observed_at: string;
  capture_method: string;
  role: string;
  viewport: string | null;
  artifact_hash_if_available: string | null;
  redaction_status: string;
  observation: string;
  limitations: string;
  confidence: ConfidenceLevel;
}

export interface EvidenceIndex {
  schema_version: string;
  updated_at: string;
  redaction_policy: string;
  records: EvidenceRecord[];
}

export interface SpecFileEnvelope {
  schema_version: string;
  availability_state: string;
  reason: string;
  source: string;
  updated_at: string;
  items: Record<string, unknown>[];
}

export interface ToolCapability {
  name: string;
  category: string;
  available: boolean;
  detail: string;
  fallback: string | null;
}

export interface AllowlistedProbe {
  url: string;
  description: string;
}

export interface WorkspaceSummary {
  updated_at: string;
  active_phase: string;
  active_phase_title: string;
  active_phase_status: string;
  next_phase: string;
  next_phase_status: string;
  parity_claim: string;
  counters: {
    evidence_records: number;
    discovered_routes: number;
    verified_features: number;
    tested_features: number;
    passed_features: number;
    blocked_features: number;
    verified_data_fields: number;
    verified_formulas: number;
    traceability_rows: number;
    coverage_percent: number | null;
    coverage_note: string;
  };
  dimensions: {
    ui_parity: string;
    behavioral_parity: string;
    data_parity: string;
  };
  capabilities: ToolCapability[];
  allowlisted_probes: AllowlistedProbe[];
}

export interface ProbeResult {
  url: string;
  observed_at: string;
  http_status?: number;
  status_text?: string;
  content_type?: string | null;
  server?: string | null;
  location?: string | null;
  bytes?: number;
  sha256?: string;
  html_tag?: string | null;
  title?: string | null;
  has_empty_root_mount?: boolean;
  availability_state: string;
  error?: string;
}

export interface GovernanceDoc {
  name: string;
  path: string;
  bytes: number;
  updated_at: string;
  content: string;
}

export interface SpecsPayload {
  evidence: EvidenceIndex;
  specs: Record<string, SpecFileEnvelope>;
}

export type WorkbenchSection = 'overview' | 'evidence' | 'specs' | 'docs';
