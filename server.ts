import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';

const ROOT_DIR = process.cwd();
const DOCS_DIR = path.join(ROOT_DIR, 'docs');
const SPECS_DIR = path.join(ROOT_DIR, 'specs');
const EVIDENCE_FILE = path.join(ROOT_DIR, 'evidence', 'index.json');
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

interface EvidenceRecord {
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
  confidence: 'OBSERVED' | 'DERIVED' | 'INFERRED' | 'UNKNOWN' | 'BLOCKED';
}

interface EvidenceIndex {
  schema_version: string;
  updated_at: string;
  redaction_policy: string;
  records: EvidenceRecord[];
}

interface SpecFileEnvelope {
  schema_version: string;
  availability_state: string;
  reason: string;
  source: string;
  updated_at: string;
  items: unknown[];
}

interface ToolCapability {
  name: string;
  category: string;
  available: boolean;
  detail: string;
  fallback: string | null;
}

const ALLOWLISTED_PROBE_URLS: Record<string, string> = {
  'https://app.fundbase.ir/': 'Target public HTML shell (benign GET only)',
  'https://rea.tools/': 'Primary upstream REA documentation',
  'https://github.com/morluto/rea': 'Primary upstream REA repository',
  'https://github.com/smartworldarafath/REA_Skill': 'Supplementary REA_Skill repository',
};

const SECRET_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'Authorization header', regex: /authorization\s*:\s*(bearer|basic)\s+\S+/i },
  { label: 'Cookie header', regex: /(set-cookie|cookie)\s*:\s*[^;\r\n]{8,}/i },
  { label: 'JWT token', regex: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/ },
  { label: 'Private key block', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { label: 'Credential query/body assignment', regex: /(password|passwd|api_key|apikey|access_token|refresh_token|sessionid)\s*[:=]\s*["']?[^\s"'&]{6,}/i },
];

function checkBinary(cmd: string): string | null {
  try {
    return execFileSync('which', [cmd], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || null;
  } catch {
    return null;
  }
}

function getRuntimeCapabilities(): ToolCapability[] {
  const gitPath = checkBinary('git');
  const curlPath = checkBinary('curl');
  const pythonPath = checkBinary('python3');
  const chromePath = checkBinary('chromium') ?? checkBinary('google-chrome');
  const playwrightPath = checkBinary('playwright');

  return [
    {
      name: 'Node.js Runtime',
      category: 'Runtime',
      available: true,
      detail: `${process.version} (${process.platform}/${process.arch})`,
      fallback: null,
    },
    {
      name: 'Outbound HTTPS Fetch',
      category: 'Network',
      available: true,
      detail: 'Benign read-only HTTP GET/HEAD via Node Fetch API',
      fallback: null,
    },
    {
      name: 'Git CLI',
      category: 'Source Control',
      available: Boolean(gitPath),
      detail: gitPath ?? 'Not installed',
      fallback: gitPath ? null : 'Manual ZIP export and local commit',
    },
    {
      name: 'cURL / Python 3',
      category: 'CLI Utilities',
      available: Boolean(curlPath || pythonPath),
      detail: [curlPath, pythonPath].filter(Boolean).join(', ') || 'Not installed',
      fallback: null,
    },
    {
      name: 'Headless Browser (Chromium / Playwright)',
      category: 'Browser Capture',
      available: Boolean(chromePath || playwrightPath),
      detail: chromePath ?? playwrightPath ?? 'Not installed in container PATH',
      fallback: 'Import user-supplied desktop/mobile screenshots, sanitized DOM notes, or redacted HAR captures',
    },
    {
      name: 'Local REA MCP / CLI',
      category: 'Methodology Tooling',
      available: false,
      detail: 'Not installed in AI Studio container',
      fallback: 'Use Evidence Ingestion workflow and record explicit non-MCP provenance',
    },
    {
      name: 'Production Database',
      category: 'Persistence',
      available: false,
      detail: 'Intentionally deferred until Phase 05 data model freeze (DEC-003)',
      fallback: 'Auditable JSON/Markdown workspace artifacts during Phase 00',
    },
  ];
}

const CACHED_CAPABILITIES = getRuntimeCapabilities();

async function readJsonFile<T>(filePath: string): Promise<T> {
  const raw = await fs.readFile(filePath, 'utf8');
  return JSON.parse(raw) as T;
}

async function loadAllSpecs(): Promise<Record<string, SpecFileEnvelope>> {
  const specNames = [
    'routes',
    'features',
    'states',
    'data-contracts',
    'formulas',
    'traceability',
  ];
  const entries = await Promise.all(
    specNames.map(async (name) => {
      const data = await readJsonFile<SpecFileEnvelope>(path.join(SPECS_DIR, `${name}.json`));
      return [name, data] as const;
    }),
  );
  return Object.fromEntries(entries);
}

const ALLOWED_DOC_FILES = [
  'STATE.md',
  'BLOCKERS.md',
  'SOURCE_MATRIX.md',
  'SCOPE.md',
  'DECISIONS.md',
  'ARCHITECTURE.md',
  'DATA_DICTIONARY.md',
  'ACCEPTANCE.md',
  'FINAL_AUDIT.md',
  'GOOGLE_AI_STUDIO_MASTER_PROMPT.md',
];

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      phase: 'Phase 00 — Capability and scope preflight',
      node_version: process.version,
      uptime_seconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/workspace/summary', async (_req: Request, res: Response) => {
    try {
      const [evidence, specs] = await Promise.all([
        readJsonFile<EvidenceIndex>(EVIDENCE_FILE),
        loadAllSpecs(),
      ]);

      const discoveredRoutes = specs.routes.items.length;
      const verifiedFeatures = specs.features.items.length;
      const verifiedDataFields = specs['data-contracts'].items.length;
      const verifiedFormulas = specs.formulas.items.length;
      const traceRows = specs.traceability.items.length;

      res.json({
        updated_at: new Date().toISOString(),
        active_phase: 'Phase 00',
        active_phase_title: 'Capability and scope preflight',
        active_phase_status: 'PASS',
        next_phase: 'Phase 01',
        next_phase_status: 'BLOCKED',
        parity_claim: 'BLOCKED',
        counters: {
          evidence_records: evidence.records.length,
          discovered_routes: discoveredRoutes,
          verified_features: verifiedFeatures,
          tested_features: 0,
          passed_features: 0,
          blocked_features: 0,
          verified_data_fields: verifiedDataFields,
          verified_formulas: verifiedFormulas,
          traceability_rows: traceRows,
          coverage_percent: null,
          coverage_note: 'Undefined when discovered in-scope target features denominator is 0',
        },
        dimensions: {
          ui_parity: 'BLOCKED',
          behavioral_parity: 'BLOCKED',
          data_parity: 'BLOCKED',
        },
        capabilities: CACHED_CAPABILITIES,
        allowlisted_probes: Object.entries(ALLOWLISTED_PROBE_URLS).map(([url, description]) => ({
          url,
          description,
        })),
      });
    } catch (error) {
      res.status(500).json({
        error: 'Failed to load workspace summary',
        detail: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  app.get('/api/workspace/specs', async (_req: Request, res: Response) => {
    try {
      const [evidence, specs] = await Promise.all([
        readJsonFile<EvidenceIndex>(EVIDENCE_FILE),
        loadAllSpecs(),
      ]);
      res.json({
        evidence,
        specs,
      });
    } catch (error) {
      res.status(500).json({
        error: 'Failed to load workspace specifications',
        detail: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  app.get('/api/workspace/docs', async (_req: Request, res: Response) => {
    try {
      const docs = await Promise.all(
        ALLOWED_DOC_FILES.map(async (filename) => {
          const fullPath =
            filename === 'GOOGLE_AI_STUDIO_MASTER_PROMPT.md'
              ? path.join(ROOT_DIR, filename)
              : path.join(DOCS_DIR, filename);
          const content = await fs.readFile(fullPath, 'utf8');
          const stat = await fs.stat(fullPath);
          return {
            name: filename,
            path: filename === 'GOOGLE_AI_STUDIO_MASTER_PROMPT.md' ? `/${filename}` : `/docs/${filename}`,
            bytes: stat.size,
            updated_at: stat.mtime.toISOString(),
            content,
          };
        }),
      );
      res.json({ docs });
    } catch (error) {
      res.status(500).json({
        error: 'Failed to load governance documents',
        detail: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  app.post('/api/preflight/probe', async (req: Request, res: Response) => {
    const requestedUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!Object.prototype.hasOwnProperty.call(ALLOWLISTED_PROBE_URLS, requestedUrl)) {
      res.status(400).json({
        error: 'URL is not in the benign Phase 00 preflight allowlist.',
        allowed_urls: Object.keys(ALLOWLISTED_PROBE_URLS),
      });
      return;
    }

    const observedAt = new Date().toISOString();
    try {
      const response = await fetch(requestedUrl, {
        method: 'GET',
        redirect: 'manual',
        headers: {
          'User-Agent': 'FUNDBASE-Preflight-Check/1.0',
        },
        signal: AbortSignal.timeout(8000),
      });
      const body = await response.text();
      const sha256 = crypto.createHash('sha256').update(body).digest('hex');
      const titleMatch = body.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const htmlTagMatch = body.match(/<html[^>]*>/i);
      const hasEmptyRoot = /<div\s+id=["']root["']\s*>\s*<\/div>/i.test(body);

      res.json({
        url: requestedUrl,
        observed_at: observedAt,
        http_status: response.status,
        status_text: response.statusText,
        content_type: response.headers.get('content-type'),
        server: response.headers.get('server'),
        location: response.headers.get('location'),
        bytes: Buffer.byteLength(body, 'utf8'),
        sha256: `sha256:${sha256}`,
        html_tag: htmlTagMatch ? htmlTagMatch[0] : null,
        title: titleMatch ? titleMatch[1].trim() : null,
        has_empty_root_mount: hasEmptyRoot,
        availability_state: 'OBSERVED',
      });
    } catch (error) {
      res.status(502).json({
        url: requestedUrl,
        observed_at: observedAt,
        availability_state: 'FAILURE',
        error: error instanceof Error ? error.message : 'Network request failed',
      });
    }
  });

  app.post('/api/evidence/ingest', async (req: Request, res: Response) => {
    const payload = req.body as Record<string, unknown>;
    const sourceUrl = typeof payload.source_url_or_artifact === 'string' ? payload.source_url_or_artifact.trim() : '';
    const captureMethod = typeof payload.capture_method === 'string' ? payload.capture_method.trim() : '';
    const role = typeof payload.role === 'string' ? payload.role.trim() : '';
    const viewport =
      typeof payload.viewport === 'string' && payload.viewport.trim().length > 0
        ? payload.viewport.trim()
        : null;
    const redactionStatus = typeof payload.redaction_status === 'string' ? payload.redaction_status.trim() : '';
    const observation = typeof payload.observation === 'string' ? payload.observation.trim() : '';
    const limitations = typeof payload.limitations === 'string' ? payload.limitations.trim() : '';
    const confidence = typeof payload.confidence === 'string' ? payload.confidence.trim() : '';

    const validConfidences = new Set(['OBSERVED', 'DERIVED', 'INFERRED', 'UNKNOWN', 'BLOCKED']);
    if (!sourceUrl || !captureMethod || !role || !redactionStatus || !observation || !validConfidences.has(confidence)) {
      res.status(400).json({
        error: 'Missing or invalid required evidence fields.',
        required: [
          'source_url_or_artifact',
          'capture_method',
          'role',
          'redaction_status',
          'observation',
          'confidence (OBSERVED | DERIVED | INFERRED | UNKNOWN | BLOCKED)',
        ],
      });
      return;
    }

    const combinedText = `${sourceUrl}\n${observation}\n${limitations}`;
    for (const pattern of SECRET_PATTERNS) {
      if (pattern.regex.test(combinedText)) {
        res.status(400).json({
          error: `Submission rejected by redaction gate: detected potential unredacted ${pattern.label}. Remove all tokens, cookies, headers, and credentials before ingesting.`,
        });
        return;
      }
    }

    try {
      const current = await readJsonFile<EvidenceIndex>(EVIDENCE_FILE);
      const nextNum = current.records.length + 1;
      const id = `EV-${String(nextNum).padStart(4, '0')}`;
      const nowIso = new Date().toISOString();
      const computedHash =
        typeof payload.artifact_hash_if_available === 'string' && payload.artifact_hash_if_available.trim().length > 0
          ? payload.artifact_hash_if_available.trim()
          : `sha256:${crypto.createHash('sha256').update(observation).digest('hex')}`;

      const record: EvidenceRecord = {
        id,
        source_url_or_artifact: sourceUrl,
        observed_at: nowIso,
        capture_method: captureMethod,
        role,
        viewport,
        artifact_hash_if_available: computedHash,
        redaction_status: redactionStatus,
        observation,
        limitations: limitations || 'None specified',
        confidence: confidence as EvidenceRecord['confidence'],
      };

      const updated: EvidenceIndex = {
        ...current,
        updated_at: nowIso,
        records: [...current.records, record],
      };

      await fs.writeFile(EVIDENCE_FILE, `${JSON.stringify(updated, null, 2)}\n`, 'utf8');
      res.status(201).json({ record, total: updated.records.length });
    } catch (error) {
      res.status(500).json({
        error: 'Failed to persist evidence record',
        detail: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  if (IS_PROD) {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fundbase Research Workbench listening on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`);
  });
}

createApp().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
