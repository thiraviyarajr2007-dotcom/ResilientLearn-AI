import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Database,
  Download,
  HardDrive,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { MetricCard } from '../../components/ui/MetricCard';
import { useAppState } from '../../context/AppStateContext';

export function S16OfflineCenterPage() {
  const { pushToast, sources, pendingSyncCount, connectivity } = useAppState();
  const [conflictResolved, setConflictResolved] = useState<'pending' | 'local' | 'merged'>('pending');

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <ExecutionBadge mode="on-device" label="Offline-First Capability Matrix" />
            <Badge tone="neutral">OPFS + WAL Sync Design</Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Offline Learning & Storage Center
          </h1>
          <p className="text-sm max-w-2xl" style={{ color: 'var(--rl-text-secondary)' }}>
            Inspect what operates completely offline, what requires local WebGPU weights, and how write-ahead log (WAL) sync conflicts resolve.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() =>
              pushToast({
                title: `Sync status: ${connectivity === 'offline' ? 'Offline (queued locally)' : 'Online'}`,
                description: `${sources.length} local source(s) available offline • ${pendingSyncCount} pending sync operation(s).`,
                variant: 'info',
              })
            }
          >
            Force Sync Check
          </Button>
          <Button
            variant="primary"
            size="sm"
            iconLeft={<Download className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() =>
              pushToast({
                title: `${sources.length} local study source(s) cached`,
                description: 'Library documents, flashcards, and quizzes are stored locally in IndexedDB/localStorage.',
                variant: 'success',
              })
            }
          >
            Download Active Packs
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Offline Access"
          value="Ready"
          delta="Core UI"
          deltaTone="on-device"
          footnote="Self-hosted fonts, CSS, and KaTeX"
          icon={<WifiOff className="w-4 h-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Sample Allocation"
          value="5.4 GB"
          subValue="/ 8.0 GB"
          deltaTone="primary"
          footnote="Illustrative OPFS budget"
          icon={<HardDrive className="w-4 h-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Cached Items (Sample)"
          value="169"
          delta="3 Packs"
          deltaTone="on-device"
          footnote="Notes, flashcards, and quizzes"
          icon={<Database className="w-4 h-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Pending WAL Events"
          value={conflictResolved === 'pending' ? '3' : '2'}
          delta={conflictResolved === 'pending' ? '1 Conflict' : 'Resolved'}
          deltaTone={conflictResolved === 'pending' ? 'warning' : 'on-device'}
          footnote="Client write-ahead log"
          icon={<RefreshCw className="w-4 h-4" aria-hidden="true" />}
        />
      </div>

      {/* 3-Column Hybrid Resilience Matrix */}
      <Card padding="lg" className="space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold">Hybrid Resilience Architecture Matrix</h2>
          <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
            Clear boundary between cached offline capabilities, on-device AI inference, and cloud pipelines.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-on-device-border)' }}
            className="p-4 rounded-[12px] space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-semibold">Air-Gapped Content</span>
              <Badge tone="on-device">100% Offline</Badge>
            </div>
            <ul className="text-xs space-y-1.5 m-0 pl-4" style={{ color: 'var(--rl-text-secondary)' }}>
              <li>Read saved PDFs, Markdown, and OCR notes</li>
              <li>Study FSRS-4.5 flashcard decks</li>
              <li>Inspect graded quiz history & Knowledge DNA</li>
            </ul>
          </div>

          <div
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-primary-border)' }}
            className="p-4 rounded-[12px] space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-semibold">On-Device AI</span>
              <Badge tone="primary">WebGPU Target</Badge>
            </div>
            <ul className="text-xs space-y-1.5 m-0 pl-4" style={{ color: 'var(--rl-text-secondary)' }}>
              <li>Single-turn Socratic concept probes</li>
              <li>Flashcard generation from indexed chunks</li>
              <li>Local vector similarity search</li>
            </ul>
          </div>

          <div
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-cloud-border)' }}
            className="p-4 rounded-[12px] space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-semibold">Cloud-Scale Engine</span>
              <Badge tone="cloud">Network + Opt-In</Badge>
            </div>
            <ul className="text-xs space-y-1.5 m-0 pl-4" style={{ color: 'var(--rl-text-secondary)' }}>
              <li>100+ page cross-corpus synthesis</li>
              <li>Multi-device encrypted backup & sync</li>
              <li>Frontier symbolic reasoning escalation</li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Downloadable Packs + Sync Conflict Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card padding="lg" className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-base font-semibold">Study Packs (Illustrative)</h2>
          <div className="space-y-3">
            {[
              {
                title: 'CS-408: Artificial Intelligence & Machine Learning',
                meta: '1.4 GB • 48 Papers • 620 Cards',
                badge: 'Cached & Verified',
                tone: 'on-device' as const,
              },
              {
                title: 'CS-452: Distributed Systems Invariants',
                meta: '820 MB • Raft, Paxos & 2PL',
                badge: '68% Staged',
                tone: 'primary' as const,
              },
              {
                title: 'Distributed Algorithms Lab Simulations',
                meta: '450 MB • Chunk #14 Checksum Mismatch',
                badge: 'Checksum Error',
                tone: 'error' as const,
              },
            ].map((pack) => (
              <div
                key={pack.title}
                style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                className="p-3.5 rounded-[12px] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold">{pack.title}</div>
                  <div className="font-mono text-[11px] mt-0.5" style={{ color: 'var(--rl-text-muted)' }}>
                    {pack.meta}
                  </div>
                </div>
                <Badge tone={pack.tone}>{pack.badge}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card padding="lg" className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">WAL Sync Conflict Resolver</h2>
            <Badge tone={conflictResolved === 'pending' ? 'warning' : 'on-device'}>
              {conflictResolved === 'pending' ? 'Action Required' : 'Resolved'}
            </Badge>
          </div>

          {conflictResolved === 'pending' ? (
            <div
              style={{ backgroundColor: 'var(--rl-warning-bg)', border: '1px solid var(--rl-warning-border)' }}
              className="p-4 rounded-[12px] space-y-3 text-xs"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-warning-fg)' }} aria-hidden="true" />
                <div>
                  <div className="font-semibold">Conflict in Flashcard Deck State</div>
                  <p className="mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                    Local device holds 4 newer FSRS-4.5 ratings recorded offline vs remote snapshot.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setConflictResolved('local');
                    pushToast({ title: 'Kept local machine version (UI preview)', variant: 'success' });
                  }}
                >
                  Keep Local Version
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setConflictResolved('merged');
                    pushToast({ title: 'Merged WAL timestamps (UI preview)', variant: 'info' });
                  }}
                >
                  Merge Telemetry
                </Button>
              </div>
            </div>
          ) : (
            <div
              style={{ backgroundColor: 'var(--rl-on-device-bg)', border: '1px solid var(--rl-on-device-border)' }}
              className="p-4 rounded-[12px] flex items-center justify-between text-xs"
            >
              <span className="inline-flex items-center gap-2 font-semibold" style={{ color: 'var(--rl-on-device-fg)' }}>
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                WAL Conflict Resolved ({conflictResolved})
              </span>
              <Button variant="ghost" size="sm" onClick={() => setConflictResolved('pending')}>
                Reset Demo
              </Button>
            </div>
          )}

          <div className="text-[11px] flex items-center gap-2" style={{ color: 'var(--rl-text-muted)' }}>
            <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
            <span>OPFS persistence & WAL sync connect in Phase 02.</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
