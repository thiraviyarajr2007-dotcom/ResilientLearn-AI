import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  RefreshCw,
  Save,
  Search,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { LaTeXBlock } from '../../components/ui/LaTeXBlock';
import { SourceCitationChip } from '../../components/ui/SourceCitationChip';
import { useAppState } from '../../context/AppStateContext';
import { INITIAL_TUTOR_MESSAGES } from '../../data/mockData';
import { ROUTES } from '../../routes/registry';

export function S09SummarizerPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const { sourcesById, activeLibrarySourceId, pushToast } = useAppState();
  const [page, setPage] = useState(3);
  const [zoom, setZoom] = useState(100);
  const [synthTab, setSynthTab] = useState<'summary' | 'concepts' | 'exam' | 'code' | 'questions'>('summary');
  const [findQuery, setFindQuery] = useState('scaled dot-product');

  const targetId = id ?? activeLibrarySourceId;
  const source = sourcesById.get(targetId);

  if (!source) {
    return (
      <ErrorState
        title="Source Document Not Found"
        description={`No document in your library matches "${targetId}". Return to the library to select a valid source.`}
        action={
          <Button variant="primary" onClick={() => navigate(ROUTES.library)}>
            Return to Library
          </Button>
        }
      />
    );
  }

  const sampleCitations = INITIAL_TUTOR_MESSAGES[1].citations ?? [];

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <ExecutionBadge mode="on-device" label="On-Device Synthesis Layout" />
            <Badge tone="neutral">
              {source.pagesOrDuration} • {source.chunksCount} Vector Chunks
            </Badge>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
            {source.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<Save className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => pushToast({ title: 'Saved to CS-408 Subject Workspace', variant: 'success' })}
          >
            Save to Subject
          </Button>
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<Copy className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => pushToast({ title: 'Markdown summary copied', variant: 'info' })}
          >
            Copy MD
          </Button>
          <Button
            variant="primary"
            size="sm"
            iconLeft={<Download className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => navigate('/tutor')}
          >
            Ask Tutor
          </Button>
        </div>
      </div>

      {/* Split-Pane Reader + Synthesis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Document Reader */}
        <Card padding="none" className="lg:col-span-6 overflow-hidden">
          <div
            style={{
              backgroundColor: 'var(--rl-surface-low)',
              borderBottom: '1px solid var(--rl-border-default)',
            }}
            className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous page"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                style={{ border: '1px solid var(--rl-border-default)' }}
                className="p-1 rounded-[6px] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="font-mono text-xs">Page {page} of 12</span>
              <button
                type="button"
                aria-label="Next page"
                onClick={() => setPage((p) => Math.min(12, p + 1))}
                style={{ border: '1px solid var(--rl-border-default)' }}
                className="p-1 rounded-[6px] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setZoom((z) => Math.max(85, z - 5))}
                style={{ border: '1px solid var(--rl-border-default)' }}
                className="p-1 rounded-[6px] cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span className="font-mono text-xs w-11 text-center">{zoom}%</span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setZoom((z) => Math.min(125, z + 5))}
                style={{ border: '1px solid var(--rl-border-default)' }}
                className="p-1 rounded-[6px] cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            style={{ borderBottom: '1px solid var(--rl-border-default)' }}
            className="px-4 py-2 flex items-center gap-2"
          >
            <Search className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--rl-text-muted)' }} aria-hidden="true" />
            <input
              type="search"
              aria-label="Search within document"
              value={findQuery}
              onChange={(e) => setFindQuery(e.target.value)}
              className="w-full bg-transparent text-xs focus:outline-none"
            />
          </div>

          <article
            className="p-5 sm:p-6 space-y-4 leading-relaxed"
            style={{ fontSize: `${Math.round((zoom / 100) * 14)}px` }}
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                ARXIV:1706.03762V7 • SECTION 3.2
              </span>
              <Badge tone="on-device">2 Grounding Anchors</Badge>
            </div>

            <h2 className="font-display text-lg font-bold">3.2 Scaled Dot-Product Attention</h2>
            <p style={{ color: 'var(--rl-text-secondary)' }}>
              We call our particular attention “Scaled Dot-Product Attention”. The input consists of queries and keys of dimension d_k, and values of dimension d_v. We compute the dot products of the query with all keys, divide each by √d_k, and apply a softmax function to obtain the weights on the values.
            </p>

            <div
              style={{
                backgroundColor: 'var(--rl-on-device-bg)',
                border: '1px solid var(--rl-on-device-border)',
              }}
              className="rounded-[12px] p-4 space-y-3"
            >
              <div className="flex items-center justify-between text-[11px] font-mono" style={{ color: 'var(--rl-on-device-fg)' }}>
                <span>PASSAGE #08 • GROUNDED SOURCE</span>
                <span>Sim: 0.982</span>
              </div>
              <LaTeXBlock
                math="\mathrm{Attention}(Q, K, V) = \mathrm{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V"
              />
              <p className="text-xs" style={{ color: 'var(--rl-text-primary)' }}>
                In practice, we compute the attention function on a set of queries simultaneously, packed together into a matrix Q.
              </p>
            </div>

            <p style={{ color: 'var(--rl-text-secondary)' }}>
              While for small values of d_k additive and dot-product attention perform similarly, dot-product attention without scaling degrades for larger d_k because large logits push softmax into regions with extremely small gradients.
            </p>
          </article>
        </Card>

        {/* Right Grounded Synthesis Panel */}
        <Card padding="lg" className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold">Synthesized Study Notes</h2>
            <Button
              variant="ghost"
              size="sm"
              iconLeft={<RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() =>
                pushToast({
                  title: 'Regeneration queued for Phase 02',
                  description: 'Local SLM synthesis connects in Phase 02.',
                  variant: 'info',
                })
              }
            >
              Regenerate
            </Button>
          </div>

          <div role="tablist" aria-label="Synthesis views" className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'summary', label: 'Smart Summary' },
                { id: 'concepts', label: 'Key Concepts (6)' },
                { id: 'exam', label: 'Exam Notes' },
                { id: 'code', label: 'Intuition & Code' },
                { id: 'questions', label: 'Self-Check Qs' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={synthTab === t.id}
                onClick={() => setSynthTab(t.id)}
                style={
                  synthTab === t.id
                    ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                    : {
                        backgroundColor: 'var(--rl-surface-low)',
                        color: 'var(--rl-text-secondary)',
                        border: '1px solid var(--rl-border-default)',
                      }
                }
                className="px-3 py-1.5 rounded-[8px] text-xs font-medium cursor-pointer"
              >
                {t.label}
              </button>
            ))}
          </div>

          {synthTab === 'summary' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="font-display text-sm font-semibold">1. Executive Core Architecture</h3>
                <p className="text-xs sm:text-[13px] leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
                  Self-attention replaces sequential recurrence with constant O(1) path length between any two token positions, enabling parallel training across sequence lengths.
                </p>
              </div>
              <div
                style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                className="p-4 rounded-[12px] space-y-2"
              >
                <div className="text-xs font-semibold" style={{ color: 'var(--rl-on-device-fg)' }}>
                  Primary Architectural Invariants
                </div>
                <ul className="text-xs space-y-1.5 m-0 pl-4" style={{ color: 'var(--rl-text-secondary)' }}>
                  <li>Constant path length O(1) mitigates vanishing gradients over long contexts.</li>
                  <li>Scaling by 1 / √d_k preserves unit variance when q, k components are i.i.d. (0, 1).</li>
                </ul>
              </div>
              <div className="space-y-2">
                <div className="text-xs font-semibold">Verified Citations (Click to inspect passage)</div>
                <div className="flex flex-wrap gap-2">
                  {sampleCitations.map((c) => (
                    <SourceCitationChip key={c.id} citation={c} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {synthTab === 'concepts' && (
            <div className="space-y-2.5">
              {[
                'Scaled Dot-Product Attention',
                'Softmax Gradient Saturation',
                'Multi-Head Linear Subspaces',
                'Causal Decoder Masking (-∞)',
                'O(n²·d) vs O(n·d²) Tradeoff',
                'Sinusoidal Positional Encoding',
              ].map((concept) => (
                <div
                  key={concept}
                  style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                  className="p-3 rounded-[10px] flex items-center justify-between text-xs font-medium"
                >
                  <span>{concept}</span>
                  <Badge tone="on-device">Grounded</Badge>
                </div>
              ))}
            </div>
          )}

          {synthTab === 'exam' && (
            <div className="space-y-3 text-xs">
              <div
                style={{ backgroundColor: 'var(--rl-warning-bg)', border: '1px solid var(--rl-warning-border)' }}
                className="p-3.5 rounded-[10px]"
              >
                <div className="font-semibold" style={{ color: 'var(--rl-warning-fg)' }}>
                  High-Yield Exam Pitfall
                </div>
                <p className="mt-1" style={{ color: 'var(--rl-text-primary)' }}>
                  Do not confuse scaling by 1 / √d_k (variance normalization) with L2 weight regularization or sequence length normalization.
                </p>
              </div>
              <LaTeXBlock math="\mathrm{Var}\!\left(\frac{q \cdot k}{\sqrt{d_k}}\right) = \frac{1}{d_k} \sum_{i=1}^{d_k} \mathrm{Var}(q_i k_i) = 1" />
            </div>
          )}

          {synthTab === 'code' && (
            <pre
              tabIndex={0}
              role="region"
              aria-label="Reference PyTorch attention implementation"
              style={{
                backgroundColor: 'var(--rl-surface-lowest)',
                border: '1px solid var(--rl-border-default)',
                color: 'var(--rl-text-primary)',
              }}
              className="p-4 rounded-[12px] font-mono text-xs overflow-x-auto m-0"
            >
              <code>{`import math, torch
def scaled_attention(q, k, v, mask=None):
    d_k = q.size(-1)
    scores = torch.matmul(q, k.transpose(-2, -1)) / math.sqrt(d_k)
    if mask is not None:
        scores = scores.masked_fill(mask == 0, float('-inf'))
    probs = torch.softmax(scores, dim=-1)
    return torch.matmul(probs, v), probs`}</code>
            </pre>
          )}

          {synthTab === 'questions' && (
            <div className="space-y-2.5 text-xs">
              <div
                style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                className="p-3.5 rounded-[10px]"
              >
                <div className="font-semibold">Q1: Why use -∞ instead of 0 for masked positions?</div>
                <p className="mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                  Because exp(0) = 1 assigns non-zero attention weight, whereas exp(-∞) = 0 cleanly zeroes illegal future positions.
                </p>
              </div>
              <Button variant="primary" size="sm" onClick={() => navigate('/quiz/new')}>
                Launch Full Quiz Configuration →
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
