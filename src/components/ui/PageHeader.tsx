import type { ReactNode } from 'react';

export interface PageHeaderProps {
  title: string;
  description?: string;
  badges?: ReactNode;
  actions?: ReactNode;
  meta?: ReactNode;
}

/**
 * Shared responsive page header with badge slot, concise title/description, and action bar.
 */
export function PageHeader({ title, description, badges, actions, meta }: PageHeaderProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
      <div className="space-y-1.5 max-w-3xl">
        {badges && <div className="flex flex-wrap items-center gap-2">{badges}</div>}
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
            {description}
          </p>
        )}
        {meta}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}
