import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  CircleDashed,
  List,
  Network,
  TrendingUp,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { useAppState } from '../../context/AppStateContext';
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

function deriveState(score: number, evidenceCount: number): MasteryState {
  if (evidenceCount === 0) return 'unassessed';
  if (score >= 85) return 'demonstrated';
  if (score >= 65) return 'developing';
  return 'needs-practice';
}

export function S15KnowledgeDnaPage() {
  const navigate = useNavigate();
  const { subjects, sources, flashcards, quizAttempts, flashcardState } = useAppState();
  const [view, setView] = useState<'topology' | 'list'>('topology');
  const [selectedId, setSelectedId] = useState<string>('');

  const reviewedCards = Object.keys(flashcardState.ratings).length;
  const answeredAttempts = quizAttempts.filter((a) => Object.keys(a.answers).length > 0);
  const avgEvidenceScore =
    answeredAttempts.length > 0
      ? Math.round(answeredAttempts.reduce((acc, a) => acc + a.scorePercent, 0) / answeredAttempts.length)
      : null;

  const nodes: KnowledgeNode[] = useMemo(() => {
    const out: KnowledgeNode[] = [];
    subjects.forEach((sub, idx) => {
      const subAttempts = answeredAttempts.filter((a) => a.subjectId === sub.id);
      const score =
        subAttempts.length > 0
          ? Math.round(subAttempts.reduce((acc, a) => acc + a.scorePercent, 0) / subAttempts.length)
          : sub.masteryPercent;
      out.push({
        id: sub.id,
        code: sub.code,
        title: sub.title,
        cluster: sub.code,
        state: deriveState(score, subAttempts.length),
        mastery: score,
        quizzesTaken: subAttempts.length,
        socraticRuns: 0,
        cardsSolved: reviewedCards,
        prerequisites: [],
        retentionCurve: [],
        x: 160 + (idx % 3) * 200,
        y: 120 + Math.floor(idx / 3) * 140,
      });
    });

    sources.forEach((src, idx) => {
      out.push({
        id: src.id,
        code: src.fileType,
        title: src.title,
        cluster: src.subjectCode,
        state: answeredAttempts.length > 0 && avgEvidenceScore !== null
          ? deriveState(avgEvidenceScore, answeredAttempts.length)
          : 'learning',
        mastery: avgEvidenceScore ?? 0,
        quizzesTaken: answeredAttempts.length,
        socraticRuns: 0,
        cardsSolved: reviewedCards,
        prerequisites: [],
        retentionCurve: [],
        x: 160 + ((subjects.length + idx) % 3) * 200,
        y: 120 + Math.floor((subjects.length + idx) / 3) * 140,
      });
    });
    return out;
  }, [subjects, sources, answeredAttempts, avgEvidenceScore, reviewedCards]);

  if (nodes.length === 0 && flashcards.length === 0 && quizAttempts.length === 0) {
    return (
      <div className="space-y-6">
        <div className="space-y-1.5 max-w-2xl">
          <ExecutionBadge mode="on-device" label="Epistemic Mastery Graph" />
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Knowledge DNA: Concept Mastery Map
          </h1>
          <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
            Your concept mastery map is generated strictly from your own subjects, study materials, flashcard reviews, and quiz attempts.
          </p>
        </div>
        <EmptyState
          icon={<Network className="w-5 h-5" aria-hidden="true" />}
          title="No Knowledge DNA nodes yet"
          description="Import a study material or create a subject to start building your personal concept mastery map."
          action={
            <Button variant="primary" onClick={() => navigate('/import')}>
              Import Study Material
            </Button>
          }
        />
      </div>
    );
  }

  const selected: KnowledgeNode = nodes.find((n) => n.id === selectedId) ?? nodes[0];
  const selectedMeta = STATE_META[selected.state];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <ExecutionBadge mode="on-device" label="Epistemic Mastery Graph" />
            <Badge tone="neutral">{nodes.length} Concept Nodes</Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Knowledge DNA: Concept Mastery Map
          </h1>
          <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
            Derived from your real subjects, imported sources, quiz attempts, and flashcard reviews.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Knowledge DNA view mode"
          style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
          className="inline-flex p-1 rounded-[10px] gap-1 shrink-0"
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-xs font-medium cursor-pointer"
          >
            <Network className="w-3.5 h-3.5" aria-hidden="true" />
            Graph View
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-xs font-medium cursor-pointer"
          >
            <List className="w-3.5 h-3.5" aria-hidden="true" />
            List View
          </button>
        </div>
      </div>

      {/* Live Evidence Telemetry Banner */}
      <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge tone="on-device">Real Session Evidence</Badge>
          <span style={{ color: 'var(--rl-text-secondary)' }}>
            Quizzes Answered: <strong style={{ color: 'var(--rl-text-primary)' }}>{answeredAttempts.length}</strong>
            {' • '}Cards Rated: <strong style={{ color: 'var(--rl-text-primary)' }}>{reviewedCards}</strong>
            {' • '}Sources Indexed: <strong style={{ color: 'var(--rl-text-primary)' }}>{sources.length}</strong>
            {avgEvidenceScore !== null ? (
              <>
                {' • '}Mean Quiz Accuracy: <strong style={{ color: 'var(--rl-on-device-fg)' }}>{avgEvidenceScore}%</strong>
              </>
            ) : null}
          </span>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          {view === 'topology' ? (
            <Card padding="md" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {nodes.map((node) => {
                const meta = STATE_META[node.state];
                const isSelected = node.id === selected.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(node.id)}
                    style={{
                      backgroundColor: isSelected ? 'var(--rl-primary-subtle)' : 'var(--rl-surface-low)',
                      border: `1px solid ${isSelected ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                    }}
                    className="p-4 rounded-[12px] text-left space-y-2 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold" style={{ color: 'var(--rl-text-muted)' }}>
                        {node.code}
                      </span>
                      <span
                        style={{ backgroundColor: meta.bg, color: meta.fg }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                      >
                        {meta.icon}
                        {meta.label}
                      </span>
                    </div>
                    <div className="font-display text-sm font-semibold truncate">{node.title}</div>
                  </button>
                );
              })}
            </Card>
          ) : (
            <Card padding="none" className="overflow-hidden">
              <div className="divide-y" style={{ borderColor: 'var(--rl-border-default)' }}>
                {nodes.map((node) => {
                  const meta = STATE_META[node.state];
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedId(node.id)}
                      className="w-full p-4 flex items-center justify-between gap-4 text-left hover:bg-[var(--rl-surface-low)] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>{node.code}</div>
                        <div className="font-display text-sm font-semibold truncate">{node.title}</div>
                      </div>
                      <span
                        style={{ backgroundColor: meta.bg, color: meta.fg }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0"
                      >
                        {meta.icon}
                        {meta.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Card>
          )}
        </div>

        <aside className="lg:col-span-4">
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                NODE: {selected.code}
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
                Measured Mastery: <strong className="font-mono">{selected.mastery}%</strong>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center">
              <div style={{ backgroundColor: 'var(--rl-surface-low)' }} className="p-2.5 rounded-[10px]">
                <div className="font-display text-base font-bold">{selected.quizzesTaken}</div>
                <div className="text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>Quizzes</div>
              </div>
              <div style={{ backgroundColor: 'var(--rl-surface-low)' }} className="p-2.5 rounded-[10px]">
                <div className="font-display text-base font-bold">{selected.cardsSolved}</div>
                <div className="text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>Cards Rated</div>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <Button variant="primary" className="w-full" onClick={() => navigate('/tutor')}>
                Ask AI Tutor
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" size="sm" onClick={() => navigate('/flashcards')}>
                  Flashcards
                </Button>
                <Button variant="secondary" size="sm" onClick={() => navigate('/quiz/new')}>
                  New Quiz
                </Button>
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
