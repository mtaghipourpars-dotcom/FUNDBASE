import { useCallback, useEffect, useState } from 'react';
import {
  ClipboardCheck,
  Database,
  FileCode2,
  FileText,
  Menu,
  RefreshCw,
  X,
} from 'lucide-react';
import type {
  ConfidenceLevel,
  GovernanceDoc,
  ProbeResult,
  SpecsPayload,
  WorkbenchSection,
  WorkspaceSummary,
} from './types';
import { OverviewPanel } from './components/OverviewPanel';
import { EvidencePanel } from './components/EvidencePanel';
import { SpecsPanel } from './components/SpecsPanel';
import { DocsPanel } from './components/DocsPanel';

interface EvidenceDraftSeed {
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

const NAV_ITEMS: Array<{
  id: WorkbenchSection;
  label: string;
  icon: typeof ClipboardCheck;
}> = [
  { id: 'overview', label: 'Preflight & Gates', icon: ClipboardCheck },
  { id: 'evidence', label: 'Evidence Register', icon: Database },
  { id: 'specs', label: 'Specifications', icon: FileCode2 },
  { id: 'docs', label: 'Governance Docs', icon: FileText },
];

const SECTION_LABELS: Record<WorkbenchSection, string> = {
  overview: 'Preflight & Phase Gates',
  evidence: 'Evidence Register & Ingestion',
  specs: 'Machine-Readable Specifications',
  docs: 'Governance Documents',
};

export default function App() {
  const [activeSection, setActiveSection] = useState<WorkbenchSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [summary, setSummary] = useState<WorkspaceSummary | null>(null);
  const [specsPayload, setSpecsPayload] = useState<SpecsPayload | null>(null);
  const [docs, setDocs] = useState<GovernanceDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [probeResult, setProbeResult] = useState<ProbeResult | null>(null);
  const [probeLoading, setProbeLoading] = useState(false);
  const [probeError, setProbeError] = useState<string | null>(null);

  const [evidenceDraftSeed, setEvidenceDraftSeed] = useState<Partial<EvidenceDraftSeed> | null>(
    null,
  );

  const fetchWorkspaceData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [summaryRes, specsRes, docsRes] = await Promise.all([
        fetch('/api/workspace/summary'),
        fetch('/api/workspace/specs'),
        fetch('/api/workspace/docs'),
      ]);

      if (!summaryRes.ok || !specsRes.ok || !docsRes.ok) {
        throw new Error('Workspace API returned an unexpected error status.');
      }

      const [summaryJson, specsJson, docsJson] = (await Promise.all([
        summaryRes.json(),
        specsRes.json(),
        docsRes.json(),
      ])) as [WorkspaceSummary, SpecsPayload, { docs: GovernanceDoc[] }];

      setSummary(summaryJson);
      setSpecsPayload(specsJson);
      setDocs(docsJson.docs);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Unable to load workspace artifacts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchWorkspaceData();
  }, [fetchWorkspaceData]);

  const handleRunProbe = useCallback(async (url: string) => {
    setProbeLoading(true);
    setProbeError(null);
    try {
      const res = await fetch('/api/preflight/probe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const json = (await res.json()) as ProbeResult;
      if (!res.ok) {
        setProbeError(json.error ?? `HTTP ${res.status}`);
        return;
      }
      setProbeResult(json);
    } catch (error) {
      setProbeError(error instanceof Error ? error.message : 'Network error during probe.');
    } finally {
      setProbeLoading(false);
    }
  }, []);

  const handleAdoptProbeAsEvidence = useCallback((result: ProbeResult) => {
    setEvidenceDraftSeed({
      source_url_or_artifact: result.url,
      capture_method: 'benign_http_get',
      role: 'public_unauthenticated',
      viewport: '',
      artifact_hash_if_available: result.sha256 ?? '',
      redaction_status: 'CLEAN_PUBLIC_HTML_METADATA',
      observation: `HTTP ${result.http_status ?? 'unknown'} (${result.content_type ?? 'unknown'}, ${result.bytes ?? 0} bytes). HTML tag: ${result.html_tag ?? 'none'}. Title: "${result.title ?? 'none'}". Empty #root mount detected: ${result.has_empty_root_mount ? 'yes' : 'no'}.`,
      limitations: 'Static HTTP GET response only; client-rendered views are not executed.',
      confidence: 'OBSERVED',
    });
    setActiveSection('evidence');
  }, []);

  const selectSection = (section: WorkbenchSection) => {
    setActiveSection(section);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col w-64 shrink-0 border-r border-slate-200 bg-white">
        <div className="h-16 px-5 flex items-center border-b border-slate-200">
          <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            Fundbase Workbench
          </span>
        </div>

        <nav aria-label="Workspace navigation" className="p-3 space-y-1 flex-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectSection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
          <div className="font-medium text-slate-700">Phase 00 · Preflight Pass</div>
          <div>Phase 01 · Blocked (BLK-001)</div>
          <div>No fabricated financial data</div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/30"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-64 max-w-[80vw] bg-white border-r border-slate-200 flex flex-col">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="text-base font-bold tracking-tight text-slate-900">
                Fundbase Workbench
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-slate-600 hover:text-slate-900 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav aria-label="Mobile workspace navigation" className="p-3 space-y-1 flex-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectSection(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-slate-100 text-slate-900'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary action on right */}
        <header className="h-16 px-4 sm:px-8 border-b border-slate-200 bg-white flex items-center justify-between gap-8 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="text-slate-500 whitespace-nowrap shrink-0">FUNDBASE</span>
              <span className="text-slate-300" aria-hidden="true">/</span>
              <h1 className="font-semibold text-slate-900 truncate">
                {SECTION_LABELS[activeSection]}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void fetchWorkspaceData()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh Artifacts
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {loadError ? (
            <div role="alert" className="border border-rose-200 bg-rose-50 rounded-lg p-6 space-y-3">
              <h2 className="text-base font-semibold text-rose-900">
                Unable to load workspace artifacts
              </h2>
              <p className="text-sm text-rose-800">{loadError}</p>
              <button
                type="button"
                onClick={() => void fetchWorkspaceData()}
                className="px-4 py-2 text-sm font-medium text-white bg-rose-700 hover:bg-rose-800 rounded-md"
              >
                Retry
              </button>
            </div>
          ) : loading && !summary ? (
            <div className="space-y-6" aria-busy="true" aria-label="Loading workspace artifacts">
              <div className="h-28 bg-white border border-slate-200 rounded-lg animate-pulse" />
              <div className="h-56 bg-white border border-slate-200 rounded-lg animate-pulse" />
            </div>
          ) : summary && specsPayload ? (
            <>
              {activeSection === 'overview' && (
                <OverviewPanel
                  summary={summary}
                  probeResult={probeResult}
                  probeLoading={probeLoading}
                  probeError={probeError}
                  onRunProbe={(url) => void handleRunProbe(url)}
                  onAdoptProbeAsEvidence={handleAdoptProbeAsEvidence}
                  onNavigateEvidence={() => setActiveSection('evidence')}
                />
              )}

              {activeSection === 'evidence' && (
                <EvidencePanel
                  evidence={specsPayload.evidence}
                  initialDraft={evidenceDraftSeed}
                  onClearInitialDraft={() => setEvidenceDraftSeed(null)}
                  onEvidenceCreated={fetchWorkspaceData}
                />
              )}

              {activeSection === 'specs' && (
                <SpecsPanel
                  specs={specsPayload.specs}
                  onNavigateEvidence={() => setActiveSection('evidence')}
                />
              )}

              {activeSection === 'docs' && <DocsPanel docs={docs} />}
            </>
          ) : null}
        </main>
      </div>
    </div>
  );
}
