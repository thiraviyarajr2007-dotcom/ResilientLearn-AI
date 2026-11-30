import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Cpu,
  Layers,
  Plus,
  RotateCw,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { MOTION_EASINGS } from '../../styles/motion';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { LaTeXBlock } from '../../components/ui/LaTeXBlock';
import { useAppState } from '../../context/AppStateContext';

export function S14FlashcardWorkspacePage() {
  const {
    flashcardState,
    flashcards,
    flashcardSchedule,
    selectedSourceIds,
    synthesizeFlashcardsFromSources,
    addManualFlashcard,
    deleteFlashcard,
    flipFlashcard,
    rateFlashcard,
    toggleFlashcardShuffle,
    reducedMotion,
    setReducedMotion,
    pushToast,
  } = useAppState();

  const [manualTopic, setManualTopic] = useState('');
  const [manualQ, setManualQ] = useState('');
  const [manualA, setManualA] = useState('');

  const sessionComplete = flashcards.length > 0 && flashcardState.currentIndex >= flashcards.length;
  const card = flashcards[Math.min(flashcardState.currentIndex, Math.max(0, flashcards.length - 1))];
  const schedule = card ? flashcardSchedule[card.id] : undefined;
  const displayStability = schedule ? schedule.stabilityDays.toFixed(1) : String(card?.stabilityDays ?? 1);
  const displayDue = schedule ? new Date(schedule.dueAt).toLocaleDateString() : 'Due now';

  // Keyboard shortcuts: Space flips, 1-4 rates card
  useEffect(() => {
    if (!card || sessionComplete) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'BUTTON') return;
      if (e.code === 'Space') {
        e.preventDefault();
        flipFlashcard();
      } else if (e.key >= '1' && e.key <= '4') {
        rateFlashcard(card.id, Number(e.key) as 1 | 2 | 3 | 4);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [card, sessionComplete, flipFlashcard, rateFlashcard]);

  const ratedCount = Object.keys(flashcardState.ratings).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <ExecutionBadge mode="on-device" label="FSRS-4.5 Offline Deck" />
            <Badge tone="neutral">Space: Flip • 1–4: Rate</Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Active Recall & Flashcard Studio
          </h1>
          <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
            {flashcards.length === 0
              ? '0 cards in deck'
              : `${card?.deckId ?? 'Active Recall Deck'} • Card ${flashcardState.currentIndex + 1} of ${flashcards.length}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<Shuffle className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={toggleFlashcardShuffle}
          >
            Shuffle: {flashcardState.shuffled ? 'On' : 'Off'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setReducedMotion(!reducedMotion)}
          >
            Reduced Motion: {reducedMotion ? 'On' : 'Off'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Flashcard Stage (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {flashcards.length === 0 ? (
            <EmptyState
              icon={<Layers className="w-5 h-5" aria-hidden="true" />}
              title="No flashcards yet"
              description="Synthesize active recall cards from your imported study materials or add a card manually using the panel on the right."
            />
          ) : sessionComplete ? (
            <Card padding="lg" className="space-y-4 text-center py-10">
              <CheckCircle2 className="w-8 h-8 mx-auto" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
              <h2 className="font-display text-xl font-bold">Deck Review Complete</h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
                Reviewed {ratedCount} card(s) in this session across {flashcards.length} total cards.
              </p>
              <div className="flex justify-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    rateFlashcard(flashcards[0].id, 3);
                  }}
                >
                  Restart Deck
                </Button>
              </div>
            </Card>
          ) : (
            <div className="perspective-1200">
            <button
              type="button"
              onClick={flipFlashcard}
              aria-label={flashcardState.isFlipped ? 'Flip to question front' : 'Reveal flashcard answer'}
              className="w-full text-left cursor-pointer focus-visible:outline-2 active:scale-[0.99] transition-transform duration-100"
            >
              <motion.div
                key={`${card.id}-${flashcardState.isFlipped ? 'back' : 'front'}`}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, rotateX: 8, scale: 0.99 }}
                animate={{ opacity: 1, rotateX: 0, scale: 1 }}
                transition={
                  reducedMotion
                    ? { duration: 0.14 }
                    : MOTION_EASINGS.springSnappy
                }
              >
              <Card
                padding="lg"
                className="min-h-[340px] flex flex-col justify-between gap-5"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {card.tags.map((t: string) => (
                      <Badge key={t} tone="primary">
                        #{t}
                      </Badge>
                    ))}
                  </div>
                  <Badge tone={flashcardState.isFlipped ? 'on-device' : 'neutral'}>
                    {flashcardState.isFlipped ? 'Answer & Invariant' : 'Active Recall Prompt'}
                  </Badge>
                </div>

                {!flashcardState.isFlipped ? (
                  <div className="space-y-4 py-2">
                    <h2 className="font-display text-lg sm:text-xl font-bold leading-snug">
                      {card.question}
                    </h2>
                    {card.formula && <LaTeXBlock math={card.formula} />}
                    <div
                      style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                      className="p-3 rounded-[10px] text-xs"
                    >
                      <span className="font-semibold" style={{ color: 'var(--rl-primary-subtle-fg)' }}>Hint: </span>
                      <span style={{ color: 'var(--rl-text-secondary)' }}>{card.hint}</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 py-2">
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--rl-text-primary)' }}>
                      {card.answer}
                    </p>
                    <div
                      style={{ backgroundColor: 'var(--rl-on-device-bg)', border: '1px solid var(--rl-on-device-border)' }}
                      className="p-3.5 rounded-[10px] font-mono text-xs"
                    >
                      <span className="font-semibold" style={{ color: 'var(--rl-on-device-fg)' }}>Key Invariant: </span>
                      <span>{card.keyInvariant}</span>
                    </div>
                  </div>
                )}

                <div
                  style={{ borderTop: '1px solid var(--rl-divider)' }}
                  className="pt-3 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px]" style={{ color: 'var(--rl-on-device-fg)' }}>
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Source: {card.sourceCitation}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: 'var(--rl-primary-subtle-fg)' }}>
                    <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                    {flashcardState.isFlipped ? 'Click or Space for Front' : 'Click or Space to Reveal'}
                  </span>
                </div>
              </Card>
              </motion.div>
            </button>
          </div>
          )}

          {/* FSRS-4.5 Rating Controls */}
          {!sessionComplete && card && (
          <Card padding="md" className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
              <span className="font-semibold uppercase tracking-wider text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                Smart Review Scheduling (FSRS-4.5)
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px]" style={{ color: 'var(--rl-on-device-fg)' }}>
                  Stability: {displayStability}d • Next: {displayDue}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Delete flashcard"
                  iconLeft={<Trash2 className="w-3.5 h-3.5" aria-hidden="true" />}
                  onClick={() => {
                    deleteFlashcard(card.id);
                    pushToast({ title: 'Flashcard removed', variant: 'info' });
                  }}
                >
                  Delete
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(
                [
                  { rating: 1, title: '1 • Again', interval: '< 1 min', desc: 'Reset interval', tone: 'error' as const },
                  { rating: 2, title: '2 • Hard', interval: '12 hours', desc: 'High effort', tone: 'warning' as const },
                  { rating: 3, title: '3 • Good', interval: '3 days', desc: 'Optimal recall', tone: 'primary' as const },
                  { rating: 4, title: '4 • Easy', interval: '7 days', desc: 'Effortless', tone: 'on-device' as const },
                ] as const
              ).map((r) => (
                <button
                  key={r.rating}
                  type="button"
                  onClick={() => {
                    rateFlashcard(card.id, r.rating);
                    pushToast({
                      title: `Card rated: ${r.title}`,
                      description: `Next review target: ${r.interval}`,
                      variant: 'info',
                    });
                  }}
                  style={{
                    backgroundColor: `var(--rl-${r.tone === 'primary' ? 'primary-subtle' : `${r.tone}-bg`})`,
                    border: `1px solid var(--rl-${r.tone === 'primary' ? 'primary-border' : `${r.tone}-border`})`,
                  }}
                  className="p-3 rounded-[10px] text-center hover:brightness-105 cursor-pointer space-y-0.5"
                >
                  <div className="text-xs font-bold">{r.title}</div>
                  <div className="font-mono text-[11px] font-semibold">{r.interval}</div>
                  <div className="text-[10px]" style={{ color: 'var(--rl-text-secondary)' }}>
                    {r.desc}
                  </div>
                </button>
              ))}
            </div>
          </Card>
          )}
        </div>

        {/* Right Analytics & Card Synthesizer (4 cols) */}
        <aside className="lg:col-span-4 space-y-4">
          <Card padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold">Session Progress</h2>
              <Badge tone="on-device">{ratedCount} Rated</Badge>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div style={{ backgroundColor: 'var(--rl-surface-low)' }} className="p-3 rounded-[10px]">
                <div className="text-[10px] uppercase" style={{ color: 'var(--rl-text-muted)' }}>Target Retention</div>
                <div className="font-display text-lg font-bold">90.0%</div>
              </div>
              <div style={{ backgroundColor: 'var(--rl-surface-low)' }} className="p-3 rounded-[10px]">
                <div className="text-[10px] uppercase" style={{ color: 'var(--rl-text-muted)' }}>Deck Size</div>
                <div className="font-display text-lg font-bold">{flashcards.length} Cards</div>
              </div>
            </div>
          </Card>

          <Card padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-display text-sm font-semibold">
                <Sparkles className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                Source Card Synthesizer
              </span>
              <Badge tone="on-device">Extractive</Badge>
            </div>
            <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
              Extract source-grounded active recall pairs from your currently selected library sources.
            </p>
            <Button
              variant="primary"
              size="sm"
              className="w-full"
              iconLeft={<Cpu className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => {
                void synthesizeFlashcardsFromSources(selectedSourceIds).then((res) => {
                  pushToast({
                    title: res.ok ? `Added ${res.count} flashcards` : 'No new cards synthesized',
                    description: res.message,
                    variant: res.ok ? 'success' : 'info',
                  });
                });
              }}
            >
              Synthesize Cards from Sources
            </Button>
          </Card>

          <Card padding="md" className="space-y-2.5">
            <div className="flex items-center gap-1.5 font-display text-sm font-semibold">
              <Plus className="w-4 h-4" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
              Create Manual Card
            </div>
            <input
              type="text"
              aria-label="Card deck or topic"
              value={manualTopic}
              onChange={(e) => setManualTopic(e.target.value)}
              placeholder="Topic / Deck (e.g. Data Structures)"
              style={{ backgroundColor: 'var(--rl-input-surface)', border: '1px solid var(--rl-border-default)', color: 'var(--rl-text-primary)' }}
              className="w-full px-2.5 py-1.5 rounded-[8px] text-xs"
            />
            <input
              type="text"
              aria-label="Flashcard question"
              value={manualQ}
              onChange={(e) => setManualQ(e.target.value)}
              placeholder="Front question..."
              style={{ backgroundColor: 'var(--rl-input-surface)', border: '1px solid var(--rl-border-default)', color: 'var(--rl-text-primary)' }}
              className="w-full px-2.5 py-1.5 rounded-[8px] text-xs"
            />
            <textarea
              rows={2}
              aria-label="Flashcard answer"
              value={manualA}
              onChange={(e) => setManualA(e.target.value)}
              placeholder="Back answer / invariant..."
              style={{ backgroundColor: 'var(--rl-input-surface)', border: '1px solid var(--rl-border-default)', color: 'var(--rl-text-primary)' }}
              className="w-full px-2.5 py-1.5 rounded-[8px] text-xs"
            />
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => {
                if (!manualQ.trim() || !manualA.trim()) {
                  pushToast({ title: 'Enter both question and answer', variant: 'warning' });
                  return;
                }
                addManualFlashcard({ topic: manualTopic, question: manualQ, answer: manualA });
                setManualQ('');
                setManualA('');
                pushToast({ title: 'Manual flashcard added', variant: 'success' });
              }}
            >
              Add Flashcard
            </Button>
          </Card>

          <Card padding="md" className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--rl-text-secondary)' }}>
              <Layers className="w-4 h-4" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
              Theme switch preserves deck position
            </span>
          </Card>
        </aside>
      </div>
    </div>
  );
}
