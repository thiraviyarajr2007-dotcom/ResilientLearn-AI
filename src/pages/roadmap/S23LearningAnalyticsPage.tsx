import { useState } from 'react';
import { BarChart3, Download, ShieldCheck } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAppState } from '../../context/AppStateContext';
import { KNOWLEDGE_NODES, SUBJECTS_DATA } from '../../data/mockData';

export function S23LearningAnalyticsPage() {
  const { pushToast } = useAppState();
  const [windowRange, setWindowRange] = useState<'7d' | '30d' | 'all'>('30d');

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Learning Analytics: Progress & Mastery Telemetry
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
            Diagnostic telemetry computed from completed drills, flashcard recalls, and grounded proofs. All data shown is illustrative.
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Subject Mastery Comparison */}
        <Card padding="lg" className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Cross-Subject Mastery Comparison (Sample)</h2>
            <BarChart3 className="w-4 h-4" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
          </div>
          <div className="space-y-4">
            {SUBJECTS_DATA.map((s) => (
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
                    style={{
                      width: `${s.masteryPercent}%`,
                      backgroundColor:
                        s.accentVariant === 'on-device'
                          ? 'var(--rl-on-device-brand)'
                          : s.accentVariant === 'cloud'
                            ? 'var(--rl-cloud-brand)'
                            : 'var(--rl-primary)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Time Allocation */}
        <Card padding="lg" className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Study Time Allocation</h2>
            <Badge tone="on-device">48.5h Sample</Badge>
          </div>
          <div className="space-y-2.5 text-xs">
            {[
              { label: 'Active Recall & Flashcards', pct: 38, hrs: '18.4h', color: 'var(--rl-primary)' },
              { label: 'Socratic Guided Proofs', pct: 32, hrs: '15.5h', color: 'var(--rl-on-device-brand)' },
              { label: 'Document Reading & Synthesis', pct: 18, hrs: '8.7h', color: 'var(--rl-cloud-brand)' },
              { label: 'Mock Quizzes & Diagnostics', pct: 12, hrs: '5.9h', color: 'var(--rl-warning-brand)' },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-2 p-2.5 rounded-[8px]" style={{ backgroundColor: 'var(--rl-surface-low)' }}>
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: row.color }} />
                  <span>{row.label}</span>
                </span>
                <span className="font-mono font-semibold">
                  {row.pct}% ({row.hrs})
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Granular Concept Matrix */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-display text-base font-semibold">Granular Concept Mastery Matrix</h2>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px]" style={{ color: 'var(--rl-on-device-fg)' }}>
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Zero Speculative Metrics
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--rl-border-default)', color: 'var(--rl-text-muted)' }} className="font-mono text-[10px] uppercase">
                <th className="py-2 pr-3">Concept</th>
                <th className="py-2 px-3">Cluster</th>
                <th className="py-2 px-3">Evidence</th>
                <th className="py-2 pl-3 text-right">Mastery</th>
              </tr>
            </thead>
            <tbody>
              {KNOWLEDGE_NODES.map((n) => (
                <tr key={n.id} style={{ borderBottom: '1px solid var(--rl-divider)' }}>
                  <td className="py-2.5 pr-3 font-semibold">{n.title}</td>
                  <td className="py-2.5 px-3" style={{ color: 'var(--rl-text-secondary)' }}>{n.cluster}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px]">
                    {n.quizzesTaken} quizzes • {n.cardsSolved} cards
                  </td>
                  <td className="py-2.5 pl-3 text-right font-mono font-semibold">{n.mastery}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
