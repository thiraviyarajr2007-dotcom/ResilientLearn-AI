import React from 'react';
import { Card } from './Card';

export function MetricCard({
  label,
  value,
  subValue,
  delta,
  deltaTone = 'on-device',
  footnote,
  icon,
  visual,
}: {
  label: string;
  value: string;
  subValue?: string;
  delta?: string;
  deltaTone?: 'on-device' | 'cloud' | 'primary' | 'warning';
  footnote: string;
  icon: React.ReactNode;
  visual?: React.ReactNode;
}) {
  const toneColors =
    deltaTone === 'cloud'
      ? { bg: 'var(--rl-cloud-bg)', fg: 'var(--rl-cloud-fg)' }
      : deltaTone === 'primary'
        ? { bg: 'var(--rl-primary-subtle)', fg: 'var(--rl-primary-subtle-fg)' }
        : deltaTone === 'warning'
          ? { bg: 'var(--rl-warning-bg)', fg: 'var(--rl-warning-fg)' }
          : { bg: 'var(--rl-on-device-bg)', fg: 'var(--rl-on-device-fg)' };

  return (
    <Card interactive className="flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <span
          className="text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: 'var(--rl-text-muted)' }}
        >
          {label}
        </span>
        <span
          style={{
            backgroundColor: toneColors.bg,
            color: toneColors.fg,
          }}
          className="w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0"
        >
          {icon}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span
              className="font-display text-2xl font-bold tracking-tight"
              style={{ color: 'var(--rl-text-primary)' }}
            >
              {value}
            </span>
            {subValue && (
              <span className="text-xs font-medium" style={{ color: 'var(--rl-text-secondary)' }}>
                {subValue}
              </span>
            )}
            {delta && (
              <span
                style={{ backgroundColor: toneColors.bg, color: toneColors.fg }}
                className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded-[6px]"
              >
                {delta}
              </span>
            )}
          </div>
        </div>
        {visual && <div className="shrink-0">{visual}</div>}
      </div>

      <div
        className="pt-2.5 text-[11px] font-mono truncate"
        style={{
          borderTop: '1px solid var(--rl-divider)',
          color: 'var(--rl-text-muted)',
        }}
      >
        {footnote}
      </div>
    </Card>
  );
}
