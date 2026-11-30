import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Layers,
  Lock,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { MetricCard } from '../../components/ui/MetricCard';
import { AlgorithmLab } from '../../components/shared/AlgorithmLab';
import { useAppState } from '../../context/AppStateContext';
import { ROUTES } from '../../routes/registry';

export function S06SubjectWorkspacePage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const {
    activeSubjectId,
    setActiveSubjectId,
    subjects,
    subjectsById,
    createSubject,
    modulesBySubject,
    addSubjectModule,
    sources,
    pushToast,
  } = useAppState();
  const [activeTab, setActiveTab] = useState<'chapters' | 'sources' | 'notes' | 'quizzes' | 'dsa-lab'>('chapters');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [newSubjectOpen, setNewSubjectOpen] = useState(false);
  const [newSubCode, setNewSubCode] = useState('');
  const [newSubTitle, setNewSubTitle] = useState('');
  const [newModTitle, setNewModTitle] = useState('');

  const targetId = id && id !== 'workspace' ? id : activeSubjectId;
  const subject = subjectsById.get(targetId) ?? subjects[0];

  useEffect(() => {
    if (subject && subject.id !== activeSubjectId) {
      setActiveSubjectId(subject.id);
    }
  }, [subject, activeSubjectId, setActiveSubjectId]);

  if (!subject) {
    return (
      <div className="space-y-6">
        <EmptyState
          icon={<BookOpen className="w-5 h-5" aria-hidden="true" />}
          title="No subjects in your workspace yet"
          description="Create your first subject to organize study modules, linked sources, and quiz progress."
          action={
            <Button variant="primary" onClick={() => setNewSubjectOpen(true)}>
              Create First Subject
            </Button>
          }
        />
        {newSubjectOpen && (
          <Card padding="lg" className="max-w-xl mx-auto space-y-3">
            <h2 className="font-display text-base font-semibold">Create Subject</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                aria-label="Subject code"
                value={newSubCode}
                onChange={(e) => setNewSubCode(e.target.value)}
                placeholder="Code (e.g. CS-101)"
                style={{
                  backgroundColor: 'var(--rl-input-surface)',
                  color: 'var(--rl-text-primary)',
                  border: '1px solid var(--rl-border-default)',
                }}
                className="h-9 px-3 rounded-[8px] text-xs"
              />
              <input
                type="text"
                aria-label="Subject title"
                value={newSubTitle}
                onChange={(e) => setNewSubTitle(e.target.value)}
                placeholder="Subject title (e.g. Operating Systems)"
                style={{
                  backgroundColor: 'var(--rl-input-surface)',
                  color: 'var(--rl-text-primary)',
                  border: '1px solid var(--rl-border-default)',
                }}
                className="sm:col-span-2 h-9 px-3 rounded-[8px] text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setNewSubjectOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  if (!newSubTitle.trim()) return;
                  const created = createSubject({
                    code: newSubCode.trim() || 'COURSE-01',
                    title: newSubTitle.trim(),
                  });
                  setNewSubCode('');
                  setNewSubTitle('');
                  setNewSubjectOpen(false);
                  navigate(ROUTES.subject(created.id));
                }}
              >
                Create Subject
              </Button>
            </div>
          </Card>
        )}
      </div>
    );
  }

  if (id && id !== 'workspace' && !subjectsById.has(id)) {
    return (
      <ErrorState
        title="Subject Not Found"
        description={`No subject matches identifier "${id}".`}
        action={
          <Button variant="primary" onClick={() => navigate(ROUTES.subject(subject.id))}>
            Open {subject.code}
          </Button>
        }
      />
    );
  }

  const selectedSubjectId = subject.id;
  const setSelectedSubjectId = (nextId: string) => {
    setActiveSubjectId(nextId);
    navigate(ROUTES.subject(nextId));
  };

  return (
    <div className="space-y-6">
      {/* Subject Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select active subject"
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              style={{
                backgroundColor: 'var(--rl-primary-subtle)',
                color: 'var(--rl-primary-subtle-fg)',
                border: '1px solid var(--rl-primary-border)',
              }}
              className="font-mono text-xs font-semibold px-2.5 py-1 rounded-[8px] cursor-pointer"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} • {s.title}
                </option>
              ))}
            </select>
            <Button
              variant="secondary"
              size="sm"
              iconLeft={<Plus className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => setNewSubjectOpen((o) => !o)}
            >
              New Subject
            </Button>
            <Badge tone="neutral">{subject.track}</Badge>
            <Badge tone="on-device">{subject.term}</Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {subject.title}
          </h1>
          <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
            {subject.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<Download className="w-4 h-4" aria-hidden="true" />}
            onClick={() =>
              pushToast({
                title: 'Study pack export queued',
                description: 'Archive packaging (.rlpack) connects in Phase 02.',
                variant: 'info',
              })
            }
          >
            Export Pack
          </Button>
          <Button
            variant="danger"
            size="sm"
            iconLeft={<Trash2 className="w-4 h-4" aria-hidden="true" />}
            onClick={() => setDeleteDialogOpen(true)}
          >
            Delete Subject
          </Button>
        </div>
      </div>

      {newSubjectOpen && (
        <Card padding="md" className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <label htmlFor="new-sub-code" className="text-xs font-semibold block">Course Code</label>
            <input
              id="new-sub-code"
              type="text"
              value={newSubCode}
              onChange={(e) => setNewSubCode(e.target.value)}
              placeholder="e.g. CS-301"
              style={{ backgroundColor: 'var(--rl-input-surface)', border: '1px solid var(--rl-border-default)', color: 'var(--rl-text-primary)' }}
              className="px-3 py-1.5 rounded-[8px] text-xs"
            />
          </div>
          <div className="space-y-1 flex-1 min-w-[200px]">
            <label htmlFor="new-sub-title" className="text-xs font-semibold block">Subject Title</label>
            <input
              id="new-sub-title"
              type="text"
              value={newSubTitle}
              onChange={(e) => setNewSubTitle(e.target.value)}
              placeholder="e.g. Data Structures"
              style={{ backgroundColor: 'var(--rl-input-surface)', border: '1px solid var(--rl-border-default)', color: 'var(--rl-text-primary)' }}
              className="w-full px-3 py-1.5 rounded-[8px] text-xs"
            />
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (!newSubTitle.trim()) {
                pushToast({ title: 'Enter a subject title', variant: 'warning' });
                return;
              }
              const created = createSubject({ code: newSubCode, title: newSubTitle });
              setNewSubCode('');
              setNewSubTitle('');
              setNewSubjectOpen(false);
              navigate(ROUTES.subject(created.id));
              pushToast({ title: `Created subject: ${created.title}`, variant: 'success' });
            }}
          >
            Create Subject
          </Button>
        </Card>
      )}

      {/* Immediate Target Callout */}
      <Card accent="primary" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            style={{ backgroundColor: 'var(--rl-primary-subtle)', color: 'var(--rl-primary-subtle-fg)' }}
            className="w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0"
          >
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--rl-primary-subtle-fg)' }}>
              Recommended Next Step
            </div>
            <div className="font-display text-base font-semibold">
              {subject.nextTopic} ({subject.title})
            </div>
            <p className="text-xs mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
              {sources.filter((s) => s.subjectId === subject.id).length} assigned source(s) in {subject.code}.
            </p>
          </div>
        </div>
        <Button variant="primary" onClick={() => navigate('/quiz/new')}>
          Configure Quiz (12 mins)
        </Button>
      </Card>

      {/* 4 Subject Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Overall Mastery (Sample)"
          value={`${subject.masteryPercent}%`}
          delta="+4.2%"
          deltaTone="on-device"
          footnote={`${subject.conceptsMastered} of ${subject.conceptsTotal} concepts`}
          icon={<CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Grounded Sources"
          value={String(subject.sourcesCount)}
          subValue="Indexed"
          deltaTone="primary"
          footnote="PDFs, papers, transcripts"
          icon={<BookOpen className="w-4 h-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Active Flashcards"
          value={String(sources.filter((s) => s.subjectId === subject.id).length)}
          delta={`${subject.flashcardsDue} due`}
          deltaTone="primary"
          footnote="Indexed study materials in this subject"
          icon={<Layers className="w-4 h-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Modules"
          value={String((modulesBySubject[subject.id] ?? []).length)}
          deltaTone="primary"
          footnote="Curriculum modules added"
          icon={<Lock className="w-4 h-4" aria-hidden="true" />}
        />
      </div>

      {/* Sub-navigation Tabs */}
      <div
        role="tablist"
        aria-label="Subject workspace sections"
        className="flex flex-wrap items-center gap-2 pb-1"
      >
        {(
          [
            { id: 'chapters', label: `Modules (${(modulesBySubject[subject.id] ?? []).length})` },
            { id: 'sources', label: `Grounded Sources (${sources.filter((s) => s.subjectId === subject.id).length})` },
            { id: 'notes', label: 'Smart Notes' },
            { id: 'quizzes', label: 'Quizzes' },
            { id: 'dsa-lab', label: 'Interactive DSA Lab' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              style={
                active
                  ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                  : {
                      backgroundColor: 'var(--rl-surface)',
                      color: 'var(--rl-text-secondary)',
                      border: '1px solid var(--rl-border-default)',
                    }
              }
              className="px-3.5 py-2 rounded-[8px] text-xs font-semibold cursor-pointer transition-colors"
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace or Interactive DSA Lab */}
      {activeTab === 'dsa-lab' ? (
        <AlgorithmLab />
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="font-display text-base font-semibold">
              Modules ({(modulesBySubject[subject.id] ?? []).length})
            </h2>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                aria-label="New module title"
                value={newModTitle}
                onChange={(e) => setNewModTitle(e.target.value)}
                placeholder="New module title..."
                style={{ backgroundColor: 'var(--rl-input-surface)', border: '1px solid var(--rl-border-default)', color: 'var(--rl-text-primary)' }}
                className="px-2.5 py-1 rounded-[7px] text-xs"
              />
              <Button
                variant="secondary"
                size="sm"
                iconLeft={<Plus className="w-3.5 h-3.5" aria-hidden="true" />}
                onClick={() => {
                  if (!newModTitle.trim()) {
                    pushToast({ title: 'Enter a module title', variant: 'warning' });
                    return;
                  }
                  addSubjectModule(subject.id, newModTitle);
                  setNewModTitle('');
                  pushToast({ title: 'Module added', variant: 'success' });
                }}
              >
                Add Module
              </Button>
            </div>
          </div>

          {(() => {
            const activeModules = modulesBySubject[subject.id] ?? [];
            if (activeModules.length === 0) {
              return (
                <Card padding="md" className="text-center py-8 space-y-2">
                  <div className="text-sm font-semibold">No modules yet for {subject.title}</div>
                  <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                    Add your first module above or import study materials assigned to {subject.code}.
                  </p>
                </Card>
              );
            }
            return activeModules.map((ch) => (
            <Card
              key={ch.id}
              accent={ch.id === 'ch-4' ? 'primary' : 'none'}
              padding="md"
              className="space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold">
                    Module {ch.num}: {ch.title}
                  </div>
                  <div className="font-mono text-[11px] mt-0.5" style={{ color: 'var(--rl-text-muted)' }}>
                    {ch.notes} notes • {ch.quizzes} quizzes
                  </div>
                </div>
                <Badge tone={ch.tone}>
                  {ch.mastery > 0 ? `${ch.mastery}% • ${ch.status}` : ch.status}
                </Badge>
              </div>

              {'subtopics' in ch && Array.isArray(ch.subtopics) && (
                <div className="space-y-1.5 pt-1">
                  {ch.subtopics.map((sub) => (
                    <div
                      key={sub.id}
                      style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                      className="px-3 py-2 rounded-[8px] flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="truncate">{sub.title}</span>
                      <Badge tone={sub.tone}>{sub.state}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
            ));
          })()}
        </div>

        <div className="lg:col-span-6 space-y-4">
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <Badge tone="primary">Assigned Materials</Badge>
                <h2 className="font-display text-lg font-bold mt-1">
                  {subject.title} ({sources.filter((s) => s.subjectId === subject.id).length} Source(s))
                </h2>
              </div>
              {(() => {
                const subSource = sources.find((s) => s.subjectId === subject.id);
                return subSource ? (
                  <Button variant="secondary" size="sm" onClick={() => navigate(ROUTES.summarize(subSource.id))}>
                    Open Smart Notes
                  </Button>
                ) : (
                  <Button variant="primary" size="sm" onClick={() => navigate('/import')}>
                    Import Material
                  </Button>
                );
              })()}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                className="p-3.5 rounded-[12px] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <Badge tone="on-device">Grounded Note</Badge>
                  <span className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>4 pages</span>
                </div>
                <h3 className="font-display text-sm font-semibold">
                  Mathematical Derivation of Scaled Dot-Product Attention
                </h3>
                <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                  Variance proof showing why dividing by √d_k prevents gradient saturation in extreme Softmax tails.
                </p>
                <button
                  type="button"
                  onClick={() => navigate(sources[0] ? `/summarize/${sources[0].id}` : '/import')}
                  className="inline-flex items-center gap-1 text-xs font-semibold cursor-pointer"
                  style={{ color: 'var(--rl-primary-subtle-fg)' }}
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  {sources[0] ? 'Open Notes →' : 'Import Material →'}
                </button>
              </div>

              <div
                style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                className="p-3.5 rounded-[12px] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <Badge tone="cloud">2-Source Synthesis</Badge>
                  <span className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>2 pages</span>
                </div>
                <h3 className="font-display text-sm font-semibold">
                  FlashAttention Memory Tile Optimization
                </h3>
                <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                  GPU SRAM vs HBM bandwidth bounds when tiling quadratic attention matrices without materialization.
                </p>
                <button
                  type="button"
                  onClick={() => navigate(sources[0] ? `/summarize/${sources[0].id}` : '/import')}
                  className="inline-flex items-center gap-1 text-xs font-semibold cursor-pointer"
                  style={{ color: 'var(--rl-primary-subtle-fg)' }}
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  {sources[0] ? 'Open Notes →' : 'Import Material →'}
                </button>
              </div>
            </div>
          </Card>

          <Card padding="lg" className="space-y-3">
            <h3 className="font-display text-base font-semibold">Sub-Concept Mastery Breakdown</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { name: 'Linear Projections (Wq, Wk, Wv)', pct: 94, tone: 'var(--rl-on-device-brand)' },
                { name: 'Residual Connections & LayerNorm', pct: 89, tone: 'var(--rl-on-device-brand)' },
                { name: 'Masked Softmax Normalization', pct: 82, tone: 'var(--rl-primary)' },
                { name: 'Positional Encodings (RoPE)', pct: 58, tone: 'var(--rl-error-brand)' },
              ].map((item) => (
                <div
                  key={item.name}
                  style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                  className="p-3 rounded-[10px] space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="truncate">{item.name}</span>
                    <span className="font-mono font-semibold">{item.pct}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--rl-surface-container)' }}>
                    <div className="h-full rounded-full" style={{ width: `${item.pct}%`, backgroundColor: item.tone }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
      )}

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        title="Delete Subject Workspace?"
        subtitle="Confirm destructive action"
        footer={
          <>
            <Button variant="secondary" autoFocus onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setDeleteDialogOpen(false);
                pushToast({
                  title: 'Destructive action blocked in Phase 01',
                  description: 'Sample workspace data is read-only during UI foundation.',
                  variant: 'warning',
                });
              }}
            >
              Delete Workspace
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 text-xs">
          <AlertTriangle className="w-5 h-5 shrink-0" style={{ color: 'var(--rl-error-fg)' }} aria-hidden="true" />
          <p style={{ color: 'var(--rl-text-secondary)' }}>
            Deleting <strong>{subject.title}</strong> would purge linked vector chunks, notes, and FSRS history from local OPFS storage.
          </p>
        </div>
      </Dialog>
    </div>
  );
}
