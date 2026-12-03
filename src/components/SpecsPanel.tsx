import { useState } from 'react';
import { Lock } from 'lucide-react';
import type { SpecFileEnvelope } from '../types';

interface SpecsPanelProps {
  specs: Record<string, SpecFileEnvelope>;
  onNavigateEvidence: () => void;
}

const SPEC_TABS: Array<{ key: string; label: string; file: string }> = [
  { key: 'routes', label: 'Routes', file: '/specs/routes.json' },
  { key: 'features', label: 'Features', file: '/specs/features.json' },
  { key: 'states', label: 'States', file: '/specs/states.json' },
  { key: 'data-contracts', label: 'Data Contracts', file: '/specs/data-contracts.json' },
  { key: 'formulas', label: 'Formulas', file: '/specs/formulas.json' },
  { key: 'traceability', label: 'Traceability', file: '/specs/traceability.json' },
];

export function SpecsPanel({ specs, onNavigateEvidence }: SpecsPanelProps) {
  const [activeKey, setActiveKey] = useState<string>('routes');
  const activeTab = SPEC_TABS.find((t) => t.key === activeKey) ?? SPEC_TABS[0];
  const envelope = specs[activeKey];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Machine-Readable Specifications</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Direct inspection of <span className="font-mono text-xs">/specs/*.json</span>. Empty inventories remain explicitly blocked until evidence is verified.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md overflow-x-auto">
          {SPEC_TABS.map((tab) => {
            const count = specs[tab.key]?.items.length ?? 0;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveKey(tab.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  activeKey === tab.key
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {envelope && (
        <section className="border border-slate-200 bg-white rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="font-mono text-slate-900 font-medium">{activeTab.file}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-amber-700 font-medium">{envelope.availability_state}</span>
              <span aria-hidden="true">·</span>
              <span>Schema v{envelope.schema_version}</span>
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-500">
              Source: {envelope.source} · {envelope.updated_at}
            </div>
          </div>

          {envelope.items.length === 0 ? (
            <div className="p-10 text-center max-w-xl mx-auto space-y-4">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-slate-100 text-slate-600">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-semibold text-slate-900">
                  {activeTab.label} Inventory is Empty ({envelope.availability_state})
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {envelope.reason}
                </p>
              </div>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onNavigateEvidence}
                  className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
                >
                  Open Evidence Ingestion
                </button>
              </div>
            </div>
          ) : (
            <div className="p-6">
              <pre className="text-xs font-mono bg-slate-50 border border-slate-200 rounded-md p-4 overflow-x-auto text-slate-800">
                {JSON.stringify(envelope.items, null, 2)}
              </pre>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
