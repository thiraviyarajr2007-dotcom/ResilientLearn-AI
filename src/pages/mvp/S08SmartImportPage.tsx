import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  FileAudio,
  FileText,
  FileUp,
  Image,
  Info,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { LaTeXBlock } from '../../components/ui/LaTeXBlock';
import { useAppState } from '../../context/AppStateContext';
import { ROUTES } from '../../routes/registry';

export function S08SmartImportPage() {
  const navigate = useNavigate();
  const { ingestDocumentAsync, advanceImportWorkflow, activeSubjectId, subjectsById, pushToast } = useAppState();
  const [importMode, setImportMode] = useState<'file' | 'paste' | 'ocr' | 'audio'>('file');
  const [stagedTitle, setStagedTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [storagePref, setStoragePref] = useState<'local' | 'cloud'>('local');
  const [isIngesting, setIsIngesting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      advanceImportWorkflow('validating');
      setSelectedFile(file);
      setStagedTitle(file.name);
      advanceImportWorkflow('preview');
      pushToast({
        title: `File staged: ${file.name}`,
        description: `${(file.size / 1024).toFixed(1)} KB ready for local SHA-256 hashing & indexing.`,
        variant: 'success',
      });
    }
  };

  const handleSaveAndSummarize = async () => {
    if (isIngesting) return;
    const cleanTitle = stagedTitle.trim();
    if (!cleanTitle) {
      advanceImportWorkflow('error');
      pushToast({
        title: 'Title required',
        description: 'Enter a valid document title before saving to your library.',
        variant: 'error',
      });
      return;
    }

    if ((importMode === 'ocr' || importMode === 'audio') && !pastedText.trim()) {
      advanceImportWorkflow('error');
      pushToast({
        title: `${importMode === 'ocr' ? 'OCR' : 'Audio Whisper STT'} requires local transcript/text`,
        description: 'Paste extracted text or switch to File Upload / Paste Text for deterministic indexing.',
        variant: 'warning',
      });
      return;
    }

    setIsIngesting(true);
    advanceImportWorkflow('saving');
    try {
      let fileBytes: Uint8Array | undefined;
      if (importMode === 'file' && selectedFile) {
        const buf = await selectedFile.arrayBuffer();
        fileBytes = new Uint8Array(buf);
      }

      const lowerName = (selectedFile?.name ?? cleanTitle).toLowerCase();
      const mime = (selectedFile?.type ?? '').toLowerCase();
      const fileType =
        importMode === 'paste'
          ? 'Markdown'
          : importMode === 'ocr'
            ? 'OCR Image'
            : importMode === 'audio'
              ? 'Audio'
              : lowerName.endsWith('.txt') || mime === 'text/plain'
                ? 'Text'
                : lowerName.endsWith('.md') || mime === 'text/markdown'
                  ? 'Markdown'
                  : 'PDF';

      const result = await ingestDocumentAsync({
        title: cleanTitle,
        fileType,
        rawText: pastedText.trim() || undefined,
        fileBytes,
        storagePref,
      });

      if (!result.ok || !result.sourceId) {
        advanceImportWorkflow('error');
        pushToast({
          title: 'Import failed',
          description: result.error ?? 'Could not extract or persist document content.',
          variant: 'error',
        });
        return;
      }

      const subject = subjectsById.get(activeSubjectId);
      advanceImportWorkflow('completed');
      pushToast({
        title: 'Saved & Indexed Locally',
        description: `"${cleanTitle}" (${result.chunksCount ?? 0} chunks) added to ${subject?.code ?? 'CS-408'}.`,
        variant: 'success',
      });
      navigate(ROUTES.summarize(result.sourceId));
    } finally {
      setIsIngesting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <ExecutionBadge mode="on-device" label="Zero-Egress Ingestion Design" />
            <Badge tone="neutral">4-Stage Pipeline</Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Smart Source Import
          </h1>
          <p className="text-sm max-w-2xl" style={{ color: 'var(--rl-text-secondary)' }}>
            Stage PDFs, Markdown notes, OCR slide captures, or audio lectures for local OPFS storage and vector indexing.
          </p>
        </div>
      </div>

      {/* 4-Step Ingestion Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { step: '01', title: 'Upload & Input', desc: 'Multi-modal source staging', active: true },
          { step: '02', title: 'Content & OCR', desc: 'Layout parsing & formula check', active: false },
          { step: '03', title: 'Metadata & Storage', desc: 'Subject tags & OPFS quota', active: false },
          { step: '04', title: 'Vector Indexing', desc: 'Local semantic chunk sync', active: false },
        ].map((st) => (
          <Card
            key={st.step}
            accent={st.active ? 'primary' : 'none'}
            padding="sm"
            className="space-y-1"
          >
            <div className="font-mono text-[10px] font-bold" style={{ color: st.active ? 'var(--rl-primary-subtle-fg)' : 'var(--rl-text-muted)' }}>
              STEP {st.step}
            </div>
            <div className="font-display text-xs font-semibold">{st.title}</div>
            <div className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
              {st.desc}
            </div>
          </Card>
        ))}
      </div>

      {/* Mode Selector */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'file', label: 'File Upload (PDF, EPUB, TXT)', icon: <FileUp className="w-3.5 h-3.5" aria-hidden="true" /> },
            { id: 'paste', label: 'Paste Raw Text / Markdown', icon: <FileText className="w-3.5 h-3.5" aria-hidden="true" /> },
            { id: 'ocr', label: 'Lecture Slides (OCR)', icon: <Image className="w-3.5 h-3.5" aria-hidden="true" /> },
            { id: 'audio', label: 'Audio Lecture (Whisper STT)', icon: <FileAudio className="w-3.5 h-3.5" aria-hidden="true" /> },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={importMode === m.id}
            onClick={() => setImportMode(m.id)}
            style={
              importMode === m.id
                ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                : {
                    backgroundColor: 'var(--rl-surface)',
                    color: 'var(--rl-text-secondary)',
                    border: '1px solid var(--rl-border-default)',
                  }
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] text-xs font-medium cursor-pointer"
          >
            {m.icon}
            <span>{m.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          {importMode === 'paste' ? (
            <Card padding="lg" className="space-y-3">
              <label htmlFor="paste-md" className="font-display text-sm font-semibold block">
                Paste Lecture Notes or Markdown
              </label>
              <textarea
                id="paste-md"
                rows={7}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="# Lecture 14 Notes&#10;Write or paste Markdown and LaTeX definitions..."
                style={{
                  backgroundColor: 'var(--rl-input-surface)',
                  color: 'var(--rl-text-primary)',
                  border: '1px solid var(--rl-border-default)',
                }}
                className="w-full p-3 rounded-[10px] font-mono text-xs"
              />
            </Card>
          ) : (
            <Card
              padding="lg"
              className="border-dashed text-center flex flex-col items-center justify-center py-10 space-y-3"
              style={{ borderStyle: 'dashed', borderWidth: '1.5px', borderColor: 'var(--rl-border-strong)' }}
            >
              <div
                style={{ backgroundColor: 'var(--rl-primary-subtle)', color: 'var(--rl-primary-subtle-fg)' }}
                className="w-12 h-12 rounded-[12px] flex items-center justify-center"
              >
                <Upload className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <div className="font-display text-base font-semibold">
                  Stage learning materials locally
                </div>
                <p className="text-xs max-w-md" style={{ color: 'var(--rl-text-secondary)' }}>
                  Supports PDF, TXT, MD, PNG, JPG, and audio recordings (max 50 MB per local batch).
                </p>
              </div>
              <label
                style={{
                  backgroundColor: 'var(--rl-primary)',
                  color: 'var(--rl-primary-foreground)',
                }}
                className="px-4 py-2 rounded-[8px] text-xs font-semibold cursor-pointer inline-flex items-center gap-2"
              >
                <FileUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Select Local File</span>
                <input
                  type="file"
                  className="sr-only"
                  accept=".pdf,.txt,.md,.png,.jpg,.jpeg,.webp,.mp3,.wav"
                  onChange={handleFileChange}
                />
              </label>
              <div
                style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                className="px-3.5 py-2 rounded-[8px] text-xs flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                <span className="font-mono">{stagedTitle}</span>
              </div>
            </Card>
          )}

          {/* Honest Architecture Notice */}
          <Card padding="md" className="flex items-start gap-3">
            <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-cloud-fg)' }} aria-hidden="true" />
            <div className="text-xs space-y-1">
              <div className="font-semibold">Honest Hybrid Architecture Notice</div>
              <p style={{ color: 'var(--rl-text-secondary)' }}>
                Standard text-layer PDFs, TXT, and Markdown files parse and index locally in your browser. Scanned/image-only PDFs without a text layer, DRM-protected ebooks, and encrypted PDFs cannot be decoded locally.
              </p>
            </div>
          </Card>
        </div>

        {/* Right Configuration */}
        <Card padding="lg" className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold">Source Configuration</h2>
            <Badge tone="on-device">OPFS Target</Badge>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="src-title-input" className="text-xs font-medium block">
              Source Title
            </label>
            <input
              id="src-title-input"
              type="text"
              value={stagedTitle}
              onChange={(e) => setStagedTitle(e.target.value)}
              style={{
                backgroundColor: 'var(--rl-input-surface)',
                color: 'var(--rl-text-primary)',
                border: '1px solid var(--rl-border-default)',
              }}
              className="w-full h-9 px-3 rounded-[8px] text-xs"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium">Embedding & Storage Policy</div>
            <button
              type="button"
              aria-pressed={storagePref === 'local'}
              onClick={() => setStoragePref('local')}
              style={{
                backgroundColor: storagePref === 'local' ? 'var(--rl-on-device-bg)' : 'var(--rl-surface-low)',
                border: `1px solid ${storagePref === 'local' ? 'var(--rl-on-device-border)' : 'var(--rl-border-default)'}`,
              }}
              className="w-full p-3 rounded-[10px] text-left cursor-pointer"
            >
              <div className="text-xs font-semibold">Local OPFS & On-Device Embeddings</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                Zero cloud upload; vectors stored inside browser sandbox.
              </div>
            </button>
            <button
              type="button"
              aria-pressed={storagePref === 'cloud'}
              onClick={() => setStoragePref('cloud')}
              style={{
                backgroundColor: storagePref === 'cloud' ? 'var(--rl-cloud-bg)' : 'var(--rl-surface-low)',
                border: `1px solid ${storagePref === 'cloud' ? 'var(--rl-cloud-border)' : 'var(--rl-border-default)'}`,
              }}
              className="w-full p-3 rounded-[10px] text-left cursor-pointer"
            >
              <div className="text-xs font-semibold">Cloud-Assisted Parsing (Opt-In)</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                For 200+ page dense mathematical scans when explicitly approved.
              </div>
            </button>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => navigate(ROUTES.library)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveAndSummarize}>
              Save to Library &amp; Summarize →
            </Button>
          </div>
        </Card>
      </div>

      {/* Extraction Preview & 4-Card Fault Matrix */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-display text-base font-semibold">Extracted Formula Preview (KaTeX)</h2>
          <Badge tone="on-device">Sample Output</Badge>
        </div>
        <LaTeXBlock
          math="c_t^{KV} = W^{DKV} h_t, \quad W^{DKV} \in \mathbb{R}^{d_c \times d}"
          caption="Sample extracted equation rendered via local KaTeX"
        />
      </Card>

      <section className="space-y-3">
        <h2 className="font-display text-base font-semibold">Ingestion Resilience & Fault Handling Matrix</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {[
            {
              badge: 'Format Error',
              tone: 'error' as const,
              title: 'Unsupported Format (.docx)',
              desc: 'Proprietary binary macros cannot be parsed locally. Convert to clean PDF or Markdown.',
            },
            {
              badge: 'Limit Exceeded',
              tone: 'warning' as const,
              title: 'File Size > 50 MB',
              desc: 'Exceeds single-batch local buffer allocation. Split by chapter or use opt-in cloud.',
            },
            {
              badge: 'Degraded OCR',
              tone: 'warning' as const,
              title: 'Low-Contrast Scan',
              desc: 'OCR confidence below 70%. Flagged for manual verification before indexing.',
            },
            {
              badge: 'Hash Conflict',
              tone: 'cloud' as const,
              title: 'Duplicate SHA-256',
              desc: 'Document already exists in local corpus. Choose overwrite or create revision v2.',
            },
          ].map((fault) => (
            <Card key={fault.title} accent={fault.tone} className="space-y-2">
              <div className="flex items-center justify-between">
                <Badge tone={fault.tone}>{fault.badge}</Badge>
                {fault.tone === 'error' ? (
                  <ShieldAlert className="w-4 h-4" style={{ color: 'var(--rl-error-fg)' }} aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4" style={{ color: 'var(--rl-warning-fg)' }} aria-hidden="true" />
                )}
              </div>
              <h3 className="font-display text-sm font-semibold">{fault.title}</h3>
              <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                {fault.desc}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
