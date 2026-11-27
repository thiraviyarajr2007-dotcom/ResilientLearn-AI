import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  HelpCircle,
  Lock,
  PenLine,
  Save,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dialog } from '../../components/ui/Dialog';
import { ErrorState } from '../../components/ui/ErrorState';
import { LaTeXBlock } from '../../components/ui/LaTeXBlock';
import { SourceCitationChip } from '../../components/ui/SourceCitationChip';
import { useAppState } from '../../context/AppStateContext';
import { INITIAL_QUIZ_QUESTIONS } from '../../data/mockData';
import { ROUTES, VALID_QUIZ_IDS } from '../../routes/registry';
import { computeRemainingSeconds } from '../../services/quizEngine';
import { isEditableTarget } from '../../utils/dsa';

export function S12QuizPlayerPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const {
    quizState,
    generatedQuizzes,
    selectQuizAnswer,
    toggleQuizFlag,
    setQuizIndex,
    setQuizConfidence,
    setQuizScratchpad,
    submitQuiz,
    pushToast,
  } = useAppState();

  const [showHint, setShowHint] = useState(false);
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const deadlineMs = quizState.deadlineAt || Date.now() + quizState.remainingSeconds * 1000;
  const [liveRemaining, setLiveRemaining] = useState(() =>
    computeRemainingSeconds(deadlineMs)
  );

  useEffect(() => {
    if (quizState.submitted) return;
    const tick = () => setLiveRemaining(computeRemainingSeconds(deadlineMs));
    tick();
    const idTimer = window.setInterval(tick, 1000);
    return () => window.clearInterval(idTimer);
  }, [deadlineMs, quizState.submitted]);

  const activeQuiz = id ? generatedQuizzes[id] : undefined;
  const questions = activeQuiz?.questions ?? INITIAL_QUIZ_QUESTIONS;
  const isValidQuiz = Boolean(id && (activeQuiz || VALID_QUIZ_IDS.has(id)));
  const question = questions[quizState.currentIndex] ?? questions[0];
  const selectedOption = quizState.answers[question.id];
  const isFlagged = quizState.flaggedIds.includes(question.id);
  const confidence = quizState.confidenceByQuestion[question.id];

  // Keyboard shortcuts: 1-4 select option, Alt+F flag, ArrowLeft/Right navigate
  useEffect(() => {
    if (!isValidQuiz) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;

      if (e.key >= '1' && e.key <= '4') {
        const opt = question.options[Number(e.key) - 1];
        if (opt) {
          selectQuizAnswer(question.id, opt.id);
        }
      } else if (e.altKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleQuizFlag(question.id);
      } else if (e.key === 'ArrowRight') {
        setQuizIndex(quizState.currentIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        setQuizIndex(quizState.currentIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isValidQuiz, question, quizState.currentIndex, selectQuizAnswer, toggleQuizFlag, setQuizIndex]);

  if (!isValidQuiz) {
    return (
      <ErrorState
        title="Assessment Session Not Found"
        description={`No active quiz matches identifier "${id ?? ''}". Configure a new assessment to begin.`}
        action={
          <Button variant="primary" onClick={() => navigate(ROUTES.quizNew)}>
            Configure Assessment
          </Button>
        }
      />
    );
  }

  const mins = String(Math.floor(liveRemaining / 60)).padStart(2, '0');
  const secs = String(liveRemaining % 60).padStart(2, '0');
  const answeredCount = Object.keys(quizState.answers).length;

  return (
    <div className="space-y-5">
      {/* Quiz Top Bar */}
      <Card padding="md" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="primary">{activeQuiz ? 'Adaptive Quiz' : 'Practice Quiz'}</Badge>
            <span className="text-xs font-medium" style={{ color: 'var(--rl-text-secondary)' }}>
              {activeQuiz?.title ?? question.topic}
            </span>
          </div>
          <div className="font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
            Question {quizState.currentIndex + 1} of {questions.length} • {answeredCount} Answered
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] font-mono text-xs font-semibold"
          >
            <Clock className="w-3.5 h-3.5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
            <span>{mins}:{secs}</span>
          </div>
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<Save className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => {
              pushToast({ title: 'Progress preserved in session state', variant: 'success' });
              navigate('/dashboard');
            }}
          >
            Save & Exit
          </Button>
          <Button variant="primary" size="sm" onClick={() => setConfirmSubmitOpen(true)}>
            Submit Quiz
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Question Stage (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <Card accent="primary" padding="lg" className="space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="primary">Q0{quizState.currentIndex + 1} / 0{questions.length}</Badge>
                <Badge tone="neutral">{question.difficulty}</Badge>
                <Badge tone="on-device">{question.topic}</Badge>
              </div>
              <button
                type="button"
                aria-pressed={isFlagged}
                onClick={() => toggleQuizFlag(question.id)}
                style={{
                  backgroundColor: isFlagged ? 'var(--rl-warning-bg)' : 'var(--rl-surface-low)',
                  color: isFlagged ? 'var(--rl-warning-fg)' : 'var(--rl-text-secondary)',
                  border: `1px solid ${isFlagged ? 'var(--rl-warning-border)' : 'var(--rl-border-default)'}`,
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] text-xs font-medium cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isFlagged ? 'Flagged (Alt+F)' : 'Flag (Alt+F)'}</span>
              </button>
            </div>

            <SourceCitationChip citation={question.sourceCitation} />

            {question.formula && <LaTeXBlock math={question.formula} />}

            <h1 className="font-display text-base sm:text-lg font-semibold leading-relaxed">
              {question.prompt}
            </h1>

            {/* Options */}
            <div role="radiogroup" aria-label="Answer choices" className="space-y-2.5">
              {question.options.map((opt) => {
                const selected = selectedOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => selectQuizAnswer(question.id, opt.id)}
                    style={{
                      backgroundColor: selected ? 'var(--rl-primary-subtle)' : 'var(--rl-surface-low)',
                      border: `1.5px solid ${selected ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                    }}
                    className="w-full p-3.5 rounded-[12px] text-left flex items-start gap-3 transition-colors cursor-pointer"
                  >
                    <span
                      style={{
                        backgroundColor: selected ? 'var(--rl-primary)' : 'var(--rl-surface)',
                        color: selected ? '#FFFFFF' : 'var(--rl-text-secondary)',
                        border: `1px solid ${selected ? 'var(--rl-primary)' : 'var(--rl-border-strong)'}`,
                      }}
                      className="w-7 h-7 rounded-[7px] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                    >
                      {opt.label}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs sm:text-[13px] font-medium leading-relaxed" style={{ color: 'var(--rl-text-primary)' }}>
                        {opt.text}
                      </div>
                    </div>
                    {selected && (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-1" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Scaffolding & Scratchpad */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                iconLeft={<HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />}
                onClick={() => setShowHint((h) => !h)}
              >
                {showHint ? 'Hide Hint' : 'Need a Hint? (Stage 1)'}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                iconLeft={<PenLine className="w-3.5 h-3.5" aria-hidden="true" />}
                onClick={() => setShowScratchpad((s) => !s)}
              >
                {showScratchpad ? 'Hide Scratchpad' : 'Open Derivation Scratchpad'}
              </Button>
            </div>

            {showHint && (
              <div
                style={{ backgroundColor: 'var(--rl-on-device-bg)', border: '1px solid var(--rl-on-device-border)' }}
                className="p-3.5 rounded-[10px] text-xs"
              >
                <span className="font-semibold" style={{ color: 'var(--rl-on-device-fg)' }}>Scaffolding Hint: </span>
                <span>{question.hint}</span>
              </div>
            )}

            {showScratchpad && (
              <div className="space-y-1.5">
                <label htmlFor="quiz-scratchpad" className="text-xs font-semibold block">
                  Derivation Scratchpad (Preserved across theme toggles)
                </label>
                <textarea
                  id="quiz-scratchpad"
                  rows={3}
                  value={quizState.scratchpadNotes[question.id] ?? ''}
                  onChange={(e) => setQuizScratchpad(question.id, e.target.value)}
                  placeholder="Write intermediate variance or proof steps..."
                  style={{
                    backgroundColor: 'var(--rl-input-surface)',
                    color: 'var(--rl-text-primary)',
                    border: '1px solid var(--rl-border-default)',
                  }}
                  className="w-full p-3 rounded-[10px] font-mono text-xs"
                />
              </div>
            )}

            {/* Navigation Footer */}
            <div
              style={{ borderTop: '1px solid var(--rl-divider)' }}
              className="pt-4 flex flex-wrap items-center justify-between gap-3"
            >
              <span className="font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                Keys 1–4 select • Alt+F flag • ←/→ navigate
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={quizState.currentIndex === 0}
                  iconLeft={<ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />}
                  onClick={() => setQuizIndex(quizState.currentIndex - 1)}
                >
                  Previous
                </Button>
                {quizState.currentIndex < INITIAL_QUIZ_QUESTIONS.length - 1 ? (
                  <Button
                    variant="primary"
                    size="sm"
                    iconRight={<ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />}
                    onClick={() => setQuizIndex(quizState.currentIndex + 1)}
                  >
                    Next Question
                  </Button>
                ) : (
                  <Button variant="primary" size="sm" onClick={() => setConfirmSubmitOpen(true)}>
                    Finish & Grade
                  </Button>
                )}
              </div>
            </div>
          </Card>

          {/* Confidence Rating */}
          <Card padding="md" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold">Self-Assessed Confidence on Q0{quizState.currentIndex + 1}</div>
              <div className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                Calibrates FSRS-4.5 spacing intervals after grading
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { level: 1, label: '1 • Uncertain' },
                  { level: 2, label: '2 • Moderate' },
                  { level: 3, label: '3 • High Certainty' },
                ] as const
              ).map((c) => (
                <button
                  key={c.level}
                  type="button"
                  aria-pressed={confidence === c.level}
                  onClick={() => setQuizConfidence(question.id, c.level)}
                  style={
                    confidence === c.level
                      ? { backgroundColor: 'var(--rl-on-device-bg)', color: 'var(--rl-on-device-fg)', border: '1px solid var(--rl-on-device-border)' }
                      : { backgroundColor: 'var(--rl-surface-low)', color: 'var(--rl-text-secondary)', border: '1px solid var(--rl-border-default)' }
                  }
                  className="px-2.5 py-1.5 rounded-[8px] text-xs font-medium cursor-pointer"
                >
                  {c.label}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Question Map & Grounding (4 cols) */}
        <aside className="lg:col-span-4 space-y-4">
          <Card padding="md" className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold">Question Map</h2>
              <span className="font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                {INITIAL_QUIZ_QUESTIONS.length} Total
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {INITIAL_QUIZ_QUESTIONS.map((q, idx) => {
                const isCurrent = idx === quizState.currentIndex;
                const isAnswered = Boolean(quizState.answers[q.id]);
                const flagged = quizState.flaggedIds.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    aria-label={`Jump to Question ${idx + 1}`}
                    onClick={() => setQuizIndex(idx)}
                    style={{
                      backgroundColor: isCurrent
                        ? 'var(--rl-primary)'
                        : isAnswered
                          ? 'var(--rl-on-device-bg)'
                          : 'var(--rl-surface-low)',
                      color: isCurrent
                        ? '#FFFFFF'
                        : isAnswered
                          ? 'var(--rl-on-device-fg)'
                          : 'var(--rl-text-secondary)',
                      border: `1px solid ${
                        flagged
                          ? 'var(--rl-warning-brand)'
                          : isCurrent
                            ? 'var(--rl-primary)'
                            : 'var(--rl-border-default)'
                      }`,
                    }}
                    className="h-9 rounded-[8px] font-mono text-xs font-bold cursor-pointer"
                  >
                    {idx + 1}
                    {flagged ? '⚑' : ''}
                  </button>
                );
              })}
            </div>
          </Card>

          <Card padding="md" className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">Local Session Integrity</span>
              <Lock className="w-3.5 h-3.5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
            </div>
            <p className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
              Theme switching preserves your active question index, selected options, flags, confidence ratings, and scratchpad notes.
            </p>
          </Card>
        </aside>
      </div>

      <Dialog
        open={confirmSubmitOpen}
        onClose={() => setConfirmSubmitOpen(false)}
        title="Submit Assessment?"
        subtitle={`${answeredCount} of ${questions.length} questions answered`}
        footer={
          <>
            <Button variant="secondary" autoFocus onClick={() => setConfirmSubmitOpen(false)}>
              Continue Reviewing
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                submitQuiz(id);
                setConfirmSubmitOpen(false);
                navigate(`/quiz/${id ?? 'q-04'}/results`);
              }}
            >
              Submit & View Report
            </Button>
          </>
        }
      >
        <p className="text-xs leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
          Submitting calculates your score across answered prompts and opens the Assessment Results & Misconception Diagnosis report (S13).
        </p>
      </Dialog>
    </div>
  );
}
