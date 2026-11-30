import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Cpu,
  FileText,
  FileUp,
  History,
  Layers,
  Lock,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { MetricCard } from '../../components/ui/MetricCard';
import { PageHeader } from '../../components/ui/PageHeader';
import { useAppState } from '../../context/AppStateContext';
import { ROUTES } from '../../routes/registry';

export function S05DashboardPage() {
  const navigate = useNavigate();
  const {
    currentUser,
    subjects,
    sources,
    flashcards,
    quizAttempts,
    flashcardState,
    learningGoal,
    dailyStudyMinutes,
    zeroEgressActive,
    onboardingStatus,
    completeOnboarding,
  } = useAppState();

  const latestAccuracy = quizAttempts[0]?.scorePercent ?? null;
  const reviewedCount = Object.keys(flashcardState.ratings).length;

  const setupSteps = [
    {
      label: 'Create a subject',
      done: subjects.length > 0,
      to: '/subjects/workspace',
      cta: 'Create Subject',
    },
    {
      label: 'Import your first study material or note',
      done: sources.length > 0,
      to: '/import',
      cta: 'Import Material',
    },
    {
      label: 'Complete a quiz or review a flashcard',
      done: quizAttempts.length > 0 || reviewedCount > 0,
      to: sources.length > 0 ? '/quiz/new' : '/flashcards',
      cta: sources.length > 0 ? 'Generate Quiz' : 'Open Flashcards',
    },
  ];
  const completedSteps = setupSteps.filter((s) => s.done).length;

  const quickActions = [
    {
      title: 'Import Materials',
      subtitle: 'PDF, Notes, or Markdown',
      shortcut: `${sources.length} saved`,
      icon: <FileUp className="w-4 h-4" aria-hidden="true" />,
      to: '/import',
      tone: 'primary',
    },
    {
      title: 'Ask AI Tutor',
      subtitle: 'Grounded in your materials',
      shortcut: '⌘T',
      icon: <BrainCircuit className="w-4 h-4" aria-hidden="true" />,
      to: '/tutor',
      tone: 'on-device',
    },
    {
      title: 'Practice Quiz',
      subtitle: 'Generate from your sources',
      shortcut: `${quizAttempts.length} taken`,
      icon: <ClipboardCheck className="w-4 h-4" aria-hidden="true" />,
      to: '/quiz/new',
      tone: 'cloud',
    },
    {
      title: 'Review Flashcards',
      subtitle: 'Spaced repetition practice',
      shortcut: `${reviewedCount} rated`,
      icon: <Layers className="w-4 h-4" aria-hidden="true" />,
      to: '/flashcards',
      tone: 'primary',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome${currentUser.isGuest ? '' : `, ${currentUser.displayName}`}`}
        description="Your private workspace for study materials, grounded tutoring, quizzes, and spaced repetition."
        badges={
          <ExecutionBadge
            mode={zeroEgressActive ? 'airgap' : 'on-device'}
            label={currentUser.isGuest ? 'Guest Local Workspace' : 'Personal Workspace'}
          />
        }
        meta={
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
            <Badge tone="on-device">Materials: {sources.length}</Badge>
            <Badge tone="primary">Quizzes Completed: {quizAttempts.length}</Badge>
            <Badge tone="neutral">
              Latest Score: {latestAccuracy !== null ? `${latestAccuracy}%` : 'No quizzes yet'}
            </Badge>
            <Badge tone="neutral">Cards Reviewed: {reviewedCount}</Badge>
          </div>
        }
        actions={
          <>
            <Button
              variant="secondary"
              iconLeft={<History className="w-4 h-4" aria-hidden="true" />}
              onClick={() => navigate('/library')}
            >
              Open Library
            </Button>
            <Button
              variant="primary"
              iconLeft={<FileUp className="w-4 h-4" aria-hidden="true" />}
              onClick={() => navigate('/import')}
            >
              Import Material
            </Button>
          </>
        }
      />

      {/* Skippable / Resumable First-Run Setup Guide */}
      {onboardingStatus !== 'completed' && (
        <Card accent="primary" padding="lg" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase" style={{ color: 'var(--rl-primary-subtle-fg)' }}>
                GETTING STARTED • {completedSteps} OF {setupSteps.length} COMPLETE
              </div>
              <h2 className="font-display text-base sm:text-lg font-bold mt-0.5">
                Set up your personal learning workspace
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                {currentUser.isGuest
                  ? 'Guest mode stores data only in this browser, separate from signed-in Firebase accounts.'
                  : 'Your workspace is empty until you add your own subjects and study materials.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => navigate('/onboarding')}>
                Resume Setup
              </Button>
              <Button variant="ghost" size="sm" onClick={() => completeOnboarding()}>
                Dismiss
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {setupSteps.map((step) => (
              <div
                key={step.label}
                style={{
                  backgroundColor: 'var(--rl-surface-low)',
                  border: '1px solid var(--rl-border-default)',
                }}
                className="p-3 rounded-[10px] flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {step.done ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                  ) : (
                    <Circle className="w-4 h-4 shrink-0" style={{ color: 'var(--rl-text-muted)' }} aria-hidden="true" />
                  )}
                  <span className="text-xs font-medium truncate">{step.label}</span>
                </div>
                {!step.done && (
                  <button
                    type="button"
                    onClick={() => navigate(step.to)}
                    className="text-[11px] font-semibold shrink-0 hover:underline cursor-pointer"
                    style={{ color: 'var(--rl-primary-subtle-fg)' }}
                  >
                    {step.cta} →
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 4 Real Derived Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Study Materials"
          value={String(sources.length)}
          deltaTone={sources.length > 0 ? 'on-device' : 'primary'}
          footnote={sources.length > 0 ? 'Indexed locally for search & grounding' : 'Import a PDF, Markdown, or note'}
          icon={<FileText className="w-4 h-4" aria-hidden="true" />}
        />

        <MetricCard
          label="Subjects"
          value={String(subjects.length)}
          deltaTone="primary"
          footnote={subjects.length > 0 ? 'Active study domains' : 'No subjects created yet'}
          icon={<BookOpen className="w-4 h-4" aria-hidden="true" />}
        />

        <MetricCard
          label="Flashcards"
          value={String(flashcards.length)}
          delta={reviewedCount > 0 ? `${reviewedCount} reviewed` : undefined}
          deltaTone={flashcards.length > 0 ? 'on-device' : 'primary'}
          footnote={flashcards.length > 0 ? 'Scheduled with FSRS-4.5' : 'Synthesize from sources or add manually'}
          icon={<Layers className="w-4 h-4" aria-hidden="true" />}
        />

        <MetricCard
          label="Latest Quiz Score"
          value={latestAccuracy !== null ? `${latestAccuracy}%` : '—'}
          delta={quizAttempts.length > 0 ? `${quizAttempts.length} completed` : undefined}
          deltaTone={latestAccuracy !== null && latestAccuracy >= 75 ? 'on-device' : 'primary'}
          footnote={quizAttempts.length > 0 ? 'From your real quiz attempts' : 'No quizzes completed yet'}
          icon={<ClipboardCheck className="w-4 h-4" aria-hidden="true" />}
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
            className="p-4 rounded-[14px] text-left hover:border-[var(--rl-primary)] active:scale-[0.985] transition-[border-color,transform] duration-100 ease-out flex flex-col justify-between gap-3 cursor-pointer"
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
          {/* Your Subjects */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold">Your Subjects</h2>
              <button
                type="button"
                onClick={() => navigate('/subjects/workspace')}
                className="text-xs font-semibold hover:underline cursor-pointer"
                style={{ color: 'var(--rl-primary-subtle-fg)' }}
              >
                Manage Subjects →
              </button>
            </div>
            {subjects.length === 0 ? (
              <EmptyState
                title="No subjects yet"
                description="Create your first subject to organize notes, modules, and study progress."
                icon={<BookOpen className="w-5 h-5" aria-hidden="true" />}
                action={
                  <Button variant="primary" onClick={() => navigate('/subjects/workspace')}>
                    Create First Subject
                  </Button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {subjects.map((sub) => (
                  <Card key={sub.id} interactive className="flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone="primary">{sub.code}</Badge>
                        <span className="font-mono text-xs font-semibold">{sub.masteryPercent}%</span>
                      </div>
                      <h3 className="font-display text-sm font-semibold leading-snug">{sub.title}</h3>
                      <p className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                        {sub.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span style={{ color: 'var(--rl-text-muted)' }}>
                        {sub.sourcesCount} source(s)
                      </span>
                      <button
                        type="button"
                        aria-label={`Open ${sub.title}`}
                        onClick={() => navigate(ROUTES.subject(sub.id))}
                        className="inline-flex items-center gap-1 font-semibold hover:underline cursor-pointer"
                        style={{ color: 'var(--rl-primary-subtle-fg)' }}
                      >
                        Open <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Your Study Materials */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold">Recent Study Materials</h2>
              <button
                type="button"
                onClick={() => navigate('/library')}
                className="text-xs font-semibold hover:underline cursor-pointer"
                style={{ color: 'var(--rl-primary-subtle-fg)' }}
              >
                Open Library →
              </button>
            </div>
            {sources.length === 0 ? (
              <EmptyState
                title="Your library is empty"
                description="Import a PDF, Markdown file, or paste lecture notes to unlock grounded summaries, flashcards, and quizzes."
                icon={<FileUp className="w-5 h-5" aria-hidden="true" />}
                action={
                  <Button variant="primary" onClick={() => navigate('/import')}>
                    Import Study Material
                  </Button>
                }
              />
            ) : (
              <div className="space-y-2.5">
                {sources.slice(0, 5).map((src) => (
                  <Card key={src.id} padding="sm" className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{src.title}</div>
                      <div className="font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                        {src.fileType} • {src.sizeLabel} • {src.chunksCount} chunks
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate(ROUTES.summarize(src.id))}
                    >
                      Smart Notes
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right 4 Cols */}
        <div className="lg:col-span-4 space-y-5 min-w-0">
          <Card padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold">Your Learning Goal</h2>
              <Badge tone="neutral">
                <Clock className="w-3 h-3" aria-hidden="true" />
                {dailyStudyMinutes}m / day
              </Badge>
            </div>
            <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
              {learningGoal || 'No learning goal set yet. Set one in Setup or Settings.'}
            </p>
            <Button variant="secondary" size="sm" className="w-full" onClick={() => navigate('/onboarding')}>
              Edit Goal & Setup
            </Button>
          </Card>

          <Card padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold">Privacy & Device Status</h2>
              <Badge tone={zeroEgressActive ? 'on-device' : 'cloud'}>
                <Lock className="w-3 h-3" aria-hidden="true" />
                {zeroEgressActive ? 'Local-Only' : 'Hybrid Opt-In'}
              </Badge>
            </div>
            <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
              {currentUser.isGuest
                ? 'Guest data stays isolated in this browser. Sign in to keep a separate per-account workspace.'
                : 'Workspace data is scoped to your signed-in Firebase account.'}
            </p>
            <div className="flex items-center justify-between pt-2 text-[11px]" style={{ borderTop: '1px solid var(--rl-divider)', color: 'var(--rl-text-muted)' }}>
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                Hardware Readiness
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
