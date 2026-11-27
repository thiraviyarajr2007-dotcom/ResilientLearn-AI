import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shield } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { LaTeXBlock } from '../../components/ui/LaTeXBlock';

export function S24FocusModePage() {
  const navigate = useNavigate();
  const [preset, setPreset] = useState<'pomodoro' | 'deep' | 'flow'>('pomodoro');
  const [secondsLeft, setSecondsLeft] = useState(1118); // 18:38
  const [running, setRunning] = useState(false);
  const [notes, setNotes] = useState(
    '## Theorem: Projection Orthogonality\nLet MultiHead(Q,K,V) = Concat(head_1, ..., head_h) W^O'
  );

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Focus Study Mode: CS-408 Derivation Sprint
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
            Distraction-free sprint timer paired with a local Markdown scratchpad and grounded source anchor.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="on-device">
            <Shield className="w-3 h-3" aria-hidden="true" />
            Notifications Paused
          </Badge>
          <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard')}>
            Exit Focus Mode
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card padding="lg" className="lg:col-span-7 flex flex-col items-center text-center space-y-6">
          <div
            role="group"
            aria-label="Focus timer preset"
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
            className="inline-flex p-1 rounded-[10px] gap-1"
          >
            {(
              [
                { id: 'pomodoro', label: 'Pomodoro (25m)', secs: 1500 },
                { id: 'deep', label: 'Deep Sprint (50m)', secs: 3000 },
                { id: 'flow', label: 'Flow (90m)', secs: 5400 },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={preset === p.id}
                onClick={() => {
                  setPreset(p.id);
                  setSecondsLeft(p.secs);
                  setRunning(false);
                }}
                style={
                  preset === p.id
                    ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                    : { color: 'var(--rl-text-secondary)' }
                }
                className="px-3 py-1.5 rounded-[7px] text-xs font-medium cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="relative w-48 h-48 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="44" fill="none" stroke="var(--rl-surface-container)" strokeWidth="6" />
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="var(--rl-on-device-brand)"
                strokeWidth="6"
                strokeDasharray="276"
                strokeDashoffset="70"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
                Sprint Velocity
              </span>
              <span className="font-display text-4xl font-bold tabular-nums">
                {mins}:{secs}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button
              variant="primary"
              iconLeft={running ? <Pause className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
              onClick={() => setRunning((r) => !r)}
            >
              {running ? 'Pause Sprint' : 'Start Sprint'}
            </Button>
            <Button
              variant="secondary"
              iconLeft={<RotateCcw className="w-4 h-4" aria-hidden="true" />}
              onClick={() => {
                setRunning(false);
                setSecondsLeft(1500);
              }}
            >
              Reset 25:00
            </Button>
          </div>
        </Card>

        <div className="lg:col-span-5 space-y-4">
          <Card padding="md" className="space-y-3">
            <label htmlFor="focus-scratchpad" className="font-display text-sm font-semibold block">
              Real-Time Proof Scratchpad
            </label>
            <textarea
              id="focus-scratchpad"
              rows={6}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={{
                backgroundColor: 'var(--rl-input-surface)',
                color: 'var(--rl-text-primary)',
                border: '1px solid var(--rl-border-default)',
              }}
              className="w-full p-3 rounded-[10px] font-mono text-xs"
            />
          </Card>

          <Card padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-semibold">Grounded Reference Anchor</span>
              <Badge tone="on-device">Vaswani §3.2.2</Badge>
            </div>
            <LaTeXBlock math="d_k = d_v = d_{\mathrm{model}} / h = 64" />
          </Card>
        </div>
      </div>
    </div>
  );
}
