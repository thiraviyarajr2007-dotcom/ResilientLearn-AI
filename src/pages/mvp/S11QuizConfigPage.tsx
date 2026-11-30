import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  Cpu,
  Play,
  Sliders,
  Square,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { useAppState } from '../../context/AppStateContext';

export function S11QuizConfigPage() {
  const navigate = useNavigate();
  const {
    sources,
    selectedSourceIds,
    toggleSourceSelection,
    executionMode,
    setExecutionMode,
    startGeneratedQuiz,
    subjectsById,
    activeSubjectId,
  } = useAppState();
  const [questionCount, setQuestionCount] = useState<5 | 10 | 15 | 25>(10);
  const [depth, setDepth] = useState<'Foundational' | 'Rigorous / Graduate' | 'Frontier / Research'>(
    'Rigorous / Graduate'
  );
  const [adaptiveDifficulty, setAdaptiveDifficulty] = useState(true);
  const [mode, setMode] = useState<'practice' | 'exam'>('practice');
  const [timeLimit, setTimeLimit] = useState<'none' | '15m' | '30m'>('15m');

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <ExecutionBadge mode="on-device" label="Source-Grounded Quiz Configurator" />
            <Badge tone="neutral">Practice & Exam Modes</Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Adaptive Assessment Synthesizer
          </h1>
          <p className="text-sm max-w-2xl" style={{ color: 'var(--rl-text-secondary)' }}>
            Select grounding sources, target weak Knowledge DNA concepts, and configure rigor and timing parameters.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Configurator (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* 1. Grounding Sources */}
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="font-display text-base font-semibold">1. Grounding Sources</h2>
                <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                  Bind question generation strictly to indexed local sources.
                </p>
              </div>
              <Badge tone="primary">{selectedSourceIds.length} Selected</Badge>
            </div>
            {sources.length === 0 ? (
              <div
                style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                className="p-4 rounded-[12px] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                  No study materials imported yet. Import a PDF, Markdown file, or note to generate grounded questions.
                </div>
                <Button variant="primary" size="sm" onClick={() => navigate('/import')}>
                  Import Material
                </Button>
              </div>
            ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sources.slice(0, 6).map((src) => {
                const checked = selectedSourceIds.includes(src.id);
                return (
                  <button
                    key={src.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggleSourceSelection(src.id)}
                    style={{
                      backgroundColor: checked ? 'var(--rl-primary-subtle)' : 'var(--rl-surface-low)',
                      border: `1px solid ${checked ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                    }}
                    className="p-3.5 rounded-[12px] text-left flex items-start gap-2.5 cursor-pointer"
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
                    ) : (
                      <Square className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-text-muted)' }} aria-hidden="true" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{src.title}</div>
                      <div className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--rl-text-muted)' }}>
                        {src.chunksCount} chunks • {src.subjectCode}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            )}
          </Card>

          {/* 2. Parameters & Rigor */}
          <Card padding="lg" className="space-y-5">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
              <h2 className="font-display text-base font-semibold">3. Synthesis Parameters & Rigor</h2>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium">Question Count</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {([5, 10, 15, 25] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    aria-pressed={questionCount === cnt}
                    onClick={() => setQuestionCount(cnt)}
                    style={
                      questionCount === cnt
                        ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                        : {
                            backgroundColor: 'var(--rl-surface-low)',
                            color: 'var(--rl-text-secondary)',
                            border: '1px solid var(--rl-border-default)',
                          }
                    }
                    className="py-2 px-3 rounded-[8px] text-xs font-semibold cursor-pointer"
                  >
                    {cnt} Questions
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-xs font-medium">Target Academic Depth</div>
                <div className="flex flex-wrap gap-1.5">
                  {(['Foundational', 'Rigorous / Graduate', 'Frontier / Research'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={depth === d}
                      onClick={() => setDepth(d)}
                      style={
                        depth === d
                          ? { backgroundColor: 'var(--rl-primary-subtle)', color: 'var(--rl-primary-subtle-fg)', border: '1px solid var(--rl-primary)' }
                          : { backgroundColor: 'var(--rl-surface-low)', color: 'var(--rl-text-secondary)', border: '1px solid var(--rl-border-default)' }
                      }
                      className="px-2.5 py-1.5 rounded-[7px] text-xs font-medium cursor-pointer"
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium">Time Allocation</div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'none', label: 'No Timer' },
                      { id: '15m', label: '15 Mins' },
                      { id: '30m', label: '30 Mins' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={timeLimit === t.id}
                      onClick={() => setTimeLimit(t.id)}
                      style={
                        timeLimit === t.id
                          ? { backgroundColor: 'var(--rl-primary-subtle)', color: 'var(--rl-primary-subtle-fg)', border: '1px solid var(--rl-primary)' }
                          : { backgroundColor: 'var(--rl-surface-low)', color: 'var(--rl-text-secondary)', border: '1px solid var(--rl-border-default)' }
                      }
                      className="px-3 py-1.5 rounded-[7px] text-xs font-medium cursor-pointer"
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={mode === 'practice'}
                onClick={() => setMode('practice')}
                style={{
                  backgroundColor: mode === 'practice' ? 'var(--rl-primary-subtle)' : 'var(--rl-surface-low)',
                  border: `1px solid ${mode === 'practice' ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                }}
                className="p-3.5 rounded-[12px] text-left cursor-pointer"
              >
                <div className="text-xs font-semibold">Practice Mode (Recommended)</div>
                <p className="text-[11px] mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                  Instant Socratic hints, source citation links, and confidence calibration.
                </p>
              </button>
              <button
                type="button"
                aria-pressed={mode === 'exam'}
                onClick={() => setMode('exam')}
                style={{
                  backgroundColor: mode === 'exam' ? 'var(--rl-primary-subtle)' : 'var(--rl-surface-low)',
                  border: `1px solid ${mode === 'exam' ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                }}
                className="p-3.5 rounded-[12px] text-left cursor-pointer"
              >
                <div className="text-xs font-semibold">Exam-Style Simulation</div>
                <p className="text-[11px] mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                  Timed conditions with deferred feedback until submission.
                </p>
              </button>
            </div>

            <label className="flex items-center justify-between p-3 rounded-[10px] cursor-pointer" style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}>
              <div>
                <div className="text-xs font-semibold">Dynamic Adaptive Difficulty</div>
                <div className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                  Adjust subsequent question rigor based on answer confidence
                </div>
              </div>
              <input
                type="checkbox"
                checked={adaptiveDifficulty}
                onChange={(e) => setAdaptiveDifficulty(e.target.checked)}
                className="w-4 h-4 accent-[#635BFF]"
              />
            </label>
          </Card>

          {/* 4. Inference Pipeline */}
          <Card padding="lg" className="space-y-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
              <h2 className="font-display text-base font-semibold">4. Inference Mode & Pipeline</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(
                [
                  { id: 'local-only', title: 'On-Device AI Only', desc: 'Zero network calls; runs inside browser sandbox.' },
                  { id: 'auto', title: 'Auto-Adaptive Hybrid', desc: 'Local generation by default; opt-in cloud for symbolic proofs.' },
                  { id: 'cloud', title: 'Cloud Frontier', desc: 'Remote cross-document synthesis when explicitly authorized.' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={executionMode === p.id}
                  onClick={() => setExecutionMode(p.id)}
                  style={{
                    backgroundColor: executionMode === p.id ? 'var(--rl-on-device-bg)' : 'var(--rl-surface-low)',
                    border: `1px solid ${executionMode === p.id ? 'var(--rl-on-device-border)' : 'var(--rl-border-default)'}`,
                  }}
                  className="p-3.5 rounded-[12px] text-left cursor-pointer"
                >
                  <div className="text-xs font-semibold">{p.title}</div>
                  <p className="text-[11px] mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                    {p.desc}
                  </p>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Blueprint Sticky Summary (4 cols) */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
          <Card padding="lg" className="space-y-4">
            <h2 className="font-display text-base font-semibold">Assessment Blueprint</h2>
            <div className="grid grid-cols-2 gap-3">
              <div style={{ backgroundColor: 'var(--rl-surface-low)' }} className="p-3 rounded-[10px]">
                <div className="text-[10px] uppercase" style={{ color: 'var(--rl-text-muted)' }}>Prompt Count</div>
                <div className="font-display text-lg font-bold">{questionCount} Qs</div>
              </div>
              <div style={{ backgroundColor: 'var(--rl-surface-low)' }} className="p-3 rounded-[10px]">
                <div className="text-[10px] uppercase" style={{ color: 'var(--rl-text-muted)' }}>Rigor Tier</div>
                <div className="font-display text-sm font-bold truncate mt-1">{depth.split(' ')[0]}</div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="font-semibold">Grounding Summary</div>
              <div
                style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                className="p-3 rounded-[10px]"
              >
                <p style={{ color: 'var(--rl-text-secondary)' }}>
                  {selectedSourceIds.length > 0
                    ? `Questions will be synthesized from ${selectedSourceIds.length} selected source(s) in your library.`
                    : 'Select at least one study material to generate a source-grounded quiz.'}
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              disabled={selectedSourceIds.length === 0}
              iconLeft={<Play className="w-4 h-4" aria-hidden="true" />}
              onClick={() => {
                const subject = subjectsById.get(activeSubjectId);
                const durationSec = timeLimit === 'none' ? 3600 : timeLimit === '30m' ? 1800 : 900;
                const session = startGeneratedQuiz({
                  title: `${subject?.code ?? 'Study'} Adaptive Quiz (${questionCount} Qs)`,
                  difficulty: depth,
                  questionCount,
                  durationSec,
                });
                if (session.questions.length === 0) return;
                navigate(`/quiz/${session.id}`);
              }}
            >
              Generate & Start Quiz
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  );
}
