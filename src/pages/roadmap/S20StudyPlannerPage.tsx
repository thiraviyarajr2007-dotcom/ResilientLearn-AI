import { useState } from 'react';
import { Calendar, CheckCircle2, RefreshCw } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAppState } from '../../context/AppStateContext';

const WEEKLY_SLOTS = [
  { day: 'Mon', hours: 2.5, focus: 'CS-452 Raft Proofs • FSRS Recall' },
  { day: 'Tue', hours: 2.0, focus: 'Mock Exam Simulation • Softmax' },
  { day: 'Wed', hours: 3.0, focus: 'Paxos Quorum Drills • Decay Sprint' },
  { day: 'Thu', hours: 1.5, focus: 'Partition Edge Cases • Maintenance' },
  { day: 'Fri', hours: 2.0, focus: 'Attention Lab • Low-Load Terms' },
  { day: 'Sat', hours: 4.0, focus: 'Full Midterm Simulation & Review' },
  { day: 'Sun', hours: 0.5, focus: 'Consolidation Rest Window' },
];

export function S20StudyPlannerPage() {
  const { pushToast } = useAppState();
  const [accepted, setAccepted] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Adaptive Study Planner
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
            Constraint-based weekly planner balancing exam deadlines, FSRS decay spikes, and cognitive bandwidth.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<Calendar className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => pushToast({ title: 'iCal export planned for v2.5', variant: 'info' })}
          >
            Sync to iCal (.ics)
          </Button>
          <Button
            variant="primary"
            size="sm"
            iconLeft={<RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => pushToast({ title: 'Schedule solver connects in v2.5', variant: 'info' })}
          >
            Recalibrate Schedule
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card padding="lg" className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Weekly Study Bandwidth</h2>
            <Badge tone="on-device">15.5 hrs Sample</Badge>
          </div>
          <div className="h-32 flex items-end justify-between gap-2 pt-3">
            {WEEKLY_SLOTS.map((s) => (
              <div key={s.day} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <span className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                  {s.hours}h
                </span>
                <div
                  className="w-full rounded-t-[6px]"
                  style={{
                    height: `${Math.max(12, Math.round((s.hours / 4) * 80))}%`,
                    backgroundColor: s.hours >= 3 ? 'var(--rl-on-device-brand)' : 'var(--rl-primary)',
                  }}
                />
                <span className="font-mono text-[11px]">{s.day}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card padding="lg" className="lg:col-span-7 space-y-3">
          <h2 className="font-display text-base font-semibold">Target Exam Horizons (Sample)</h2>
          <div className="space-y-2.5">
            {[
              { course: 'CS-452 Distributed Systems Midterm', priority: 'Critical', meta: '8 days left • Target: 85%', tone: 'error' as const },
              { course: 'CS-408 Artificial Intelligence Final', priority: 'High', meta: '24 days left • Target: 90%', tone: 'warning' as const },
              { course: 'CS-301 Algorithms Lab Defense', priority: 'Moderate', meta: '15 days left • Target: Pass', tone: 'on-device' as const },
            ].map((ex) => (
              <div
                key={ex.course}
                style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                className="p-3.5 rounded-[12px] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-semibold">{ex.course}</div>
                  <div className="font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                    {ex.meta}
                  </div>
                </div>
                <Badge tone={ex.tone}>{ex.priority}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* 7-Day Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        {WEEKLY_SLOTS.map((s) => (
          <Card key={s.day} padding="sm" className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-bold">{s.day}</span>
              <Badge tone="neutral">{s.hours}h</Badge>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
              {s.focus}
            </p>
          </Card>
        ))}
      </div>

      {/* Adaptive Rebalancing Proposal */}
      <Card accent="warning" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="font-mono text-[10px] font-bold uppercase" style={{ color: 'var(--rl-warning-fg)' }}>
            Adaptive Rebalancing Proposal
          </div>
          <div className="text-xs font-semibold">
            Shift 45 mins on Wednesday to Softmax Temperature Scaling due to 48% retention alert
          </div>
        </div>
        {accepted ? (
          <Badge tone="on-device">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            Proposal Accepted (Preview)
          </Badge>
        ) : (
          <Button variant="primary" size="sm" onClick={() => setAccepted(true)}>
            Accept Adjustment
          </Button>
        )}
      </Card>
    </div>
  );
}
