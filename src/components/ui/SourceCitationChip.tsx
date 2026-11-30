import { useState } from 'react';
import { BookOpen, ExternalLink, ShieldCheck } from 'lucide-react';
import type { CitationChunk } from '../../types/domain';
import { Drawer } from './Drawer';

export function SourceCitationChip({ citation }: { citation: CitationChunk }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{
          backgroundColor: 'var(--rl-primary-subtle)',
          color: 'var(--rl-primary-subtle-fg)',
          border: '1px solid var(--rl-primary-border)',
        }}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] text-xs font-medium hover:brightness-105 active:scale-[0.97] transition-[filter,transform] duration-100 ease-out cursor-pointer"
      >
        <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate max-w-[200px]">
          {citation.sourceTitle} • {citation.anchor}
        </span>
        <span className="font-mono text-[10px] opacity-85">
          {citation.similarity.toFixed(2)} Sim
        </span>
        <ExternalLink className="w-3 h-3 shrink-0 opacity-75" aria-hidden="true" />
      </button>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Verified Reference Context"
        subtitle={`${citation.sourceTitle} • ${citation.anchor}`}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              style={{
                backgroundColor: 'var(--rl-on-device-bg)',
                color: 'var(--rl-on-device-fg)',
                border: '1px solid var(--rl-on-device-border)',
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Cosine Similarity: {citation.similarity.toFixed(3)}
            </span>
            <span
              style={{
                backgroundColor: 'var(--rl-surface-low)',
                color: 'var(--rl-text-secondary)',
                border: '1px solid var(--rl-border-default)',
              }}
              className="font-mono text-[11px] px-2.5 py-1 rounded-full"
            >
              {citation.tokenWindow}
            </span>
          </div>

          <blockquote
            style={{
              backgroundColor: 'var(--rl-surface-low)',
              borderLeft: '3px solid var(--rl-primary)',
              color: 'var(--rl-text-primary)',
            }}
            className="p-4 rounded-r-[12px] text-sm leading-relaxed italic m-0"
          >
            “{citation.excerpt}”
          </blockquote>

          <div
            style={{
              backgroundColor: 'var(--rl-surface-lowest)',
              border: '1px solid var(--rl-border-default)',
            }}
            className="p-3.5 rounded-[12px] font-mono text-xs space-y-1.5"
          >
            <div className="flex justify-between">
              <span style={{ color: 'var(--rl-text-muted)' }}>OPFS SHA-256</span>
              <span style={{ color: 'var(--rl-on-device-fg)' }}>{citation.sha256}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--rl-text-muted)' }}>Provenance Note</span>
              <span style={{ color: 'var(--rl-text-secondary)' }}>Contextual Reference</span>
            </div>
          </div>
        </div>
      </Drawer>
    </>
  );
}
