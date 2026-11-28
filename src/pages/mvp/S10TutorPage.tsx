import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CheckSquare,
  Copy,
  FileText,
  Lock,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  XCircle,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { LaTeXBlock } from '../../components/ui/LaTeXBlock';
import { RichAIContent } from '../../components/ui/RichAIContent';
import { SourceCitationChip } from '../../components/ui/SourceCitationChip';
import { useAppState } from '../../context/AppStateContext';

export function S10TutorPage() {
  const navigate = useNavigate();
  const {
    sources,
    selectedSourceIds,
    toggleSourceSelection,
    tutorMessages,
    appendTutorMessage,
    resetTutorConversation,
    abortActiveInference,
    runGroundedInference,
    zeroEgressActive,
    cloudConsentGranted,
    setCloudConsentGranted,
    pushToast,
  } = useAppState();

  const [draft, setDraft] = useState('');
  const [rigor, setRigor] = useState<'guiding' | 'challenging' | 'math'>('guiding');
  const [selectedHypothesis, setSelectedHypothesis] = useState<string>('hyp-a');
  const [isGenerating, setIsGenerating] = useState(false);

  const activeSources = sources.filter((s) => selectedSourceIds.includes(s.id));

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isGenerating) return;
    appendTutorMessage({
      id: `msg-${Date.now()}`,
      role: 'student',
      timestamp: 'Just now',
      engine: 'on-device',
      content: trimmed,
    });
    setDraft('');
    setIsGenerating(true);

    try {
      const res = await runGroundedInference('tutor', trimmed, selectedSourceIds);

      const citations = res.citations.map((c) => ({
        id: c.chunkId,
        sourceTitle: c.sourceTitle,
        anchor: `p.${c.page} [${c.startOffset}..${c.endOffset}]`,
        similarity: c.score,
        excerpt: c.excerpt,
        sha256: 'local-bm25',
        tokenWindow: `${c.excerpt.split(/\s+/).length} words`,
      }));

      if (res.ok) {
        appendTutorMessage({
          id: `msg-${Date.now() + 1}`,
          role: 'tutor',
          timestamp: 'Just now',
          engine: res.executionLocation === 'cloud' ? 'cloud' : 'on-device',
          latencyMs: res.durationMs,
          content: res.text,
          citations,
        });
      } else {
        const fallbackEngine = citations.length > 0 ? 'retrieval-only' : 'unavailable';
        appendTutorMessage({
          id: `msg-${Date.now() + 1}`,
          role: 'tutor',
          timestamp: 'Just now',
          engine: fallbackEngine,
          latencyMs: res.durationMs,
          content: `Retrieved ${citations.length} grounded local excerpt(s) via BM25. Model synthesis status (${res.status}): ${res.errorMessage ?? 'Unavailable.'}`,
          citations,
        });
        pushToast({
          title: `Arbiter: ${res.status}`,
          description: res.errorMessage ?? 'Check Hybrid AI settings or Firebase configuration.',
          variant: 'warning',
        });
      }
    } catch (err) {
      pushToast({
        title: 'Tutor inference error',
        description: err instanceof Error ? err.message : 'Unexpected failure during inference.',
        variant: 'warning',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-5 overflow-x-hidden">
      {/* Studio Status Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <ExecutionBadge mode="on-device" label="Source-Grounded AI Tutor" />
            <Badge tone="neutral">BM25 Lexical Grounding</Badge>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
            {activeSources.length > 0 ? activeSources[0].title : 'AI Study Tutor'}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!zeroEgressActive && !cloudConsentGranted && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setCloudConsentGranted(true);
                pushToast({
                  title: 'Cloud AI consent granted',
                  description: 'You can now use online AI fallback when needed.',
                  variant: 'success',
                });
              }}
            >
              Allow Cloud AI
            </Button>
          )}
          <ExecutionBadge
            mode={zeroEgressActive ? 'airgap' : cloudConsentGranted ? 'cloud' : 'on-device'}
            label={zeroEgressActive ? 'Private Mode' : cloudConsentGranted ? 'Cloud Consent Granted' : 'Local-First'}
          />
          <Button variant="secondary" size="sm" onClick={() => navigate('/observability')}>
            View AI Activity
          </Button>
        </div>
      </div>

      {/* 3-Pane Socratic Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Pane: Active Scope (3 cols) */}
        <Card padding="md" className="lg:col-span-3 space-y-4 min-w-0">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold">Active Scope</h2>
            <Badge tone="primary">{activeSources.length} Sources</Badge>
          </div>
          <p className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
            Retrieval queries scope strictly to checked sources in your local workspace.
          </p>

          <div className="space-y-2">
            {sources.slice(0, 8).map((src) => {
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
                    border: `1px solid ${checked ? 'var(--rl-primary-border)' : 'var(--rl-border-default)'}`,
                  }}
                  className="w-full p-2.5 rounded-[10px] text-left flex items-start gap-2.5 cursor-pointer"
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
                  ) : (
                    <Square className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-text-muted)' }} aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{src.title}</div>
                    <div className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                      {src.chunksCount} chunks • {src.sizeLabel}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <Button
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={() => navigate('/import')}
          >
            + Mount Local PDF
          </Button>

          <div
            style={{ backgroundColor: 'var(--rl-on-device-bg)', border: '1px solid var(--rl-on-device-border)' }}
            className="p-3 rounded-[10px] space-y-1 text-[11px]"
          >
            <div className="font-semibold flex items-center gap-1.5" style={{ color: 'var(--rl-on-device-fg)' }}>
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              Local BM25 Grounding
            </div>
            <p style={{ color: 'var(--rl-text-secondary)' }}>
              Passages are retrieved locally via BM25 lexical scoring. Cloud AI only receives your prompt, up to 6 recent conversation turns, and up to 4 retrieved excerpts when explicit consent is granted.
            </p>
          </div>
        </Card>

        {/* Center Pane: Socratic Dialogue (6 cols) */}
        <Card padding="md" className="lg:col-span-6 space-y-4 min-w-0">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-2" style={{ borderBottom: '1px solid var(--rl-border-default)' }}>
            <div className="text-xs font-medium" style={{ color: 'var(--rl-text-secondary)' }}>
              Socratic guidance active: direct answers deferred for guided derivation.
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                iconLeft={<RotateCcw className="w-3 h-3" aria-hidden="true" />}
                onClick={() => {
                  resetTutorConversation();
                  pushToast({ title: 'Started a fresh conversation', variant: 'info' });
                }}
              >
                New Chat
              </Button>
              <Badge tone="on-device">Guided Loop</Badge>
            </div>
          </div>

          <div className="space-y-4">
            {tutorMessages.map((msg) =>
              msg.role === 'student' ? (
                <div key={msg.id} className="flex justify-end">
                  <div
                    style={{
                      backgroundColor: 'var(--rl-primary)',
                      color: 'var(--rl-primary-foreground)',
                    }}
                    className="max-w-[88%] rounded-[14px] p-3.5 text-xs sm:text-[13px] leading-relaxed"
                  >
                    <div className="font-mono text-[10px] opacity-80 mb-1">
                      Alex Rivera • {msg.timestamp}
                    </div>
                    {msg.content}
                  </div>
                </div>
              ) : (
                <div
                  key={msg.id}
                  style={{
                    backgroundColor: 'var(--rl-surface-low)',
                    border: '1px solid var(--rl-border-default)',
                  }}
                  className="rounded-[14px] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--rl-on-device-fg)' }}>
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      {msg.citations && msg.citations.length > 0 ? 'Source-Grounded Tutor' : 'AI Study Tutor'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Badge tone={msg.engine === 'cloud' ? 'cloud' : msg.engine === 'on-device' ? 'on-device' : 'neutral'}>
                        {msg.id.startsWith('msg-demo')
                          ? 'Sample Reference Turn'
                          : msg.engine === 'cloud'
                            ? 'Cloud AI'
                            : msg.engine === 'on-device'
                              ? 'On-Device AI'
                              : msg.engine === 'retrieval-only'
                                ? 'Retrieval-Only'
                                : 'Policy / Error'}
                      </Badge>
                      <button
                        type="button"
                        aria-label="Copy tutor response"
                        onClick={() => {
                          void navigator.clipboard?.writeText(msg.content);
                          pushToast({ title: 'Response copied', variant: 'info' });
                        }}
                        className="p-1 rounded-[6px] hover:opacity-80 cursor-pointer"
                        style={{ color: 'var(--rl-text-muted)' }}
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <RichAIContent content={msg.content} />

                  {msg.formula && <LaTeXBlock math={msg.formula} />}

                  {msg.citations && msg.citations.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {msg.citations.map((c) => (
                        <SourceCitationChip key={c.id} citation={c} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                      No local citations matched for this turn.
                    </div>
                  )}

                  {msg.hypotheses && (
                    <div className="space-y-2 pt-1">
                      <div className="text-xs font-semibold">Select your hypothesis to advance reasoning:</div>
                      {msg.hypotheses.map((h) => {
                        const selected = selectedHypothesis === h.id;
                        return (
                          <button
                            key={h.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setSelectedHypothesis(h.id)}
                            style={{
                              backgroundColor: selected ? 'var(--rl-primary-subtle)' : 'var(--rl-surface)',
                              border: `1px solid ${selected ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                            }}
                            className="w-full p-3 rounded-[10px] text-left flex items-start gap-2.5 text-xs cursor-pointer"
                          >
                            <span
                              style={{
                                backgroundColor: selected ? 'var(--rl-primary)' : 'var(--rl-surface-container)',
                                color: selected ? '#FFFFFF' : 'var(--rl-text-primary)',
                              }}
                              className="w-6 h-6 rounded-[6px] font-mono font-bold flex items-center justify-center shrink-0"
                            >
                              {h.label}
                            </span>
                            <span style={{ color: 'var(--rl-text-primary)' }}>{h.text}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )
            )}
          </div>

          {/* Suggested Follow-ups */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {[
              'Explain variance scaling step-by-step',
              'Show numerical counter-example for d_k = 512',
              'Contrast with additive attention',
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => setDraft(prompt)}
                style={{
                  backgroundColor: 'var(--rl-surface-low)',
                  color: 'var(--rl-text-secondary)',
                  border: '1px solid var(--rl-border-default)',
                }}
                className="px-2.5 py-1 rounded-full text-[11px] hover:border-[var(--rl-primary)] cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Prompt Composer */}
          <form onSubmit={handleSend} className="space-y-2 pt-2" style={{ borderTop: '1px solid var(--rl-border-default)' }}>
            <label htmlFor="tutor-composer" className="sr-only">
              Formulate your derivation or response
            </label>
            <textarea
              id="tutor-composer"
              rows={3}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Formulate your derivation or follow-up question... (State persists across theme switches)"
              style={{
                backgroundColor: 'var(--rl-input-surface)',
                color: 'var(--rl-text-primary)',
                border: '1px solid var(--rl-border-default)',
              }}
              className="w-full p-3 rounded-[10px] text-xs sm:text-sm"
            />
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span role="status" className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                {isGenerating ? 'Generating response...' : 'Local BM25 grounding • Firebase Hybrid AI'}
              </span>
              <div className="flex items-center gap-2">
                {isGenerating && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    iconLeft={<XCircle className="w-3.5 h-3.5" aria-hidden="true" />}
                    onClick={abortActiveInference}
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  loading={isGenerating}
                  iconRight={<Send className="w-3.5 h-3.5" aria-hidden="true" />}
                >
                  Ask Socratic AI
                </Button>
              </div>
            </div>
          </form>
        </Card>

        {/* Right Pane: Verified Grounding Inspector (3 cols) */}
        <Card padding="md" className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold">Verified Grounding</h2>
            <Badge tone="on-device">0.942 Sim</Badge>
          </div>

          <div
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
            className="p-3 rounded-[10px] space-y-1"
          >
            <div className="text-xs font-semibold">Vaswani et al. (2017)</div>
            <div className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
              Section 3.2 • Chunk #14/42 • Page 3
            </div>
          </div>

          <blockquote
            style={{
              backgroundColor: 'var(--rl-surface-low)',
              borderLeft: '3px solid var(--rl-on-device-brand)',
              color: 'var(--rl-text-secondary)',
            }}
            className="p-3 rounded-r-[10px] text-xs italic m-0 leading-relaxed"
          >
            “We suspect that for large values of d_k, the dot products grow large in magnitude, pushing the softmax function into regions where it has extremely small gradients.”
          </blockquote>

          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
              Chunk Salience (Sample)
            </div>
            {[
              { name: 'Chunk #14 (Eq. 1 Derivation)', sim: 0.942 },
              { name: 'Chunk #15 (Multi-Head Splitting)', sim: 0.812 },
              { name: 'Goodfellow Ch. 6 (Saturation)', sim: 0.789 },
            ].map((item) => (
              <div key={item.name} className="space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="truncate">{item.name}</span>
                  <span className="font-mono font-semibold">{item.sim.toFixed(3)}</span>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--rl-surface-container)' }}>
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.round(item.sim * 100)}%`, backgroundColor: 'var(--rl-primary)' }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold">Socratic Scaffolding Rigor</div>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-[8px]" style={{ backgroundColor: 'var(--rl-surface-low)' }}>
              {(
                [
                  { id: 'guiding', label: 'Guiding' },
                  { id: 'challenging', label: 'Challenge' },
                  { id: 'math', label: 'Pure Math' },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={rigor === r.id}
                  onClick={() => setRigor(r.id)}
                  style={
                    rigor === r.id
                      ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                      : { color: 'var(--rl-text-secondary)' }
                  }
                  className="py-1 rounded-[6px] text-[11px] font-medium cursor-pointer"
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              iconLeft={<FileText className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => navigate('/summarize/src-vaswani')}
            >
              Open Note
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              iconLeft={<BookOpen className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => navigate('/library')}
            >
              Library
            </Button>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-mono" style={{ color: 'var(--rl-on-device-fg)' }}>
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Verified Reference Context
          </div>
        </Card>
      </div>
    </div>
  );
}
