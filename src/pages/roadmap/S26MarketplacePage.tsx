import { useMemo, useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  Download,
  Search,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';

interface MarketplacePack {
  id: string;
  title: string;
  author: string;
  institution: string;
  format: string;
  discipline: string;
  cards: number;
  sources: number;
  size: string;
  license: string;
  hash: string;
  verified: boolean;
}

const PACKS: MarketplacePack[] = [
  {
    id: 'pack-1',
    title: 'Transformer Invariants & Deep Attention',
    author: 'Dr. Aris Thorne',
    institution: 'Stanford AI Lab',
    format: 'Vector Grounded Packs',
    discipline: 'Computer Science & ML',
    cards: 142,
    sources: 12,
    size: '48 MB',
    license: 'CC-BY-4.0',
    hash: 'sha256:9f2a…41e0',
    verified: true,
  },
  {
    id: 'pack-2',
    title: 'Distributed Consensus: Raft, Paxos & Viewstamped',
    author: 'Prof. Elena Vance',
    institution: 'MIT CSAIL',
    format: 'FSRS Flashcard Decks',
    discipline: 'Distributed Systems',
    cards: 96,
    sources: 8,
    size: '24 MB',
    license: 'CC-BY-4.0',
    hash: 'sha256:3c8b…11d4',
    verified: true,
  },
  {
    id: 'pack-3',
    title: 'Convex Optimization & Dual KKT Proofs',
    author: 'S. Kulkarni',
    institution: 'ETH Zürich',
    format: 'Diagnostic Mock Exams',
    discipline: 'Applied Mathematics',
    cards: 78,
    sources: 6,
    size: '19 MB',
    license: 'MIT-Academic',
    hash: 'sha256:7e19…80a2',
    verified: true,
  },
  {
    id: 'pack-4',
    title: 'Synaptic Plasticity & Cortical Oscillations',
    author: 'Dr. Hannah Cho',
    institution: 'UCSD Neuro',
    format: 'Interactive Mind Maps',
    discipline: 'Neuroscience',
    cards: 114,
    sources: 15,
    size: '62 MB',
    license: 'CC-BY-SA-4.0',
    hash: 'sha256:5b44…f92c',
    verified: false,
  },
];

const FORMATS = [
  'All Formats',
  'Vector Grounded Packs',
  'FSRS Flashcard Decks',
  'Diagnostic Mock Exams',
  'Interactive Mind Maps',
];

export function S26MarketplacePage() {
  const { pushToast } = useAppState();
  const [query, setQuery] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('All Formats');
  const [selectedPackId, setSelectedPackId] = useState('pack-1');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PACKS.filter((p) => {
      const formatMatch = selectedFormat === 'All Formats' || p.format === selectedFormat;
      const queryMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        p.discipline.toLowerCase().includes(q);
      return formatMatch && queryMatch;
    });
  }, [query, selectedFormat]);

  const selectedPack = PACKS.find((p) => p.id === selectedPackId) ?? PACKS[0];

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <ExecutionBadge mode="on-device" label="ECC-P256 Signed Bundles" />
            <Badge tone="primary">Open Knowledge Exchange</Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            S26 — Shared Learning Marketplace: Grounded Resource Hub
          </h1>
          <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
            Discover, inspect, and fork verified academic course packs, grounded flashcard suites, Socratic drill sequences, and offline vector bundles curated by faculty and researchers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            iconLeft={<BookMarked className="w-4 h-4" aria-hidden="true" />}
            onClick={() =>
              pushToast({
                title: 'Subscribed Packs (8)',
                description: 'All subscribed packs are cached in local OPFS.',
                variant: 'info',
              })
            }
          >
            My Subscribed Packs (8)
          </Button>
          <Button
            variant="primary"
            iconLeft={<UploadCloud className="w-4 h-4" aria-hidden="true" />}
            onClick={() =>
              pushToast({
                title: 'Publish Pack Wizard (v3.0 Concept)',
                description: 'Ed25519 pack signing and marketplace publishing is planned for v3.0.',
                variant: 'info',
              })
            }
          >
            Publish / Export Pack
          </Button>
        </div>
      </div>

      {/* Search & Filter Bar */}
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
            placeholder="Search verified subject packs, LaTeX proof templates, institution bundles..."
            aria-label="Search marketplace packs"
            style={{
              backgroundColor: 'var(--rl-input-surface)',
              border: '1px solid var(--rl-border-default)',
              color: 'var(--rl-text-primary)',
            }}
            className="w-full pl-10 pr-4 py-2.5 rounded-[8px] text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider mr-1" style={{ color: 'var(--rl-text-muted)' }}>
            Format:
          </span>
          {FORMATS.map((fmt) => {
            const active = selectedFormat === fmt;
            return (
              <button
                key={fmt}
                onClick={() => setSelectedFormat(fmt)}
                className="px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--rl-primary)',
                        color: 'var(--rl-primary-foreground)',
                      }
                    : {
                        backgroundColor: 'var(--rl-surface-low)',
                        color: 'var(--rl-text-secondary)',
                        border: '1px solid var(--rl-border-default)',
                      }
                }
              >
                {fmt}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Main Content Layout: Packs Grid + Licensing Inspection Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((pack) => {
            const active = pack.id === selectedPack.id;
            return (
              <Card
                key={pack.id}
                interactive
                onClick={() => setSelectedPackId(pack.id)}
                className="p-5 flex flex-col justify-between gap-4 cursor-pointer"
                style={
                  active
                    ? { border: '2px solid var(--rl-primary)' }
                    : undefined
                }
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={pack.verified ? 'on-device' : 'neutral'}>
                      {pack.verified ? 'Faculty Verified' : 'Peer Curated'}
                    </Badge>
                    <span className="text-[11px] font-mono" style={{ color: 'var(--rl-text-muted)' }}>
                      {pack.license}
                    </span>
                  </div>
                  <div>
                    <h2 className="font-display text-base font-semibold">{pack.title}</h2>
                    <p className="text-xs mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                      {pack.author} • {pack.institution}
                    </p>
                  </div>
                  <div
                    style={{ backgroundColor: 'var(--rl-surface-low)' }}
                    className="grid grid-cols-3 gap-2 p-2.5 rounded-[8px] text-center"
                  >
                    <div>
                      <div className="font-display text-sm font-semibold">{pack.cards}</div>
                      <div className="text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                        FSRS Cards
                      </div>
                    </div>
                    <div>
                      <div className="font-display text-sm font-semibold">{pack.sources}</div>
                      <div className="text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                        Sources
                      </div>
                    </div>
                    <div>
                      <div className="font-display text-sm font-semibold">{pack.size}</div>
                      <div className="text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                        OPFS Bundle
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs font-mono" style={{ color: 'var(--rl-text-muted)' }}>
                  <span>{pack.discipline}</span>
                  <span>{pack.hash}</span>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Right Inspector */}
        <Card className="xl:col-span-4 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
              Pack Provenance Inspector
            </span>
            <ShieldCheck className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold">{selectedPack.title}</h2>
            <p className="text-xs mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
              Signed by {selectedPack.author} ({selectedPack.institution})
            </p>
          </div>

          <div
            style={{
              backgroundColor: 'var(--rl-surface-low)',
              border: '1px solid var(--rl-border-default)',
            }}
            className="p-3 rounded-[8px] space-y-2 text-xs"
          >
            <div className="flex justify-between">
              <span style={{ color: 'var(--rl-text-muted)' }}>Format</span>
              <span className="font-medium">{selectedPack.format}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--rl-text-muted)' }}>License</span>
              <span className="font-mono">{selectedPack.license}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--rl-text-muted)' }}>SHA-256 Digest</span>
              <span className="font-mono" style={{ color: 'var(--rl-on-device-fg)' }}>
                {selectedPack.hash}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
              <span>Zero external trackers or telemetry hooks</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--rl-primary)' }} aria-hidden="true" />
              <span>Compatible with local WebGPU embeddings</span>
            </div>
          </div>

          <Button
            variant="primary"
            className="w-full"
            iconLeft={<Download className="w-4 h-4" aria-hidden="true" />}
            onClick={() =>
              pushToast({
                title: `Forked "${selectedPack.title}" (Preview)`,
                description: 'OPFS bundle download is simulated in Phase 01.',
                variant: 'success',
              })
            }
          >
            Fork Pack to Local OPFS ({selectedPack.size})
          </Button>
        </Card>
      </div>
    </div>
  );
}
