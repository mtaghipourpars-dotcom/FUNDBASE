import { useEffect, useMemo, useState } from 'react';
import { Plus, Search, ShieldCheck } from 'lucide-react';
import type { ConfidenceLevel, EvidenceIndex, EvidenceRecord } from '../types';

interface EvidenceDraft {
  source_url_or_artifact: string;
  capture_method: string;
  role: string;
  viewport: string;
  artifact_hash_if_available: string;
  redaction_status: string;
  observation: string;
  limitations: string;
  confidence: ConfidenceLevel;
}

interface EvidencePanelProps {
  evidence: EvidenceIndex;
  initialDraft: Partial<EvidenceDraft> | null;
  onClearInitialDraft: () => void;
  onEvidenceCreated: () => Promise<void>;
}

const CONFIDENCE_OPTIONS: Array<'ALL' | ConfidenceLevel> = [
  'ALL',
  'OBSERVED',
  'DERIVED',
  'INFERRED',
  'UNKNOWN',
  'BLOCKED',
];

const EMPTY_DRAFT: EvidenceDraft = {
  source_url_or_artifact: '',
  capture_method: 'user_supplied_sanitized_note',
  role: 'public_unauthenticated',
  viewport: '1440x900',
  artifact_hash_if_available: '',
  redaction_status: 'REDACTED_VERIFIED_NO_SECRETS',
  observation: '',
  limitations: '',
  confidence: 'OBSERVED',
};

function confidenceColor(level: ConfidenceLevel): string {
  switch (level) {
    case 'OBSERVED':
      return 'text-emerald-700 font-medium';
    case 'DERIVED':
      return 'text-blue-700 font-medium';
    case 'BLOCKED':
      return 'text-amber-700 font-medium';
    case 'INFERRED':
    case 'UNKNOWN':
      return 'text-slate-600 font-medium';
  }
}

export function EvidencePanel({
  evidence,
  initialDraft,
  onClearInitialDraft,
  onEvidenceCreated,
}: EvidencePanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [confidenceFilter, setConfidenceFilter] = useState<'ALL' | ConfidenceLevel>('ALL');
  const [draft, setDraft] = useState<EvidenceDraft>(EMPTY_DRAFT);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (initialDraft) {
      setDraft({
        ...EMPTY_DRAFT,
        ...initialDraft,
      });
      setSubmitError(null);
      setSubmitSuccess(null);
      onClearInitialDraft();
    }
  }, [initialDraft, onClearInitialDraft]);

  const filteredRecords = useMemo<EvidenceRecord[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    return evidence.records.filter((record) => {
      if (confidenceFilter !== 'ALL' && record.confidence !== confidenceFilter) {
        return false;
      }
      if (!q) return true;
      return (
        record.id.toLowerCase().includes(q) ||
        record.source_url_or_artifact.toLowerCase().includes(q) ||
        record.observation.toLowerCase().includes(q) ||
        record.capture_method.toLowerCase().includes(q)
      );
    });
  }, [evidence.records, searchQuery, confidenceFilter]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      const response = await fetch('/api/evidence/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      const data = (await response.json()) as {
        record?: EvidenceRecord;
        error?: string;
      };

      if (!response.ok || !data.record) {
        setSubmitError(data.error ?? 'Failed to record evidence.');
        return;
      }

      setSubmitSuccess(`Persisted immutable record ${data.record.id} to /evidence/index.json.`);
      setDraft(EMPTY_DRAFT);
      await onEvidenceCreated();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Network error submitting evidence.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Evidence Ledger */}
      <section aria-labelledby="evidence-ledger-heading" className="border border-slate-200 bg-white rounded-lg overflow-hidden">
        <div className="p-5 border-b border-slate-200 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2 id="evidence-ledger-heading" className="text-lg font-semibold text-slate-900">
                Evidence Index
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                {evidence.redaction_policy}
              </p>
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-500">
              {evidence.records.length} records · Updated {evidence.updated_at}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by ID, URL, capture method, or observation..."
                className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md overflow-x-auto">
              {CONFIDENCE_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setConfidenceFilter(option)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    confidenceFilter === option
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No evidence records match the current filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500">
                  <th className="py-2.5 px-5 font-medium whitespace-nowrap">ID &amp; Confidence</th>
                  <th className="py-2.5 px-4 font-medium">Source &amp; Method</th>
                  <th className="py-2.5 px-4 font-medium">Observation &amp; Limitations</th>
                  <th className="py-2.5 px-5 font-medium whitespace-nowrap">Timestamp &amp; Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-5 align-top whitespace-nowrap">
                      <div className="font-mono font-semibold text-slate-900">{record.id}</div>
                      <div className={`text-xs mt-0.5 font-mono ${confidenceColor(record.confidence)}`}>
                        {record.confidence}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">{record.redaction_status}</div>
                    </td>
                    <td className="py-3.5 px-4 align-top max-w-xs">
                      <div className="font-mono text-xs text-slate-900 break-all">
                        {record.source_url_or_artifact}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {record.capture_method} · {record.role}
                        {record.viewport ? ` · ${record.viewport}` : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top max-w-xl">
                      <p className="text-sm text-slate-800 leading-relaxed" dir="auto">
                        {record.observation}
                      </p>
                      <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                        Limitations: {record.limitations}
                      </p>
                    </td>
                    <td className="py-3.5 px-5 align-top whitespace-nowrap font-mono text-xs tabular-nums text-slate-600">
                      <div>{record.observed_at}</div>
                      {record.artifact_hash_if_available && (
                        <div className="text-slate-400 mt-1 truncate max-w-[180px]" title={record.artifact_hash_if_available}>
                          {record.artifact_hash_if_available}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Sanitized Evidence Ingestion Form */}
      <section aria-labelledby="ingest-heading" className="border border-slate-200 bg-white rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <h3 id="ingest-heading" className="text-base font-semibold text-slate-900">
              Ingest Sanitized Evidence Record
            </h3>
            <p className="text-sm text-slate-600 mt-0.5">
              Append user-supplied sanitized browser observations, DOM notes, or permitted API findings to <span className="font-mono text-xs">/evidence/index.json</span>.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs text-emerald-700">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Server-side redaction gate enabled
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ev-source" className="block text-xs font-medium text-slate-700 mb-1">
                Source URL or Artifact Reference
              </label>
              <input
                id="ev-source"
                type="text"
                required
                value={draft.source_url_or_artifact}
                onChange={(e) => setDraft({ ...draft, source_url_or_artifact: e.target.value })}
                placeholder="e.g., https://app.fundbase.ir/ or evidence/screenshot_home_desktop.png"
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label htmlFor="ev-method" className="block text-xs font-medium text-slate-700 mb-1">
                Capture Method
              </label>
              <input
                id="ev-method"
                type="text"
                required
                value={draft.capture_method}
                onChange={(e) => setDraft({ ...draft, capture_method: e.target.value })}
                placeholder="e.g., manual_browser_screenshot, sanitized_dom_notes, redacted_har"
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label htmlFor="ev-role" className="block text-xs font-medium text-slate-700 mb-1">
                Access Role
              </label>
              <input
                id="ev-role"
                type="text"
                required
                value={draft.role}
                onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label htmlFor="ev-viewport" className="block text-xs font-medium text-slate-700 mb-1">
                Viewport (optional)
              </label>
              <input
                id="ev-viewport"
                type="text"
                value={draft.viewport}
                onChange={(e) => setDraft({ ...draft, viewport: e.target.value })}
                placeholder="1440x900 or 390x844"
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label htmlFor="ev-redaction" className="block text-xs font-medium text-slate-700 mb-1">
                Redaction Status
              </label>
              <input
                id="ev-redaction"
                type="text"
                required
                value={draft.redaction_status}
                onChange={(e) => setDraft({ ...draft, redaction_status: e.target.value })}
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label htmlFor="ev-confidence" className="block text-xs font-medium text-slate-700 mb-1">
                Classification
              </label>
              <select
                id="ev-confidence"
                value={draft.confidence}
                onChange={(e) => setDraft({ ...draft, confidence: e.target.value as ConfidenceLevel })}
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="OBSERVED">OBSERVED</option>
                <option value="DERIVED">DERIVED</option>
                <option value="INFERRED">INFERRED</option>
                <option value="UNKNOWN">UNKNOWN</option>
                <option value="BLOCKED">BLOCKED</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ev-observation" className="block text-xs font-medium text-slate-700 mb-1">
              Observation (must contain zero tokens, cookies, passwords, or personal data)
            </label>
            <textarea
              id="ev-observation"
              required
              rows={3}
              value={draft.observation}
              onChange={(e) => setDraft({ ...draft, observation: e.target.value })}
              placeholder="Describe exact visible navigation labels, route URLs, table column headers, or permitted response schemas observed."
              className="w-full p-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ev-limitations" className="block text-xs font-medium text-slate-700 mb-1">
                Limitations &amp; Caveats
              </label>
              <input
                id="ev-limitations"
                type="text"
                value={draft.limitations}
                onChange={(e) => setDraft({ ...draft, limitations: e.target.value })}
                placeholder="e.g., Public unauthenticated view only; modal states not yet captured."
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label htmlFor="ev-hash" className="block text-xs font-medium text-slate-700 mb-1">
                Artifact Hash (optional; auto-computed from observation if blank)
              </label>
              <input
                id="ev-hash"
                type="text"
                value={draft.artifact_hash_if_available}
                onChange={(e) => setDraft({ ...draft, artifact_hash_if_available: e.target.value })}
                placeholder="sha256:..."
                className="w-full h-9 px-3 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {submitError && (
            <div role="alert" className="p-3.5 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-md">
              {submitError}
            </div>
          )}

          {submitSuccess && (
            <div role="status" className="p-3.5 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md">
              {submitSuccess}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setDraft(EMPTY_DRAFT);
                setSubmitError(null);
                setSubmitSuccess(null);
              }}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 border border-slate-300 bg-white hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap"
            >
              Clear Form
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {submitting ? 'Validating & Saving...' : 'Record Evidence'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
