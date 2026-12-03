import { useMemo, useState } from 'react';
import { FileText, Search } from 'lucide-react';
import type { GovernanceDoc } from '../types';

interface DocsPanelProps {
  docs: GovernanceDoc[];
}

export function DocsPanel({ docs }: DocsPanelProps) {
  const [selectedName, setSelectedName] = useState<string>(docs[0]?.name ?? 'STATE.md');
  const [filterText, setFilterText] = useState('');

  const filteredDocs = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return docs;
    return docs.filter(
      (doc) =>
        doc.name.toLowerCase().includes(q) ||
        doc.content.toLowerCase().includes(q),
    );
  }, [docs, filterText]);

  const activeDoc =
    filteredDocs.find((d) => d.name === selectedName) ??
    docs.find((d) => d.name === selectedName) ??
    filteredDocs[0] ??
    null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <aside className="lg:col-span-4 border border-slate-200 bg-white rounded-lg overflow-hidden">
        <div className="p-4 border-b border-slate-200 space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Governance Documents</h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">{docs.length} files</span>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Search docs and contents..."
              className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="divide-y divide-slate-200 max-h-[640px] overflow-y-auto">
          {filteredDocs.length === 0 ? (
            <div className="p-6 text-sm text-slate-500 text-center">No matching documents.</div>
          ) : (
            filteredDocs.map((doc) => {
              const isActive = activeDoc?.name === doc.name;
              return (
                <button
                  key={doc.name}
                  type="button"
                  onClick={() => setSelectedName(doc.name)}
                  className={`w-full text-left px-4 py-3 transition-colors flex items-start gap-3 ${
                    isActive ? 'bg-slate-100 text-slate-900' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <FileText className="w-4 h-4 mt-0.5 text-slate-400 shrink-0" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{doc.name}</div>
                    <div className="text-xs font-mono tabular-nums text-slate-500 mt-0.5">
                      {doc.path} · {doc.bytes.toLocaleString()} B
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      <article className="lg:col-span-8 border border-slate-200 bg-white rounded-lg overflow-hidden">
        {activeDoc ? (
          <>
            <header className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">{activeDoc.name}</h3>
                <div className="text-xs font-mono tabular-nums text-slate-500 mt-0.5">
                  {activeDoc.path} · {activeDoc.bytes.toLocaleString()} bytes · Modified{' '}
                  {new Date(activeDoc.updated_at).toISOString()}
                </div>
              </div>
            </header>
            <div className="p-6 overflow-x-auto">
              <pre className="text-sm font-mono text-slate-800 whitespace-pre-wrap leading-relaxed break-words">
                {activeDoc.content}
              </pre>
            </div>
          </>
        ) : (
          <div className="p-8 text-sm text-slate-500">Select a document to inspect its contents.</div>
        )}
      </article>
    </div>
  );
}
