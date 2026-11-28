import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Layers,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { MetricCard } from '../../components/ui/MetricCard';
import { SourceCitationChip } from '../../components/ui/SourceCitationChip';
import ClickSpark from '../../components/animations/ClickSpark';
import { useAppState } from '../../context/AppStateContext';
import { INITIAL_QUIZ_QUESTIONS } from '../../data/mockData';
import { ROUTES, VALID_QUIZ_IDS } from '../../routes/registry';

export function S13AssessmentResultsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { quizState, generatedQuizzes, retakeQuiz, reducedMotion, pushToast } = useAppState();
  const [filter, setFilter] = useState<'all' | 'incorrect' | 'flagged' | 'correct'>('all');
  const [previewEmpty, setPreviewEmpty] = useState(false);

  const activeQuiz = id ? generatedQuizzes[id] : undefined;
  const isValidQuiz = Boolean(id && (activeQuiz || VALID_QUIZ_IDS.has(id)));
  if (!isValidQuiz) {
    return (
      <ErrorState
        title="Assessment Report Not Found"
        description={`No completed assessment matches "${id ?? ''}".`}
        action={
          <Button variant="primary" onClick={() => navigate(ROUTES.quizNew)}>
            Configure New Assessment
          </Button>
        }
      />
    );
  }

  if (previewEmpty) {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h1 className="font-display text-2xl font-bold">Assessment Performance Report</h1>
          <Button variant="secondary" size="sm" onClick={() => setPreviewEmpty(false)}>
            Restore Sample Report
          </Button>
        </div>
        <EmptyState
          icon={<ClipboardCheck className="w-5 h-5" aria-hidden="true" />}
          title="No completed assessments yet"
          description="Once you submit a quiz or diagnostic sprint, your score breakdown, concept mastery deltas, and misconception analyses will appear here."
          action={
            <Button variant="primary" onClick={() => navigate('/quiz/new')}>
              Configure New Assessment
            </Button>
          }
        />
      </div>
    );
  }

  const questionsToGrade = activeQuiz?.questions ?? INITIAL_QUIZ_QUESTIONS;
  const graded = questionsToGrade.map((q) => {
    const userAnswer = quizState.answers[q.id];
    const isCorrect = userAnswer === q.correctOptionId;
    const isFlagged = quizState.flaggedIds.includes(q.id);
    return { q, userAnswer, isCorrect, isFlagged };
  });

  const answeredCount = graded.filter((g) => Boolean(g.userAnswer)).length;
  const correctCount = graded.filter((g) => g.isCorrect).length;
  const accuracy = questionsToGrade.length > 0 ? Math.round((correctCount / questionsToGrade.length) * 100) : 0;
  const dnaDelta = answeredCount === 0 ? '0%' : accuracy >= 70 ? `+${Math.max(1, Math.round((accuracy - 60) / 5))}%` : '0%';

  const visibleItems = graded.filter((g) => {
    if (filter === 'correct') return g.isCorrect;
    if (filter === 'incorrect') return !g.isCorrect;
    if (filter === 'flagged') return g.isFlagged;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <ExecutionBadge mode="on-device" label="Evaluated Locally" />
            <Badge tone="neutral">{activeQuiz ? 'Completed Assessment' : 'Sample Report'}</Badge>
            <Badge tone={accuracy >= 75 ? 'on-device' : 'warning'}>
              Score: {accuracy}%
            </Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Assessment Performance Report
          </h1>
          <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
            {activeQuiz?.title ?? 'Transformer Self-Attention & Softmax Invariants'} • Grounded in local corpus
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setPreviewEmpty(true)}>
            Preview Empty State
          </Button>
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<Download className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => {
              const report = {
                title: activeQuiz?.title ?? 'Assessment Report',
                scorePercent: accuracy,
                correctCount,
                totalCount: questionsToGrade.length,
                answeredCount,
                exportedAt: new Date().toISOString(),
              };
              const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `resilientlearn-assessment-${id ?? 'report'}.json`;
              a.click();
              URL.revokeObjectURL(url);
              pushToast({ title: 'Assessment report exported', variant: 'success' });
            }}
          >
            Export Report
          </Button>
          <Button
            variant="primary"
            size="sm"
            iconLeft={<RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => {
              const newQuizId = retakeQuiz(id ?? 'q-04');
              navigate(`/quiz/${newQuizId}`);
            }}
          >
            Retake Quiz
          </Button>
        </div>
      </div>

      {/* 4 Summary Metrics */}
      <ClickSpark sparkColor="var(--rl-on-device-brand)" disabled={reducedMotion}>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <MetricCard
            label="Overall Score"
            value={`${correctCount}/${questionsToGrade.length}`}
            delta={`${accuracy}%`}
            deltaTone={accuracy >= 75 ? 'on-device' : 'warning'}
            footnote="Based on current session responses"
            icon={<CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
          />
        <MetricCard
          label="Questions Answered"
          value={String(answeredCount)}
          subValue={`of ${questionsToGrade.length}`}
          deltaTone="primary"
          footnote={`${quizState.flaggedIds.length} flagged for review`}
          icon={<ClipboardCheck className="w-4 h-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Target Pace"
          value="1m 16s"
          subValue="/ question"
          deltaTone="cloud"
          footnote="Illustrative benchmark pace"
          icon={<BrainCircuit className="w-4 h-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Knowledge DNA Delta"
          value={dnaDelta}
          delta={answeredCount === 0 ? 'Unanswered' : 'Evidence'}
          deltaTone="on-device"
          footnote={answeredCount === 0 ? 'No mastery change without answers' : 'Updates spaced repetition weights'}
          icon={<Layers className="w-4 h-4" aria-hidden="true" />}
        />
        </div>
      </ClickSpark>

      {/* Evidence-Based Remediation / Assessment Summary Banner (WORK-005) */}
      {(() => {
        const incorrectItems = graded.filter((g) => Boolean(g.userAnswer) && !g.isCorrect);
        if (answeredCount === 0) {
          return (
            <Card accent="none" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <ClipboardCheck className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--rl-text-muted)' }} aria-hidden="true" />
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase" style={{ color: 'var(--rl-text-muted)' }}>
                    Insufficient Assessment Evidence
                  </div>
                  <h2 className="font-display text-base font-semibold">
                    No Answers Submitted — Mastery Unchanged
                  </h2>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                    0 of {questionsToGrade.length} questions were answered. Complete at least one question to generate evidence-based concept diagnostics.
                  </p>
                </div>
              </div>
              <Button variant="primary" size="sm" onClick={() => navigate(`/quiz/${id ?? 'q-04'}`)}>
                Attempt Questions
              </Button>
            </Card>
          );
        }
        if (incorrectItems.length === 0 && answeredCount === questionsToGrade.length) {
          return (
            <Card accent="on-device" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase" style={{ color: 'var(--rl-on-device-fg)' }}>
                    Verified Mastery
                  </div>
                  <h2 className="font-display text-base font-semibold">
                    All {questionsToGrade.length} Questions Answered Correctly (100%)
                  </h2>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                    Zero misconceptions detected across {Array.from(new Set(questionsToGrade.map((q) => q.topic))).join(', ')}.
                  </p>
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={() => navigate('/flashcards')}>
                Reinforce with Flashcards
              </Button>
            </Card>
          );
        }
        const focusTopic = incorrectItems[0]?.q.topic ?? 'Current Assessment';
        const affectedQNums = incorrectItems.map((g) => `Q${questionsToGrade.indexOf(g.q) + 1}`).join(', ');
        return (
          <Card accent="error" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--rl-error-fg)' }} aria-hidden="true" />
              <div>
                <div className="font-mono text-[10px] font-bold uppercase" style={{ color: 'var(--rl-error-fg)' }}>
                  Evidence-Based Focus ({incorrectItems.length} Incorrect)
                </div>
                <h2 className="font-display text-base font-semibold">
                  Review Needed: {focusTopic} ({affectedQNums})
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                  {incorrectItems[0]?.q.explanation ?? 'Review the source citations below and reinforce with flashcards.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Button variant="secondary" size="sm" onClick={() => navigate('/flashcards')}>
                Review Flashcards
              </Button>
              <Button variant="primary" size="sm" onClick={() => navigate('/tutor')}>
                Launch Socratic Tutor
              </Button>
            </div>
          </Card>
        );
      })()}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Question Breakdown (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: `All (${graded.length})` },
                { id: 'incorrect', label: `Needs Review (${graded.filter((g) => !g.isCorrect).length})` },
                { id: 'flagged', label: `Flagged (${graded.filter((g) => g.isFlagged).length})` },
                { id: 'correct', label: `Correct (${correctCount})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                style={
                  filter === f.id
                    ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                    : {
                        backgroundColor: 'var(--rl-surface)',
                        color: 'var(--rl-text-secondary)',
                        border: '1px solid var(--rl-border-default)',
                      }
                }
                className="px-3 py-1.5 rounded-[8px] text-xs font-medium cursor-pointer"
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {visibleItems.map(({ q, userAnswer, isCorrect }) => {
              const displayNum = questionsToGrade.indexOf(q) + 1;
              const correctOpt = q.options.find((o) => o.id === q.correctOptionId);
              const chosenOpt = q.options.find((o) => o.id === userAnswer);
              return (
                <Card key={q.id} accent={isCorrect ? 'on-device' : 'error'} className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <Badge tone={isCorrect ? 'on-device' : 'error'}>
                        {isCorrect ? (
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <XCircle className="w-3 h-3" aria-hidden="true" />
                        )}
                        Question {displayNum} • {q.topic}
                      </Badge>
                    </div>
                    <Badge tone="neutral">{q.difficulty}</Badge>
                  </div>

                  <p className="text-xs sm:text-sm font-semibold">{q.prompt}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div
                      style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                      className="p-3 rounded-[10px]"
                    >
                      <div className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                        Your Selection
                      </div>
                      <div className="mt-1 font-medium">
                        {chosenOpt ? chosenOpt.text : 'Not answered yet'}
                      </div>
                    </div>
                    <div
                      style={{ backgroundColor: 'var(--rl-on-device-bg)', border: '1px solid var(--rl-on-device-border)' }}
                      className="p-3 rounded-[10px]"
                    >
                      <div className="font-mono text-[10px]" style={{ color: 'var(--rl-on-device-fg)' }}>
                        Verified Reference Solution
                      </div>
                      <div className="mt-1 font-medium">{correctOpt?.text}</div>
                    </div>
                  </div>

                  <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                    <strong>Explanation:</strong> {q.explanation}
                  </p>

                  <SourceCitationChip citation={q.sourceCitation} />
                </Card>
              );
            })}
          </div>
        </div>

        {/* Right Sub-topic Mastery (4 cols) */}
        <aside className="lg:col-span-4 space-y-4">
          <Card padding="md" className="space-y-4">
            <h2 className="font-display text-sm font-semibold">Sub-Topic Mastery (Sample)</h2>
            <div className="space-y-3">
              {[
                { name: 'Scaled Dot-Product Variance', pct: 96, tone: 'var(--rl-on-device-brand)' },
                { name: 'Multi-Head Linear Projections', pct: 92, tone: 'var(--rl-on-device-brand)' },
                { name: 'Softmax Temperature Invariant', pct: 48, tone: 'var(--rl-error-brand)' },
                { name: 'Positional Encodings', pct: 88, tone: 'var(--rl-primary)' },
              ].map((t) => (
                <div key={t.name} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium truncate">{t.name}</span>
                    <span className="font-mono font-semibold">{t.pct}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--rl-surface-container)' }}>
                    <div className="h-full rounded-full" style={{ width: `${t.pct}%`, backgroundColor: t.tone }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
