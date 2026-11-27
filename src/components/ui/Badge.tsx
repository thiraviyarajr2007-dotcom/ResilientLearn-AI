import React from 'react';

export type BadgeTone =
  | 'neutral'
  | 'primary'
  | 'on-device'
  | 'cloud'
  | 'warning'
  | 'error';

export function Badge({
  tone = 'neutral',
  pill = false,
  className = '',
  children,
}: {
  tone?: BadgeTone;
  pill?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const styles: Record<BadgeTone, React.CSSProperties> = {
    neutral: {
      backgroundColor: 'var(--rl-surface-container)',
      color: 'var(--rl-text-secondary)',
      border: '1px solid var(--rl-border-default)',
    },
    primary: {
      backgroundColor: 'var(--rl-primary-subtle)',
      color: 'var(--rl-primary-subtle-fg)',
      border: '1px solid var(--rl-primary-border)',
    },
    'on-device': {
      backgroundColor: 'var(--rl-on-device-bg)',
      color: 'var(--rl-on-device-fg)',
      border: '1px solid var(--rl-on-device-border)',
    },
    cloud: {
      backgroundColor: 'var(--rl-cloud-bg)',
      color: 'var(--rl-cloud-fg)',
      border: '1px solid var(--rl-cloud-border)',
    },
    warning: {
      backgroundColor: 'var(--rl-warning-bg)',
      color: 'var(--rl-warning-fg)',
      border: '1px solid var(--rl-warning-border)',
    },
    error: {
      backgroundColor: 'var(--rl-error-bg)',
      color: 'var(--rl-error-fg)',
      border: '1px solid var(--rl-error-border)',
    },
  };

  return (
    <span
      style={styles[tone]}
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap ${
        pill ? 'rounded-full' : 'rounded-[6px]'
      } ${className}`}
    >
      {children}
    </span>
  );
}
