import React from 'react';
import { AlertCircle } from 'lucide-react';

export function ErrorState({
  title,
  description,
  badgeLabel = 'Unavailable in Phase 01 UI Shell',
  action,
}: {
  title: string;
  description: string;
  badgeLabel?: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      role="alert"
      style={{
        backgroundColor: 'var(--rl-error-bg)',
        border: '1px solid var(--rl-error-border)',
      }}
      className="rounded-[16px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="w-5 h-5 shrink-0 mt-0.5"
          style={{ color: 'var(--rl-error-fg)' }}
          aria-hidden="true"
        />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-sm font-semibold" style={{ color: 'var(--rl-error-fg)' }}>
              {title}
            </h3>
            <span
              style={{
                backgroundColor: 'var(--rl-surface)',
                color: 'var(--rl-error-fg)',
                border: '1px solid var(--rl-error-border)',
              }}
              className="font-mono text-[10px] px-2 py-0.5 rounded-[6px]"
            >
              {badgeLabel}
            </span>
          </div>
          <p className="text-xs mt-1" style={{ color: 'var(--rl-text-primary)' }}>
            {description}
          </p>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
