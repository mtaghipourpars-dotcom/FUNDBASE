import { useState } from 'react';
import { Globe, Play, ArrowUpRight, AlertTriangle, Check, X } from 'lucide-react';
import type { ProbeResult, WorkspaceSummary } from '../types';

interface OverviewPanelProps {
  summary: WorkspaceSummary;
  probeResult: ProbeResult | null;
  probeLoading: boolean;
  probeError: string | null;
  onRunProbe: (url: string) => void;
  onAdoptProbeAsEvidence: (result: ProbeResult) => void;
  onNavigateEvidence: () => void;
}

const PHASE_ROWS: Array<{
  phase: string;
  title: string;
  status: 'PASS' | 'BLOCKED' | 'NOT_STARTED';
  summary: string;
}> = [
  {
    phase: 'Phase 00',
    title: 'Capability and scope preflight',
    status: 'PASS',
    summary: 'Runtime tools inventoried, upstream references pinned, benign target HTML shell recorded, evidence import contract active.',
  },
  {
    phase: 'Phase 01',
    title: 'Systematic discovery',
    status: 'BLOCKED',
    summary: 'BLK-001: Target returns client-mounted #root shell; headless browser unavailable. Requires user-supplied sanitized captures.',
  },
  {
    phase: 'Phase 02',
    title: 'Feature and behavior specification',
    status: 'NOT_STARTED',
    summary: 'Awaiting Phase 01 verified screens, routes, and interactive controls.',
  },
  {
    phase: 'Phase 03',
    title: 'Data sources and contract analysis',
    status: 'NOT_STARTED',
    summary: 'BLK-002: Awaiting verified field inventory and permitted upstream market data contracts.',
  },
  {
    phase: 'Phase 04',
    title: 'Financial logic reconstruction',
    status: 'NOT_STARTED',
    summary: 'Awaiting verified inputs and independent observed reference outputs.',
  },
  {
    phase: 'Phase 05',
    title: 'Architecture and design freeze',
    status: 'NOT_STARTED',
    summary: 'Persistence choice and parity architecture deferred until Phase 01–04 gates pass.',
  },
  {
    phase: 'Phase 06–11',
    title: 'Database, backend, frontend, differential QA & release',
    status: 'NOT_STARTED',
    summary: 'No financial dashboard or target-claiming routes may be built prior to verified evidence gates.',
  },
];

function statusTextClass(status: string): string {
  if (status === 'PASS' || status === 'OBSERVED') return 'text-emerald-700 font-medium';
  if (status === 'BLOCKED' || status === 'FAILURE') return 'text-amber-700 font-medium';
  return 'text-slate-500';
}

export function OverviewPanel({
  summary,
  probeResult,
  probeLoading,
  probeError,
  onRunProbe,
  onAdoptProbeAsEvidence,
  onNavigateEvidence,
}: OverviewPanelProps) {
  const [selectedUrl, setSelectedUrl] = useState<string>(
    summary.allowlisted_probes[0]?.url ?? 'https://app.fundbase.ir/',
  );

  return (
    <div className="space-y-8">
      {/* Truthful Parity & Counter Strip */}
      <section aria-labelledby="counters-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
          <div>
            <h2 id="counters-heading" className="text-lg font-semibold text-slate-900">
              Governance &amp; Parity Counters
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Live counts read from workspace JSON artifacts. Unverified financial entities remain strictly empty.
            </p>
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums">
            Last read: {new Date(summary.updated_at).toISOString()}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 bg-white rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="p-5">
            <div className="text-xs text-slate-500">Evidence Records</div>
            <div className="mt-2 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {summary.counters.evidence_records}
            </div>
            <div className="mt-1 text-xs text-emerald-700">Phase 00 preflight verified</div>
          </div>

          <div className="p-5">
            <div className="text-xs text-slate-500">Discovered Target Routes</div>
            <div className="mt-2 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {summary.counters.discovered_routes}
            </div>
            <div className="mt-1 text-xs text-amber-700">Blocked by BLK-001</div>
          </div>

          <div className="p-5">
            <div className="text-xs text-slate-500">Verified Data Fields / Formulas</div>
            <div className="mt-2 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {summary.counters.verified_data_fields} / {summary.counters.verified_formulas}
            </div>
            <div className="mt-1 text-xs text-slate-500">Phase 03–04 not started</div>
          </div>

          <div className="p-5">
            <div className="text-xs text-slate-500">Parity Coverage</div>
            <div className="mt-2 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {summary.counters.coverage_percent === null ? 'Undefined' : `${summary.counters.coverage_percent}%`}
            </div>
            <div className="mt-1 text-xs text-slate-500">Denominator is 0 features</div>
          </div>
        </div>
      </section>

      {/* Active Blocker Callout */}
      <section
        aria-labelledby="blocker-heading"
        className="border border-amber-200 bg-amber-50/50 rounded-lg p-6"
      >
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 text-amber-800 text-sm font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h3 id="blocker-heading">Active Blocker: BLK-001 — Phase 01 Discovery Blocked</h3>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Benign public inspection of <span className="font-mono text-xs text-slate-900">https://app.fundbase.ir/</span> returned
              HTTP 200 (<span className="font-mono text-xs tabular-nums">13,286</span> bytes, <span className="font-mono text-xs">lang=&quot;fa&quot; dir=&quot;rtl&quot;</span>)
              containing only an empty <span className="font-mono text-xs">&lt;div id=&quot;root&quot;&gt;&lt;/div&gt;</span> mount container.
              Because headless browser rendering is unavailable in this environment, Phase 01 discovery requires user-supplied sanitized artifacts
              (desktop/mobile screenshots with viewport &amp; timestamp, sanitized DOM notes, permitted API docs, or redacted HARs with all tokens and cookies removed).
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateEvidence}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 self-start"
          >
            Submit Sanitized Evidence
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Live Benign Preflight Probe */}
      <section aria-labelledby="probe-heading" className="border border-slate-200 bg-white rounded-lg p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 id="probe-heading" className="text-base font-semibold text-slate-900">
              Benign HTTP Preflight Probe
            </h3>
            <p className="text-sm text-slate-600 mt-0.5">
              Strictly read-only public GET requests limited to allowlisted Phase 00 reference URLs. Never probes hidden endpoints or sends credentials.
            </p>
          </div>
          <div className="text-xs text-slate-500">DESIGN_DECISION · Server-side allowlist</div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <label htmlFor="probe-url-select" className="sr-only">
              Select allowlisted URL to probe
            </label>
            <select
              id="probe-url-select"
              value={selectedUrl}
              onChange={(e) => setSelectedUrl(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            >
              {summary.allowlisted_probes.map((item) => (
                <option key={item.url} value={item.url}>
                  {item.url} — {item.description}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            disabled={probeLoading}
            onClick={() => onRunProbe(selectedUrl)}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            {probeLoading ? 'Probing...' : 'Run Benign GET'}
          </button>
        </div>

        {probeError && (
          <div role="alert" className="p-3.5 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-md">
            Probe failed: {probeError}
          </div>
        )}

        {probeResult && (
          <div className="border-t border-slate-200 pt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm text-slate-900 font-medium">
                <Globe className="w-4 h-4 text-slate-500" aria-hidden="true" />
                <span className="font-mono text-xs">{probeResult.url}</span>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className={statusTextClass(probeResult.availability_state)}>
                  {probeResult.availability_state}
                </span>
                <span className="text-slate-400" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-slate-600">{probeResult.observed_at}</span>
                <button
                  type="button"
                  onClick={() => onAdoptProbeAsEvidence(probeResult)}
                  className="text-blue-700 hover:text-blue-900 font-medium underline underline-offset-2 whitespace-nowrap"
                >
                  Record as Evidence
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <div className="text-xs text-slate-500">HTTP Status / Bytes</div>
                <div className="mt-1 font-mono tabular-nums text-slate-900">
                  {probeResult.http_status ?? 'N/A'} {probeResult.status_text ?? ''} ·{' '}
                  {probeResult.bytes !== undefined ? `${probeResult.bytes.toLocaleString()} B` : 'null'}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Document Root Tag &amp; Mount</div>
                <div className="mt-1 font-mono text-xs text-slate-900 break-all">
                  {probeResult.html_tag ?? 'null'} · Empty #root:{' '}
                  {probeResult.has_empty_root_mount ? 'Yes' : 'No'}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Content-Type / Server</div>
                <div className="mt-1 font-mono text-xs text-slate-900">
                  {probeResult.content_type ?? 'null'} · {probeResult.server ?? 'unspecified'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs text-slate-500">Observed Title</div>
                <div className="mt-1 text-slate-900" dir="auto">
                  {probeResult.title ?? 'null'}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Response SHA-256</div>
                <div className="mt-1 font-mono text-xs text-slate-700 break-all">
                  {probeResult.sha256 ?? 'null'}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Two-Column Tables: Phase Register & Tool Capabilities */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        <section aria-labelledby="phases-heading" className="border border-slate-200 bg-white rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 id="phases-heading" className="text-base font-semibold text-slate-900">
              Execution Phase Gates
            </h3>
            <span className="text-xs text-slate-500">Master Prompt Protocol</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500">
                  <th className="py-2.5 px-5 font-medium whitespace-nowrap">Phase</th>
                  <th className="py-2.5 px-4 font-medium whitespace-nowrap">Status</th>
                  <th className="py-2.5 px-5 font-medium">Gate State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {PHASE_ROWS.map((row) => (
                  <tr key={row.phase} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-5 align-top whitespace-nowrap">
                      <div className="font-medium text-slate-900">{row.phase}</div>
                      <div className="text-xs text-slate-500">{row.title}</div>
                    </td>
                    <td className={`py-3 px-4 align-top whitespace-nowrap font-mono text-xs ${statusTextClass(row.status)}`}>
                      {row.status}
                    </td>
                    <td className="py-3 px-5 align-top text-xs text-slate-600 leading-relaxed">
                      {row.summary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="capabilities-heading" className="border border-slate-200 bg-white rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 id="capabilities-heading" className="text-base font-semibold text-slate-900">
              Runtime Capability Inventory
            </h3>
            <span className="text-xs text-slate-500">Verified on container boot</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500">
                  <th className="py-2.5 px-5 font-medium">Tool / Capability</th>
                  <th className="py-2.5 px-4 font-medium whitespace-nowrap">Available</th>
                  <th className="py-2.5 px-5 font-medium">Observed Detail &amp; Fallback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {summary.capabilities.map((cap) => (
                  <tr key={cap.name} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-5 align-top">
                      <div className="font-medium text-slate-900">{cap.name}</div>
                      <div className="text-xs text-slate-500">{cap.category}</div>
                    </td>
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      {cap.available ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          Available
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                          Unavailable
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-5 align-top text-xs text-slate-600 leading-relaxed">
                      <div className="font-mono text-slate-700">{cap.detail}</div>
                      {cap.fallback && (
                        <div className="mt-1 text-slate-500">Fallback: {cap.fallback}</div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
