import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'on-device';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  loading = false,
  iconLeft,
  iconRight,
  children,
  className = '',
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  const sizeClasses =
    size === 'sm'
      ? 'h-8 px-3 text-xs gap-1.5'
      : size === 'lg'
        ? 'h-11 px-5 text-sm gap-2'
        : 'h-9 px-4 text-[13px] gap-2';

  const variantStyles: Record<NonNullable<ButtonProps['variant']>, React.CSSProperties> = {
    primary: {
      backgroundColor: 'var(--rl-primary)',
      color: 'var(--rl-primary-foreground)',
      border: '1px solid transparent',
      boxShadow: 'var(--rl-shadow-sm)',
    },
    secondary: {
      backgroundColor: 'var(--rl-surface-elevated)',
      color: 'var(--rl-text-primary)',
      border: '1px solid var(--rl-border-strong)',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: 'var(--rl-text-secondary)',
      border: '1px solid transparent',
    },
    danger: {
      backgroundColor: 'var(--rl-error-bg)',
      color: 'var(--rl-error-fg)',
      border: '1px solid var(--rl-error-border)',
    },
    'on-device': {
      backgroundColor: 'var(--rl-on-device-bg)',
      color: 'var(--rl-on-device-fg)',
      border: '1px solid var(--rl-on-device-border)',
    },
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      style={variantStyles[variant]}
      className={`inline-flex items-center justify-center font-medium rounded-[8px] transition-[transform,filter,background-color,border-color] duration-100 ease-out select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-105 active:scale-[0.97] whitespace-nowrap ${sizeClasses} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" /> : iconLeft}
      {children}
      {iconRight}
    </button>
  );
}
