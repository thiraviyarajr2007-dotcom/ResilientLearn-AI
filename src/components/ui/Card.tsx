import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  accent?: 'none' | 'primary' | 'on-device' | 'cloud' | 'warning' | 'error';
}

export function Card({
  elevated = false,
  interactive = false,
  padding = 'md',
  accent = 'none',
  className = '',
  style,
  children,
  ...rest
}: CardProps) {
  const padClass =
    padding === 'none'
      ? ''
      : padding === 'sm'
        ? 'p-3.5'
        : padding === 'lg'
          ? 'p-6'
          : 'p-5';

  const accentColor =
    accent === 'primary'
      ? 'var(--rl-primary)'
      : accent === 'on-device'
        ? 'var(--rl-on-device-brand)'
        : accent === 'cloud'
          ? 'var(--rl-cloud-brand)'
          : accent === 'warning'
            ? 'var(--rl-warning-brand)'
            : accent === 'error'
              ? 'var(--rl-error-brand)'
              : undefined;

  return (
    <div
      style={{
        backgroundColor: elevated ? 'var(--rl-surface-elevated)' : 'var(--rl-surface)',
        border: '1px solid var(--rl-border-default)',
        boxShadow: 'var(--rl-shadow-sm)',
        borderLeft: accentColor ? `3px solid ${accentColor}` : undefined,
        ...style,
      }}
      className={`rounded-[16px] transition-[border-color,box-shadow] duration-150 ${
        interactive ? 'hover:border-[var(--rl-border-strong)] hover:shadow-[var(--rl-shadow-md)]' : ''
      } ${padClass} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
