import { useState } from 'react';
import { BarChart3, Download, ShieldCheck } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { useAppState } from '../../context/AppStateContext';

export function S23LearningAnalyticsPage() {
  const { subjects, sources, quizAttempts, flashcardState, pushToast } = useAppState();
  const [windowRange, setWindowRange] = useState<'7d' | '30d' | 'all'>('30d');
  const reviewedCards = Object.keys(flashcardState.ratings).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Learning Analytics: Progress & Mastery Telemetry
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
            Computed strictly from your completed quizzes, flashcard reviews, and subjects.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: '7d', label: 'Last 7 Days' },
              { id: '30d', label: 'Last 30 Days' },
              { id: 'all', label: 'All Time' },
            ] as const
          ).map((w) => (
            <button
              key={w.id}
              type="button"
              aria-pressed={windowRange === w.id}
              onClick={() => setWindowRange(w.id)}
              style={
                windowRange === w.id
                  ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                  : {
                      backgroundColor: 'var(--rl-surface)',
                      color: 'var(--rl-text-secondary)',
                      border: '1px solid var(--rl-border-default)',
                    }
              }
              className="px-3 py-1.5 rounded-[8px] text-xs font-medium cursor-pointer"
            >
              {w.label}
            </button>
          ))}
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<Download className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => pushToast({ title: 'Analytics export planned for v2.5', variant: 'info' })}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {subjects.length === 0 && quizAttempts.length === 0 && reviewedCards === 0 ? (
        <EmptyState
          icon={<BarChart3 className="w-5 h-5" aria-hidden="true" />}
          title="No analytics recorded yet"
          description="Import study materials, create subjects, or complete quizzes and flashcards to populate your learning analytics."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card padding="lg" className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold">Subject Mastery Comparison</h2>
              <BarChart3 className="w-4 h-4" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
            </div>
            {subjects.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                No subjects created yet.
              </p>
            ) : (
              <div className="space-y-4">
                {subjects.map((s) => (
                  <div key={s.id} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold">
                        {s.code} • {s.title}
                      </span>
                      <span className="font-mono font-semibold">{s.masteryPercent}%</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--rl-surface-container)' }}>
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${s.masteryPercent}%`, backgroundColor: 'var(--rl-primary)' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card padding="lg" className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold">Session Activity Summary</h2>
              <Badge tone="on-device">
                <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                Real Data Only
              </Badge>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-[8px]" style={{ backgroundColor: 'var(--rl-surface-low)' }}>
                <span>Imported Sources</span>
                <span className="font-mono font-semibold">{sources.length}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-[8px]" style={{ backgroundColor: 'var(--rl-surface-low)' }}>
                <span>Quizzes Completed</span>
                <span className="font-mono font-semibold">{quizAttempts.length}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-[8px]" style={{ backgroundColor: 'var(--rl-surface-low)' }}>
                <span>Flashcards Rated</span>
                <span className="font-mono font-semibold">{reviewedCards}</span>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
