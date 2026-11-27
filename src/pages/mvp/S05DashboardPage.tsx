import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Cpu,
  FileUp,
  Flame,
  GitBranch,
  History,
  Layers,
  Lock,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { MetricCard } from '../../components/ui/MetricCard';
import { PageHeader } from '../../components/ui/PageHeader';
import CountUp from '../../components/animations/CountUp';
import GlareHover from '../../components/animations/GlareHover';
import { useAppState } from '../../context/AppStateContext';
import { SUBJECTS_DATA } from '../../data/mockData';

export function S05DashboardPage() {
  const navigate = useNavigate();
  const { sources, quizAttempts, flashcardState, executionEvents, pendingSyncCount, reducedMotion } = useAppState();
  const latestAccuracy = quizAttempts[0]?.scorePercent ?? null;
  const reviewedCount = Object.keys(flashcardState.ratings).length;

  const quickActions = [
    {
      title: 'Import Notes',
      subtitle: 'PDF, Audio, or Markdown',
      shortcut: '⌘I',
      icon: <FileUp className="w-4 h-4" aria-hidden="true" />,
      to: '/import',
      tone: 'primary',
    },
    {
      title: 'Ask AI Tutor',
      subtitle: 'Source-grounded Socratic studio',
      shortcut: '⌘T',
      icon: <BrainCircuit className="w-4 h-4" aria-hidden="true" />,
      to: '/tutor',
      tone: 'on-device',
    },
    {
      title: 'Configure Quiz',
      subtitle: 'Adaptive practice from sources',
      shortcut: '⌘G',
      icon: <ClipboardCheck className="w-4 h-4" aria-hidden="true" />,
      to: '/quiz/new',
      tone: 'cloud',
    },
    {
      title: 'Review Flashcards',
      subtitle: 'FSRS-4.5 active recall deck',
      shortcut: '14 due',
      icon: <Layers className="w-4 h-4" aria-hidden="true" />,
      to: '/flashcards',
      tone: 'primary',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Learning Dashboard"
        description="Local-first workspace overview for active subjects, spaced recall, and device readiness."
        badges={
          <>
            <ExecutionBadge mode="on-device" label="Local-First Workspace" />
            <Badge tone="neutral">FSRS-4.5 Active</Badge>
          </>
        }
        meta={
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
            <Badge tone="on-device">
              Sources: <CountUp to={sources.length} duration={reducedMotion ? 0.01 : 0.6} />
            </Badge>
            <Badge tone="primary">
              Quizzes Completed: <CountUp to={quizAttempts.length} duration={reducedMotion ? 0.01 : 0.6} />
            </Badge>
            <Badge tone="neutral">
              Latest Accuracy: {latestAccuracy !== null ? `${latestAccuracy}%` : 'Unassessed'}
            </Badge>
            <Badge tone="neutral">
              Cards Reviewed: <CountUp to={reviewedCount} duration={reducedMotion ? 0.01 : 0.6} />
            </Badge>
            <Badge tone="neutral">AI Events: {executionEvents.length}</Badge>
            <Badge tone={pendingSyncCount > 0 ? 'warning' : 'on-device'}>
              Sync Queue: {pendingSyncCount}
            </Badge>
          </div>
        }
        actions={
          <>
            <Button
              variant="secondary"
              iconLeft={<History className="w-4 h-4" aria-hidden="true" />}
              onClick={() => navigate('/subjects/cs-408')}
            >
              Resume Session
            </Button>
            <Button
              variant="primary"
              iconLeft={<BrainCircuit className="w-4 h-4" aria-hidden="true" />}
              onClick={() => navigate('/tutor')}
            >
              Socratic Drill
            </Button>
          </>
        }
      />

      {/* 4-Card Metric Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Daily Objective (Sample)"
          value="45m"
          subValue="/ 60m"
          footnote="15m remaining • 4.8 concepts/hr"
          deltaTone="primary"
          icon={<Clock className="w-4 h-4" aria-hidden="true" />}
          visual={
            <div className="relative w-12 h-12">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
                <circle cx="18" cy="18" r="15" fill="none" stroke="var(--rl-surface-container)" strokeWidth="3.5" />
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="var(--rl-primary)"
                  strokeWidth="3.5"
                  strokeDasharray="75, 100"
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] font-bold">
                75%
              </span>
            </div>
          }
        />

        <MetricCard
          label="Active Retention (Sample)"
          value="94.2%"
          delta="+2.4%"
          deltaTone="on-device"
          footnote="FSRS-4.5 retrievability index"
          icon={<BrainCircuit className="w-4 h-4" aria-hidden="true" />}
          visual={
            <svg className="w-16 h-8" viewBox="0 0 80 30" fill="none" aria-hidden="true">
              <path
                d="M2 24 L16 19 L30 22 L44 13 L58 15 L76 4"
                stroke="var(--rl-on-device-brand)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="76" cy="4" r="3" fill="var(--rl-on-device-brand)" />
            </svg>
          }
        />

        <MetricCard
          label="On-Device AI Share (Sample)"
          value="98%"
          delta="0 B Egress"
          deltaTone="on-device"
          footnote="Zero-Egress fence policy active"
          icon={<Lock className="w-4 h-4" aria-hidden="true" />}
        />

        <MetricCard
          label="Knowledge Invariants"
          value="142"
          subValue="Nodes"
          deltaTone="cloud"
          footnote="Across 3 illustrative subjects"
          icon={<GitBranch className="w-4 h-4" aria-hidden="true" />}
        />
      </div>

      {/* Quick Launch Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {quickActions.map((act) => (
          <button
            key={act.title}
            type="button"
            onClick={() => navigate(act.to)}
            style={{
              backgroundColor: 'var(--rl-surface)',
              border: '1px solid var(--rl-border-default)',
              boxShadow: 'var(--rl-shadow-sm)',
            }}
            className="p-4 rounded-[14px] text-left hover:border-[var(--rl-primary)] transition-all flex flex-col justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center justify-between w-full">
              <span
                style={{
                  backgroundColor:
                    act.tone === 'on-device'
                      ? 'var(--rl-on-device-bg)'
                      : act.tone === 'cloud'
                        ? 'var(--rl-cloud-bg)'
                        : 'var(--rl-primary-subtle)',
                  color:
                    act.tone === 'on-device'
                      ? 'var(--rl-on-device-fg)'
                      : act.tone === 'cloud'
                        ? 'var(--rl-cloud-fg)'
                        : 'var(--rl-primary-subtle-fg)',
                }}
                className="w-9 h-9 rounded-[9px] flex items-center justify-center"
              >
                {act.icon}
              </span>
              <span
                style={{
                  backgroundColor: 'var(--rl-surface-low)',
                  color: 'var(--rl-text-muted)',
                  border: '1px solid var(--rl-border-default)',
                }}
                className="font-mono text-[10px] px-2 py-0.5 rounded-[6px]"
              >
                {act.shortcut}
              </span>
            </div>
            <div>
              <div className="font-display text-sm font-semibold">{act.title}</div>
              <div className="text-xs truncate mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                {act.subtitle}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Cols */}
        <div className="lg:col-span-8 space-y-6 min-w-0">
          {/* Active Study Module */}
          <GlareHover
            width="100%"
            height="auto"
            background="transparent"
            borderColor="transparent"
            borderRadius="16px"
            glareOpacity={reducedMotion ? 0 : 0.14}
          >
          <Card accent="primary" padding="lg" className="space-y-4 w-full">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Badge tone="primary">Active Session</Badge>
                <span className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                  CS-452 • Distributed Database Systems
                </span>
              </div>
              <span className="font-mono text-xs flex items-center gap-1" style={{ color: 'var(--rl-on-device-fg)' }}>
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                18 mins remaining
              </span>
            </div>

            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold">
                Two-Phase Locking & Paxos Consensus Invariants
              </h2>
              <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                Multi-decree consensus proofs, safe state machine replication under partitions, and strict serializability boundaries.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span style={{ color: 'var(--rl-text-secondary)' }}>Curriculum Completion</span>
                <span className="font-mono font-semibold" style={{ color: 'var(--rl-on-device-fg)' }}>
                  68% (17/25 Blocks)
                </span>
              </div>
              <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--rl-surface-container)' }}>
                <div className="h-full rounded-full" style={{ width: '68%', backgroundColor: 'var(--rl-primary)' }} />
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Button variant="primary" onClick={() => navigate('/tutor')}>
                Resume Socratic Dialogue
              </Button>
              <Button variant="secondary" onClick={() => navigate('/summarize/src-vaswani')}>
                Review Grounded Notes
              </Button>
            </div>
          </Card>
          </GlareHover>

          {/* Enrolled Knowledge Domains */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold">Enrolled Knowledge Domains</h2>
              <button
                type="button"
                onClick={() => navigate('/subjects/cs-408')}
                className="text-xs font-semibold hover:underline cursor-pointer"
                style={{ color: 'var(--rl-primary-subtle-fg)' }}
              >
                Open Subject Workspace →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SUBJECTS_DATA.map((sub) => (
                <Card key={sub.id} interactive className="flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={sub.accentVariant === 'on-device' ? 'on-device' : sub.accentVariant === 'cloud' ? 'cloud' : 'primary'}>
                        {sub.statusLabel}
                      </Badge>
                      <span className="font-mono text-xs font-semibold">{sub.masteryPercent}%</span>
                    </div>
                    <h3 className="font-display text-sm font-semibold leading-snug">{sub.title}</h3>
                    <p className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                      {sub.sourcesCount} sources • {sub.conceptsMastered} concepts
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--rl-surface-container)' }}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${sub.masteryPercent}%`,
                          backgroundColor:
                            sub.accentVariant === 'on-device'
                              ? 'var(--rl-on-device-brand)'
                              : sub.accentVariant === 'cloud'
                                ? 'var(--rl-cloud-brand)'
                                : 'var(--rl-primary)',
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="truncate" style={{ color: 'var(--rl-text-muted)' }}>
                        Next: {sub.nextTopic}
                      </span>
                      <button
                        type="button"
                        aria-label={`Open ${sub.title}`}
                        onClick={() => navigate('/subjects/cs-408')}
                        className="p-1 rounded hover:bg-[var(--rl-surface-low)] cursor-pointer"
                        style={{ color: 'var(--rl-primary-subtle-fg)' }}
                      >
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* Today's Smart Revision Queue */}
          <Card padding="lg" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold">Today’s Smart Revision Queue</h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                  Prioritized by FSRS-4.5 predicted forgetting curves.
                </p>
              </div>
              <Badge tone="warning">4 items due</Badge>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  title: 'Softmax Temperature Scaling & Entropy Collapse',
                  meta: 'CS-408 • Stability: 1.2d • Difficulty: 0.78',
                  urgency: 'Urgent <4h',
                  tone: 'error' as const,
                  to: '/flashcards',
                },
                {
                  title: 'Raft Leader Election Split-Brain Mitigation',
                  meta: 'CS-452 • Stability: 3.4d • Difficulty: 0.62',
                  urgency: 'Due Today',
                  tone: 'cloud' as const,
                  to: '/flashcards',
                },
                {
                  title: 'Two-Phase Locking vs Serializable Snapshot Isolation',
                  meta: 'CS-452 • Stability: 4.1d • Difficulty: 0.54',
                  urgency: 'Due Today',
                  tone: 'cloud' as const,
                  to: '/tutor',
                },
                {
                  title: 'Amortized Splay Tree Rotation Bounds',
                  meta: 'CS-301 • Stability: 9.8d • Difficulty: 0.38',
                  urgency: 'Optimal Gap',
                  tone: 'on-device' as const,
                  to: '/flashcards',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                  className="p-3 rounded-[10px] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold">{item.title}</span>
                      <Badge tone={item.tone}>{item.urgency}</Badge>
                    </div>
                    <div className="font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                      {item.meta}
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => navigate(item.to)}>
                    Recall →
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right 4 Cols */}
        <div className="lg:col-span-4 space-y-5 min-w-0">
          {/* Knowledge DNA Snapshot */}
          <Card padding="md" className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold">Knowledge DNA Snapshot</h2>
              <button
                type="button"
                onClick={() => navigate('/knowledge-dna')}
                className="font-mono text-[11px] hover:underline cursor-pointer"
                style={{ color: 'var(--rl-primary-subtle-fg)' }}
              >
                Full Graph →
              </button>
            </div>
            <div
              style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
              className="rounded-[12px] p-3"
            >
              <svg className="w-full h-36" viewBox="0 0 300 140" aria-label="Sample knowledge topology preview">
                <line x1="50" y1="35" x2="115" y2="75" stroke="var(--rl-border-strong)" strokeWidth="1.5" strokeDasharray="3,3" />
                <line x1="115" y1="75" x2="185" y2="45" stroke="var(--rl-border-strong)" strokeWidth="1.5" />
                <line x1="115" y1="75" x2="170" y2="112" stroke="var(--rl-border-strong)" strokeWidth="1.5" />
                <line x1="185" y1="45" x2="250" y2="82" stroke="var(--rl-border-strong)" strokeWidth="1.5" />
                <circle cx="50" cy="35" r="13" fill="var(--rl-on-device-brand)" />
                <text x="50" y="39" textAnchor="middle" fill="#FFF" fontSize="10" fontFamily="JetBrains Mono">M</text>
                <circle cx="115" cy="75" r="14" fill="var(--rl-primary)" />
                <text x="115" y="79" textAnchor="middle" fill="#FFF" fontSize="10" fontFamily="JetBrains Mono">D</text>
                <circle cx="185" cy="45" r="15" fill="var(--rl-error-brand)" />
                <text x="185" y="49" textAnchor="middle" fill="#FFF" fontSize="11" fontFamily="JetBrains Mono">!</text>
                <circle cx="170" cy="112" r="12" fill="var(--rl-cloud-brand)" />
                <text x="170" y="116" textAnchor="middle" fill="#FFF" fontSize="9" fontFamily="JetBrains Mono">L</text>
                <circle cx="250" cy="82" r="13" fill="var(--rl-on-device-brand)" />
                <text x="250" y="86" textAnchor="middle" fill="#FFF" fontSize="10" fontFamily="JetBrains Mono">M</text>
              </svg>
            </div>

            <div
              style={{
                backgroundColor: 'var(--rl-error-bg)',
                borderLeft: '3px solid var(--rl-error-brand)',
              }}
              className="p-3 rounded-r-[10px] space-y-2"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-error-fg)' }} aria-hidden="true" />
                <div>
                  <div className="text-xs font-semibold">Softmax Temperature Scaling</div>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                    Misconception flagged in sample Quiz #04: inverting high vs low τ distributions.
                  </p>
                </div>
              </div>
              <Button variant="danger" size="sm" className="w-full" onClick={() => navigate('/tutor')}>
                Launch Remediation Drill
              </Button>
            </div>
          </Card>

          {/* Daily Micro-Goals */}
          <Card padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold">Daily Micro-Goals</h2>
              <span className="font-mono text-xs font-semibold" style={{ color: 'var(--rl-on-device-fg)' }}>
                2 / 3 Done
              </span>
            </div>
            <div className="space-y-2 text-xs">
              {[
                { label: 'Synthesize Lecture 14 Notes', time: '20m', done: true },
                { label: '15 Flashcards on Attention', time: '15m', done: true },
                { label: 'Solve 1 Algorithmic Proof', time: '15m', done: false },
              ].map((g) => (
                <div
                  key={g.label}
                  style={{ backgroundColor: 'var(--rl-surface-low)' }}
                  className="p-2.5 rounded-[8px] flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {g.done ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                    ) : (
                      <Circle className="w-4 h-4 shrink-0" style={{ color: 'var(--rl-text-muted)' }} aria-hidden="true" />
                    )}
                    <span className={g.done ? 'line-through opacity-75 truncate' : 'truncate'}>{g.label}</span>
                  </span>
                  <span className="font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                    {g.time}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* Weekly Cadence */}
          <Card padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold">Weekly Cadence</h2>
              <Badge tone="on-device">
                <Flame className="w-3 h-3" aria-hidden="true" />
                18d Sample
              </Badge>
            </div>
            <div className="h-24 flex items-end justify-between gap-2 pt-2">
              {[
                { day: 'M', pct: 55 },
                { day: 'T', pct: 75 },
                { day: 'W', pct: 90 },
                { day: 'T', pct: 45 },
                { day: 'F', pct: 80 },
                { day: 'S', pct: 65 },
                { day: 'S', pct: 70 },
              ].map((bar, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <div
                    className="w-full rounded-t-[4px] transition-all"
                    style={{
                      height: `${bar.pct}%`,
                      backgroundColor: idx === 6 ? 'var(--rl-primary)' : 'var(--rl-on-device-brand)',
                    }}
                  />
                  <span className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                    {bar.day}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2 text-[11px]" style={{ borderTop: '1px solid var(--rl-divider)', color: 'var(--rl-text-muted)' }}>
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                On-Device Readiness
              </span>
              <button
                type="button"
                onClick={() => navigate('/setup')}
                className="font-mono hover:underline cursor-pointer"
                style={{ color: 'var(--rl-primary-subtle-fg)' }}
              >
                Probe →
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
