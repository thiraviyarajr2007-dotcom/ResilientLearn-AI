import { useState } from 'react';
import { Clock, Flag, ShieldCheck } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { LaTeXBlock } from '../../components/ui/LaTeXBlock';
import { useAppState } from '../../context/AppStateContext';

export function S21MockExamPage() {
  const { pushToast } = useAppState();
  const [selectedOpt, setSelectedOpt] = useState('b');
  const [latexDraft, setLatexDraft] = useState(
    '\\frac{\\partial S_i}{\\partial z_j} = S_i(\\delta_{ij} - S_j) \\implies \\lim_{d_k \\to \\infty} \\frac{\\partial S_i}{\\partial z_j} = 0'
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Mock Examination Simulation: CS-408 Final
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
            High-stakes timed examination stage with section progress, question matrix, and live LaTeX derivation pad.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Badge tone="error">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            01:18:36 Sample Timer
          </Badge>
          <Button
            variant="danger"
            size="sm"
            onClick={() => pushToast({ title: 'Mock exam submission planned for v2.5', variant: 'info' })}
          >
            Finish & Submit Exam
          </Button>
        </div>
      </div>

      {/* Sections Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card padding="sm" className="flex items-center justify-between">
          <span className="text-xs font-semibold">Section 1: Theoretical Foundations</span>
          <Badge tone="on-device">15 / 15</Badge>
        </Card>
        <Card accent="primary" padding="sm" className="flex items-center justify-between">
          <span className="text-xs font-semibold">Section 2: Proofs & Invariants</span>
          <Badge tone="primary">8 / 15 Active</Badge>
        </Card>
        <Card padding="sm" className="flex items-center justify-between">
          <span className="text-xs font-semibold">Section 3: System Design</span>
          <Badge tone="neutral">0 / 10</Badge>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Card padding="lg" className="lg:col-span-8 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Badge tone="primary">Q23 / 40</Badge>
              <Badge tone="neutral">Section 2 • Question 08</Badge>
            </div>
            <Button variant="secondary" size="sm" iconLeft={<Flag className="w-3.5 h-3.5" aria-hidden="true" />}>
              Flag for Review
            </Button>
          </div>

          <LaTeXBlock math="A = \mathrm{softmax}\!\left(\frac{QK^T}{\tau}\right)" />

          <p className="text-sm font-medium leading-relaxed">
            Step 1 of 2: Select the invariant describing the distribution of inner product logit components z_ij = q_i^T k_j prior to temperature scaling.
          </p>

          <div className="space-y-2">
            {[
              { id: 'a', label: 'A', text: 'E[z_ij] = 0 with standard deviation σ² · √d_k' },
              { id: 'b', label: 'B', text: 'E[z_ij] = 0 and Var(z_ij) = d_k · σ⁴, producing logit divergence when unscaled' },
              { id: 'c', label: 'C', text: 'z_ij follows χ²(d_k) with strictly positive mean d_k · σ' },
            ].map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={selectedOpt === o.id}
                onClick={() => setSelectedOpt(o.id)}
                style={{
                  backgroundColor: selectedOpt === o.id ? 'var(--rl-primary-subtle)' : 'var(--rl-surface-low)',
                  border: `1.5px solid ${selectedOpt === o.id ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                }}
                className="w-full p-3.5 rounded-[10px] text-left flex items-center gap-3 text-xs cursor-pointer"
              >
                <span className="font-mono font-bold">{o.label}</span>
                <span>{o.text}</span>
              </button>
            ))}
          </div>

          <div className="space-y-3 pt-2" style={{ borderTop: '1px solid var(--rl-border-default)' }}>
            <label htmlFor="exam-latex" className="text-xs font-semibold block">
              Step 2 of 2: Formal Derivation Scratchpad (Live KaTeX Preview)
            </label>
            <textarea
              id="exam-latex"
              rows={3}
              value={latexDraft}
              onChange={(e) => setLatexDraft(e.target.value)}
              style={{
                backgroundColor: 'var(--rl-input-surface)',
                color: 'var(--rl-text-primary)',
                border: '1px solid var(--rl-border-default)',
              }}
              className="w-full p-3 rounded-[10px] font-mono text-xs"
            />
            <LaTeXBlock math={latexDraft} caption="Live local KaTeX preview" />
          </div>
        </Card>

        <aside className="lg:col-span-4 space-y-4">
          <Card padding="md" className="space-y-3">
            <h2 className="font-display text-sm font-semibold">40-Item Question Matrix</h2>
            <div className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: 25 }, (_, i) => i + 1).map((n) => (
                <div
                  key={n}
                  style={{
                    backgroundColor:
                      n === 23
                        ? 'var(--rl-primary)'
                        : n < 23
                          ? 'var(--rl-on-device-bg)'
                          : 'var(--rl-surface-low)',
                    color:
                      n === 23
                        ? '#FFFFFF'
                        : n < 23
                          ? 'var(--rl-on-device-fg)'
                          : 'var(--rl-text-muted)',
                  }}
                  className="h-8 rounded-[6px] font-mono text-[11px] font-semibold flex items-center justify-center"
                >
                  {String(n).padStart(2, '0')}
                </div>
              ))}
            </div>
          </Card>

          <Card padding="md" className="space-y-2 text-xs">
            <div className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
              Integrity & Rigor Protocol (v2.5)
            </div>
            <p style={{ color: 'var(--rl-text-secondary)' }}>
              In mock exam mode, Socratic hints and external lookups are suspended until submission.
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
