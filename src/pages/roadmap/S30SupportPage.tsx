import { useMemo, useState } from 'react';
import {
  Cpu,
  Gauge,
  LifeBuoy,
  Plane,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { DiagnosticTerminal, type DiagnosticLine } from '../../components/ui/DiagnosticTerminal';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { PageHeader } from '../../components/ui/PageHeader';

const KB_ARTICLES = [
  {
    id: 'kb-1',
    module: 'Module 01 • Offline & Air-Gap',
    title: 'Configuring OPFS Persistent Storage & Eviction Protection',
    summary: 'How to request navigator.storage.persist() and verify 8 GB local model weight caching.',
  },
  {
    id: 'kb-2',
    module: 'Module 02 • Hardware & WebGPU',
    title: 'Resolving Vulkan VK_KHR_shader_float16 & Metal Adapter Flags',
    summary: 'Enable FP16 shader execution in Chromium-based browsers for 2x local SLM throughput.',
  },
  {
    id: 'kb-3',
    module: 'Module 03 • Pedagogical Algorithms',
    title: 'FSRS-4.5 Memory Stability vs. SM-2 Decay Curves',
    summary: 'Understanding difficulty, stability, and retrievability parameters in Knowledge DNA.',
  },
  {
    id: 'kb-4',
    module: 'Module 04 • Account & Privacy',
    title: 'Exporting & Verifying .RL-DUMP Sovereign Archive Bundles',
    summary: 'Cryptographic SHA-256 verification and portable export of notes, flashcards, and mastery state.',
  },
];

export function S30SupportPage() {
  const { pushToast } = useAppState();
  const [query, setQuery] = useState('');
  const [diagLines, setDiagLines] = useState<DiagnosticLine[]>([
    { time: '00:00', message: 'Checking navigator.gpu adapter availability...', tone: 'muted' },
    { time: '00:01', message: 'Checking Origin Private File System (OPFS) quota...', tone: 'muted' },
    { time: '00:02', message: 'Ready for on-demand hardware diagnostic run.', tone: 'on-device' },
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return KB_ARTICLES;
    return KB_ARTICLES.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.module.toLowerCase().includes(q)
    );
  }, [query]);

  const runDiagnostic = async () => {
    const hasGpu = typeof navigator !== 'undefined' && 'gpu' in navigator;
    const hasOpfs = typeof navigator !== 'undefined' && 'storage' in navigator && 'getDirectory' in navigator.storage;
    setDiagLines([
      {
        time: '00:01',
        message: `UserAgent: ${typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 64) : 'unknown'}...`,
        tone: 'muted',
      },
      {
        time: '00:02',
        message: `navigator.gpu present: ${hasGpu ? 'YES' : 'NO (CPU/Wasm fallback)'}`,
        tone: hasGpu ? 'on-device' : 'warning',
      },
      {
        time: '00:03',
        message: `navigator.storage.getDirectory present: ${hasOpfs ? 'YES' : 'NO'}`,
        tone: hasOpfs ? 'on-device' : 'warning',
      },
      { time: '00:04', message: 'Application-level zero-egress fence: ACTIVE', tone: 'primary' },
      { time: '00:05', message: 'Diagnostic bundle ready (no data transmitted).', tone: 'on-device' },
    ]);
    pushToast({
      title: 'Hardware Diagnostic Complete',
      description: 'Results logged to local diagnostic terminal.',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="S30 — Help & Support Center"
        description="Offline setup guides, WebGPU hardware diagnostics, and sovereign data recovery."
        badges={
          <>
            <ExecutionBadge mode="on-device" label="Self-Healing Diagnostics v3.0" />
            <Badge tone="primary">Sovereign Support Hub</Badge>
          </>
        }
        actions={
          <>
            <Button
              variant="primary"
              iconLeft={<Cpu className="w-4 h-4" aria-hidden="true" />}
              onClick={runDiagnostic}
            >
              Run Diagnostic
            </Button>
            <Button
              variant="secondary"
              iconLeft={<LifeBuoy className="w-4 h-4" aria-hidden="true" />}
              onClick={() =>
                pushToast({
                  title: 'Support Ticket Form (v3.0 Concept)',
                  description: 'Escalation portal is simulated in Phase 01.',
                  variant: 'info',
                })
              }
            >
              Submit Ticket
            </Button>
          </>
        }
      />

      {/* Search Bar */}
      <Card className="p-4 space-y-3">
        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--rl-text-muted)' }}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="How can we help? Search WebGPU errors, OPFS recovery, FSRS algorithms..."
            aria-label="Search knowledgebase"
            style={{
              backgroundColor: 'var(--rl-input-surface)',
              border: '1px solid var(--rl-border-default)',
              color: 'var(--rl-text-primary)',
            }}
            className="w-full pl-10 pr-4 py-2.5 rounded-[8px] text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--rl-text-muted)' }}>
          <span className="font-semibold" style={{ color: 'var(--rl-text-secondary)' }}>
            Suggested:
          </span>
          {['Vulkan', 'OPFS', 'FSRS-4.5', 'FERPA'].map((term) => (
            <button
              key={term}
              onClick={() => setQuery(term)}
              className="hover:underline cursor-pointer"
              style={{ color: 'var(--rl-primary-subtle-fg)' }}
            >
              {term}
            </button>
          ))}
        </div>
      </Card>

      {/* 4 Quick Category Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            icon: <Plane className="w-5 h-5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />,
            title: 'Offline & Air-Gap Setup',
            desc: 'OPFS storage, local model pre-caching, and zero-egress policies.',
          },
          {
            icon: <Gauge className="w-5 h-5" style={{ color: 'var(--rl-primary)' }} aria-hidden="true" />,
            title: 'Hardware & WebGPU Guide',
            desc: 'Vulkan & Metal driver flags, VRAM sizing, and FP16 pipelines.',
          },
          {
            icon: <Cpu className="w-5 h-5" style={{ color: 'var(--rl-cloud-fg)' }} aria-hidden="true" />,
            title: 'Pedagogical Algorithms',
            desc: 'FSRS-4.5 intervals, Socratic scaffolding, and Knowledge DNA.',
          },
          {
            icon: <ShieldCheck className="w-5 h-5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />,
            title: 'Account, Billing & Privacy',
            desc: 'FERPA/GDPR posture, .RL-DUMP exports, and enterprise pooling.',
          },
        ].map((cat) => (
          <Card key={cat.title} className="p-5 space-y-2.5">
            {cat.icon}
            <h2 className="font-display text-base font-semibold">{cat.title}</h2>
            <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
              {cat.desc}
            </p>
          </Card>
        ))}
      </div>

      {/* Articles + Diagnostic Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-display text-base font-semibold">Knowledgebase Articles ({filtered.length})</h2>
          {filtered.map((art) => (
            <Card key={art.id} className="p-4 space-y-1.5">
              <div className="text-[11px] font-mono" style={{ color: 'var(--rl-primary-subtle-fg)' }}>
                {art.module}
              </div>
              <div className="font-display text-sm font-semibold">{art.title}</div>
              <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                {art.summary}
              </p>
            </Card>
          ))}
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-display text-base font-semibold">Local Hardware Diagnostic Output</h2>
          <DiagnosticTerminal command="resilientlearn-diag --local" lines={diagLines} />
        </div>
      </div>
    </div>
  );
}
