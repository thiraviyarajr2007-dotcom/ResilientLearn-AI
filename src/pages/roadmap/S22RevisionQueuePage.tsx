import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Clock, Play } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAppState } from '../../context/AppStateContext';

const QUEUE_ITEMS = [
  {
    id: 'rq-1',
    title: 'Softmax Temperature Scaling & Entropy Collapse Invariant',
    course: 'CS-408',
    tier: 'Urgent (<12h)',
    tone: 'error' as const,
    stability: '1.2d',
    retrievability: '48%',
  },
  {
    id: 'rq-2',
    title: 'Two-Phase Commit Timeout & Blocking Partition States',
    course: 'CS-452',
    tier: 'Urgent (<12h)',
    tone: 'error' as const,
    stability: '1.6d',
    retrievability: '53%',
  },
  {
    id: 'rq-3',
    title: 'Multi-Head Projection Dimensions (d_k, d_v Parameterization)',
    course: 'CS-408',
    tier: 'Due Today',
    tone: 'cloud' as const,
    stability: '4.2d',
    retrievability: '79%',
  },
  {
    id: 'rq-4',
    title: 'RoPE Rotary Positional Embedding Orthogonal Preservation',
    course: 'CS-408',
    tier: 'Due Today',
    tone: 'cloud' as const,
    stability: '5.1d',
    retrievability: '82%',
  },
  {
    id: 'rq-5',
    title: 'B-Tree Balancing Split & Merge Bound Derivations',
    course: 'CS-301',
    tier: 'Tomorrow',
    tone: 'on-device' as const,
    stability: '9.4d',
    retrievability: '91%',
  },
];

export function S22RevisionQueuePage() {
  const navigate = useNavigate();
  const { pushToast } = useAppState();
  const [filter, setFilter] = useState<'all' | 'urgent' | 'today'>('all');

  const items = QUEUE_ITEMS.filter((item) => {
    if (filter === 'urgent') return item.tone === 'error';
    if (filter === 'today') return item.tone === 'cloud';
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Smart Revision Queue
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
            Urgency-ranked FSRS-4.5 review queue highlighting imminent forgetting curve thresholds.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => pushToast({ title: 'Bulk reschedule simulated (v2.5)', variant: 'info' })}
          >
            Shift Non-Urgent +24h
          </Button>
          <Button
            variant="primary"
            size="sm"
            iconLeft={<Play className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => navigate('/flashcards')}
          >
            Start Spaced Sprint
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: `All Due (${QUEUE_ITEMS.length})` },
            { id: 'urgent', label: 'Critical Decay (2)' },
            { id: 'today', label: 'Standard Cadence (2)' },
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
        {items.map((item) => (
          <Card key={item.id} accent={item.tone} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                {item.tone === 'error' && (
                  <AlertTriangle className="w-4 h-4" style={{ color: 'var(--rl-error-fg)' }} aria-hidden="true" />
                )}
                <span className="text-sm font-semibold">{item.title}</span>
                <Badge tone={item.tone}>{item.tier}</Badge>
              </div>
              <div className="font-mono text-[11px] flex items-center gap-3" style={{ color: 'var(--rl-text-muted)' }}>
                <span>{item.course}</span>
                <span>Stability: {item.stability}</span>
                <span>Retrievability: {item.retrievability}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button variant="secondary" size="sm" iconLeft={<Clock className="w-3.5 h-3.5" aria-hidden="true" />} onClick={() => navigate('/flashcards')}>
                Review Now
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
