
export interface DiagnosticLine {
  time: string;
  message: string;
  tone?: 'muted' | 'on-device' | 'cloud' | 'primary' | 'warning';
}

export function DiagnosticTerminal({
  command,
  statusLabel = 'READY',
  lines,
  footerTags,
}: {
  command: string;
  statusLabel?: string;
  lines: DiagnosticLine[];
  footerTags?: string[];
}) {
  const toneColor = (tone: DiagnosticLine['tone']) => {
    switch (tone) {
      case 'on-device':
        return 'var(--rl-on-device-fg)';
      case 'cloud':
        return 'var(--rl-cloud-fg)';
      case 'primary':
        return 'var(--rl-primary-subtle-fg)';
      case 'warning':
        return 'var(--rl-warning-fg)';
      default:
        return 'var(--rl-text-secondary)';
    }
  };

  return (
    <div
      style={{
        backgroundColor: 'var(--rl-surface-lowest)',
        border: '1px solid var(--rl-border-default)',
        boxShadow: 'var(--rl-shadow-sm)',
      }}
      className="rounded-[16px] overflow-hidden flex flex-col justify-between"
    >
      <div
        style={{
          borderBottom: '1px solid var(--rl-border-default)',
          backgroundColor: 'var(--rl-surface-low)',
        }}
        className="px-4 py-2.5 flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--rl-error-brand)' }} />
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--rl-warning-brand)' }} />
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--rl-on-device-brand)' }} />
          </div>
          <code className="font-mono text-xs truncate" style={{ color: 'var(--rl-text-secondary)' }}>
            {command}
          </code>
        </div>
        <span
          style={{
            backgroundColor: 'var(--rl-on-device-bg)',
            color: 'var(--rl-on-device-fg)',
            border: '1px solid var(--rl-on-device-border)',
          }}
          className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-[6px] shrink-0"
        >
          {statusLabel}
        </span>
      </div>

      <pre
        role="region"
        aria-label="Diagnostic telemetry log"
        tabIndex={0}
        className="p-4 m-0 font-mono text-xs leading-6 overflow-x-auto space-y-1"
      >
        <code>
          {lines.map((line, i) => (
            <div key={i} style={{ color: toneColor(line.tone) }}>
              <span style={{ color: 'var(--rl-text-muted)' }}>[{line.time}] </span>
              {line.message}
            </div>
          ))}
        </code>
      </pre>

      {footerTags && footerTags.length > 0 && (
        <div
          style={{
            borderTop: '1px solid var(--rl-border-default)',
            color: 'var(--rl-text-muted)',
          }}
          className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]"
        >
          <div className="flex flex-wrap items-center gap-4">
            {footerTags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <span style={{ color: 'var(--rl-on-device-fg)' }}>Browser capability telemetry</span>
        </div>
      )}
    </div>
  );
}
