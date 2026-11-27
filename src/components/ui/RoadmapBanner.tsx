import { Sparkles } from 'lucide-react';

export function RoadmapBanner({
  version,
  title,
  summary,
}: {
  version: 'v2.5' | 'v3.0';
  title: string;
  summary: string;
}) {
  return (
    <div
      role="note"
      style={{
        backgroundColor: 'var(--rl-primary-subtle)',
        border: '1px solid var(--rl-primary-border)',
      }}
      className="rounded-[12px] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
    >
      <div className="flex items-start sm:items-center gap-2.5">
        <Sparkles
          className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0"
          style={{ color: 'var(--rl-primary-subtle-fg)' }}
          aria-hidden="true"
        />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              style={{
                backgroundColor: 'var(--rl-primary)',
                color: 'var(--rl-primary-foreground)',
              }}
              className="font-mono text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-[5px]"
            >
              FUTURE-RELEASE CONCEPT ({version})
            </span>
            <span className="text-xs font-semibold" style={{ color: 'var(--rl-text-primary)' }}>
              {title}
            </span>
          </div>
          <p className="text-xs mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
            {summary}
          </p>
        </div>
      </div>
      <span
        className="font-mono text-[11px] shrink-0"
        style={{ color: 'var(--rl-primary-subtle-fg)' }}
      >
        Illustrative UI Specification
      </span>
    </div>
  );
}
