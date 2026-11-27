import { useState } from 'react';
import { List, Network, Plus, Sparkles } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { LaTeXBlock } from '../../components/ui/LaTeXBlock';
import { useAppState } from '../../context/AppStateContext';

const MIND_NODES = [
  {
    id: 'root',
    title: 'Attention Mechanisms & Transformers',
    status: '88% Sample',
    tone: 'primary' as const,
    x: 420,
    y: 210,
    desc: 'Root architecture linking scaled dot-product, multi-head projections, positional encodings, and normalization invariants.',
  },
  {
    id: 'scaled',
    title: 'Scaled Dot-Product Attention',
    status: 'Mastered (92%)',
    tone: 'on-device' as const,
    x: 180,
    y: 105,
    desc: 'Computes query-key affinity normalized by √d_k to avoid softmax gradient saturation.',
  },
  {
    id: 'mha',
    title: 'Multi-Head Projections',
    status: 'In Progress (78%)',
    tone: 'cloud' as const,
    x: 660,
    y: 105,
    desc: 'Projects Q, K, V across h parallel subspaces for joint representation learning.',
  },
  {
    id: 'rope',
    title: 'Positional Encodings (RoPE)',
    status: 'Needs Review (58%)',
    tone: 'error' as const,
    x: 180,
    y: 315,
    desc: 'Injects relative or absolute token order via sinusoidal or rotary orthogonal transformations.',
  },
  {
    id: 'ln',
    title: 'LayerNorm & Residual Invariants',
    status: 'Mastered (89%)',
    tone: 'on-device' as const,
    x: 660,
    y: 315,
    desc: 'Stabilizes gradient flow and activation scale across stacked transformer blocks.',
  },
];

export function S19MindMapPage() {
  const { pushToast } = useAppState();
  const [view, setView] = useState<'canvas' | 'list'>('canvas');
  const [selectedId, setSelectedId] = useState('scaled');

  const selected = MIND_NODES.find((n) => n.id === selectedId) ?? MIND_NODES[1];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Visual Mind Map: Concept Network
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
            Interactive concept map and hierarchical list view anchored to source excerpts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            iconLeft={view === 'canvas' ? <List className="w-3.5 h-3.5" aria-hidden="true" /> : <Network className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => setView((v) => (v === 'canvas' ? 'list' : 'canvas'))}
          >
            {view === 'canvas' ? 'List View' : 'Canvas View'}
          </Button>
          <Button
            variant="primary"
            size="sm"
            iconLeft={<Plus className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => pushToast({ title: 'Mind map editing planned for v2.5', variant: 'info' })}
          >
            Add Concept Node
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8">
          {view === 'canvas' ? (
            <Card padding="none" className="overflow-hidden">
              <div className="overflow-x-auto p-3" style={{ backgroundColor: 'var(--rl-surface-lowest)' }}>
                <svg viewBox="0 0 840 420" className="w-full min-w-[600px] h-[390px]" role="img" aria-label="Concept mind map">
                  {MIND_NODES.filter((n) => n.id !== 'root').map((n) => (
                    <line
                      key={n.id}
                      x1={420}
                      y1={210}
                      x2={n.x}
                      y2={n.y}
                      stroke="var(--rl-border-strong)"
                      strokeWidth="2"
                      strokeDasharray={n.tone === 'error' ? '4,4' : undefined}
                    />
                  ))}
                  {MIND_NODES.map((n) => {
                    const active = n.id === selected.id;
                    return (
                      <g
                        key={n.id}
                        transform={`translate(${n.x}, ${n.y})`}
                        onClick={() => setSelectedId(n.id)}
                        tabIndex={0}
                        role="button"
                        aria-label={`${n.title} (${n.status})`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedId(n.id);
                          }
                        }}
                        className="cursor-pointer"
                      >
                        <rect
                          x="-115"
                          y="-36"
                          width="230"
                          height="72"
                          rx="12"
                          fill="var(--rl-surface)"
                          stroke={active ? 'var(--rl-primary)' : 'var(--rl-border-strong)'}
                          strokeWidth={active ? 2.5 : 1.5}
                        />
                        <text x="0" y="-6" textAnchor="middle" fill="var(--rl-text-primary)" fontSize="12" fontWeight="600">
                          {n.title}
                        </text>
                        <text x="0" y="16" textAnchor="middle" fill="var(--rl-primary-subtle-fg)" fontSize="11" fontFamily="JetBrains Mono">
                          {n.status}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </Card>
          ) : (
            <Card padding="md" className="space-y-2.5">
              {MIND_NODES.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedId(n.id)}
                  style={{
                    backgroundColor: n.id === selected.id ? 'var(--rl-primary-subtle)' : 'var(--rl-surface-low)',
                    border: `1px solid ${n.id === selected.id ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                  }}
                  className="w-full p-3.5 rounded-[10px] flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="text-xs font-semibold">{n.title}</span>
                  <Badge tone={n.tone}>{n.status}</Badge>
                </button>
              ))}
            </Card>
          )}
        </div>

        <Card padding="lg" className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
              Node Inspector
            </span>
            <Badge tone={selected.tone}>{selected.status}</Badge>
          </div>
          <h2 className="font-display text-lg font-bold">{selected.title}</h2>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
            {selected.desc}
          </p>
          <LaTeXBlock math="\mathrm{Attention}(Q,K,V)=\mathrm{softmax}\!\left(\frac{QK^T}{\sqrt{d_k}}\right)V" />
          <Button
            variant="primary"
            size="sm"
            className="w-full"
            iconLeft={<Sparkles className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => pushToast({ title: 'Socratic drill creation planned for v2.5', variant: 'info' })}
          >
            Create Socratic Drill for Node
          </Button>
        </Card>
      </div>
    </div>
  );
}
