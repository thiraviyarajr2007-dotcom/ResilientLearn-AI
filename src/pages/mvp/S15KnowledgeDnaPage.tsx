import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  CircleDashed,
  List,
  Network,
  TrendingUp,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import ElectricBorder from '../../components/animations/ElectricBorder';
import TrueFocus from '../../components/animations/TrueFocus';
import { useAppState } from '../../context/AppStateContext';
import { KNOWLEDGE_NODES } from '../../data/mockData';
import type { KnowledgeNode, MasteryState } from '../../types/domain';

const STATE_META: Record<
  MasteryState,
  { label: string; desc: string; bg: string; fg: string; ring: string; icon: React.ReactNode }
> = {
  unassessed: {
    label: 'Not Assessed',
    desc: '0 empirical items',
    bg: 'var(--rl-mastery-unassessed-bg)',
    fg: 'var(--rl-mastery-unassessed-fg)',
    ring: 'var(--rl-text-muted)',
    icon: <CircleDashed className="w-3.5 h-3.5" aria-hidden="true" />,
  },
  learning: {
    label: 'Learning',
    desc: 'Active derivation',
    bg: 'var(--rl-mastery-learning-bg)',
    fg: 'var(--rl-mastery-learning-fg)',
    ring: 'var(--rl-cloud-brand)',
    icon: <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />,
  },
  'needs-practice': {
    label: 'Needs Practice',
    desc: '< 65% retention',
    bg: 'var(--rl-mastery-practice-bg)',
    fg: 'var(--rl-mastery-practice-fg)',
    ring: 'var(--rl-warning-brand)',
    icon: <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />,
  },
  developing: {
    label: 'Developing Mastery',
    desc: '65% – 84% accuracy',
    bg: 'var(--rl-mastery-developing-bg)',
    fg: 'var(--rl-mastery-developing-fg)',
    ring: 'var(--rl-primary)',
    icon: <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />,
  },
  demonstrated: {
    label: 'Demonstrated',
    desc: '≥ 85% verified',
    bg: 'var(--rl-mastery-demonstrated-bg)',
    fg: 'var(--rl-mastery-demonstrated-fg)',
    ring: 'var(--rl-on-device-brand)',
    icon: <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />,
  },
};

const EDGES: [string, string][] = [
  ['n-qk', 'n-softmax'],
  ['n-qk', 'n-mha'],
  ['n-qk', 'n-ln'],
  ['n-mha', 'n-rope'],
  ['n-ln', 'n-res'],
  ['n-softmax', 'n-res'],
  ['n-mha', 'n-kv'],
  ['n-rope', 'n-kv'],
];

export function S15KnowledgeDnaPage() {
  const navigate = useNavigate();
  const { reducedMotion, quizAttempts, flashcardState, sources } = useAppState();
  const [view, setView] = useState<'topology' | 'list'>('topology');
  const [selectedId, setSelectedId] = useState<string>('n-softmax');
  const [zoom, setZoom] = useState(1);

  const reviewedCards = Object.keys(flashcardState.ratings).length;
  const answeredAttempts = quizAttempts.filter((a) => Object.keys(a.answers).length > 0);
  const avgEvidenceScore =
    answeredAttempts.length > 0
      ? Math.round(answeredAttempts.reduce((acc, a) => acc + a.scorePercent, 0) / answeredAttempts.length)
      : null;

  const selected: KnowledgeNode =
    KNOWLEDGE_NODES.find((n) => n.id === selectedId) ?? KNOWLEDGE_NODES[1];
  const selectedMeta = STATE_META[selected.state];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <ExecutionBadge mode="on-device" label="Epistemic Mastery Graph" />
            <Badge tone="neutral">CS-408 Sample Corpus</Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Knowledge DNA: Epistemic Mastery Topology
          </h1>
          <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
            Concept dependency network grounded in assessment evidence and spaced-repetition decay curves. Switch to Curriculum List View at any time for linear keyboard scanning.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            role="tablist"
            aria-label="Knowledge DNA view mode"
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
            className="inline-flex p-1 rounded-[10px] gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={view === 'topology'}
              onClick={() => setView('topology')}
              style={
                view === 'topology'
                  ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                  : { color: 'var(--rl-text-secondary)' }
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-xs font-semibold cursor-pointer"
            >
              <Network className="w-3.5 h-3.5" aria-hidden="true" />
              <span>2D Topology</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'list'}
              onClick={() => setView('list')}
              style={
                view === 'list'
                  ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                  : { color: 'var(--rl-text-secondary)' }
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-xs font-semibold cursor-pointer"
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Accessible List</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Learner Evidence Strip (GW-007) */}
      <Card padding="md" className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="font-mono text-[10px] uppercase font-bold" style={{ color: 'var(--rl-on-device-fg)' }}>
            Verified Learner Evidence (Separated from Sample Topology)
          </div>
          <div className="text-xs sm:text-sm font-semibold">
            {avgEvidenceScore !== null
              ? `Measured Quiz Mastery: ${avgEvidenceScore}% across ${answeredAttempts.length} answered attempt(s)`
              : 'No answered quiz evidence recorded yet (0% mastery gain from blank attempts)'}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-mono">
          <Badge tone="primary">{sources.length} Sources</Badge>
          <Badge tone="on-device">{reviewedCards} Flashcards Reviewed</Badge>
          <Badge tone="neutral">{quizAttempts.length} Quiz Attempts</Badge>
        </div>
      </Card>

      {/* 5-State Mastery Legend */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {(Object.entries(STATE_META) as [MasteryState, (typeof STATE_META)[MasteryState]][]).map(
          ([key, meta]) => (
            <div
              key={key}
              style={{
                backgroundColor: meta.bg,
                color: meta.fg,
                border: `1px solid ${meta.ring}`,
              }}
              className="p-3 rounded-[12px] flex items-center gap-2.5"
            >
              <span className="shrink-0">{meta.icon}</span>
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate">{meta.label}</div>
                <div className="text-[10px] opacity-85 truncate">{meta.desc}</div>
              </div>
            </div>
          )
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Graph or Accessible List (8 cols) */}
        <div className="lg:col-span-8">
          {view === 'topology' ? (
            <Card padding="none" className="overflow-hidden">
              <div
                style={{
                  backgroundColor: 'var(--rl-surface-low)',
                  borderBottom: '1px solid var(--rl-border-default)',
                }}
                className="px-4 py-2.5 flex items-center justify-between gap-2"
              >
                <span className="font-mono text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                  {KNOWLEDGE_NODES.length} Concept Nodes • {EDGES.length} Dependency Edges
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Zoom out graph"
                    onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.1).toFixed(1))))}
                    style={{ border: '1px solid var(--rl-border-default)' }}
                    className="p-1.5 rounded-[6px] cursor-pointer"
                  >
                    <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span className="font-mono text-xs w-11 text-center">{Math.round(zoom * 100)}%</span>
                  <button
                    type="button"
                    aria-label="Zoom in graph"
                    onClick={() => setZoom((z) => Math.min(1.3, Number((z + 0.1).toFixed(1))))}
                    style={{ border: '1px solid var(--rl-border-default)' }}
                    className="p-1.5 rounded-[6px] cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rl-scroll p-3" style={{ backgroundColor: 'var(--rl-surface-lowest)' }}>
                <svg
                  viewBox="0 0 920 460"
                  style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                  className="w-full min-w-[640px] h-[420px] transition-transform duration-150"
                  role="img"
                  aria-label="Interactive concept mastery dependency graph"
                >
                  {/* Edges */}
                  {EDGES.map(([fromId, toId]) => {
                    const a = KNOWLEDGE_NODES.find((n) => n.id === fromId);
                    const b = KNOWLEDGE_NODES.find((n) => n.id === toId);
                    if (!a || !b) return null;
                    return (
                      <line
                        key={`${fromId}-${toId}`}
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke="var(--rl-border-strong)"
                        strokeWidth="2"
                        strokeDasharray={b.state === 'unassessed' ? '4,4' : undefined}
                      />
                    );
                  })}

                  {/* Nodes */}
                  {KNOWLEDGE_NODES.map((node) => {
                    const m = STATE_META[node.state];
                    const isSelected = node.id === selected.id;
                    return (
                      <g
                        key={node.id}
                        transform={`translate(${node.x}, ${node.y})`}
                        onClick={() => setSelectedId(node.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedId(node.id);
                          }
                        }}
                        tabIndex={0}
                        role="button"
                        aria-label={`${node.title}, ${m.label}, ${node.mastery}%`}
                        className="cursor-pointer focus:outline-none"
                      >
                        <rect
                          x="-92"
                          y="-34"
                          width="184"
                          height="68"
                          rx="12"
                          fill={m.bg}
                          stroke={isSelected ? 'var(--rl-primary)' : m.ring}
                          strokeWidth={isSelected ? 3 : 1.5}
                          strokeDasharray={node.state === 'unassessed' ? '5,4' : undefined}
                        />
                        <text
                          x="0"
                          y="-6"
                          textAnchor="middle"
                          fill="var(--rl-text-primary)"
                          fontSize="12"
                          fontWeight="600"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          {node.title.length > 24 ? `${node.title.slice(0, 22)}…` : node.title}
                        </text>
                        <text
                          x="0"
                          y="16"
                          textAnchor="middle"
                          fill={m.fg}
                          fontSize="11"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {m.label} • {node.mastery}%
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </Card>
          ) : (
            <Card padding="md" className="space-y-2.5">
              <h2 className="font-display text-sm font-semibold">Curriculum Mastery List</h2>
              {KNOWLEDGE_NODES.map((node) => {
                const m = STATE_META[node.state];
                const isSelected = node.id === selected.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    style={{
                      backgroundColor: isSelected ? 'var(--rl-primary-subtle)' : 'var(--rl-surface-low)',
                      border: `1px solid ${isSelected ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                    }}
                    className="w-full p-3.5 rounded-[12px] text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                          {node.code}
                        </span>
                        <span className="text-xs font-semibold">{node.title}</span>
                      </div>
                      <div className="text-[11px] mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                        Cluster: {node.cluster} • Prerequisites: {node.prerequisites.join(', ') || 'Root Concept'}
                      </div>
                    </div>
                    <span
                      style={{ backgroundColor: m.bg, color: m.fg, border: `1px solid ${m.ring}` }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0"
                    >
                      {m.icon}
                      {m.label} ({node.mastery}%)
                    </span>
                  </button>
                );
              })}
            </Card>
          )}
        </div>

        {/* Right Node Evidence Inspector (4 cols) */}
        <aside className="lg:col-span-4">
          <ElectricBorder active={!reducedMotion} color="var(--rl-primary)" borderRadius={16}>
            <Card padding="lg" className="space-y-4">
              {!reducedMotion && (
                <div className="pb-1">
                  <TrueFocus
                    sentence={selected.title}
                    focusStyle="brackets"
                    borderColor="var(--rl-primary)"
                    glowColor="rgba(99, 91, 255, 0.35)"
                  />
                </div>
              )}
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                NODE ID: {selected.code}
              </span>
              <span
                style={{ backgroundColor: selectedMeta.bg, color: selectedMeta.fg, border: `1px solid ${selectedMeta.ring}` }}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold"
              >
                {selectedMeta.icon}
                {selectedMeta.label}
              </span>
            </div>

            <div>
              <h2 className="font-display text-lg font-bold">{selected.title}</h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                Sample Retention Stability: <strong className="font-mono">{selected.mastery}%</strong>
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div style={{ backgroundColor: 'var(--rl-surface-low)' }} className="p-2.5 rounded-[10px]">
                <div className="font-display text-base font-bold">{selected.quizzesTaken}</div>
                <div className="text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>Quizzes</div>
              </div>
              <div style={{ backgroundColor: 'var(--rl-surface-low)' }} className="p-2.5 rounded-[10px]">
                <div className="font-display text-base font-bold">{selected.socraticRuns}</div>
                <div className="text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>Socratic</div>
              </div>
              <div style={{ backgroundColor: 'var(--rl-surface-low)' }} className="p-2.5 rounded-[10px]">
                <div className="font-display text-base font-bold">{selected.cardsSolved}</div>
                <div className="text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>Cards</div>
              </div>
            </div>

            {selected.misconception && (
              <div
                style={{ backgroundColor: 'var(--rl-error-bg)', border: '1px solid var(--rl-error-border)' }}
                className="p-3 rounded-[10px] text-xs space-y-1"
              >
                <div className="font-semibold" style={{ color: 'var(--rl-error-fg)' }}>
                  Flagged Misconception
                </div>
                <p style={{ color: 'var(--rl-text-primary)' }}>{selected.misconception}</p>
              </div>
            )}

            <div className="space-y-2 pt-1">
              <Button variant="primary" className="w-full" onClick={() => navigate('/tutor')}>
                Launch Socratic Drill
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" size="sm" onClick={() => navigate('/flashcards')}>
                  Review Cards
                </Button>
                <Button variant="secondary" size="sm" onClick={() => navigate('/quiz/q-04')}>
                  Retake Quiz
                </Button>
              </div>
            </div>
            </Card>
          </ElectricBorder>
        </aside>
      </div>
    </div>
  );
}
