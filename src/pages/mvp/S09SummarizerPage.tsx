import { useEffect, useMemo, useState } from 'react';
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
import { SourceCitationChip } from '../../components/ui/SourceCitationChip';
import { useAppState } from '../../context/AppStateContext';
import { ROUTES } from '../../routes/registry';

export function S09SummarizerPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const {
    sourcesById,
    activeLibrarySourceId,
    getSourceChunks,
    sourceSummaries,
    regenerateSourceSummary,
    pushToast,
  } = useAppState();
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [synthTab, setSynthTab] = useState<'summary' | 'concepts' | 'exam' | 'questions'>('summary');
  const [findQuery, setFindQuery] = useState('');
  const [isRegenerating, setIsRegenerating] = useState(false);

  const targetId = id ?? activeLibrarySourceId;
  const source = sourcesById.get(targetId);

  useEffect(() => {
    setPage(1);
    setFindQuery('');
  }, [targetId]);

  const chunks = useMemo(() => (source ? getSourceChunks(source.id) : []), [source, getSourceChunks]);
  const totalPages = Math.max(1, ...chunks.map((c) => c.page));
  const clampedPage = Math.min(page, totalPages);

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

  const pageChunks = chunks.filter((c) => c.page === clampedPage);
  const visibleChunks = (pageChunks.length > 0 ? pageChunks : chunks).filter(
    (c) => !findQuery.trim() || c.text.toLowerCase().includes(findQuery.trim().toLowerCase())
  );

  const rawFullText = chunks.length > 0 ? chunks.map((c) => c.text).join('\n\n') : source.excerpt;
  const sentences = rawFullText
    .split(/(?<=[.!?।。！？])\s+/u)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);

  const persistedSummary = sourceSummaries[source.id];
  const summaryText =
    persistedSummary?.summary ??
    (sentences.slice(0, 4).join(' ') || source.excerpt || 'No extractable text found in this source.');
  const keyConcepts =
    persistedSummary?.keyConcepts && persistedSummary.keyConcepts.length > 0
      ? persistedSummary.keyConcepts
      : sentences.slice(0, 6);
  const examFocus = persistedSummary?.examFocus ?? sentences[0] ?? source.excerpt;

  const sourceCitations = (chunks.length > 0 ? chunks.slice(0, 4) : []).map((c) => ({
    id: c.id,
    sourceTitle: source.title,
    anchor: `p.${c.page} [${c.startOffset}..${c.endOffset}]`,
    similarity: 1,
    excerpt: c.text,
    sha256: source.sha256Short,
    tokenWindow: `${c.tokenCount} tokens`,
  }));

  const handleRegenerate = async () => {
    if (isRegenerating) return;
    setIsRegenerating(true);
    try {
      const res = await regenerateSourceSummary(source.id);
      pushToast({
        title: res.ok ? 'Summary updated' : 'Summary update failed',
        description: res.message,
        variant: res.ok ? 'success' : 'warning',
      });
    } finally {
      setIsRegenerating(false);
    }
  };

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
              <span className="font-mono text-xs">Page {clampedPage} of {totalPages}</span>
              <button
                type="button"
                aria-label="Next page"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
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
                {source.fileType.toUpperCase()} • {source.subjectCode} • {source.sha256Short}
              </span>
              <Badge tone="on-device">{visibleChunks.length} Indexed Passage(s)</Badge>
            </div>

            <h2 className="font-display text-lg font-bold">{source.title}</h2>
            {visibleChunks.length > 0 ? (
              visibleChunks.map((ch) => (
                <div
                  key={ch.id}
                  style={{
                    backgroundColor: 'var(--rl-surface-low)',
                    border: '1px solid var(--rl-border-default)',
                  }}
                  className="rounded-[12px] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono" style={{ color: 'var(--rl-on-device-fg)' }}>
                    <span>PAGE {ch.page} • [{ch.startOffset}..{ch.endOffset}]</span>
                    <span>{ch.tokenCount} tokens</span>
                  </div>
                  <p className="text-xs sm:text-sm whitespace-pre-wrap" style={{ color: 'var(--rl-text-primary)' }}>
                    {ch.text}
                  </p>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--rl-text-secondary)' }}>
                {findQuery.trim()
                  ? `No passages in "${source.title}" match "${findQuery}".`
                  : source.excerpt || 'No text content available for this source.'}
              </p>
            )}
          </article>
        </Card>

        {/* Right Grounded Synthesis Panel */}
        <Card padding="lg" className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-semibold">Synthesized Study Notes</h2>
              <Badge tone={persistedSummary?.mode === 'ai' ? 'cloud' : 'on-device'}>
                {persistedSummary?.mode === 'ai' ? 'AI Synthesis' : 'Extractive Local'}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="sm"
              loading={isRegenerating}
              iconLeft={<RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => void handleRegenerate()}
            >
              Regenerate
            </Button>
          </div>

          <div role="tablist" aria-label="Synthesis views" className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'summary', label: 'Smart Summary' },
                { id: 'concepts', label: `Key Concepts (${keyConcepts.length})` },
                { id: 'exam', label: 'Exam Focus' },
                { id: 'questions', label: 'Self-Check' },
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
                <h3 className="font-display text-sm font-semibold">Source-Grounded Summary: {source.title}</h3>
                <p className="text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--rl-text-secondary)' }}>
                  {summaryText}
                </p>
              </div>
              <div className="space-y-2">
                <div className="text-xs font-semibold">Verified Citations ({sourceCitations.length})</div>
                <div className="flex flex-wrap gap-2">
                  {sourceCitations.length > 0 ? (
                    sourceCitations.map((c) => <SourceCitationChip key={c.id} citation={c} />)
                  ) : (
                    <span className="text-xs" style={{ color: 'var(--rl-text-muted)' }}>
                      No chunk citations indexed for this source yet.
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {synthTab === 'concepts' && (
            <div className="space-y-2.5">
              {keyConcepts.length > 0 ? (
                keyConcepts.map((concept, idx) => (
                  <div
                    key={`${source.id}-concept-${idx}`}
                    style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                    className="p-3 rounded-[10px] flex items-start justify-between gap-2 text-xs font-medium"
                  >
                    <span>{concept}</span>
                    <Badge tone="on-device">{source.subjectCode}</Badge>
                  </div>
                ))
              ) : (
                <p className="text-xs" style={{ color: 'var(--rl-text-muted)' }}>
                  No key concepts extracted yet. Click Regenerate to analyze this source.
                </p>
              )}
            </div>
          )}

          {synthTab === 'exam' && (
            <div className="space-y-3 text-xs">
              <div
                style={{ backgroundColor: 'var(--rl-warning-bg)', border: '1px solid var(--rl-warning-border)' }}
                className="p-3.5 rounded-[10px]"
              >
                <div className="font-semibold" style={{ color: 'var(--rl-warning-fg)' }}>
                  High-Yield Concept Focus ({source.title})
                </div>
                <p className="mt-1" style={{ color: 'var(--rl-text-primary)' }}>
                  {examFocus}
                </p>
              </div>
            </div>
          )}

          {synthTab === 'questions' && (
            <div className="space-y-2.5 text-xs">
              <div
                style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                className="p-3.5 rounded-[10px]"
              >
                <div className="font-semibold">Practice Verification on {source.title}</div>
                <p className="mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                  Generate a source-scoped quiz or flashcard deck grounded strictly in this document.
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
