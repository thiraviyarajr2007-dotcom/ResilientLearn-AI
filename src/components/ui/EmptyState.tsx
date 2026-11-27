import React from 'react';
import { Inbox } from 'lucide-react';

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      style={{
        backgroundColor: 'var(--rl-surface-low)',
        border: '1px dashed var(--rl-border-strong)',
      }}
      className="rounded-[16px] p-6 sm:p-8 flex flex-col items-center text-center"
    >
      <div
        style={{
          backgroundColor: 'var(--rl-surface)',
          color: 'var(--rl-text-muted)',
          border: '1px solid var(--rl-border-default)',
        }}
        className="w-11 h-11 rounded-[12px] flex items-center justify-center mb-3"
      >
        {icon ?? <Inbox className="w-5 h-5" aria-hidden="true" />}
      </div>
      <h3 className="font-display text-sm font-semibold" style={{ color: 'var(--rl-text-primary)' }}>
        {title}
      </h3>
      <p className="text-xs max-w-md mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
