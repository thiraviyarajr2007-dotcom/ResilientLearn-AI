import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import type { ThemePreference } from '../../types/domain';

export function ThemeSwitcher({ variant = 'compact' }: { variant?: 'compact' | 'segmented' }) {
  const { preference, resolvedTheme, setPreference, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-pressed={isDark}
        aria-label={isDark ? 'Switch to Clean Alabaster light theme' : 'Switch to Dark Slate theme'}
        title={`Theme: ${isDark ? 'Dark Slate' : 'Clean Alabaster'} — click to switch`}
        style={{
          backgroundColor: 'var(--rl-surface-low)',
          color: 'var(--rl-text-primary)',
          border: '1px solid var(--rl-border-default)',
        }}
        className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[8px] text-xs font-medium hover:border-[var(--rl-border-strong)] active:scale-[0.97] transition-[border-color,background-color,transform] duration-150 cursor-pointer whitespace-nowrap"
      >
        {isDark ? (
          <Moon className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
        ) : (
          <Sun className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--rl-warning-brand)' }} aria-hidden="true" />
        )}
        <span className="hidden xl:inline">
          {isDark ? 'Dark Slate' : 'Clean Alabaster'}
        </span>
      </button>
    );
  }

  const options: { value: ThemePreference; label: string; icon: React.ReactNode }[] = [
    { value: 'clean-alabaster', label: 'Clean Alabaster (Light)', icon: <Sun className="w-3.5 h-3.5" aria-hidden="true" /> },
    { value: 'dark-slate', label: 'Dark Slate (Dark)', icon: <Moon className="w-3.5 h-3.5" aria-hidden="true" /> },
  ];

  return (
    <div
      role="group"
      aria-label="Color theme preference"
      style={{
        backgroundColor: 'var(--rl-surface-low)',
        border: '1px solid var(--rl-border-default)',
      }}
      className="inline-flex p-1 rounded-[10px] gap-1"
    >
      {options.map((opt) => {
        const active = preference === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => setPreference(opt.value)}
            style={
              active
                ? {
                    backgroundColor: 'var(--rl-primary)',
                    color: 'var(--rl-primary-foreground)',
                  }
                : {
                    backgroundColor: 'transparent',
                    color: 'var(--rl-text-secondary)',
                  }
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] text-xs font-medium active:scale-[0.97] transition-[background-color,color,transform] duration-150 cursor-pointer"
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
