import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BrainCircuit,
  FileText,
  FileUp,
  FolderOpen,
  LayoutGrid,
  List,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { useAppState } from '../../context/AppStateContext';

export function S07LibraryPage() {
  const navigate = useNavigate();
  const { subjects, sources, activeLibrarySourceId, setActiveLibrarySourceId, searchLibraryContent, pushToast } = useAppState();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  const bodySnippets = useMemo(() => searchLibraryContent(search), [search, searchLibraryContent]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sources.filter((s) => {
      const matchesType = typeFilter === 'ALL' || s.fileType === typeFilter;
      const matchesQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.subjectCode.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q)) ||
        s.excerpt.toLowerCase().includes(q) ||
        bodySnippets.has(s.id);
      return matchesType && matchesQuery;
    });
  }, [sources, search, typeFilter, bodySnippets]);

  const activeSource = sources.find((s) => s.id === activeLibrarySourceId) ?? sources[0];

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <ExecutionBadge mode="on-device" label="OPFS Local Corpus" />
            <Badge tone="neutral">{sources.length} Sources</Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Document & Notes Library
          </h1>
          <p className="text-sm max-w-2xl" style={{ color: 'var(--rl-text-secondary)' }}>
            Manage textbooks, lecture transcripts, OCR slides, and Markdown notes prepared for local chunking and citation grounding.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            iconLeft={<Plus className="w-4 h-4" aria-hidden="true" />}
            onClick={() => navigate('/import')}
          >
            New Pasted Note
          </Button>
          <Button
            variant="primary"
            iconLeft={<FileUp className="w-4 h-4" aria-hidden="true" />}
            onClick={() => navigate('/import')}
          >
            Import Source
          </Button>
        </div>
      </div>

      {/* Subject Folders */}
      {subjects.length > 0 && (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {subjects.map((sub) => {
          const subjectSources = sources.filter((s) => s.subjectId === sub.id);
          const isFiltered = search.trim().toUpperCase() === sub.code.toUpperCase();
          const accentBg =
            sub.accentVariant === 'on-device'
              ? 'var(--rl-on-device-bg)'
              : sub.accentVariant === 'cloud'
                ? 'var(--rl-cloud-bg)'
                : 'var(--rl-primary-subtle)';
          const accentFg =
            sub.accentVariant === 'on-device'
              ? 'var(--rl-on-device-fg)'
              : sub.accentVariant === 'cloud'
                ? 'var(--rl-cloud-fg)'
                : 'var(--rl-primary-subtle-fg)';
          return (
            <button
              key={sub.id}
              type="button"
              aria-pressed={isFiltered}
              onClick={() => setSearch(isFiltered ? '' : sub.code)}
              style={{
                backgroundColor: 'var(--rl-surface)',
                border: `1px solid ${isFiltered ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                boxShadow: 'var(--rl-shadow-sm)',
              }}
              className="p-4 rounded-[16px] flex items-center gap-3.5 min-w-0 text-left hover:border-[var(--rl-border-strong)] active:scale-[0.985] transition-[border-color,transform] duration-150 cursor-pointer"
            >
              <div
                style={{ backgroundColor: accentBg, color: accentFg }}
                className="w-11 h-11 rounded-[12px] shrink-0 flex items-center justify-center"
              >
                <FolderOpen className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-semibold" style={{ color: accentFg }}>
                    {sub.code}
                  </span>
                </div>
                <div className="font-display text-sm font-semibold leading-snug break-words">{sub.title}</div>
                <div className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                  {subjectSources.length} local source(s)
                </div>
              </div>
            </button>
          );
        })}
      </div>
      )}

      {/* Filter Toolbar */}
      <Card padding="sm" className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div
            style={{
              backgroundColor: 'var(--rl-input-surface)',
              border: '1px solid var(--rl-border-default)',
            }}
            className="flex items-center gap-2 px-3 h-9 rounded-[8px] flex-1 min-w-[200px] max-w-sm"
          >
            <Search className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--rl-text-muted)' }} aria-hidden="true" />
            <input
              type="search"
              aria-label="Filter documents"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by title, subject, or tag..."
              className="w-full bg-transparent text-xs focus:outline-none"
              style={{ color: 'var(--rl-text-primary)' }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {['ALL', 'PDF', 'Markdown', 'OCR Image', 'Audio'].map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={typeFilter === t}
                onClick={() => setTypeFilter(t)}
                style={
                  typeFilter === t
                    ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                    : {
                        backgroundColor: 'var(--rl-surface-low)',
                        color: 'var(--rl-text-secondary)',
                        border: '1px solid var(--rl-border-default)',
                      }
                }
                className="px-2.5 py-1.5 rounded-[7px] text-[11px] font-medium cursor-pointer"
              >
                {t === 'ALL' ? 'All Sources' : t}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
          className="inline-flex p-0.5 rounded-[8px] self-start md:self-auto"
        >
          <button
            type="button"
            aria-label="Table view"
            aria-pressed={viewMode === 'table'}
            onClick={() => setViewMode('table')}
            style={
              viewMode === 'table'
                ? { backgroundColor: 'var(--rl-surface)', color: 'var(--rl-text-primary)' }
                : { color: 'var(--rl-text-muted)' }
            }
            className="p-1.5 rounded-[6px] cursor-pointer"
          >
            <List className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Grid view"
            aria-pressed={viewMode === 'grid'}
            onClick={() => setViewMode('grid')}
            style={
              viewMode === 'grid'
                ? { backgroundColor: 'var(--rl-surface)', color: 'var(--rl-text-primary)' }
                : { color: 'var(--rl-text-muted)' }
            }
            className="p-1.5 rounded-[6px] cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Main Repository */}
        <div className="xl:col-span-8 space-y-3 min-w-0">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<FolderOpen className="w-5 h-5" aria-hidden="true" />}
              title="No matching sources found"
              description="Try clearing your search filter or import a new PDF, slide deck, or Markdown note."
              action={
                <Button variant="primary" size="sm" onClick={() => { setSearch(''); setTypeFilter('ALL'); }}>
                  Reset Filters
                </Button>
              }
            />
          ) : viewMode === 'table' ? (
            <Card padding="none" className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr
                      style={{
                        backgroundColor: 'var(--rl-surface-low)',
                        borderBottom: '1px solid var(--rl-border-default)',
                        color: 'var(--rl-text-muted)',
                      }}
                      className="text-[10px] font-mono uppercase tracking-wider"
                    >
                      <th className="py-3 px-4 w-10">Sel</th>
                      <th className="py-3 px-3">Source Name & Metadata</th>
                      <th className="py-3 px-3">Subject</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-4 text-right">Chunks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((src) => {
                      const isSelected = src.id === activeSource.id;
                      const isChecked = checkedIds.includes(src.id);
                      return (
                        <tr
                          key={src.id}
                          onClick={() => setActiveLibrarySourceId(src.id)}
                          style={{
                            borderBottom: '1px solid var(--rl-divider)',
                            backgroundColor: isSelected ? 'var(--rl-primary-subtle)' : 'transparent',
                          }}
                          className="cursor-pointer hover:bg-[var(--rl-surface-low)] transition-colors"
                        >
                          <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              aria-label={`Select ${src.title}`}
                              checked={isChecked}
                              onChange={() => toggleCheck(src.id)}
                              className="w-4 h-4 accent-[#635BFF]"
                            />
                          </td>
                          <td className="py-3 px-3 max-w-[260px]">
                            <div className="text-xs font-semibold truncate">{src.title}</div>
                            <div className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                              {src.fileType} • {src.sizeLabel} • {src.pagesOrDuration}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <Badge tone="neutral">{src.subjectCode}</Badge>
                          </td>
                          <td className="py-3 px-3">
                            <Badge tone={src.status === 'ocr-extracted' ? 'cloud' : 'on-device'}>
                              {src.status === 'indexed'
                                ? 'Indexed'
                                : src.status === 'ocr-extracted'
                                  ? 'OCR Ready'
                                  : 'Synthesized'}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs">{src.chunksCount}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {filtered.map((src) => {
                const isSelected = src.id === activeSource.id;
                return (
                  <Card
                    key={src.id}
                    interactive
                    accent={isSelected ? 'primary' : 'none'}
                    className="cursor-pointer space-y-2.5"
                    onClick={() => setActiveLibrarySourceId(src.id)}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="neutral">{src.subjectCode}</Badge>
                      <Badge tone="on-device">{src.chunksCount} chunks</Badge>
                    </div>
                    <div className="font-display text-sm font-semibold truncate">{src.title}</div>
                    <p className="text-xs line-clamp-2" style={{ color: 'var(--rl-text-secondary)' }}>
                      {src.excerpt}
                    </p>
                  </Card>
                );
              })}
            </div>
          )}

          {checkedIds.length > 0 && (
            <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium">
                {checkedIds.length} source{checkedIds.length > 1 ? 's' : ''} selected
              </span>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    pushToast({
                      title: 'Re-index queued',
                      description: 'Vector embedding worker connects in Phase 02.',
                      variant: 'info',
                    })
                  }
                >
                  Re-index Chunks
                </Button>
                <Button variant="primary" size="sm" onClick={() => navigate('/tutor')}>
                  Ask Tutor About Selection
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Source Intelligence Preview */}
        <aside className="xl:col-span-4">
          {!activeSource ? (
            <Card padding="md" className="space-y-3">
              <h2 className="font-display text-sm font-semibold">Source Inspector</h2>
              <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                No source selected yet. Import a PDF, Markdown file, or note to inspect its chunks and SHA-256 integrity.
              </p>
              <Button variant="primary" size="sm" onClick={() => navigate('/import')}>
                Import First Material
              </Button>
            </Card>
          ) : (
          <Card padding="md" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold">Source Inspector</h2>
              <Badge tone="on-device">
                <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                SHA: {activeSource.sha256Short}
              </Badge>
            </div>

            <div
              style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
              className="p-3.5 rounded-[12px] space-y-1.5"
            >
              <div className="text-xs font-semibold break-all">{activeSource.title}</div>
              <div className="font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                {activeSource.citationAnchor} • {activeSource.chunksCount} chunks
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
                Grounded Chunk Excerpt
              </div>
              <blockquote
                style={{
                  backgroundColor: 'var(--rl-surface-low)',
                  borderLeft: '3px solid var(--rl-primary)',
                  color: 'var(--rl-text-primary)',
                }}
                className="p-3 rounded-r-[10px] text-xs italic m-0 leading-relaxed"
              >
                “{activeSource.excerpt}”
              </blockquote>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {activeSource.tags.map((tag) => (
                <Badge key={tag} tone="primary">
                  #{tag}
                </Badge>
              ))}
            </div>

            <div className="space-y-2 pt-1">
              <Button
                variant="primary"
                className="w-full justify-start"
                iconLeft={<BrainCircuit className="w-4 h-4" aria-hidden="true" />}
                onClick={() => navigate('/tutor')}
              >
                Ask AI Tutor About This Document
              </Button>
              <Button
                variant="secondary"
                className="w-full justify-start"
                iconLeft={<FileText className="w-4 h-4" aria-hidden="true" />}
                onClick={() => navigate(`/summarize/${activeSource.id}`)}
              >
                Open in AI Notes Summarizer
              </Button>
              <Button
                variant="secondary"
                className="w-full justify-start"
                iconLeft={<Sparkles className="w-4 h-4" aria-hidden="true" />}
                onClick={() => navigate('/flashcards')}
              >
                Review Linked Flashcard Pack
              </Button>
            </div>
          </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
